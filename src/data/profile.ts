/**
 * 사이트의 단일 정본(single source of truth).
 *
 * 이력·교육·학력·자격·어학·수상·스킬·이력서 프로젝트·포지셔닝·링크를 이 파일에만 적는다.
 * Resume / About / Home / BaseLayout / 프로젝트 상세(award id)는 모두 여기서 읽는다.
 *
 * 규칙
 * - 날짜는 'YYYY-MM' 또는 'YYYY-MM-DD'로 한 번만 적고, 표시는 formatDate / formatPeriod로 한다.
 * - 모든 문구는 ko/en을 함께 적는다(L10n). 영문 표기를 모르는 고유명사는 한국어 그대로 둔다(예: 레이시스).
 * - 근거: FACT SHEET(증명서 확인, 2026-10-01), 제출 PDF(2026-09-30),
 *   _site-refresh/site-audit.md, _site-refresh/project-briefs.md, _review/14-reviewer-audit.md.
 *   근거 문서보다 부풀린 문장을 넣지 않는다.
 * - 개인 연락처·생년월일·주소, 팀원 실명, 사업자 정보는 넣지 않는다.
 */
import type { Lang } from '../i18n';

export type L10n = Record<Lang, string>;
export type L10nList = Record<Lang, string[]>;
/** 'YYYY-MM' 또는 'YYYY-MM-DD' */
export type DateStr = string;
/** 날짜, 'present'(현재 진행), 'open'(끝 없이 열어 둠: "2023.09 –") */
export type PeriodEnd = DateStr | 'present' | 'open';

/* ───────────────────────── helpers ───────────────────────── */

const DATE_RE = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/;

/** '2026-07' → '2026.07', '2025-11-29' → '2025.11.29' */
export function formatDate(d: DateStr, _lang: Lang = 'ko'): string {
  const m = DATE_RE.exec(d);
  if (!m) throw new Error(`[profile] invalid date: ${d}`);
  return m[3] ? `${m[1]}.${m[2]}.${m[3]}` : `${m[1]}.${m[2]}`;
}

/** formatPeriod('2026-07', 'present', 'ko') → '2026.07 – 현재' */
export function formatPeriod(start: DateStr, end: PeriodEnd, lang: Lang): string {
  const s = formatDate(start, lang);
  if (end === 'open') return `${s} –`;
  if (end === 'present') return `${s} – ${lang === 'ko' ? '현재' : 'present'}`;
  return `${s} – ${formatDate(end, lang)}`;
}

/* ───────────────────────── person / site ───────────────────────── */

export const site = {
  url: 'https://betterworldwithlucas.com',
  host: 'betterworldwithlucas.com',
  /** og:image 기본값 (1200×630). 영문 페이지는 영문 문구판을 쓴다 */
  ogImage: { ko: '/og/default.jpg', en: '/og/default-en.jpg' } satisfies L10n,
} as const;

export const person = {
  name: { ko: '방상현', en: 'SangHyun Bang' } satisfies L10n,
  latinName: 'SangHyun Bang',
  koreanName: '방상현',
  firstName: 'SangHyun',
  brand: 'SANGHYUN',
  location: { ko: 'Seoul, KR 기반', en: 'Based in Seoul, KR' } satisfies L10n,
  avatar: {
    src: '/img/avatar-512.webp',
    width: 512,
    height: 512,
    alt: 'SangHyun Bang',
  },
} as const;

/* ───────────────────────── positioning ───────────────────────── */

/*
 * 2026-12-16 개편: 기술 이름·구조 나열 대신 "무엇을 맡길 수 있는 사람인지"가 먼저 보이게 바꿨다(본인 요청).
 * 근거: career-vault(비공개) profile.md · answers-by-type.md · essays/project-entries.md(지원서 프로젝트 칸, 본인 확인 2026-12-13).
 * 공개 사이트라 쓰지 않는 것: 회사의 출시 일정·고객·내부 체계 평가, 자소서용으로 지어낸 장면, 출처가 확인되지 않은 교착 숫자,
 *   SCOUT 공개 규칙(ADR 0008)이 막는 것(저장소 링크·종목명·적정가·모델 파라미터 값·백테스트 결과·배포 세부).
 */
const ROLE: L10n = {
  ko: '백엔드 개발자 · Java/Spring · Node.js',
  en: 'Backend Developer · Java/Spring · Node.js',
};
const HEADLINE: L10n = {
  ko: '바탕이 없는 일도 범위를 정해 출시까지 끌고 가고, 다 됐다는 것은 테스트로 보여 줍니다.',
  en: 'I take work that starts from nothing all the way to release, and I show that it is done with tests.',
};

/** 홈 "이런 일을 맡길 수 있습니다" 한 칸: 능력 → 근거 → 맡기면 얻는 것 */
export interface Capability {
  id: string;
  title: L10n;
  body: L10n;
  give: L10n;
}

