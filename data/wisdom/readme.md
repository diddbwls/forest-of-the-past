# 지혜의 책

[카드 데이터](cards.json)에는 고대 이집트 164개, 중국 42개, 인도 22개, 로마 20개, 그리스 철학 12개를 담았다. 모두 11개 작품에서 고른 260개 대목이다. 고대의 모든 구전 속담을 망라한 수치로 해석할 수 없다. 짧은 격언 외에 교훈문, 문답과 철학서 일부도 포함한다.

## 작품별 출전과 수록량

작품명은 각 전자판의 첫 번째 채택 구절을 가리킨다. 모든 카드에 개별 링크를 넣었다. 연결된 본문이나 번역본이 실재한다는 사실과 역사적 인물이 직접 쓴 문장인지 여부는 구분한다.

| 문화권 | 작품 | 사본·전승 | 판본 | 카드 |
|---|---|---|---|---:|
| 고대 이집트 | [프타호테프의 가르침](https://github.com/simondschweitzer/aed-tei/blob/462c722e0323e05641aea2eee8cdf1e27303d939/files/DKAFDVSXYFADJDS3Z3AOISAP4U_st.xml#L163) | 프리스 파피루스 | 독일어 판본 | 52 |
| 고대 이집트 | [아메네모페의 가르침](https://github.com/simondschweitzer/aed-tei/blob/462c722e0323e05641aea2eee8cdf1e27303d939/files/5JO44VJZERAB3HQUHMFSMNXH6I_st.xml#L184-L185) | 대영박물관 파피루스 EA 10474 | 독일어 판본 | 70 |
| 고대 이집트 | [아니의 가르침](https://github.com/simondschweitzer/aed-tei/blob/462c722e0323e05641aea2eee8cdf1e27303d939/files/PPIUFRFOXZBOXHEUKTWUNM4UYA_st.xml#L201-L202) | 불라크 파피루스 4 앞면 | 독일어 판본 | 22 |
| 고대 이집트 | [메리카레를 위한 가르침](https://github.com/simondschweitzer/aed-tei/blob/462c722e0323e05641aea2eee8cdf1e27303d939/files/YZSISQLOINELTMJDPXQ45O5IUU_st.xml#L196) | 상트페테르부르크 파피루스 1116 A 뒷면 | 독일어 판본 | 12 |
| 고대 이집트 | [카겜니를 위한 가르침](https://github.com/simondschweitzer/aed-tei/blob/462c722e0323e05641aea2eee8cdf1e27303d939/files/KI7QRD7K55C6PJRUN5AFW6OFLI_st.xml#L126-L127) | 프리스 파피루스 1–2열 | 독일어 판본 | 6 |
| 고대 이집트 | [케티의 가르침](https://github.com/simondschweitzer/aed-tei/blob/462c722e0323e05641aea2eee8cdf1e27303d939/files/L4M2NZM2YZAZRBIKQQBAVX743U_st.xml#L279-L280) | 살리에 파피루스 2 · EA 10182 | 독일어 판본 | 2 |
| 고대 중국 | [논어](https://www.gutenberg.org/cache/epub/23839/pg23839-images.html#id00003) | 공자와 제자들의 문답 | 한문 원문 | 24 |
| 고대 중국 | [도덕경](https://www.gutenberg.org/cache/epub/7337/pg7337-images.html#id00006) | 노자 전승 | 한문 원문 | 18 |
| 고대 인도 | [법구경](https://suttacentral.net/dhp1-20/pli/ms#5:1) | 팔리어 전승 · 담마파다 | 팔리어 원문 | 22 |
| 고대 로마 | [격언집](https://www.thelatinlibrary.com/syrus.html#:~:text=Ab%20alio%20expectes%2C%20alteri%20quod%20feceris.) | 푸블릴리우스 시루스 전승 | 라틴어 원문 | 20 |
| 그리스 철학 | [엥케이리디온](https://www.gutenberg.org/cache/epub/45109/pg45109-images.html#:~:text=There%20are%20things%20which%20are%20within%20our%20power%2C%20and%20there%20are%20things%20which%20are%20beyond%20our%20power.) | 에픽테토스 · 아리아노스 편 | 영어 번역본 | 12 |

## 선별과 번역

- 기존 이집트 카드 122개의 식별자와 번역을 보존했다. 새 카드 138개를 추가했다. 독립적으로 읽을 수 있는 문장이나 문맥상 연결되는 짧은 대목을 골랐다. 한국어 번역과 오늘의 해석은 각각 AI가 작성한 초안이며 전문가 감수 전이다. 원문이 전하는 시대적 규범을 현대 독자에게 그대로 적용하지 않는다.
- 이집트 문헌은 Peter Dils 편집, Simon D. Schweitzer 변환 [AED-TEI](https://github.com/simondschweitzer/aed-tei/tree/462c722e0323e05641aea2eee8cdf1e27303d939) 독일어판에서 중역했다. [공개 기록](https://zenodo.org/records/3580939)과 [문헌명 대조표](https://github.com/simondschweitzer/aed-tei/blob/462c722e0323e05641aea2eee8cdf1e27303d939/concordance_name_text_id.csv)를 참고했다. 사본과 문장이 연결된 XML을 대조하고 행 위치와 전자를 붙였다. 164개 카드의 독일어 217문장과 참조 ID를 원자료의 해당 행과 비교했다. 공백과 줄바꿈 차이는 무시했다. 31개 카드에 상형문자를 수록했다. 새 네 작품에는 이집트어 전자만 실었다.
- 『논어』와 『도덕경』은 Project Gutenberg의 한문을 발췌해 한국어로 옮겼다. 해당 전자판의 문단 링크와 장 번호를 사용했다. 『논어』의 장 번호는 다른 판본과 다를 수 있다. 『논어』에는 제자들의 발언도 있다. 공자의 직접 발언으로 일괄 귀속할 수 없다.
- 『법구경』은 [SuttaCentral의 팔리어 전자판](https://github.com/suttacentral/bilara-data/tree/published/root/pli/ms/sutta/kn/dhp)에서 게송을 골랐다. 각 게송의 제목을 제외하고 구절 ID 순으로 연결했다. 링크가 해당 장 첫머리를 열면 카드에 적힌 게송 번호로 찾을 수 있다.
- 푸블릴리우스 시루스 전승의 『격언집』은 [The Latin Library](https://www.thelatinlibrary.com/syrus.html)의 라틴어에서 옮겼다. 판본에 일련번호가 없어 라틴어 첫 세 단어와 본문 검색 링크를 썼다. 개별 구절의 저자 귀속이나 성립 연대까지 확정하지 않았다.
- 『엥케이리디온』은 [Thomas W. Higginson 영역본](https://www.gutenberg.org/ebooks/45109)에서 일부 문장을 골라 한국어로 옮겼다. 그리스어 원문과 직접 대조하지 않았다. 그리스 철학은 전통에 따른 분류이며 에픽테토스의 활동기는 로마 제국 시대다. 라틴어와 영어 판본은 브라우저에서 본문 강조 링크를 지원하지 않으면 원문 일부를 복사해 페이지에서 검색할 수 있다.

## 데이터와 검증

- id는 책갈피에 쓰는 고정 식별자다. P·A는 기존 판본의 문장 순번, N·M·K·H는 각각 아니·메리카레·카겜니·케티 판본의 시작 XML 행이다. L·D는 전자판의 문단 ID, B는 게송 번호, R은 수집 당시 HTML의 행, E는 장 번호를 쓴다.
- region, work, witness, location, source, credit은 표시할 문화권, 작품명, 사본 또는 전승, 위치, 출처와 편집 정보를 담는다. language와 edition은 original 필드의 언어와 판본이다. 독일어와 영어는 번역본이다. 이집트어의 transliteration과 hieroglyphs는 읽을 수 있도록 단순화한 표기로 사본의 필체나 행 배치를 재현하지 않는다.
- text는 한국어 번역이다. topic과 interpretation은 현대 독자를 위해 작성한 주제와 해석이다. 35개 주제가 있으며 한국어 번역과 해석 각각에서 완전히 같은 문장은 없다. 가까운 의미의 구절은 함께 수록했다.
- 저장소 루트에서 npm test로 필수 항목, 중복, 판본별 링크 형식과 ID를 확인한다. 자동 테스트는 번역의 정확성을 판정하지 않는다. 책은 저장된 데이터를 사용하며 직전 12개 카드를 제외한 나머지 중 한 장을 무작위로 고른다. 고민 내용은 받지 않는다.

## 기존 이집트 두 작품의 추출 기록

| 작품 | 원자료 문장 | 채택한 문장 | 카드 | 상형문자 수록 카드 |
| --- | ---: | ---: | ---: | ---: |
| 프타호테프의 가르침 | 413 | 74 | 52 | 31 |
| 아메네모페의 가르침 | 366 | 87 | 70 | 0 |
| 합계 | 779 | 161 | 122 | 31 |

- 카드마다 주제 하나를 편집자가 배정했다. 공정·말·관계가 각 16개, 갈등 12개, 책임 11개, 마음·나눔이 각 8개, 경청·욕심이 각 7개, 배움 6개, 겸손 5개, 선택·기억이 각 4개, 쉼 2개다. 이는 현대 독자를 위해 고른 표본의 분포다.
- 공백을 포함한 한국어 번역은 8~91자이며 중앙값은 35자다. 현대 해석은 22~54자이며 중앙값은 39자다. 문장 식별자 중복과 한국어 번역·해석의 완전 일치 중복은 각각 0건이다.
- AED-TEI의 이 아메네모페 판본은 상형문자 필드가 비어 있다. 프타호테프에서도 부호 누락, 판독 표시 또는 본문 보충 표시가 있는 문장을 포함한 카드는 상형문자를 생략했다. 글자가 없는 카드에 임의의 고대 문자를 채워 넣지 않았다.

판본별 기본 XML의 문장 ID와 번역 파일의 corresp를 연결한 기존 추출 자료에서 시작했다. 두 독일어 XML을 다시 받아 779개 항목의 링크 행, 참조 ID, 큰따옴표 엔티티를 해제한 본문이 일치하는지 검사했다. 문맥이 이어지는 대목은 인접한 문장을 묶고 장 제목, 단편만으로 의미를 알기 어려운 절, 반복되는 구절 등을 덜어 냈다. 161개 선택 문장은 한 카드에만 속한다.

번역과 현대적 해석은 AI가 작성했으며 이집트학 전문가의 감수를 받지 않았다. 대명사의 대상을 드러내거나 표현을 자연스럽게 바꾼 곳이 있다. 편집자의 여러 독법 중 하나를 택한 예로 P037의 녹색 돌, A050의 과수원, A136의 강 어귀, A354의 뱃삯이 있다. 판독과 번역에 관한 유보는 카드의 독일어 번역과 연결한 XML에서 확인할 수 있다. 고대의 위계, 종교, 가족관을 오늘날의 규범으로 일반화하지 않는다.

## 이용 조건

이집트 문헌의 추출·연결·평문화·번역·현대적 각색은 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)을 따른다. 이 프로젝트가 작성한 다른 한국어 번역과 해석도 같은 조건으로 제공한다. 재배포 시 출전과 기여자, 변경 사항, 라이선스를 표시하고 개작한 자료에는 같은 조건을 적용한다. 외부 원전과 전자판은 해당 출처의 조건을 확인한다.
