/**
 * 경력기술서(2026-12-16). 개발 경력만 싣는다: 지금은 레이시스 하나.
 * 사실의 근거: 회사 내부 에이전트의 답(2026-12-16, 회사 코드를 읽고 답함)과 본인 말. 회사 코드는 비공개라 저장소로 확인할 수 없다.
 * 싣지 않는 것: 출시 일정, 연봉, 고객과 내부 이름, 회사 화면, 다른 사람 모듈의 일(관리비 챗봇 등).
 * 이 사이트의 글이 근거라서 업무마다 자세한 글로 잇는다.
 */
import type { L10n, L10nList } from './profile';

export interface CareerTask {
  title: L10n;
  items: L10nList;
  more?: { href: string; label: L10n };
}

export interface CareerProject {
  name: L10n;
  period: L10n;
  overview: L10n;
  role: L10n;
  stack: string[];
  tasks: CareerTask[];
  results: L10nList;
}

export interface CareerJob {
  org: L10n;
  period: L10n;
  position: L10n;
  duty: L10n;
  projects: CareerProject[];
}

export const careerSummary: L10n = {
  ko: '주식회사 레이시스에서 2026년 7월부터 선임연구원으로 일하고 있습니다. 자사 ERP에 들어갈 중소기업 회계 모듈을 혼자 맡아 설계부터 서버, 화면, 시험까지 만들고 있고, 여러 AI 코딩 에이전트가 함께 일하는 개발 체계를 직접 짜서 운영합니다.',
  en: 'I have worked at 레이시스 as a Senior Researcher since July 2026. I own a small-business accounting module for our ERP on my own, from design through the server, the screens and the tests, and I designed and run a development setup in which several AI coding agents work together.',
};