export const positioning = {
  /** 이력서·PDF 1쪽 */
  role: ROLE,
  /** 이력서·PDF 1쪽 헤드라인, 홈 히어로 */
  headline: HEADLINE,
  /** 홈 히어로의 큰 장식 문구 */
  heroWords: { top: 'backend', script: 'developer' },
  /**
   * 홈 히어로 아래 근거 칩. 기술 이름 대신 확인된 사실만 짧게 둔다.
   * 4,363 = Pawloop README 의 앱 2,351 + 서버 2,012(2026-10-22 실측) · 0 / 1,108 = 블루/그린 뒤 운영 배포 중 탐침(README)
   */
  proofs: {
    ko: ['회계 모듈 단독 설계·개발 (재직 중)', 'Pawloop 1인 개발 · 원스토어 출시', '테스트 4,363개', '무중단 배포 실측 0 / 1,108'],
    en: ['Accounting module, designed & built solo (current job)', 'Pawloop, solo · released on ONE store', '4,363 tests', 'Zero-downtime deploys: 0 / 1,108 probes'],
  } satisfies L10nList,
  /**
   * 홈 히어로 바로 아래 칸. 칸마다 근거는 이 사이트의 프로젝트 페이지나 이력서에 있는 사실만 쓴다.
   * - 회사(레이시스) 내용은 본인 말(2026-12-13 · 12-16). 회사 코드는 비공개라 저장소로 확인할 수 없다.
   */
  capabilities: [
    {
      id: 'zero-to-release',
      title: { ko: '바탕이 없는 일을 출시까지', en: 'From nothing to release' },
      body: {
        ko: '회사에서 자사 ERP의 회계 모듈을 참고할 바탕 없이 맡아, 기존 회계 프로그램을 직접 써 보며 범위를 정하고 설계부터 테스트까지 혼자 진행하고 있습니다. 개인 프로젝트 Pawloop은 기획, Flutter 앱, Spring Boot 서버, AWS 인프라를 혼자 만들어 원스토어에 출시했습니다.',
        en: 'At work I took on an ERP accounting module with no groundwork to build on: I scoped it by using existing accounting software myself, and I am carrying it from design through testing on my own. My personal project Pawloop — planning, Flutter app, Spring Boot server, AWS infrastructure — I built alone and released on ONE store.',
      },
      give: {
        ko: '새 서비스나 모듈을 범위 정하기부터 맡길 수 있습니다.',
        en: 'You can hand me a new service or module from the scoping stage.',
      },
    },
    {
      id: 'spec-to-test',
      title: { ko: '요구사항을 확인할 수 있는 명세로', en: 'Requirements you can check' },
      body: {
        ko: '회계 모듈에 단위·DB 통합 테스트는 있는데 시스템 단계에서 무엇을 시험할지 정할 수 없던 때, 요구사항을 FR·NFR 번호와 MUST / MUST NOT 문장의 명세로 다시 써 시험할 것부터 정했습니다. 사용자 흐름은 Playwright E2E로 자동 확인합니다. Pawloop은 테스트 4,363개(앱 2,351 · 서버 2,012)로 변경마다 회귀를 잡습니다.',
        en: 'When the accounting module had unit and DB integration tests but no way to decide what to test at the system level, I rewrote the requirements as specs with FR/NFR numbers and MUST / MUST NOT sentences, which settled what to test. User flows are checked automatically with Playwright E2E. In Pawloop, 4,363 tests (2,351 app · 2,012 server) catch regressions on every change.',
      },
      give: {
        ko: '"다 됐다"를 말이 아니라 테스트로 보여 드립니다.',
        en: 'I show “done” with tests, not with words.',
      },
    },
    {
      id: 'agents',
      title: { ko: 'AI 에이전트와 일하는 체계', en: 'A working system with AI agents' },
      body: {
        ko: '회사에서는 여러 코딩 에이전트를 한 화면에서 나란히 돌리고(Herdr), 하루 두 번 봇이 커밋과 PR을 훑어 이슈를 정리합니다(ORCA). E2E가 돌 때 녹화한 화면은 사용 설명 영상이 되고, 화면이 바뀌면 에이전트 스킬·훅으로 영상을 다시 만듭니다. 개인 프로젝트에서는 규칙과 명세를 제가 정하고 구현을 에이전트와 나누며, 이슈 운영 규칙은 Agent Skill로 만들어 공개했습니다.',
        en: 'At work I run several coding agents side by side (Herdr), and twice a day a bot reads the commits and PRs and tidies the issues (ORCA). Screens recorded while E2E tests run become how-to videos, and when a screen changes the videos are rebuilt with agent skills and hooks. In my own projects I set the rules and specs and split the implementation with agents, and I published my issue-management rules as an Agent Skill.',
      },
      give: {
        ko: '반복 업무를 자동화해 팀이 설계와 검토에 시간을 쓰게 합니다.',
        en: 'I automate the repetitive work so the team can spend its time on design and review.',
      },
    },
    {
      id: 'llm-guards',
      title: { ko: 'LLM 기능에 안전장치를', en: 'Guardrails for LLM features' },
      body: {
        ko: 'LLM이 지어낸 값이 사용자에게 나가지 않게 합니다. Pawloop의 AI 주간 요약은 입력에 없는 숫자가 든 문장을 버리고, SCOUT는 쓰임별 하루·월 비용 상한과 호출 기록을 두고 근거가 입력 자료에 없는 제안을 반영 전에 거릅니다. HeatTrip은 LLM이 정해진 95개 분류 안에서만 고르고, 장소는 DB의 실제 관광지에서 찾게 했습니다.',
        en: 'I keep values an LLM made up from reaching users. Pawloop’s weekly AI summary drops any sentence with a number that is not in its input; SCOUT caps spending per use case per day and month, logs every call, and filters out proposals whose evidence is not in the input before they are applied; HeatTrip lets the LLM choose only from a fixed list of 95 categories and finds the places among real tourist sites in the database.',
      },
      give: {
        ko: 'LLM 기능을 붙여도 비용과 틀린 답이 통제되게 만듭니다.',
        en: 'When I add LLM features, cost and wrong answers stay under control.',
      },
    },
    {
      id: 'integrity',
      title: { ko: '데이터가 어긋나지 않게', en: 'Data that does not drift' },
      body: {
        ko: '동시에 들어온 요청이 같은 번호를 받지 않게 하고(Pawloop 채팅, 20명이 한 방에 동시에 보내는 실제 MySQL 테스트로 고정), 커밋된 일이 다른 서비스에 반드시 알려지게 합니다(BARO FARM 탈퇴 이벤트를 같은 트랜잭션에 쌓는 outbox). Pawloop 배포는 블루/그린으로 바꿔, 운영에서 1,108번 재는 동안 한 번도 끊기지 않았습니다.',
        en: 'I make sure concurrent requests never get the same number (Pawloop chat, pinned by a real-MySQL test in which 20 people send to one room at once) and that committed changes always reach other services (a transactional outbox for withdrawal events in BARO FARM). After switching Pawloop deploys to blue/green, production saw no drop in 1,108 probes.',
      },
      give: {
        ko: '데이터가 어긋나면 안 되는 업무를 믿고 맡길 수 있습니다.',
        en: 'You can trust me with work where the data must not drift.',
      },
    },
  ] satisfies Capability[],
  /**
   * 홈 상태 배지. null이면 렌더하지 않는다.
   * 레이시스 재직 중이라 구직 상태 문구는 내렸다. 문구가 정해지면 { ko, en }을 넣는다.
   */
  statusBadge: null as L10n | null,
  /** 이력서 상단 요약 */
  summary: {
    ko: `${HEADLINE.ko} 회사에서는 참고할 바탕 없이 ERP 회계 모듈을 맡아 범위 정하기부터 설계·개발·테스트까지 혼자 하고 있고, 개인 프로젝트 Pawloop은 기획부터 앱·서버·인프라·출시까지 혼자 했습니다. 요구사항을 확인할 수 있는 명세로 바꿔 무엇을 시험할지 정하고, AI 코딩 에이전트로 속도를 내되 결과는 테스트로 확인합니다. 경영·경제를 먼저 전공해 업무와 숫자가 어떻게 이어지는지 함께 봅니다.`,
    en: `${HEADLINE.en} At work I own an ERP accounting module that started with no groundwork, from scoping through design, development and testing; my personal project Pawloop I took from planning through app, server, infrastructure and release on my own. I turn requirements into specs that can be checked so it is clear what to test, and I use AI coding agents for speed while confirming the results with tests. Having studied business and economics first, I look at how the work and the numbers connect.`,
  } satisfies L10n,
  /** About 소개 문단 */
  intro: {
    ko: [
      '저는 맡은 일을 처음부터 끝까지 끌고 가는 백엔드 개발자입니다. 지금 회사에서는 자사 ERP에 더할 회계 모듈을 참고할 바탕 없이 맡았습니다. 기존 회계 프로그램들을 직접 써 보며 기능을 뽑아 요구사항과 사용자 흐름을 정리했고, 범위를 중소기업 회계(K-GAAP)로 정한 뒤 설계부터 테스트까지 혼자 진행하고 있습니다.',
      '제가 일하는 방식의 중심은 "다 됐다"를 보여 줄 수 있게 만드는 것입니다. 요구사항을 FR·NFR과 MUST / MUST NOT 문장의 명세로 바꿔 무엇을 시험할지 정하고, 사용자 흐름은 E2E로 확인합니다. 구현은 AI 코딩 에이전트와 나눠 하되 규칙과 명세는 제가 정하고, 테스트가 실제로 무엇을 확인하는지를 먼저 봅니다.',
      '경영학·경제학을 먼저 전공했고, 데이터 분석과 강화학습 연구를 거쳐 개발로 왔습니다. 늦게 시작한 만큼 공모전, 팀 프로젝트, 개인 서비스를 직접 만들고 출시하며 배웠고, 지금은 그 경험을 회사의 실제 업무에 쓰고 있습니다.',
    ],
    en: [
      'I am a backend developer who carries the work I am given from start to finish. At my current company I took on an accounting module for our own ERP with no groundwork to build on. I used existing accounting software myself to pull out the features and organize them into requirements and user flows, scoped the module to small-business accounting (K-GAAP), and am carrying it from design through testing on my own.',
      'At the center of how I work is making “done” something I can show. I turn requirements into specs with FR/NFR numbers and MUST / MUST NOT sentences so it is clear what to test, and I check user flows with E2E tests. I split the implementation with AI coding agents, but I set the rules and the specs, and I look first at what a test actually verifies.',
      'I studied business administration and economics first, and came to development through data analysis and reinforcement-learning research. Having started late, I learned by building and releasing things myself — a competition entry, team projects, a personal service — and I now use that experience in real work at my company.',
    ],
  } satisfies L10nList,
  /**
   * About 이미지 hover 키워드. 빈 배열이면 렌더하지 않는다.
   * 자기 규정 해시태그(#구조적사고, #계속만든다 등)는 어투 기준에 맞지 않아 비웠다.
   * 다시 넣는다면 사이트에 이미 있는 사실(기술 이름 등)만 쓴다.
   */
  keywords: {
    ko: [],
    en: [],
  } as L10nList,
  /** 페이지별 meta description */
  meta: {
    home: {
      ko: `방상현(SangHyun Bang) — ${ROLE.ko}. ${HEADLINE.ko}`,
      en: `SangHyun Bang — ${ROLE.en}. ${HEADLINE.en}`,
    },
    about: {
      ko: `방상현(SangHyun Bang) 소개 — ${ROLE.ko}의 경력, 교육, 학력.`,
      en: `About SangHyun Bang, ${ROLE.en} — experience, training and education.`,
    },
    resume: {
      ko: `방상현(SangHyun Bang) 이력서 — ${ROLE.ko}. 경력, 프로젝트, 교육, 학력, 자격, 수상.`,
      en: `Resume of SangHyun Bang, ${ROLE.en} — experience, projects, training, education, certifications and awards.`,
    },
  } satisfies Record<string, L10n>,
};

