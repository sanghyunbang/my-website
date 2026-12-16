/**
 * 블로그 글을 프로젝트 단위로 묶는다(2026-12-16: 글마다 붙은 태그를 그대로 필터로 쓰니 칩이 60개가 넘었다).
 * 시리즈 이름으로 프로젝트를 정하고, 맞는 것이 없으면 '그 밖의 글'.
 */
export interface SeriesGroup {
  key: string;
  label: string;
}

const GROUPS: (SeriesGroup & { match: RegExp })[] = [
  { key: 'erp', label: 'ERP 회계 모듈', match: /ERP/ },
  { key: 'pawloop', label: 'Pawloop', match: /Pawloop/i },
  { key: 'baro-farm', label: 'BARO FARM', match: /BARO ?FARM/i },
  { key: 'heat-trip', label: 'HeatTrip', match: /Heat ?Trip/i },
  { key: 'scout', label: 'SCOUT', match: /SCOUT/i },
  { key: 'oreum', label: 'OREUM', match: /OREUM|오름/i },
];
const ETC: SeriesGroup = { key: 'etc', label: '그 밖의 글' };

export const SERIES_ORDER = [...GROUPS.map((g) => g.key), ETC.key];

export function groupOfSeries(series?: string): SeriesGroup {
  const g = series ? GROUPS.find((x) => x.match.test(series)) : undefined;
  return g ? { key: g.key, label: g.label } : ETC;
}

/** 제목의 ' — ' 앞은 주제, 뒤는 부제 */
export function splitTitle(title: string): [string, string] {
  const [main, ...rest] = title.split(' — ');
  return [main, rest.join(' — ')];
}
