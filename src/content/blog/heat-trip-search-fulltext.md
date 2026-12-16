---
title: "검색이 전체 스캔을 하지 않게 — 실행 계획에서 count를 찾아 FULLTEXT로 바꾼 기록"
description: "HeatTrip의 장소 검색은 LIKE 네 개와 상관 서브쿼리로 짜여 있었습니다. 실행 계획을 열어 보니 비용은 목록이 아니라 전체 건수를 세는 count 쿼리에 있었습니다. 검색할 글자를 한 칸에 모으고 FULLTEXT(ngram) 인덱스로 바꾼 과정과, 그 대가로 달라진 검색 결과를 적었습니다."
date: 2026-03-28
updated: 2026-12-16
worked: "2026-03"
tags: [HeatTrip, MySQL, FULLTEXT, 실행 계획, Spring Boot]
series: "HeatTrip 설계 노트"
seriesOrder: 3
---

HeatTrip 탐색 화면의 검색창에 "카페"를 넣으면 앱은 서버에 이렇게 묻습니다.

```http
GET /api/explore/places/search?q=카페&page=0&size=20
```

서버는 이 요청 하나에 SQL 두 개를 보냅니다. 20건을 가져오는 목록 쿼리와, 조건에 맞는 전체 건수를 세는 count 쿼리입니다. 응답에 전체 건수와 마지막 페이지 여부를 담아야 해서 count가 매번 붙습니다.

2026년 3월, 공개 운영을 앞두고 공모전 때 만든 서버를 혼자 다시 보던 중이었습니다. 검색 경로는 로그인 없이 누구나 부를 수 있는 길입니다. 이 요청이 DB에서 무슨 일을 하는지 SQL 로그와 실행 계획으로 열어 봤습니다. 실행 계획은 EXPLAIN ANALYZE로 뽑았습니다. 쿼리를 실제로 돌리면서 단계마다 읽은 행 수와 걸린 시간을 보여 주는 명령입니다.

## 목록 쿼리만 보면 문제가 없어 보였습니다

옛 검색 조건은 JPA Criteria API(자바 코드로 쿼리를 조립하는 방식)로 만든 OR 다섯 개였습니다. 장소 이름과 분류 코드 세 칸에 `LOWER(...) LIKE '%카페%'`를 걸고, 분류 이름은 다른 표에 들어 있어 상관 서브쿼리로 찾았습니다. 문서에 옮겨 둔 조건은 이렇습니다.

```sql
LOWER(p.title) LIKE '%카페%'
OR LOWER(p.cat1) LIKE '%카페%'
OR LOWER(p.cat2) LIKE '%카페%'
OR LOWER(p.cat3) LIKE '%카페%'
OR EXISTS (
    SELECT 1
    FROM place_trait_snapshots pts2
    WHERE pts2.cat3 = p.cat3
      AND LOWER(pts2.cat3name) LIKE '%카페%'
)
```

목록 쿼리의 실행 계획은 나빠 보이지 않았습니다.

```text
Limit: 20
  -> Filter: ((lower(p.title) like '%카페%') or ... or exists(select #2))
      -> Index scan on p using PRIMARY (reverse)
      -> Select #2 (subquery in condition; dependent)
          -> Single-row index lookup on pts2 using PRIMARY (cat3=p.cat3)
```

기본 정렬이 `contentid DESC`라 MySQL은 기본 키를 거꾸로 읽으며 조건을 확인합니다. 목록도 같은 서브쿼리를 돌리지만, 20건이 차면 거기서 멈춥니다. "카페"처럼 흔한 검색어일수록 빨리 멈춥니다.

## 비용은 전체 건수를 세는 쪽에 있었습니다

count 쿼리는 같은 조건을 그대로 다시 만듭니다. 다만 LIMIT가 없습니다.

```text
Aggregate: count(p.contentid)
  -> Filter: ((lower(p.title) like '%카페%') or ... or exists(select #2))
      -> Table scan on p
      -> Select #2 (subquery in condition; dependent)
          -> Single-row index lookup on pts2 using PRIMARY (cat3=p.cat3)
```

`Table scan on p`는 장소 표를 처음부터 끝까지 읽는다는 뜻입니다. `dependent`가 붙은 서브쿼리는 바깥 행이 바뀔 때마다 다시 돕니다. 한 번은 기본 키로 한 행을 찾는 싼 조회지만, 실행 계획을 보니 거의 모든 장소 행에서 한 번씩 돌았습니다.

**목록은 20건이 차면 멈추지만, count는 멈추지 않습니다.** 같은 조건 평가가 표 전체를 상대로, 검색 요청마다 반복됐습니다.

어떤 조건은 비용만 들고 결과에는 보탬이 없었습니다. 분류 코드 칸 세 개는 A01010100 같은 영문과 숫자 코드라서, "카페"가 걸릴 일이 없습니다.

서브쿼리는 2025년에 이 코드를 쓸 때 일부러 고른 방법이었습니다. 어댑터 주석에는 "(안정성) FK가 없는 테이블 결합은 JOIN 대신 상관 서브쿼리/EXISTS로 처리"라고 적혀 있습니다. 안정성을 이유로 고른 방법이 count에서는 행마다 도는 비용이 됐습니다.