/* ───────────────────────── links ───────────────────────── */

export type AppId = 'pawloop' | 'heat-trip';

export interface StoreApp {
  id: AppId;
  name: L10n;
  store: L10n;
  href: string;
  /** 스토어에 표시된 버전과 그 시점(FACT SHEET). 사용자 수·다운로드·평점은 주장하지 않는다. */
  version: string;
  versionDate: DateStr;
  /** 연결되는 프로젝트 slug (src/content/projects/{lang}/<slug>) */
  project: string;
  /**
   * 링크 라벨 뒤 괄호에 붙는 상태 (예: 등록 기록 · 현재 서버 운영 종료).
   * 프로젝트 상세 링크와 이력서(PDF) 링크가 같은 문구를 쓴다.
   */
  status?: L10n;
}

const apps: StoreApp[] = [
  {
    id: 'pawloop',
    name: { ko: '포루프 (Pawloop)', en: 'Pawloop' },
    store: { ko: '원스토어', en: 'ONE store' },
    href: 'https://m.onestore.co.kr/v2/ko-kr/app/0001009354',
    version: '2.0.0',
    versionDate: '2026-09',
    project: 'pawloop',
    // 2026-11-05 부터 운영 서버를 작업·시연·심사 때만 켠다(출시 전 방침). 꺼져 있으면 받아도 로그인부터 실패한다.
    status: { ko: '서버는 시연·심사 때 켭니다', en: 'the server runs during demos and reviews' },
  },
  {
    id: 'heat-trip',
    name: { ko: 'Heat Trip', en: 'Heat Trip' },
    store: { ko: '원스토어', en: 'ONE store' },
    href: 'https://m.onestore.co.kr/v2/ko-kr/app/0001002340',
    version: '1.0.0',
    versionDate: '2025-09',
    project: 'heat-trip',
    // 리스팅은 남아 있지만 운영 API가 내려가 있다(2026-10-01 HTTP 530). 지금 받아도 앱이 동작하지 않는다.
    status: { ko: '등록 기록 · 현재 서버 운영 종료', en: 'listing record · server no longer running' },
  },
];

export const links = {
  github: {
    href: 'https://github.com/sanghyunbang',
    label: 'GitHub',
    display: 'github.com/sanghyunbang',
  },
  site: { href: site.url, display: site.host },
  /** scripts/build-resume-pdf.mjs가 /resume, /en/resume을 인쇄해 만든다 */
  resumePdf: { ko: '/resume-ko.pdf', en: '/resume-en.pdf' } satisfies L10n,
  apps,
};

export function getApp(id: AppId): StoreApp {
  const a = links.apps.find((x) => x.id === id);
  if (!a) throw new Error(`[profile] unknown app: ${id}`);
  return a;
}

/** ' (등록 기록 · 현재 서버 운영 종료)' — status가 없으면 빈 문자열 */
export function appStatusSuffix(a: StoreApp, lang: Lang): string {
  return a.status ? ` (${a.status[lang]})` : '';
}

/** 프로젝트 slug에 연결된 스토어 링크 (프로젝트 상세에서 frontmatter links 뒤에 붙인다) */
export function storeLinksFor(slug: string, lang: Lang): { label: string; href: string }[] {
  return links.apps
    .filter((a) => a.project === slug)
    .map((a) => ({ label: `${a.store[lang]} — ${a.name[lang]}${appStatusSuffix(a, lang)}`, href: a.href }));
}

/* ───────────────────────── experience ───────────────────────── */

export interface ExperienceItem {
  id: string;
  org: L10n;
  role: L10n;
  start: DateStr;
  end: PeriodEnd;
  bullets: L10nList;
  /** About 여정 카드 한 줄 설명 */
  blurb: L10n;
}

