# 고대 이집트 상담자 데이터 탐색

시대별 JSON 5개에서 상담자 10명을 읽어 집계했다. 7명은 역사 인물, 2명은 교훈문학의 화자, 1명은 이야기의 주인공이다. **사료로 확인할 수 있는 범위는 각 인물의 `evidence`에 적었다.** 첫인사, 상담 주제, 말투와 질문 방식은 모두 현대의 창작이다.

## 시대별 구성

| 파일 | 기준 시대 | 인물 | 인원 | 출처 항목 |
| --- | --- | --- | ---: | ---: |
| [01-old-kingdom.json](01-old-kingdom.json) | 고왕국 | 임호테프, 하르쿠프 | 2 | 4 |
| [02-middle-kingdom.json](02-middle-kingdom.json) | 중왕국 | 프타호테프, 시누헤 | 2 | 5 |
| [03-new-kingdom.json](03-new-kingdom.json) | 신왕국 | 하트셉수트, 아크나톤, 람세스 2세, 네페르타리 | 4 | 8 |
| [04-late-period.json](04-late-period.json) | 후기 왕조 | 아메네모페 | 1 | 2 |
| [05-ptolemaic.json](05-ptolemaic.json) | 프톨레마이오스 왕조 | 클레오파트라 7세 | 1 | 2 |

역사 인물은 활동 시기, 시누헤는 작품의 추정 성립 시기, 교훈문학 화자는 사본에 근거해 분류했다. 그래서 이 표를 고대 이집트의 시기별 인구나 작가 수로 해석할 수 없다.

