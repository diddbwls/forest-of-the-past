# 과거의 숲 인물 데이터 탐색 (EDA)

시대별 JSON 11개에 35명을 담았다. 역사 인물 32명, 교훈문학 화자 2명, 문학 인물 1명이다. 인물 근거는 86건이며 중복을 제외한 URL은 73개다. 같은 기록의 원문과 해설, 서로 다른 페이지가 있을 수 있어 URL 수가 독립 사료 수를 뜻하지 않는다.

## 시대와 지역

| 자료 | 지역 | 시대 | 인원 | 인물 근거 |
|---|---|---|---:|---:|
| [01-old-kingdom.json](01-old-kingdom.json) | 이집트 | 고왕국 | 4 | 12 |
| [02-middle-kingdom.json](02-middle-kingdom.json) | 이집트 | 중왕국 | 2 | 6 |
| [03-new-kingdom.json](03-new-kingdom.json) | 이집트 | 신왕국 | 7 | 18 |
| [04-late-period.json](04-late-period.json) | 이집트 | 후기 왕조 | 1 | 4 |
| [05-ptolemaic.json](05-ptolemaic.json) | 이집트 | 프톨레마이오스 왕조 | 1 | 3 |
| [06-spring-autumn.json](06-spring-autumn.json) | 동양 | 춘추 시대 | 4 | 8 |
| [07-warring-states.json](07-warring-states.json) | 동양 | 전국 시대 | 3 | 8 |
| [08-qin.json](08-qin.json) | 동양 | 진나라 | 2 | 4 |
| [09-western-han.json](09-western-han.json) | 동양 | 전한 | 1 | 2 |
| [10-greece-macedon.json](10-greece-macedon.json) | 서양 | 고전기 그리스, 마케도니아 왕국 | 5 | 10 |
| [11-rome.json](11-rome.json) | 서양 | 로마 공화정 후기, 로마 공화정 말기·제정 초기 | 5 | 11 |

지역별 표본은 이집트 15명, 동양 10명, 서양 10명이다. 동양은 고대 중국, 서양은 그리스와 마케도니아 및 로마를 포함한다. 왕실, 관리와 사상가의 기록에 치우쳐 있다. 이 분포는 당시 인구나 현대의 인기 순위를 대표하지 않는다.