export const experience: ExperienceItem[] = [
  {
    id: 'raysis',
    // 영문 법인 표기 미확인 → en에서도 한국어 그대로
    org: { ko: '레이시스', en: '레이시스' },
    // 직급은 지원서(IP06). 회사 코드는 비공개 — 아래 불릿은 본인 말(2026-12-13 · 12-16)과 지원서 프로젝트 칸(본인 확인)만 쓴다.
    // 공개 사이트라 쓰지 않는 것: 출시 일정, 고객·내부 이름, 회사 체계에 대한 평가, 확인되지 않은 교착 숫자.
    role: { ko: '선임연구원 · 백엔드(프론트엔드 겸)', en: 'Senior Researcher · Backend (and frontend)' },
    start: '2026-07',
    end: 'present',
    bullets: {
      ko: [
        '자사 ERP에 더할 회계 모듈(중소기업 K-GAAP 회계)을 설계부터 개발·테스트까지 혼자 맡아 출시 준비 중 · Vue 3, TypeScript, Node.js, MariaDB',
        '기존 회계 프로그램(WEHAGO · KcLep · 세무사랑 Pro 등)을 직접 써 보며 AI 에이전트와 기능을 뽑아 요구사항·사용자 흐름으로 정리하고, 사용자 흐름 단위로 개발',
        '요구사항을 FR·NFR과 MUST / MUST NOT 문장의 명세로 다시 써 시스템 단계에서 무엇을 시험할지 정하고, 사용자 흐름은 Playwright E2E로 자동 확인',
        'E2E 때 녹화한 화면을 사용 설명 영상으로 쓰고, 화면이 바뀌면 에이전트 스킬·훅으로 다시 만들어 늘 최신으로 유지 · 기능 질의와 입력 자동 채움 AI 챗봇',
        '디자인 시스템(한 곳 수정이 전 화면에 반영) · 문서·이슈 관리 체계를 세우고 하루 두 번 봇이 커밋·PR을 훑어 이슈를 정리(ORCA) · 코딩 에이전트 병렬 운영(Herdr)',
      ],
      en: [
        'Own an accounting module for our own ERP (small-business K-GAAP accounting) from design through development and testing, now preparing for release · Vue 3, TypeScript, Node.js, MariaDB',
        'Used existing accounting software (WEHAGO, KcLep, Semusarang Pro and others) myself to pull out the features with AI agents, organized them into requirements and user flows, and built by user flow',
        'Rewrote the requirements as specs with FR/NFR numbers and MUST / MUST NOT sentences to settle what to test at the system level; user flows are checked automatically with Playwright E2E',
        'Screens recorded during E2E runs become how-to videos, rebuilt with agent skills and hooks when a screen changes so they stay current · an AI chatbot for feature questions and form filling',
        'A design system (one change reaches every screen) · set up documentation and issue management, with a bot that reads commits and PRs twice a day and tidies the issues (ORCA) · coding agents run in parallel (Herdr)',
      ],
    },
    blurb: {
      ko: '선임연구원 · ERP 회계 모듈 단독 설계·개발',
      en: 'Senior Researcher · ERP accounting module, designed and built solo',
    },
  },
  {
    // 2026-12-16 연구 인턴(2023.01–08)과 학생연구원(2023.09–2024.08)을 한 칸으로 합쳤다(career-vault profile.md 7절처럼 한 이력).
    id: 'cau-iacf',
    org: { ko: '중앙대학교 산학협력단', en: 'Chung-Ang Univ. Industry-Academic Cooperation Foundation' },
    role: { ko: '연구 인턴 → 학생연구원', en: 'Research Intern → Student Researcher' },
    start: '2023-01',
    end: '2024-08',
    bullets: {
      ko: ['Multi-Armed Bandit / 강화학습 연구 보조 — 이론 분석, 실험 정리, 연구과제 수행 지원'],
      en: ['Assisted Multi-Armed Bandit / reinforcement-learning research — theory analysis, experiment organization, project support'],
    },
    blurb: {
      ko: '연구 인턴 → 학생연구원 · Multi-Armed Bandit / 강화학습 연구 보조',
      en: 'Research Intern → Student Researcher · Multi-Armed Bandit / RL research',
    },
  },
  {
    id: 'daol',
    org: { ko: '다올투자증권㈜', en: 'Daol Investment & Securities' },
    role: { ko: '경영기획 인턴', en: 'Management Planning Intern' },
    start: '2022-01',
    end: '2022-02',
    bullets: {
      ko: ['경영기획 업무 지원 — 비즈니스·데이터가 의사결정으로 이어지는 흐름을 경험'],
      en: ['Supported management-planning work — experienced how business and data connect to decisions'],
    },
    blurb: {
      ko: '경영기획 인턴',
      en: 'Management Planning Intern',
    },
  },
];

/* ───────────────────────── training ───────────────────────── */

export interface TrainingItem {
  id: string;
  name: L10n;
  detail: L10n;
  start: DateStr;
  end: PeriodEnd;
  /** 연결된 케이스 스터디 slug */
  project?: string;
  /** 연결된 수상 */
  award?: AwardId;
}

export const training: TrainingItem[] = [
  {
    id: 'devcourse',
    // 과정 이름은 팀 저장소 · 지원서 활동 칸(career-vault essays/project-entries.md 7절)
    name: {
      ko: '프로그래머스 데브코스 심화 · Spring AI와 MSA를 활용한 백엔드 개발',
      en: 'Programmers Dev Course (Advanced) · Backend with Spring AI and MSA',
    },
    detail: {
      ko: '5인 팀 MSA 커머스 BARO FARM에서 인증·인가 경계 담당 · 수료 뒤 2026.04까지 팀원들과 고도화',
      en: 'Owned the auth boundary of BARO FARM, a five-person MSA commerce project · kept improving it with the team until 2026.04',
    },
    start: '2025-11',
    end: '2026-01',
    project: 'baro-farm',
  },
  {
    id: 'kdt',
    // 과정 이름 · 상 이름은 상장과 수료증(career-vault profile.md 6 · 8절). 상장 문구는 "과정 수료 우수상"이다.
    name: {
      ko: '하이미디어아카데미 · K-디지털 트레이닝 클라우드 기반 자바 풀스택 과정',
      en: 'HiMedia Academy · K-Digital Training, Cloud-based Java Full-stack',
    },
    detail: {
      ko: '120일 · 960시간 · 4인 팀 수료 프로젝트 오름(등산 커뮤니티) · 과정 수료 우수상',
      en: '120 days · 960 hours · four-person capstone OREUM (hiking community) · Course Completion Excellence Award',
    },
    start: '2025-01',
    end: '2025-07',
    award: 'kdt-2025',
    project: 'oreum',
  },
];

/* ───────────────────────── education ───────────────────────── */

export interface EducationItem {
  id: string;
  school: L10n;
  program: L10n;
  start: DateStr;
  end: PeriodEnd;
  gpa?: string;
  honors?: L10n;
  status?: L10n;
  /** 학위 수여 시점 */
  conferred?: DateStr;
}

export const education: EducationItem[] = [
  {
    id: 'cbs',
    school: { ko: '학점은행제 (4년제)', en: 'Academic Credit Bank System' },
    program: { ko: '컴퓨터공학 전공 공학사', en: 'B.Eng. in Computer Engineering' },
    start: '2025-07',
    end: '2026-08',
    gpa: '4.05 / 4.5',
    conferred: '2026-08',
  },
  {
    id: 'sogang',
    school: { ko: '서강대학교', en: 'Sogang University' },
    program: {
      ko: '경영학·경제학 복수전공',
      en: 'Business Administration & Economics, double major',
    },
    start: '2015-03',
    end: '2023-02',
    gpa: '3.75 / 4.3',
    honors: { ko: '최우수 졸업(Summa Cum Laude)', en: 'Summa Cum Laude' },
  },
  {
    id: 'cau-grad',
    school: { ko: '중앙대학교 대학원', en: 'Chung-Ang University Graduate School' },
    program: { ko: 'AI학과 석사과정', en: 'M.S. program in Artificial Intelligence' },
    start: '2023-09',
    end: 'open',
    status: { ko: '휴학 중', en: 'on leave' },
  },
];

