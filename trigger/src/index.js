const JOBS = {
  '50 1 * * *': { workflow: 'collect-ranking.yml', inputs: { skip_if_done: 'true' } },
  '35 * * * *': { workflow: 'collect-members.yml', inputs: {} },
};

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
    await dispatch(env, job);
  },
};
