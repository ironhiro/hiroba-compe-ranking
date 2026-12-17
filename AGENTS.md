# hiroba-compe-ranking

동더히로바 대회의 예선 순위와 본선 대진표를 보여 주는 정적 사이트. GitHub Pages. 구조와 새 대회 추가 방법은 `README.md`.

## 작업 규칙

- 답변과 진행 보고: 한국어. 코드 식별자, 명령어, 경로는 원문
- 커밋, push, PR, 배포: 사용자가 요청했을 때만. 확인한 것과 확인하지 못한 것을 나눠 보고
- 키, 토큰, 비밀번호를 커밋하거나 출력하지 않기
- 커밋 메시지와 코드 주석: 한국어
- 공개 저장소. Actions 로그도 공개되므로 계정 정보를 찍는 코드 금지

## 고치기 전과 후

1. 시작할 때 `git pull --rebase`. GitHub Actions 가 수시로 커밋
2. `events/<id>/qualifier.json` 충돌은 원격 버전 우선. `config` 를 고치던 중이면 그 부분만 다시 적용
3. `js/` 를 바꿨으면 `python tools/build_pages.py` 실행 후 바뀐 HTML 도 함께 커밋. 안 하면 옛 파일이 캐시되어 화면이 그대로

## 정해진 것

- 순위 수집은 GitHub Actions 만 사용. 예전 Chrome 확장(HirobaCompeScheduler)은 끔
  - `config` 수정이 되돌아가면 확장이 다시 켜졌는지 확인. "(actions)" 가 없는 `ranking:` 커밋이 확장이 올린 것
- 인원 집계와 순위 집계는 분리
- 본선은 현장 운영자가 관리 페이지에서 수동 입력
- `HIROBA_ID_SALT` 를 바꾸면 기존 플레이어 ID 와 이어지지 않음