/** 이력서용 한 줄: 전공·학위 · 우등 · 학점 · 수여/상태 */
export function educationDetail(e: EducationItem, lang: Lang): string {
  const parts = [e.program[lang]];
  if (e.honors) parts.push(e.honors[lang]);
  if (e.gpa) parts.push(e.gpa);
  if (e.conferred)
    parts.push(lang === 'ko' ? `${formatDate(e.conferred)} 학위 수여` : `conferred ${formatDate(e.conferred)}`);
  if (e.status) parts.push(e.status[lang]);
  return parts.join(' · ');
}

/** About용 짧은 줄: 학교 · 전공 (우등/상태) */
export function educationShort(e: EducationItem, lang: Lang): string {
  const note = e.status?.[lang] ?? (e.honors ? (lang === 'ko' ? '최우수 졸업' : 'Summa Cum Laude') : '');
  return `${e.school[lang]} · ${e.program[lang]}${note ? ` (${note})` : ''}`;
}

/* ───────────────────────── certifications / languages ───────────────────────── */

export interface CertItem {
  id: string;
  name: L10n;
  date: DateStr;
}

export const certs: CertItem[] = [
  { id: 'eip', name: { ko: '정보처리기사', en: 'Engineer Information Processing' }, date: '2026-06' },
  { id: 'sqld', name: { ko: 'SQL개발자 SQLD', en: 'SQL Developer (SQLD)' }, date: '2026-06' },
  { id: 'adsp', name: { ko: 'ADsP (데이터분석 준전문가)', en: 'ADsP — Data Analysis Semi-Professional' }, date: '2022-09' },
  { id: 'cim', name: { ko: '투자자산운용사', en: 'Certified Investment Manager' }, date: '2022-12' },
];

export interface LanguageItem {
  id: string;
  name: string;
  score: string;
  date: DateStr;
}

export const languages: LanguageItem[] = [
  { id: 'ielts', name: 'IELTS', score: '7.0', date: '2024-12' },
  { id: 'opic', name: 'OPIc', score: 'IH', date: '2026-03' },
];

/* ───────────────────────── awards ───────────────────────── */

export const AWARD_IDS = ['tour-data-2025', 'kdt-2025', 'db-fec-2023', 'bok-2022'] as const;
export type AwardId = (typeof AWARD_IDS)[number];

export interface AwardItem {
  id: AwardId;
  /** 전체 명칭 (이력서 한 줄) */
  title: L10n;
  /** 상 이름만 (예: 우수상) */
  prize: L10n;
  /** 대회 이름만 */
  event: L10n;
  issuer?: L10n;
  /** 상장 일자 기준 */
  date: DateStr;
  /** 출품작 */
  work?: L10n;
  /** 출품작 케이스 스터디 slug */
  project?: string;
  /** 대회 진행 기간 (About 여정에 사용) */
  contest?: { start: DateStr; end: PeriodEnd };
}

export const awards: AwardItem[] = [
  {
    id: 'tour-data-2025',
    title: {
      ko: '2025 관광데이터 활용 공모전 우수상',
      en: 'Excellence Award, 2025 Tourism Data Utilization Competition',
    },
    prize: { ko: '우수상', en: 'Excellence Award' },
    event: { ko: '2025 관광데이터 활용 공모전', en: '2025 Tourism Data Utilization Competition' },
    issuer: { ko: '한국관광공사', en: 'Korea Tourism Organization' },
    date: '2025-11', // 상장 일자 2025.11.20 기준 (제출 PDF의 월 표기와 다름)
    work: { ko: 'HeatTrip', en: 'HeatTrip' },
    project: 'heat-trip',
    contest: { start: '2025-07', end: '2025-11' },
  },
  {
    id: 'kdt-2025',
    // 상장 문구(2025.07.03, 하이미디어아카데미)를 따른다
    title: {
      ko: '자바 풀스택 과정 수료 우수상',
      en: 'Course Completion Excellence Award, Java Full-stack course',
    },
    prize: { ko: '수료 우수상', en: 'Course Completion Excellence Award' },
    event: { ko: 'K-디지털 트레이닝 자바 풀스택 과정', en: 'K-Digital Training Java Full-stack course' },
    issuer: { ko: '하이미디어아카데미', en: 'HiMedia Academy' },
    date: '2025-07',
    work: { ko: '오름', en: 'OREUM' },
    project: 'oreum',
  },
  {
    id: 'db-fec-2023',
    title: { ko: '제13회 DB FEC 가작', en: 'Honorable Mention, 13th DB FEC' },
    prize: { ko: '가작', en: 'Honorable Mention' },
    event: { ko: '제13회 DB FEC', en: '13th DB FEC' },
    issuer: { ko: 'DB김준기문화재단', en: 'DB Kim Jun-ki Cultural Foundation' },
    date: '2023-05',
  },
  {
    id: 'bok-2022',
    title: {
      ko: '한국은행 통화정책 경시대회 예선 — 서울 상위 11개팀',
      en: 'Bank of Korea Monetary Policy Competition — preliminary round, top 11 teams in Seoul',
    },
    prize: { ko: '예선 서울 상위 11개팀', en: 'Top 11 teams in Seoul (preliminary round)' },
    event: { ko: '한국은행 통화정책 경시대회', en: 'Bank of Korea Monetary Policy Competition' },
    date: '2022-07',
  },
];

export function getAward(id: AwardId): AwardItem {
  const a = awards.find((x) => x.id === id);
  if (!a) throw new Error(`[profile] unknown award: ${id}`);
  return a;
}

/** '2025 관광데이터 활용 공모전 우수상 (한국관광공사, 2025.11)' */
export function formatAward(a: AwardItem, lang: Lang, opts: { work?: boolean } = {}): string {
  const meta = [a.issuer?.[lang], formatDate(a.date, lang)].filter(Boolean).join(', ');
  const work = opts.work && a.work ? ` — ${a.work[lang]}` : '';
  return `${a.title[lang]} (${meta})${work}`;
}

/* ───────────────────────── skills ───────────────────────── */

type SkillItem = string | L10n;

export const skills = {
  /**
   * 이력서 Skills. 근거가 있는 것만 둔다. 홈에는 기술 칩을 두지 않는다(2026-12-16, positioning.proofs로 바꿈).
   * - Node.js · MariaDB · Vue 3 · TypeScript · Sequelize · Playwright: 레이시스(현재 업무, 지원서 프로젝트 칸)
   * - Spring Modulith · Testcontainers · Terraform · Caddy · AWS EC2 · Spring AI: Pawloop
   * - Kotlin: SCOUT 엔진, HeatTrip LLM 연동부 일부 · React: 오름
   * - Claude Code: 레이시스 · Pawloop · SCOUT
   * - Android는 근거가 없어 뺐다. k6는 측정까지 하지 않아 뺐다.
   */
  groups: [
    {
      id: 'backend',
      label: { ko: 'Backend', en: 'Backend' },
      items: ['Java', 'Kotlin', 'Spring Boot', 'Spring Security', 'Spring Cloud Gateway', 'Spring Modulith', 'JPA / Hibernate', 'Node.js', 'Sequelize'],
    },
    {
      id: 'front',
      label: { ko: 'Frontend / App', en: 'Frontend / App' },
      items: ['TypeScript', 'Vue 3', 'React', 'Flutter'],
    },
    {
      id: 'data',
      label: { ko: 'DB / Messaging', en: 'DB / Messaging' },
      items: ['MySQL', 'MariaDB', 'PostgreSQL', 'Redis', 'Kafka'],
    },
    {
      id: 'infra',
      label: { ko: 'Test / Infra', en: 'Test / Infra' },
      items: ['Testcontainers', 'Playwright', 'Docker Compose', 'Caddy', 'AWS (EC2 · S3 · CloudFront)', 'Terraform', 'OPA', 'GitHub Actions', 'Git'],
    },
    {
      id: 'ai',
      label: { ko: 'AI / Data', en: 'AI / Data' },
      items: [
        { ko: 'AI 코딩 에이전트 운영 (Claude Code)', en: 'Running AI coding agents (Claude Code)' },
        { ko: 'LLM 연동 (Spring AI · OpenAI)', en: 'LLM integration (Spring AI · OpenAI)' },
        'Python',
        'Data Analysis',
        'Reinforcement Learning',
      ],
    },
  ] as { id: string; label: L10n; items: SkillItem[] }[],
};