- **프타호테프**의 이야기는 고왕국 왕실에서 시작한다. [UCL의 작품 해설](https://www.ucl.ac.uk/museums-static/digitalegypt/literature/ptahhotep.html)은 어법과 이른 사본을 근거로 제12왕조 성립설을 소개한다. 여기서는 중왕국의 교훈문학으로 다뤘다.
- **아메네모페**는 [TLA의 런던 사본 EA 10474 연대 주석](https://thesaurus-linguae-aegyptiae.de/text/5JO44VJZERAB3HQUHMFSMNXH6I?lang=de)이 인용한 필체 연구를 따랐다. 이 사본이 제26왕조 초에 기록됐다는 견해로 작품의 첫 성립 시기나 화자의 생몰년을 정할 수는 없다.

## 주제와 대화 방식

상담자마다 주제 3개를 수동으로 붙였다. 총 30개 표기 중 고유 주제는 18개다. 한 사람에게 여러 주제가 있어 인원 비율의 합은 100%를 넘는다.

| 주제 하나당 해당 인원 | 주제 |
| ---: | --- |
| 4명 | 관계 |
| 3명 | 일 |
| 2명 | 시작, 이동, 불안, 조언, 리더십, 갈등, 협상 |
| 1명 | 완벽주의, 이직, 소속감, 그리움, 편견, 변화, 창작, 연락, 휴식 |

관계 고민은 네 사람이 서로 다른 각도로 다룬다. 프타호테프는 아직 의견을 내지 못한 사람을 찾고, 네페르타리는 편지의 첫 문장을 다듬는다. 아메네모페는 오늘 쉬어 갈 지점을 찾고, 클레오파트라 7세는 같은 말이 다르게 들린 이유를 묻는다. 단독 주제 9개는 주제만으로 검색하면 후보가 한 명뿐이므로 다른 상담자도 고를 수 있게 두는 편이 좋다.

## 기록과 해석의 경계

| 인물 | 기록에서 확인한 단서와 대표 출전 | 상담에 적용한 해석 |
| --- | --- | --- |
| 임호테프 | [조세르 상 받침대 명문과 건축 전승](https://egyptianmuseumcairo.eg/artefacts/statuette-of-imhotep-seated/) | 일을 작은 단계로 나누기 |
| 하르쿠프 | [아스완 무덤에 새긴 페피 2세의 회신](https://gizamedia.rc.fas.harvard.edu/images/MFA-images/Giza/GizaImage/full/library/breasted_ancient_records_I.pdf#page=190) | 낯선 환경에서 도움을 청할 사람 찾기 |
| 프타호테프 | [프리스 파피루스 5,8–9](https://github.com/simondschweitzer/aed-tei/blob/master/files/DKAFDVSXYFADJDS3Z3AOISAP4U_st.xml#L166-L167) | 지위에 관계없이 의견 듣기 |
| 시누헤 | [타향살이와 귀환을 다룬 서사](https://www.ucl.ac.uk/museums-static/digitalegypt/literature/sanehat/index.html) | 그리움이 가리키는 대상 찾기 |
| 하트셉수트 | [왕의 두건과 여성형 칭호가 함께 나타나는 좌상](https://www.metmuseum.org/art/collection/search/544849) | 맡은 책임과 관습 구분하기 |
| 아크나톤 | [아케타텐 경계비](https://www.ucl.ac.uk/museums-static/digitalegypt/amarna/boundary.html) | 변화가 주변에 미칠 영향 살피기 |
| 람세스 2세 | [이집트와 하티의 조약](https://digitallibrary.un.org/record/3813098/files/HQ_245_Rev_1.pdf#page=2) | 다툼 뒤 지킬 약속 정하기 |
| 네페르타리 | [푸두헤파에게 보낸 서신 KBo 1.29](https://laman.hittites.org/fragment/6065/) | 먼저 건넬 말 고르기 |
| 아메네모페 | [EA 10474 앞면 19,11–13](https://github.com/simondschweitzer/aed-tei/blob/master/files/5JO44VJZERAB3HQUHMFSMNXH6I_st.xml#L504-L506) | 잠들기 전 걱정 구분하기 |
| 클레오파트라 7세 | [플루타르코스의 언어 능력 묘사](https://lexundria.com/plut_ant/27/prr) | 같은 뜻을 다르게 전하기 |

## 데이터 품질과 한계

- JSON 배열을 합친 뒤 `id`로 인물을 세고, `topics`와 `evidence`를 각각 펼쳐 집계했다. ID 10개와 출처 URL 21개는 각각 중복이 없다. 출처는 13개 호스트에 분포하며 시누헤 3건, 나머지 각 2건이다. 같은 사료의 해설과 판본이 함께 들어 있어 URL 수가 독립 증거 수와 같지는 않다.
- 공백과 문장부호를 포함한 유니코드 문자 기준으로 `greeting`은 32–47자, `voice`는 95–124자다. 생성 모델의 토큰 수와는 다르다.
- 제한된 표본에서 신왕국은 40%다. 왕실·관리·문자 기록이 남은 인물에 치우쳤다. 이 결과로 고대인의 보편적인 성격이나 현대 방문자의 상담 수요를 추정할 수 없다.
- `kind`와 `dating`은 인물 유형과 분류 기준을 밝힌다. `evidence[].detail`은 자료의 한국어 요약, `interpretation`은 상담 설정을 도출한 이유, `limits`는 단정하지 말아야 할 지점이다. 일부 세부 사항은 한 자료에서만 확인된다. 특히 클레오파트라의 언어 활동은 후대 전기에 의존하며, 주화는 언어 능력을 입증하지 않는다.
- 박물관 소장품 해설, 대학 판본, 비문·서신·조약의 번역과 학술 자료를 확인했다. 일부 PDF와 TLA는 검색에 수록된 해당 대목으로 확인했다. 기록 전체의 서지와 위치는 각 파일의 `evidence`를 참조한다. 교훈문학은 Peter Dils 편집, Simon D. Schweitzer XML 변환 [AED-TEI](https://github.com/simondschweitzer/aed-tei) 두 대목을 요약했다. 이 두 대목의 요약에는 원자료의 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)을 적용한다.
