const JOBS = {
  '20 23 * * *': { workflow: 'collect-ranking.yml', inputs: { skip_if_done: 'true' } },
  '5 * * * *': { workflow: 'collect-members.yml', inputs: {} },
};

const KST_OFFSET_HOURS = 9;
const DAY_START_HOUR = 5; // 히로바의 하루는 05:00에 바뀐다

/** "YYYY-MM-DD" + 시:분(KST) → epoch ms */
function kstTime(isoDate, hour, minute, plusDays = 0) {
  const [y, m, d] = (isoDate ?? '').split('-').map(Number);
  if (!y || !m || !d) return null;
  return Date.UTC(y, m - 1, d + plusDays, hour - KST_OFFSET_HOURS, minute);
}

/** 수집기(collector/collect.mjs findTargets)와 같은 기준: 예선이 시작됐고 최종 집계 전인가 */
function isActive(data, now) {
  const { config } = data ?? {};
  if (!config?.name?.trim() || !config.startDate) return false;
  const start = kstTime(config.startDate, DAY_START_HOUR, 0);
  const [hour = 10, minute = 30] = (config.refreshTime ?? '10:30').split(':').map(Number);
  const end = kstTime(config.startDate, hour, minute, Number(config.days));
  if (start === null || now < start) return false;
  return !end || (data.snapshots?.[0]?.collectedAt ?? 0) < end;
}

/** 지금 수집할 예선이 있는지. 사이트를 못 읽으면 수집을 놓치지 않도록 true */
async function hasActiveQualifier(env, now) {
  const base = env.SITE.endsWith('/') ? env.SITE : `${env.SITE}/`;
  const get = async (path) => {
    const res = await fetch(new URL(path, base), { cf: { cacheTtl: 0 } });
    if (!res.ok) throw new Error(`${path}: HTTP ${res.status}`);
    return res.json();
  };
  try {
    const index = await get('events/index.json');
    const events = (index.events ?? []).filter((ev) => ev.status === 'qualifier');
    for (const ev of events) {
      const data = await get(`events/${ev.id}/qualifier.json`).catch(() => null);
      if (data && isActive(data, now)) return true;
    }
    return false;
  } catch (error) {
    console.log(`대회 상태 확인 실패, 그대로 실행: ${error.message}`);
    return true;
  }
}

async function dispatch(env, { workflow, inputs }) {
  const res = await fetch(`https://api.github.com/repos/${env.REPO}/actions/workflows/${workflow}/dispatches`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.GITHUB_TOKEN}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
      'User-Agent': 'hiroba-trigger',
      'X-GitHub-Api-Version': '2022-11-28',
    },
    body: JSON.stringify({ ref: 'main', inputs }),
  });
  // 성공하면 204. 실패하면 예외를 던져 Cloudflare 대시보드 로그에 남긴다
  if (res.status !== 204) throw new Error(`${workflow}: ${res.status} ${await res.text()}`);
  console.log(`${workflow}: dispatched`);
}

export default {
  async scheduled(event, env) {
    const job = JOBS[event.cron];
    if (!job) throw new Error(`알 수 없는 cron: ${event.cron}`);
    if (!(await hasActiveQualifier(env, event.scheduledTime ?? Date.now()))) {
      console.log(`${job.workflow}: 진행 중인 예선이 없어 건너뜀`);
      return;
    }
    await dispatch(env, job);
  },
};