export function skillText(s: SkillItem, lang: Lang): string {
  return typeof s === 'string' ? s : s[lang];
}

/* ───────────────────────── resume projects ───────────────────────── */

export interface ResumeProject {
  id: string;
  /** 케이스 스터디가 있으면 slug */
  slug?: string;
  name: L10n;
  /** label은 기간 뒤 괄호로 붙는다. 이름과 겹치면(예: '1인 개발') 생략한다 */
  periods: { start: DateStr; end: PeriodEnd; label?: L10n }[];
  award?: AwardId;
  app?: AppId;
  /** 'full' = 불릿 목록, 'line' = 불릿 없이 요약 한 문단(같은 '프로젝트' 절, 별도 소제목 없음) */
  size: 'full' | 'line';
  bullets?: L10nList;
  summary?: L10n;
  note?: L10n;
  disclaimer?: L10n;
  /**
   * true면 이력서·PDF에서 뺀다(게시 보류). 본인 확인이 끝나면 지운다.
   * 수상 줄(awards)은 이 값과 상관없이 남는다.
   */
  hold?: boolean;
}

export const resumeProjects: ResumeProject[] = [
  {
    // 문장 근거: _site-refresh/refresh4/specs/pawloop.md §6, 팩트 시트 refresh4/facts/pawloop.md (GitHub main b0f89f6)
    // 쓰지 않는 것: "UPDATE와 SELECT 사이 끼어듦", "잠금 순서로 교착 회피", "통합 테스트 112", "되돌리면 실패",
    // App Store·iOS 출시, "처음부터 새로", 웹소켓 채팅, CI/CD·자동 배포, 운영 모니터링
    // 2번 불릿은 코드 사실만 쓴다(원스토어 빌드의 UPLOAD_LOCATION 값은 본인 기억 없음, 2026-10-01)
    id: 'pawloop',
    slug: 'pawloop',
    name: {
      ko: 'Pawloop (포루프) — 반려견 산책·가족 케어 앱 (1인 개발)',
      en: 'Pawloop — dog-walking & family-care app (solo)',
    },
    // 2026-12-16 결과 중심으로 다시 씀. 근거: pawloop README(2026-10-22 실측 테스트 수, 블루/그린 표), 이슈 #486(AI 요약 숫자 검사),
    //   sanghyunbang/project-system(공개 Agent Skill). 저장소는 공개로 바뀌었다. AI 공저 비율은 싣지 않는다(본인 2026-12-16).
    // 쓰지 않는 것: CI/CD · 자동 배포(배포는 스크립트를 손으로 돌린다), App Store 출시(준비 중), 사용자 수 · 다운로드.
    periods: [{ start: '2026-06', end: 'present' }],
    app: 'pawloop',
    size: 'full',
    note: { ko: '소스 공개 (GitHub sanghyunbang/pawloop)', en: 'Source is public (GitHub sanghyunbang/pawloop)' },
    bullets: {
      ko: [
        '반려견 산책·가족 케어·커뮤니티 앱을 기획부터 Flutter 앱, Spring Boot 서버, AWS 인프라, 원스토어 출시(2026.09)까지 1인 개발 — 구현은 AI 코딩 에이전트와 나누고 규칙과 명세는 직접 작성',
        '화면 37개 규모의 앱·서버를 테스트 4,363개(앱 2,351 · 서버 2,012)로 지켜 변경마다 회귀를 잡음',
        '로컬에서 평균 35초 끊기던 배포를 블루/그린으로 바꿔, 운영에서 1,108번 재는 동안 끊김 0',
        'AI 주간 요약에 실제와 다른 숫자가 나가지 않게, 입력에 없는 숫자가 든 LLM 문장은 버림',
        '방마다 메시지 번호가 겹치지 않게 원자적으로 발급하고, 20명이 한 방에 동시에 보내는 실제 MySQL 테스트로 고정 · 이슈 운영 규칙을 Agent Skill로 만들어 공개',
      ],
      en: [
        'Built a dog-walking, family-care and community app solo, from planning through the Flutter app, Spring Boot server, AWS infrastructure and ONE store release (2026.09) — implementation split with AI coding agents, rules and specs written by me',
        'Kept an app and server of 37 screens safe with 4,363 tests (2,351 app · 2,012 server) that catch regressions on every change',
        'Moved deploys that dropped for 35 s on average (local measurement) to blue/green — 0 drops in 1,108 probes in production',
        'Kept wrong numbers out of the weekly AI summary by dropping any LLM sentence with a number that is not in the input',
        'Issued per-room message numbers atomically so they never collide, pinned by a real-MySQL test in which 20 people send to one room at once · published my issue-management rules as an Agent Skill',
      ],
    },
  },
  {
    // 공개 범위: project-briefs.md §1 — 레포 링크·종목명·수치·호스팅 정보 없음
    id: 'scout',
    slug: 'scout',
    name: { ko: 'SCOUT', en: 'SCOUT' },
    periods: [{ start: '2026-05', end: 'present', label: { ko: '1인 개발 · 출시 전', en: 'solo · pre-launch' } }],
    size: 'line',
    // 2026-12-16 결과 중심으로. 근거: 비공개 scout-server 의 LlmGateway · LlmBudget · LlmRunStore(ADR 0076), AdvisorProposalSubmitter(ADR 0040)
    //   — career-vault essays/project-entries.md 4절. "입력값은 승인 관문을 통과해야만 바뀐다"는 예외(자동 반영 · 기동 때 이관)가 있어 쓰지 않는다.
    summary: {
      ko: '공개 가치평가 방법론(DCF · 몬테카를로)으로 적정가치 범위를 계산하는 서비스입니다. LLM 기능을 늘려도 쓰임별 하루·월 비용 상한을 넘지 않고 모든 호출이 기록되며, 근거가 입력 자료에 없는 LLM 제안은 반영 전에 걸러 적정가치가 오염되지 않게 했습니다. 순수 Kotlin 엔진 + Spring Boot API + Flutter 앱. 사업화를 준비 중인 비공개 프로젝트라 소스는 공개하지 않습니다.',
      en: 'A valuation service that estimates a fair-value range with public valuation methods (DCF · Monte Carlo). LLM features stay within per-use daily and monthly cost caps with every call logged, and LLM proposals whose evidence is not in the input data are filtered out before they are applied, so the valuation is not contaminated. Pure Kotlin engine + Spring Boot API + Flutter app. A private project being prepared as a business; the source is not public.',
    },
    disclaimer: { ko: '투자 자문이 아닙니다.', en: 'Not investment advice.' },
  },
  {
    // 문장 근거: _site-refresh/refresh4/specs/baro-farm.md §6, 팩트 시트 refresh4/facts/baro-farm.md (발표 시점 78eaa987).
    // 쓰지 않는 것: 403 사건 서사, "(이후 개인 리팩토링 2026.02–03)" 불릿(BF §J1·J11), Spring AI·SAGA·재고·K8s(§J12·J13)
    id: 'baro-farm',
    slug: 'baro-farm',
    name: {
      ko: 'BARO FARM — MSA 커머스 백엔드, 인증·인가 경계 (5인 팀)',
      en: 'BARO FARM — MSA commerce backend, auth boundary (team of 5)',
    },
    periods: [{ start: '2025-11-29', end: '2026-01-27', label: { ko: '팀 프로젝트', en: 'team project' } }],
    size: 'full',
    // 2026-12-16 목적 · 결과가 먼저 오게 다시 씀. "재로그인 없이 반영"은 쓰지 않는다(공개 main 의 정책이 지금 전부 허용이라,
    // 그 동작은 01-22 ~ 01-25 커밋에서만 확인된다). 그래서 첫 불릿은 결과가 아니라 목적("막기 위해")으로 쓴다.
    bullets: {
      ko: [
        '5인 팀 Spring Cloud MSA 커머스에서 인증·인가 경계 담당 — 회원·인증 서비스, 게이트웨이 인증·인가 필터, OPA 정책·번들 서비스',
        '권한이 바뀐 사용자를 토큰 만료 전에 막기 위해, 정지·탈퇴·판매자 승인을 Kafka 이벤트로 발행하고 번들 서비스가 정책 번들을 다시 만들어 OPA가 10–60초마다 가져가는 경로를 설계·구현',
        '탈퇴가 커밋되면 다른 서비스에 알릴 탈퇴 이벤트도 반드시 남도록, 같은 트랜잭션에 쌓는 outbox로 구현(5회 실패 시 FAILED)',
        'OPA가 느려지거나 멈춰도 게이트웨이 전체가 함께 멈추지 않도록 서킷브레이커·벌크헤드(2초)로 격리하고, 판단할 수 없으면 503으로 닫음',
        'HttpOnly·Secure·SameSite=Strict 쿠키, 리프레시 토큰 회전·폐기, 카카오·네이버 계정 연결',
      ],
      en: [
        'Owned the auth boundary of a five-person Spring Cloud MSA commerce project — member/auth service, gateway auth filters, OPA policy and bundle service',
        'To stop users whose rights changed before their tokens expire, designed and built a path that publishes suspensions, withdrawals and seller approvals as Kafka events; a bundle service rebuilds the policy bundle and OPA pulls it every 10–60 s',
        'Made sure a committed withdrawal always leaves its event for the other services, with an outbox written in the same transaction (FAILED after 5 attempts)',
        'Isolated OPA with a circuit breaker and bulkhead (2 s) so the whole gateway does not stall when OPA slows or stops, failing closed with 503 when it cannot decide',
        'HttpOnly/Secure/SameSite=Strict cookies, refresh-token rotation and revocation, Kakao/Naver account linking',
      ],
    },
  },
  {
    // 상세 페이지: src/content/projects/{ko,en}/heat-trip.mdx. 불릿은 그 페이지와 같은 사실만 쓴다.
    // 문장 근거: _site-refresh/refresh4/specs/heat-trip.md §6, 팩트 시트 refresh4/facts/heat-trip.md
    // (백엔드 47d161f·034c3dc, 앱 스토어 빌드 5313bc7). Python 추천 서버는 비공개 — 링크 없음.
    // "팀 리드"는 제출 PDF 표기(p.1·p.5). 쓰지 않는 것: "85%", 커밋·줄 비율, "팀 리드로 PR·리뷰 운영",
    // "LLM이 장소/cat3를 고른다", "755ms → 4.9ms 개선"(서로 다른 쿼리), 테스트·관측성 성과, 부하 테스트
    id: 'heat-trip',
    slug: 'heat-trip',
    name: {
      ko: 'HeatTrip — 감정 기반 여행지 추천 서비스 (3인 팀 리드)',
      en: 'HeatTrip — Emotion-based travel recommendation (Team Lead, team of 3)',
    },
    periods: [
      { start: '2025-07', end: '2025-11', label: { ko: '공모전 · 팀 Hit다Heat, 3인', en: 'competition · team Hit다Heat, 3 people' } },
      { start: '2026-03', end: '2026-06', label: { ko: '개인 리팩토링', en: 'solo refactoring' } },
    ],
    award: 'tour-data-2025',
    app: 'heat-trip',
    size: 'full',
    // 2026-12-16 결과 중심으로. "제출 나흘 전 원스토어 등록" · 팀원 이탈은 career-vault answers-by-type 1절(본인 글).
    // 755ms → 4.9ms 는 서로 다른 쿼리라 숫자를 뺐다.
    bullets: {
      ko: [
        '3인 공모전 팀 리드 — 백엔드(장소 수집·탐색·추천·인증), Python 추천 서버, 배포와 원스토어 출시 담당',
        '마감 직전 팀원 한 명이 빠지자 범위를 줄이고 비게 된 서버·앱 연동과 배포를 넘겨받아, 제출 나흘 전 원스토어 등록',
        '추천 장소를 LLM이 지어내지 않게 — LLM은 95개 분류 중에서만 고르고, 장소·순위는 실제 관광지 약 5만 곳에서 Spring 점수식이 정함',
        '(2026 개인) 공개 운영을 위해 추천 API 인증·경로별 레이트 리밋·비밀 스캔을 더하고, 검색은 실행 계획(EXPLAIN ANALYZE)으로 전체 스캔을 찾아 FULLTEXT(ngram)로 전환',
      ],
      en: [
        'Team lead of a three-person competition team — backend (place collection, explore, recommendation, auth), Python recommendation server, deployment and ONE store release',
        'When a teammate had to leave just before the deadline, cut the scope and took over the vacant server-app integration and deployment, registering the app on ONE store four days before submission',
        'Kept the LLM from inventing places — it only chooses from a fixed list of 95 categories, and the places and their ranking come from ~50,000 real Tourism Organization sites scored in Spring',
        '(2026, solo) Prepared for public operation with auth on the recommendation API, per-path rate limits and secret scanning; for search, found a full scan in the query plan (EXPLAIN ANALYZE) and switched to FULLTEXT (ngram)',
      ],
    },
  },
  {
    // 상세 페이지: src/content/projects/{ko,en}/oreum.mdx. 불릿은 그 페이지와 같은 사실만 쓴다.
    // 근거: _site-refresh/refresh4/specs/oreum.md §6, facts/oreum.md §A, interview-prep/05-oreum(백엔드 ec805ca, 프론트 c663906).
    // "팀장"은 쓰지 않는다(코드로 확인 불가, 덱 기록뿐).
    // 레포는 비공개 팀 레포라 링크 없음. 4인 팀은 팀 발표 자료(팀 구성 슬라이드)로 확인.
    // 2026-10-01 본인이 키 폐기 완료를 알려 와 게시.
    id: 'oreum',
    slug: 'oreum',
    name: {
      ko: '오름 (OREUM) — 지도 기반 등산 커뮤니티 웹 서비스 (4인 팀)',
      en: 'OREUM — map-based hiking community web service (team of 4)',
    },
    periods: [{ start: '2025-06', end: '2025-07', label: { ko: 'KDT 수료 프로젝트', en: 'KDT capstone project' } }],
    award: 'kdt-2025',
    size: 'full',
    bullets: {
      ko: [
        '백엔드·프론트 두 레포의 초기 구조와 서버 설정을 잡아 4인이 같은 뼈대 위에서 개발을 시작하게 하고, 지도·큐레이션 글·소셜 로그인(OAuth2 · JWT)·S3 업로드를 서버와 화면 양쪽에서 구현',
        '산악 예보는 산 153곳을 묶어 Redis(12시간)에 두고 지도는 Redis만 읽게 해 외부 예보 API를 기다리지 않게 함 (최종 코드는 자동 갱신 꺼짐)',
        '글 정보는 MySQL, 경로 구간(GeoJSON)은 MongoDB에 두고 postId로 이어 글마다 등산 경로를 지도 위에 그림',
      ],
      en: [
        'Set up the initial structure of both repositories and the server configuration so the four of us started on the same skeleton, and built the map, curation posts, social login (OAuth2 · JWT) and S3 upload on both server and screen',
        'Kept forecasts for 153 mountains in Redis (12 h) and had the map read only from Redis, so it never waits on the external forecast API (the automatic refresh is off in the final code)',
        'Post metadata in MySQL and route segments (GeoJSON) in MongoDB, linked by postId, so each post draws its hiking route on the map',
      ],
    },
  },
];