## 인덱스 하나로는 풀리지 않았습니다

고를 수 있는 방법을 차례로 따져 봤습니다.

B-Tree 인덱스는 분류나 장소 유형 같은 정형 조건은 받칠 수 있습니다. 하지만 `LIKE '%카페%'`는 앞에 `%`가 붙어서 인덱스에서 시작 위치를 찾을 수 없습니다. 인덱스는 값의 앞부분부터 정렬돼 있기 때문입니다. `LOWER()`로 감싼 칸은 인덱스에 든 값과 달라서 더 쓰기 어렵습니다.

검색 엔진을 따로 두는 길도 있었습니다. 관련도 정렬이나 형태소 분석까지 필요하다면 그쪽이 맞습니다. 다만 장소 약 5만 곳을 찾는 데 서비스를 하나 더 두는 것은 이 단계에서 과하다고 판단했습니다.

남은 길은 MySQL의 FULLTEXT 인덱스였습니다. 글자 조각마다 그 조각이 든 행 목록을 들고 있는 역색인이라, 후보를 인덱스에서 바로 찾습니다. 기본 파서는 띄어쓰기로 단어를 자르는데, "힐링카페"처럼 붙여 쓴 이름에서 "카페"를 찾으려면 글자 단위로 잘라야 합니다. 그래서 두 글자씩 자르는 ngram 파서를 붙였습니다.

## 검색할 글자를 한 칸에 모았습니다

FULLTEXT 인덱스는 한 표의 칸에만 걸 수 있습니다. 그런데 검색 대상은 장소 표의 이름과 분류 코드, 그리고 다른 표에 있는 분류 이름과 짧은 설명이었습니다. 그래서 이 글자들을 장소 표의 `search_text` 칸 하나에 미리 모았습니다. 요청마다 다른 표를 뒤지던 비용을 저장할 때로 옮긴 셈입니다.

```sql
UPDATE places p
LEFT JOIN place_trait_snapshots s ON s.cat3 = p.cat3
SET p.search_text = TRIM(CONCAT_WS(' ',
    NULLIF(TRIM(p.title), ''),
    -- (줄임) cat1, cat2, cat3
    NULLIF(TRIM(s.cat3name), ''),
    NULLIF(TRIM(s.short_desc1), ''),
    NULLIF(TRIM(s.short_desc2), '')
));

CREATE FULLTEXT INDEX ft_places_search_text
  ON places (search_text) WITH PARSER ngram;
```

분류 표를 다시 만들 때마다 이 UPDATE도 함께 돌게 했습니다. 분류 이름이 바뀌면 검색 글자도 따라 바뀌어야 하기 때문입니다.

검색 쿼리는 Criteria에서 네이티브 SQL로 바꿨습니다. `MATCH ... AGAINST`와 BOOLEAN MODE를 직접 써야 했기 때문입니다. 분류 이름과 설명은 서브쿼리 대신 LEFT JOIN으로 붙였습니다. FK는 여전히 없지만, 분류 표는 cat3가 기본 키라서 붙여도 장소 행이 늘지 않습니다.

```java
StringBuilder from = new StringBuilder("""
    FROM places p
    LEFT JOIN place_trait_snapshots s ON s.cat3 = p.cat3
    WHERE 1=1
    """);

if (keyword != null) {
    from.append("\n  AND MATCH(p.search_text) AGAINST (:keyword IN BOOLEAN MODE)");
    params.put("keyword", keyword);
}
// (줄임) 장소 유형, 분류, 감정 분류 조건
String countSql = "SELECT COUNT(*) " + from;
```

목록과 count는 같은 FROM을 나눠 씁니다. 검색어는 이름 붙은 파라미터로 넘깁니다. BOOLEAN MODE에서 연산자로 읽히는 더하기, 빼기, 별표 같은 문자는 미리 지워서, 사용자가 넣은 글자가 검색 명령이 되지 않게 했습니다.

검색 어댑터는 2025년 9월부터 인터페이스 뒤에 떼어 둔 상태였습니다. 그래서 이번에 바뀐 곳은 어댑터와 저장 쪽 코드였고, 검색 쪽 컨트롤러와 서비스는 건드리지 않았습니다.

## DB에 올리며 걸린 것들

`search_text` 칸을 추가하려 하자 이미 있는 칸이라는 오류가 났습니다. 앱이나 테스트를 띄울 때 Hibernate의 ddl-auto(엔티티를 보고 표를 자동으로 고치는 설정)가 칸을 먼저 만들어 둔 것이었습니다. 그 칸은 크기가 작아서 채우는 도중 "Data too long" 오류가 났고, LONGTEXT로 바꾼 뒤 다시 채웠습니다.

FULLTEXT 인덱스를 처음 만들 때는 InnoDB가 내부 칸(FTS_DOC_ID)을 더하느라 표를 다시 만든다는 경고가 떴습니다. 실패가 아니라 정상 생성이었습니다. 다만 운영 중인 표라면 다시 만드는 동안 그 표에 쓰기가 막힙니다.