year는 정렬용 대표 연도다. 기원전은 음수로 입력했다. 생년, 즉위, 활동, 작품 또는 사본의 시기를 섞어 쓰므로 화면에는 불확실성을 포함한 years를 표시한다. dating은 추정 근거와 이견을 설명한다. 프타호테프는 [UCL의 작품 해설](https://www.ucl.ac.uk/museums-static/digitalegypt/literature/ptahhotep.html)에 따라 중왕국 문학으로, 아메네모페는 [런던 사본 EA 10474](https://thesaurus-linguae-aegyptiae.de/text/5JO44VJZERAB3HQUHMFSMNXH6I?lang=de)의 추정 연대로 분류했다. 이를 두 사람의 생몰년으로 해석할 수 없다.

## 상담 방식과 근거

상담 주제는 편집자가 각 인물에 3개씩 부여했다. 고유 표기는 40종이다. 많이 등장하는 표기 8개는 관계 10회, 일 9회, 갈등 8회, 시작 6회, 리더십 6회, 조언 5회, 선택 4회, 이직 4회다. 비슷한 낱말을 통합하지 않았다.

각 JSON의 evidence[].detail에는 기록을 한국어로 요약해 두었다. lens는 창작한 상담 방향, interpretation은 그 발상에 이른 이유다. personality(상담 성격), greeting(첫인사), introduction(기록을 바탕으로 쓴 자기소개), outlook(성격과 소신을 드러내는 말), invitation(고민을 묻는 말), voice(응답 지침) 및 초상은 창작물이다. 실제 발언이나 심리검사 결과로 사용할 수 없다. limits에는 사료만으로 단정하기 어려운 지점을 적었다.

인물 35명의 자료에 상담 예시(evidence[].counselExample) 64개를 덧붙였다. 본문과 대조한 기록을 바탕으로 각 인물이 자신의 경험이나 사상에 빗대어 고민에 답하는 장면을 상상해 쓴 대사다. 실제 발언을 인용한 대목은 없다.

각 근거의 review를 집계하면 본문 대조 85건, 부분 대조 1건이다. 본문 대조는 연결한 자료의 해당 대목이 요약을 뒷받침한다는 뜻이다. 번역본, 소장품 해설, 연대표와 백과사전을 포함한다. 고대인의 성격이나 실제 발언을 보증하지 않는다. 상담 요청의 evidence에는 본문 대조 항목만 포함한다. 대표 연대는 별도 필드로 전달한다.

인물별 검토표에서 기록과 창작을 나란히 볼 수 있다. [이집트](audit-egypt.md) · [고대 중국](audit-east.md) · [그리스·마케도니아와 로마](audit-west.md)

| 인물과 근거 예시 | 표시 연대 | 창작한 상담 방향 |
|---|---|---|
| [임호테프](https://egyptianmuseumcairo.eg/artefacts/statuette-of-imhotep-seated/) | 기원전 27세기경 활동 | 첫 단계를 작게 만들기 |
| [조세르](https://egymonuments.gov.eg/en/monuments/the-step-pyramid-complex-of-djoser) | 기원전 27세기경 재위 | 오래 남길 일 고르기 |
| [하르쿠프](https://etana.org/sites/default/files/coretexts/14896.pdf#page=190) | 기원전 23세기경 활동 | 낯선 길을 떠날 준비 |
| [페피 2세](https://www.ucl.ac.uk/museums-static/digitalegypt/chronology/kingpepyII.html) | 기원전 23~22세기경 재위 | 도움을 청하는 말 찾기 |
| [프타호테프](https://www.ucl.ac.uk/museums-static/digitalegypt/literature/ptahhotep.html) | 기원전 20~19세기경 작품 추정 | 누구의 말에 귀 기울일까 |
| [시누헤](https://www.ucl.ac.uk/museums-static/digitalegypt/literature/sanehat/index.html) | 기원전 1850년경 작품 추정 | 떠나온 곳과 돌아갈 곳 |
| [투트모세 3세](https://www.metmuseum.org/art/collection/search/549717) | 기원전 1479~1425년경 재위 | 함께 맡은 일의 경계 정하기 |
| [하트셉수트](https://www.metmuseum.org/art/collection/search/544849) | 기원전 1473~1458년경 재위 | 역할 안에서 나답게 서기 |
| [아크나톤](https://www.ucl.ac.uk/museums-static/digitalegypt/amarna/boundary.html) | 기원전 1353~1336년경 재위 | 다른 길을 실험하기 |
| [네페르티티](https://www.smb.museum/en/museums-institutions/aegyptisches-museum-und-papyrussammlung/collection-research/bust-of-nefertiti/the-queen/) | 기원전 14세기경 활동 | 함께한 일에서 내 몫 말하기 |
| [투탕카멘](https://www.metmuseum.org/perspectives/tutankhamuns-world) | 기원전 1336~1327년경 재위 | 결정을 바꿔도 되는 이유 찾기 |
| [람세스 2세](https://digitallibrary.un.org/record/3813098/files/HQ_245_Rev_1.pdf#page=2) | 기원전 1279~1213년경 재위 | 싸움 뒤의 약속 정하기 |
| [네페르타리](https://laman.hittites.org/fragment/6065/) | 기원전 13세기경 활동 | 마음을 전할 첫 문장 |
| [아메네모페](https://github.com/simondschweitzer/aed-tei/blob/462c722e0323e05641aea2eee8cdf1e27303d939/files/5JO44VJZERAB3HQUHMFSMNXH6I_st.xml#L504-L506) | 기원전 7세기경 사본 추정 | 내일 걱정을 잠시 내려놓기 |
| [공자](https://plato.stanford.edu/entries/confucius/) | 기원전 551~479년경 | 망설임과 성급함 구별하기 |
| [자로](https://zh.wikisource.org/wiki/%E5%8F%B2%E8%A8%98/%E5%8D%B7067) | 기원전 542년경 출생 추정 | 움직이기 전 멈출 선 정하기 |
| [안회](https://zh.wikisource.org/wiki/%E5%8F%B2%E8%A8%98/%E5%8D%B7067) | 기원전 521년경 출생 추정 | 감정을 엉뚱한 곳에 쏟지 않기 |
| [자공](https://zh.wikisource.org/wiki/%E5%8F%B2%E8%A8%98/%E5%8D%B7067) | 기원전 520년경 출생 추정 | 서로 바꿔 들어도 괜찮은 말 찾기 |
| [소크라테스](https://plato.stanford.edu/entries/socrates/) | 기원전 469–399년 | 확신 속에 숨은 전제 찾기 |
| [크세노폰](https://iep.utm.edu/xenophon/) | 기원전 약 430–354년 | 결정과 실행을 따로 묻기 |
| [플라톤](https://plato.stanford.edu/entries/plato/) | 기원전 약 429–347년 | 한 장면을 다른 자리에서 보기 |
| [아리스토텔레스](https://plato.stanford.edu/entries/aristotle/) | 기원전 384–322년 | 되고 싶은 모습을 습관으로 옮기기 |
| [맹자](https://plato.stanford.edu/entries/mencius/) | 기원전 372~289년경 | 마음이 먼저 움직인 순간 찾기 |
| [알렉산드로스](https://www.livius.org/articles/person/alexander-the-great/) | 기원전 356–323년 | 도전을 막는 환경 바꿔 보기 |
| [순자](https://plato.stanford.edu/entries/xunzi/) | 기원전 310년경 출생 | 다시 시작하기 쉬운 환경 만들기 |
| [한비자](https://zh.wikisource.org/wiki/%E5%8F%B2%E8%A8%98/%E5%8D%B7063) | 기원전 280년경~233년 | 설득이 어긋난 이유 살피기 |
| [이사](https://zh.wikisource.org/wiki/%E5%8F%B2%E8%A8%98/%E5%8D%B7087) | 기원전 280년경~208년 | 편견에 맞설 구체적인 사례 찾기 |
| [진시황](https://zh.wikisource.org/wiki/%E5%8F%B2%E8%A8%98/%E5%8D%B7006) | 기원전 259~210년 | 함께 쓸 기준 정하기 |
| [사마천](https://zh.wikisource.org/wiki/%E5%8F%B2%E8%A8%98/%E5%8D%B7130) | 기원전 145년경 출생 추정 | 한 사건으로 삶 전체를 판단하지 않기 |
| [키케로](https://iep.utm.edu/cicero/) | 기원전 106–43년 | 반대쪽에서도 설득력 있게 말해 보기 |
| [카이사르](https://www.livius.org/articles/person/caesar/) | 기원전 100–44년 | 되돌리기 어려운 결정 앞에 서기 |
| [안토니우스](https://www.livius.org/articles/person/mark-antony/) | 기원전 83–30년 | 주변의 조언과 내 판단 구분하기 |
| [옥타비아](https://www.livius.org/articles/person/octavia-minor/) | 기원전 69–11년 또는 10년 | 중재하는 사람의 경계 지키기 |
| [아우구스투스](https://www.livius.org/articles/person/augustus/) | 기원전 63년–서기 14년 | 직함과 책임 사이의 간격 살피기 |
| [클레오파트라 7세](https://lexundria.com/plut_ant/27/prr) | 기원전 51~30년 재위 | 서로 다르게 들은 말 풀기 |

## 인물 관계도

인물 35명 중 32명에 대해 35개 관계를 표시한다. 프타호테프, 시누헤, 아메네모페의 경우 이 목록에서 근거를 확보한 연결이 없다. 관계 기록의 서로 다른 URL은 24개다. 연결 수 상위 인물은 안토니우스 5건, 아우구스투스 5건, 공자 4건, 키케로 4건, 카이사르 4건이다. 자료 선택에 따른 수치다.

관계명과 연결 근거를 함께 읽는다. 실선은 구체적 인물 관계를 나타내며 전승도 포함한다. 점선은 저술·정책·사상 간의 연결로 당사자의 만남을 전제하지 않는다. 예컨대 플라톤과 키케로는 대화편의 영향을 통해 이어진다. from과 to는 기록 편집 순서이며 전부 상하 관계를 의미하지 않는다.

### [east.json](../relations/east.json) · 12건

- 공자 · 안회 · [스승과 제자](https://zh.wikisource.org/wiki/%E8%AB%96%E8%AA%9E/%E9%9B%8D%E4%B9%9F%E7%AC%AC%E5%85%AD) — 공자는 배움을 좋아한 제자로 안회를 들었다.
- 공자 · 자로 · [스승과 제자](https://zh.wikisource.org/wiki/%E8%AB%96%E8%AA%9E/%E5%85%88%E9%80%B2%E7%AC%AC%E5%8D%81%E4%B8%80) — 자로가 곧바로 행동할지 묻자 스승 공자가 먼저 상의해 보라며 속도를 늦춰 준다.
- 공자 · 자공 · [스승과 제자](https://zh.wikisource.org/wiki/%E8%AB%96%E8%AA%9E/%E8%A1%9E%E9%9D%88%E5%85%AC%E7%AC%AC%E5%8D%81%E4%BA%94) — 자공이 평생 실천할 한마디를 묻고 공자가 대답하는 문답이 전한다.
- 자공 · 안회 · [같은 문하](https://zh.wikisource.org/wiki/%E5%8F%B2%E8%A8%98/%E5%8D%B7067) — 공자가 자공에게 안회와 자신을 견줘 보라고 묻자 자공은 안회의 이해력을 높이 평가한다.
- 공자 · 맹자 · [사상 계승](https://plato.stanford.edu/entries/mencius/) — 후대의 맹자가 공자를 따랐다. 두 사람은 활동 시기가 다르다.
- 맹자 · 순자 · [학설 비판](https://plato.stanford.edu/entries/xunzi/) — 순자는 「성악」에서 맹자의 인간 본성론을 비판했다. 서로 마주 앉아 벌인 논쟁으로 볼 근거는 없다.
- 순자 · 한비자 · [사제 전승](https://zh.wikisource.org/wiki/%E5%8F%B2%E8%A8%98/%E5%8D%B7063) — 『사기』에 한비가 이사와 함께 순경에게 배웠다고 전한다. 순경은 순자를 이른다.
- 순자 · 이사 · [사제 전승](https://zh.wikisource.org/wiki/%E5%8F%B2%E8%A8%98/%E5%8D%B7087) — 「이사열전」은 이사가 진으로 떠나기 전 순경에게 제왕의 통치술을 배웠다고 적는다.
- 한비자 · 이사 · [동문과 경쟁](https://zh.wikisource.org/wiki/%E5%8F%B2%E8%A8%98/%E5%8D%B7063) — 『사기』는 두 사람이 순자에게 함께 배웠으며 이후 이사가 진왕 앞에서 한비를 비방했다고 서술한다.
- 한비자 · 진시황 · [사신과 진왕](https://zh.wikisource.org/wiki/%E5%8F%B2%E8%A8%98/%E5%8D%B7063) — 한비는 한나라의 사신으로 진에 갔다. 『사기』는 당시 진왕이 한비의 글을 읽고 그를 만나고 싶어 했다고 전한다.
- 이사 · 진시황 · [승상과 황제](https://zh.wikisource.org/wiki/%E5%8F%B2%E8%A8%98/%E5%8D%B7087) — 진왕은 이사의 상소를 받아 외국 출신 인재를 내쫓는 명령을 거뒀다. 이사는 후에 승상이 되었다.
- 사마천 · 진시황 · [후대의 기록](https://pages.ucsd.edu/~dkjordan/chin/Symaa/Symaa.html) — 사마천은 진시황의 통치와 진의 몰락을 『사기』에 기록했다. 두 사람은 같은 시대에 살지 않았다.

### [egypt.json](../relations/egypt.json) · 7건

- 조세르 · 임호테프 · [왕과 조언자](https://www.metmuseum.org/art/collection/search/552441) — 임호테프는 조세르의 조언자였다. 사카라 계단 피라미드의 설계도 그에게 귀속된다.
- 페피 2세 · 하르쿠프 · [왕실 서신](https://etana.org/sites/default/files/coretexts/14896.pdf#page=191) — 페피 2세가 하르쿠프의 원정 보고에 보낸 답장이 하르쿠프의 무덤에 새겨졌다.
- 하트셉수트 · 투트모세 3세 · [공동 통치](https://www.metmuseum.org/art/collection/search/549717) — 하트셉수트와 조카이자 의붓아들인 투트모세 3세는 일정 기간 함께 왕으로 통치했다.
- 아크나톤 · 네페르티티 · [왕과 왕비](https://www.smb.museum/en/museums-institutions/aegyptisches-museum-und-papyrussammlung/collection-research/bust-of-nefertiti/the-queen/) — 네페르티티는 아크나톤의 왕비였다. 아마르나 출토 제단에는 두 사람과 세 딸이 함께 등장한다.
- 아크나톤 · 투탕카멘 · [정책 전환](https://www.metmuseum.org/perspectives/tutankhamuns-world) — 아크나톤이 아텐 숭배를 중심에 놓은 뒤, 투탕카멘 치세에 아문라와 여러 신에 대한 제의가 다시 지원받았다. 두 통치기의 정책을 잇는 선이다.
- 네페르티티 · 투탕카멘 · [장모와 사위](https://www.smb.museum/en/museums-institutions/aegyptisches-museum-und-papyrussammlung/collection-research/bust-of-nefertiti/the-queen/) — 베를린 이집트 박물관은 네페르티티와 아크나톤의 셋째 딸 안케센파아텐이 훗날 투탕카멘의 왕비가 됐다고 설명한다.
- 람세스 2세 · 네페르타리 · [왕과 왕비](https://egymonuments.gov.eg/en/archaeological-sites/abu-simbel) — 람세스 2세의 왕비 네페르타리는 아부 심벨 소신전 정면에 왕과 같은 크기의 거상으로 나타난다.

### [west.json](../relations/west.json) · 16건

- 소크라테스 · 크세노폰 · [조언과 기록](https://www.gutenberg.org/files/1170/1170-h/1170-h.htm) — 크세노폰은 원정에 참가할지 아테네의 소크라테스에게 조언을 구했다고 회고했다.
- 소크라테스 · 플라톤 · [교유와 기록](https://plato.stanford.edu/entries/socrates/) — 플라톤은 소크라테스 말년에 그와 교유하고 여러 대화편에 그를 등장시켰다.
- 플라톤 · 아리스토텔레스 · [스승과 제자](https://plato.stanford.edu/entries/aristotle/) — 아리스토텔레스는 약 열일곱 살에 플라톤의 아카데메이아에 들어가 플라톤이 죽을 때까지 머물렀다.
- 아리스토텔레스 · 알렉산드로스 · [왕자 교육](https://plato.stanford.edu/entries/aristotle/) — 아리스토텔레스는 필리포스의 요청으로 왕자 알렉산드로스의 교육을 맡았다. 얼마나 큰 영향을 끼쳤는지는 분명하지 않다.
- 플라톤 · 키케로 · [대화편의 영향](https://plato.stanford.edu/entries/cicero/) — 키케로의 철학 대화편 형식에는 플라톤의 영향이 있다. 수백 년에 걸친 문헌의 영향이며 두 사람이 만난 것은 아니다.
- 키케로 · 카이사르 · [내전과 사면](https://iep.utm.edu/cicero/) — 키케로는 내전에서 폼페이우스 편에 섰고 승리한 카이사르에게 사면받아 로마로 돌아갔다.
- 키케로 · 안토니우스 · [정치적 대립](https://iep.utm.edu/cicero/) — 키케로는 필리피카 연설문에서 안토니우스를 비판했다.
- 키케로 · 아우구스투스 · [한시적 지지](https://iep.utm.edu/cicero/) — 키케로는 안토니우스에 맞서기 위해 원로원이 젊은 옥타비아누스, 훗날의 아우구스투스를 지원해야 한다고 주장했다.
- 카이사르 · 안토니우스 · [군사적 협력](https://www.livius.org/articles/person/mark-antony/) — 안토니우스는 내전 중 디라키움에서 카이사르에게 병력을 지원했다.
- 카이사르 · 아우구스투스 · [입양](https://www.livius.org/articles/person/augustus/) — 기원전 44년 훗날 아우구스투스가 되는 옥타비아누스가 카이사르의 양자가 되었다.
- 카이사르 · 클레오파트라 7세 · [왕권 지원](https://lexundria.com/plut_caes/49/prr) — 플루타르코스는 카이사르가 클레오파트라의 왕권을 지지하고 이집트를 떠났다고 기록했다.
- 안토니우스 · 옥타비아 · [혼인과 이혼](https://www.livius.org/articles/person/mark-antony/) — 안토니우스와 옥타비아는 기원전 40년에 결혼했고 기원전 32년에 이혼했다.
- 옥타비아 · 아우구스투스 · [누나와 동생](https://www.livius.org/articles/person/octavia-minor/) — 옥타비아는 훗날 아우구스투스가 되는 옥타비아누스의 누나다.
- 안토니우스 · 아우구스투스 · [동맹과 대립](https://www.livius.org/articles/person/mark-antony/) — 제2차 삼두정치에서 권력을 나눴던 두 사람은 이후 악티움에서 맞섰다.
- 안토니우스 · 클레오파트라 7세 · [정치·군사 동맹](https://www.livius.org/articles/person/mark-antony/) — 안토니우스와 클레오파트라 7세는 기원전 31년 악티움 전역에서 함께 옥타비아누스 측에 맞섰다.
- 아우구스투스 · 클레오파트라 7세 · [악티움 전역의 적수](https://www.livius.org/articles/person/mark-antony/) — 기원전 31년 악티움에서 옥타비아누스의 군대는 클레오파트라와 안토니우스의 연합군에 맞섰다. 옥타비아누스는 훗날 아우구스투스라는 칭호를 받았다.

## 출전과 재집계

아메네모페 사본의 연대를 다룬 TLA 주석은 검색에 수록된 부분까지만 확인했다. 이 사본을 프삼티크 1세 시기로 보는 견해는 [호프만(2009), 377쪽](https://archiv.ub.uni-heidelberg.de/propylaeumdok/2456/1/Hoffmann_Die_Entstehung_der_demotischen_Erzaehlliteratur.pdf#page=27)에서 확인했다. 두 자료가 공통으로 인용한 베르호벤의 연구서는 직접 검토하지 못했다. 교훈의 내용은 별도로 판본과 대조했다. 이집트 교훈문학 일부는 Peter Dils 편집, Simon D. Schweitzer XML 변환 [AED-TEI](https://github.com/simondschweitzer/aed-tei)를 요약했다. 해당 요약은 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)이다. 각 항목의 원자료 접근 조건을 따르며, 전문가의 전체 감수는 거치지 않았다.

저장소 루트에서 `node src/eda.mjs`를 실행하면 인물과 관계 JSON을 읽어 이 문서를 갱신한다.