export const careerJobs: CareerJob[] = [
  {
    org: { ko: '주식회사 레이시스', en: '레이시스' },
    period: { ko: '2026.07 – 재직 중', en: 'Jul 2026 – present' },
    position: { ko: '선임연구원, 정규직', en: 'Senior Researcher, full-time' },
    duty: { ko: '백엔드 개발(주), 프론트엔드 개발(부)', en: 'Backend development (main), frontend development (secondary)' },
    projects: [
      {
        name: { ko: 'ERP 회계 모듈', en: 'ERP accounting module' },
        period: { ko: '2026.07 – 진행 중, 출시 준비', en: 'Jul 2026 – ongoing, preparing for release' },
        overview: {
          ko: '자사 ERP에 들어갈 중소기업 회계 모듈입니다. 참고할 코드도 문서도 없는 상태에서 범위를 정하는 일부터 혼자 맡았습니다.',
          en: 'A small-business accounting module for our own ERP. I took it on alone, starting with setting the scope, with no code or documentation to build on.',
        },
        role: { ko: '혼자 설계하고 서버, 화면, 시험을 모두 만듭니다', en: 'Sole designer and developer of the server, the screens and the tests' },
        stack: ['Node.js', 'Sequelize', 'MariaDB (InnoDB)', 'Vue 3', 'TypeScript', 'JavaScript', 'Playwright', 'Docker', 'Claude Code', 'Codex', 'Antigravity', 'ORCA'],
        tasks: [
          {
            title: { ko: '범위와 명세', en: 'Scope and specs' },
            items: {
              ko: [
                '시중 회계 프로그램을 직접 써 보며 기능을 정리하고, 상장사가 쓰는 K-IFRS는 빼고 일반기업회계기준을 기본으로 범위를 정했습니다.',
                '요구사항을 기능 명세로 다시 썼습니다. 요구 문장마다 MUST, MUST NOT 같은 키워드와 받아들임 기준, 그 기준을 확인하는 시험의 자리를 적습니다.',
                '요구와 시험의 연결이 끊기지 않았는지 기계로 보는 명세 점검 도구를 만들었습니다. 주석으로 막은 시험까지 걸러 내도록 시험 실행기의 실제 등록 목록과 대조합니다.',
                '일하는 단위를 기능에서 사용자 흐름으로 바꿔, 흐름 하나를 끝까지 닫은 뒤 다음으로 갑니다.',
              ],
              en: [
                'Used accounting products on the market myself to list the features, and set the scope on K-GAAP, leaving out the K-IFRS that listed companies use.',
                'Rewrote the requirements as feature specs. Each requirement sentence carries a keyword such as MUST or MUST NOT, acceptance criteria, and the place of the test that checks them.',
                'Built a spec checker that verifies by machine that every requirement still links to a test. It compares against the test runner’s actual registry, so even commented-out tests are caught.',
                'Changed the unit of work from features to user flows: one flow is closed end to end before the next starts.',
              ],
            },
            more: { href: '/blog/erp-spec-driven', label: { ko: '명세 주도 개발', en: 'Spec-driven development' } },
          },
          {
            title: { ko: '회계 서버', en: 'Accounting server' },
            items: {
              ko: [
                '전표 입력, 확정, 정정, 삭제와 복원, 결산과 손익대체, 마감과 이월을 만들었습니다.',
                '원장, 합계잔액시산표, 재무제표는 잔액 표 없이 읽을 때 확정 전표에서 모읍니다. 해를 넘길 때만 전기분 표를 한 트랜잭션으로 기록합니다.',
                '확정 전표는 같은 번호로 고치고, 고치기 전후의 전체 사본을 덧붙이기만 하는 감사 표에 같은 트랜잭션으로 남깁니다. 닫힌 기간의 명령은 409로 거절합니다.',
              ],
              en: [
                'Built entry, posting, correction, deletion and restore, year-end entries, and closing with carry-forward.',
                'The ledger, trial balance and financial statements have no balance table: they are summed from posted entries at read time. Prior-period tables are written in one transaction only at year end.',
                'A posted entry is corrected under the same number, and full before and after copies go into an append-only audit table in the same transaction. Commands on closed periods are refused with 409.',
              ],
            },
            more: { href: '/blog/erp-ledger-from-entries', label: { ko: '장부 숫자는 전표에서만', en: 'Ledger figures from entries only' } },
          },
          {
            title: { ko: '동시성', en: 'Concurrency' },
            items: {
              ko: [
                '서로 다른 장부를 동시에 확정할 때 나던 교착을 실제 MariaDB 재현 시험으로 원인부터 찾아 고쳤습니다. 없는 번호 행을 잠금 읽기로 읽을 때 생기는 갭 락이 원인이었습니다.',
              ],
              en: [
                'Traced a deadlock between postings to different ledgers to its cause with a reproduction test on real MariaDB and fixed it. The cause was the gap lock taken when a missing number row was read with a locking read.',
              ],
            },
            more: { href: '/blog/erp-gap-lock-deadlock', label: { ko: '갭 락 교착', en: 'The gap-lock deadlock' } },
          },
          {
            title: { ko: '시험', en: 'Testing' },
            items: {
              ko: [
                '일회용 MariaDB 컨테이너를 띄우는 통합 시험과 동시성 시험을 둡니다.',
                '기대값을 화면이나 제품 코드에서 가져오지 않고 따로 계산해, 시산표의 모든 계정을 1원 단위로 견주는 돈 흐름 E2E 시험을 만들었습니다. 기대값을 일부러 1원 틀리게 해 정확히 그 자리에서 실패하는지도 봅니다.',
              ],
              en: [
                'Integration and concurrency tests run on a disposable MariaDB container.',
                'Built money-flow E2E tests that compute expected values on their own, never from the screen or product code, and compare every account in the trial balance to the won. They are also checked to fail exactly there when an expected value is made one won wrong on purpose.',
              ],
            },
            more: { href: '/blog/erp-money-flow-e2e', label: { ko: '돈 흐름 E2E', en: 'Money-flow E2E' } },
          },
          {
            title: { ko: '사용 안내서', en: 'User guide' },
            items: {
              ko: [
                '안내서의 편마다 Playwright 시험을 두고, 통과한 시험만 녹화해 자막을 입히는 파이프라인을 만들었습니다. 완성 영상의 자막 프레임을 다시 검사하고, 화면이 바뀌면 바뀐 편만 다시 찍습니다.',
              ],
              en: [
                'Built a pipeline in which every guide episode is a Playwright test and only passing tests are recorded and captioned. Caption frames are rechecked in the finished video, and when screens change only the changed episodes are re-recorded.',
              ],
            },
            more: { href: '/blog/erp-guide-video', label: { ko: '시험이 곧 안내 영상', en: 'Tests as how-to videos' } },
          },
          {
            title: { ko: '화면', en: 'Screens' },
            items: {
              ko: ['Vue 3로 회계 화면과 공통 부품을 만들고, 앱에 이미 있는 디자인 토큰만 쓰게 하는 CSS 시험을 두었습니다.'],
              en: ['Built the accounting screens and shared components in Vue 3, with CSS tests that allow only the design tokens the app already has.'],
            },
            more: { href: '/blog/erp-design-tokens', label: { ko: '디자인 토큰 시험', en: 'Design-token tests' } },
          },
          {
            title: { ko: 'AI 개발 체계', en: 'AI development setup' },
            items: {
              ko: [
                '코드를 쓰지 않는 지휘 세션, 기능 하나를 명세부터 시험까지 맡는 개발 봇 셋(Claude, Codex, Antigravity), 다른 회사 모델끼리의 교차 리뷰, 사람이 허락해야 하는 병합, 이슈와 보드를 고치는 봇(ORCA)으로 나눠 운영합니다.',
                '에이전트가 낸 사고마다 규칙만 적지 않고, 같은 실수를 기계가 잡는 검사를 붙였습니다.',
              ],
              en: [
                'Run as a conductor session that writes no code, three development bots that each own a feature from spec to tests (Claude, Codex, Antigravity), cross-review between models from different companies, merges that need my approval, and a bot on ORCA for issues and the board.',
                'For every incident an agent caused, I added a check that catches the same mistake by machine, not just a written rule.',
              ],
            },
            more: { href: '/blog/erp-agent-workflow', label: { ko: '여러 AI가 함께 일하는 체계', en: 'Several AIs working together' } },
          },
        ],
        results: {
          ko: [
            '서로 다른 장부의 동시 확정 교착: 120회 중 117회에서 0회로. 같은 원인이던 정정 교착도 80건 중 33건에서 0건으로',
            '1년치 볼륨 시험에서 원장과 시산표 집계 응답이 모두 1초 안쪽',
            '요구사항에서 시험까지의 연결을 기계로 점검하고, 통과한 시험만 사용 안내 영상이 되게 함',
          ],
          en: [
            'Concurrent posting deadlocks between ledgers: from 117 of 120 rounds to zero, and correction deadlocks with the same cause from 33 of 80 to zero',
            'In a one-year volume test, every ledger and trial-balance aggregate came back within a second',
            'Links from requirements to tests are checked by machine, and only passing tests become how-to videos',
          ],
        },
      },
    ],
  },
];