검색 경우 여섯 개를 실제 MySQL에 보내 SQL 로그를 찍는 테스트도 만들었습니다. 처음 돌렸을 때 키워드가 들어간 두 경우가 "Can't find FULLTEXT index matching the column list"로 실패했습니다. 코드가 아니라 인덱스를 아직 만들지 않은 DB가 원인이었습니다. 인덱스를 만든 뒤에는 DB에서 `MATCH ... AGAINST` 쿼리가 실행되는 것을 확인했습니다.

## 실행 계획으로 확인한 것과 못 한 것

바꾼 뒤 목록 쿼리의 실행 계획입니다.

```text
Limit: 20
  -> Sort row IDs: p.contentid DESC
      -> Filter: (match p.search_text against ('카페' in boolean mode))
          -> Full-text index search on p using ft_places_search_text
```

이제 후보는 FULLTEXT 인덱스에서 바로 나옵니다. 대신 후보 전부를 contentid 순으로 정렬한 뒤 20건을 자릅니다. 후보가 많은 검색어일수록 이 정렬이 커집니다.

count 쿼리의 실행 계획은 `Rows fetched before execution` 한 줄이었습니다. 실행 단계에 들어가기 전에 건수가 정해졌다는 뜻이고, 표 전체를 읽는 스캔과 행마다 도는 서브쿼리가 사라졌습니다.

확인하지 못한 것도 있습니다. 문서에 남긴 count 계획을 뽑은 SQL이 지금 코드처럼 LEFT JOIN을 단 쿼리였는지는 기록이 없습니다. 시간도 같은 쿼리를 같은 조건에서 전후로 재지 못했습니다. 변경 전 count와 변경 후 목록을 따로 잰 숫자가 있을 뿐이라, 둘을 나란히 놓고 몇 배 빨라졌다고 말하지 않습니다. MySQL 버전이나 반복 횟수 같은 측정 조건도 남기지 않았습니다.

테스트도 한계가 있습니다. 앞의 테스트는 SQL 로그를 보려고 만든 것이라 응답 코드가 200인지만 봅니다. 결과가 옛 LIKE 때와 일치하는지, 실행 계획이 FULLTEXT를 타는지는 지키지 않습니다. 지금 저장소의 기본 테스트 설정은 메모리에서 도는 H2 DB라서, 키워드가 들어간 두 경우는 아예 건너뜁니다.

## 빨라진 대신 검색 결과가 달라졌습니다

FULLTEXT는 LIKE의 빠른 판이 아닙니다. 찾는 방식이 달라서 결과도 달라집니다.

- 한 글자 검색어는 두 글자 조각을 만들지 못해 LIKE와 결과가 다릅니다.
- "서울 카페"처럼 두 단어를 넣으면, 연산자가 없는 BOOLEAN MODE에서는 둘 중 하나만 있어도 걸립니다. 더하기를 지우기 때문에 사용자가 둘 다 있는 곳만 찾을 방법도 없습니다.
- 짧은 설명까지 모았기 때문에 검색 범위가 예전보다 넓어졌습니다.
- 결과 순서는 관련도가 아니라 contentid 순입니다. MATCH는 거르는 데만 쓰고 정렬에는 쓰지 않았습니다.

`search_text`를 만드는 공식이 두 곳에 있다는 빈틈도 남았습니다. 엔티티를 저장할 때는 이름과 분류 코드만 넣고, 분류 표를 다시 만들 때는 분류 이름과 설명까지 넣습니다. 엔티티로 장소를 다시 저장하면 짧은 공식으로 덮입니다. 지금은 엔티티로 저장하는 수집 경로를 부르는 곳이 없어서 드러나지 않았을 뿐입니다.

탐색 화면의 테마 목록은 처음부터 커서 방식이라 count를 세지 않습니다. 한 건을 더 읽어 다음 묶음이 있는지만 알려 줍니다. 검색 화면이 전체 건수를 꼭 보여 줄 필요가 없다면, 검색도 같은 방식으로 count를 없애는 길이 남아 있습니다. 이 일은 하지 않았고, 서버는 지금 운영하지 않습니다.

## 목록 한 줄보다 요청 하나가 하는 일 전체를 봐야 했습니다

목록 쿼리 하나만 떼어 재면 옛 방식이 더 빨라 보일 수도 있었습니다. 요청 하나가 보내는 SQL을 모두 열어 보고 나서야 비용이 count에 있다는 것이 보였습니다.

그리고 바꾼 뒤에는 무엇이 빨라졌는지만큼 무엇이 달라졌는지를 적어야 했습니다. 인덱스는 속도만이 아니라 검색이 무엇을 찾는지도 바꿉니다.

---

이 글의 코드는 [HeatTrip 서버 저장소](https://github.com/sanghyunbang/Heat_Trip_Spring_Boot_BE)의 커밋 `0a72056`(2026년 3월 검색 변경)과 그 앞 커밋에서 가져왔습니다. 실행 계획과 적용 기록은 같은 저장소의 `docs/database/sql-query-optimization-search/` 문서에 있습니다. 포트폴리오 요약은 [HeatTrip 프로젝트 페이지](/projects/heat-trip#star-search)에 있습니다.