/** 'YYYY.MM – YYYY.MM (라벨) · …' — 라벨이 없으면 기간만 */
export function formatProjectPeriods(p: ResumeProject, lang: Lang): string {
  return p.periods
    .map((x) => `${formatPeriod(x.start, x.end, lang)}${x.label ? ` (${x.label[lang]})` : ''}`)
    .join(' · ');
}

/** 이력서·PDF에 싣는 프로젝트(게시 보류 제외) */
export const publishedResumeProjects = (): ResumeProject[] => resumeProjects.filter((p) => !p.hold);

/* ───────────────────────── project status ───────────────────────── */

/**
 * 프로젝트 카드(홈·/projects)와 상세 페이지 머리에 붙는 상태 배지의 단일 출처.
 * 값은 ko/en 공통이라 프로젝트 frontmatter(언어별 2벌)가 아니라 여기에 한 번만 적는다.
 * 라벨 문구('운영 중' 등)는 UI 문구라 src/i18n.ts의 status.* 키에 있다.
 *
 *   live      = 운영 중 — 지금 받아서 쓸 수 있다(운영 API 응답 + 스토어 등록)
 *   preparing = 출시 준비 중 — 아직 공개 출시 전
 *   completed = 완료 — 계획한 범위를 마쳤고 운영 서비스는 아니다
 *   ended     = 완료 · 서버 종료 — 출시했었지만 지금은 서버가 내려가 있다
 *
 * 새 프로젝트를 올릴 때는 slug(파일 이름)로 한 줄을 더한다. 빠지면 빌드가 실패한다.
 * 상태가 바뀌면(예: 서버 종료) 이 값과, 스토어 링크가 있으면 위 apps[].status도 같이 고친다.
 */
export const PROJECT_STATUSES = ['live', 'preparing', 'completed', 'ended'] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export interface ProjectStatusEntry {
  status: ProjectStatus;
  /**
   * 배지에 ' · '로 이어 붙는 짧은 상태 보충 (예: 개선 예정).
   * 팀/개인 같은 프로젝트 성격은 상태가 아니므로 넣지 않는다(상세 페이지 역할 줄에 있다).
   */
  note?: L10n;
}

export const projectStatus: Record<string, ProjectStatusEntry> = {
  // 원스토어 출시(2026-09)는 했지만, 2026-11-05 부터 운영 서버를 작업·시연·심사 때만 켜서 "운영 중"이 아니다.
  // 지금은 App Store 출시를 준비 중이다. 서버를 상시로 다시 켜면 'live'로 되돌린다(위 apps.pawloop.status도 같이).
  pawloop: { status: 'preparing', note: { ko: 'App Store', en: 'App Store' } },
  'baro-farm': { status: 'completed' },
  // 원스토어 리스팅은 남아 있으나 운영 API가 내려가 있다(위 apps['heat-trip'].status와 같은 사실)
  'heat-trip': { status: 'ended' },
  // 출시 전 (resumeProjects.scout 기간 라벨 '1인 개발 · 출시 전')
  scout: { status: 'preparing' },
  oreum: { status: 'completed' },
};

export function getProjectStatus(slug: string): ProjectStatusEntry {
  const s = projectStatus[slug];
  if (!s) throw new Error(`[profile] projectStatus에 '${slug}' 항목이 없습니다 — src/data/profile.ts에 상태를 추가하세요`);
  return s;
}

/* ───────────────────────── About 여정 ───────────────────────── */

type JourneyRef =
  | { from: 'experience'; id: string }
  | { from: 'training'; id: string }
  | { from: 'award'; id: AwardId };

const journeyRefs: (JourneyRef & { mono: string; grad: string })[] = [
  { from: 'experience', id: 'raysis', mono: 'ERP', grad: 'from-emerald-500 to-teal-600' },
  { from: 'training', id: 'devcourse', mono: 'P', grad: 'from-violet-500 to-fuchsia-600' },
  { from: 'award', id: 'tour-data-2025', mono: '🏆', grad: 'from-amber-500 to-orange-500' },
  { from: 'training', id: 'kdt', mono: 'KDT', grad: 'from-sky-500 to-cyan-600' },
];

export interface JourneyEntry {
  title: string;
  sub: string;
  period: string;
  mono: string;
  grad: string;
  /** ko 기준 내부 경로 (localize로 바꿔 쓴다) */
  href?: string;
}

export function journey(lang: Lang): JourneyEntry[] {
  return journeyRefs.map((r) => {
    if (r.from === 'experience') {
      const e = experience.find((x) => x.id === r.id)!;
      return { title: e.org[lang], sub: e.blurb[lang], period: formatPeriod(e.start, e.end, lang), mono: r.mono, grad: r.grad };
    }
    if (r.from === 'training') {
      const t = training.find((x) => x.id === r.id)!;
      return {
        title: t.name[lang],
        sub: t.detail[lang],
        period: formatPeriod(t.start, t.end, lang),
        mono: r.mono,
        grad: r.grad,
        href: t.project ? `/projects/${t.project}` : undefined,
      };
    }
    const a = getAward(r.id);
    const sub =
      lang === 'ko'
        ? `${a.work?.ko ?? ''} 출품 · ${a.prize.ko} (${formatDate(a.date)})`
        : `Entry: ${a.work?.en ?? ''} · ${a.prize.en} (${formatDate(a.date)})`;
    return {
      title: [a.event[lang], a.issuer?.[lang]].filter(Boolean).join(' · '),
      sub,
      period: a.contest ? formatPeriod(a.contest.start, a.contest.end, lang) : formatDate(a.date),
      mono: r.mono,
      grad: r.grad,
      href: a.project ? `/projects/${a.project}` : undefined,
    };
  });
}
