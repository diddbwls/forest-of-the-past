# 과거의 숲

고대 이집트·중국·그리스·로마의 인물에게 고민을 털어놓고 다섯 문화권 고대 문헌의 한 대목을 펼쳐 보는 한국어 웹 앱입니다. 미니어처 디오라마와 인물 초상은 이 프로젝트에서 생성한 창작물입니다. 풍경과 책 표지의 문자 장식은 고증 자료로 사용하지 않습니다.

## 숲 이용법

- 숲길을 통과하는 동안 화면을 누르면 진입 연출을 건너뜁니다. 동작 줄이기 설정에서는 바로 숲을 엽니다.
- 오두막에는 35명이 한 연대표에 보입니다. 가로축은 기원전 연대순으로 간격을 조정했고 세로로는 문명을 구분합니다. 초상을 누르면 바로 대화가 시작되고, 연결선을 누르거나 관계를 선택하면 기록을 읽을 수 있습니다. 점선은 저술·사상·정책의 연결을 뜻합니다.
- 처음 만난 인물은 자기 말투로 인사한 뒤 별도 말풍선으로 고민을 묻습니다. 두 문장은 인물별로 미리 작성했고 API 호출은 사용자가 보낼 때만 시작합니다. 인사와 답장이 나오기 전에 점 세 개가 움직이고 글자가 차례로 나타납니다. 인물과 기록에서 문헌 요약의 확인 범위와 창작한 설정을 구분해 볼 수 있습니다.
- 책은 마음속으로 고민을 정한 뒤 직접 넘깁니다. 표지가 열리고 여러 장이 넘어가며 확대됩니다. 왼쪽은 번역, 오른쪽은 작품과 대목, 출처 링크입니다. 좁은 화면에서는 위아래로 배치합니다. 고민을 읽거나 전송하지 않고 무작위로 한 대목을 고릅니다. 다시 펼치면 직전 12개는 제외합니다.

## 로컬에서 열기

Node.js 22.13 이상과 npm을 사용하세요. 이 저장소의 루트가 project 폴더입니다.

1. 처음 받은 저장소에서는 `npm ci`를 실행합니다.
2. 처음 복제한 경우 `cp -n .env.example .env`로 빈 키 파일을 만듭니다.
3. `npm run dev`를 실행하고 [과거의 숲](http://localhost:8787/)을 엽니다. 소스나 데이터 변경 시 다시 빌드하세요.
4. 지혜의 책과 상담자 소개, 인물별 출처에는 API 키가 필요하지 않습니다. 로컬에서 실제 대화를 시험할 때만 .env의 OPENAI_API_KEY= 뒤에 개발용 키를 넣고 서버를 재시작합니다. 운영 키와 저장소를 공유하지 않습니다.

## Git으로 공개하기

1. project 자체를 GitHub 저장소 루트로 사용합니다. .env는 Git에서 제외되어야 합니다. [Cloudflare Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/)에서 이 저장소의 main 브랜치를 연결하고 Worker 이름을 `forest-of-the-past`로 지정합니다. 서버와 Durable Object가 필요하므로 GitHub Pages 전용 배포는 지원하지 않습니다.
2. 빌드 명령은 `npm run check`, 배포 명령은 `npx wrangler deploy`입니다. 빌드 환경에서 개발 의존성을 설치하고 Node.js 22.13 이상을 사용합니다. 첫 배포는 키 없이도 됩니다. 프리뷰 브랜치에는 운영 키를 등록하지 마세요.
3. [OpenAI 프로젝트](https://platform.openai.com/settings/)에서 이 서비스 전용 키를 만들고 가능한 경우 Limits → Spend → Monthly spend limit에서 2 USD와 Enforce a hard limit을 함께 설정합니다. 월별 한도는 초기화되며 적용에 지연이 있습니다.
4. [Worker의 런타임 Secrets](https://developers.cloudflare.com/workers/configuration/secrets/)에서 OPENAI_API_KEY를 Secret으로 등록하고 배포합니다. 키를 코드, 브라우저 변수, 빌드 출력에 넣지 마세요. 로컬 .env는 자동으로 올라가지 않습니다. CLI 사용 시 계정 인증 후 `npm run deploy`와 `npx wrangler secret put OPENAI_API_KEY`를 사용할 수도 있습니다.
5. 배포 URL에서 지혜의 책, 상담자 선택과 짧은 테스트 질문으로 확인합니다. 지혜의 책은 앱에 포함한 카드만 열며 외부 언어 모델을 호출하지 않습니다.

## 운영 범위

- [상담 서버와 예산 계산](src/server/README.md)에는 가정한 요금과 한계, 응답 길이, 개인정보 범위를 기록했습니다. 단일 운영 Worker에서 전 사용자가 누적 2달러의 추정 사용료를 공유합니다. 다음 달에도 자동 충전되지 않습니다. 저장소 삭제, 환경 추가, 다른 앱의 키 사용은 합산되지 않습니다. 단가 변경 시 서버의 단가를 재검토하세요.
- 대화는 페이지 메모리에만 유지하며 최근 최대 7개 메시지를 전송합니다. 역할극은 전문가 상담을 대체할 수 없습니다. 일일 5회는 UTC 기준으로 같은 공인 IP가 공유합니다.
- [인물별 문헌과 EDA](data/persona/readme.md)에 11개 자료 파일과 35명의 시대 분류 및 35건의 관계를 정리했습니다. [문헌 카드와 판본](data/wisdom/readme.md)에 11개 작품의 260개 구절과 판본별 번역 및 이용 조건을 기록했습니다.
- 사용 화면, 서버, 검증 및 빌드 코드는 모두 src 아래에 있습니다. dist는 빌드 때 교체되는 정적 배포 파일입니다. Noto Serif KR과 Noto Sans Egyptian Hieroglyphs는 라이선스 파일과 함께 자체 호스팅합니다.

## 코드 구성

| 경로 | 역할 |
| --- | --- |
| [src/web/app.js](src/web/app.js), [ui.js](src/web/ui.js) | 화면 전환, 데이터 로딩, 공통 대화창 |
| [forest.js](src/web/forest.js), [atlas.js](src/web/atlas.js) | 숲 연출과 관계도 |
| [counselors.js](src/web/counselors.js), [dialogue.js](src/web/dialogue.js) | 인물별 대화와 입력 상태, 타이핑 효과 |
| [library.js](src/web/library.js), [folio.js](src/web/folio.js) | 구절 뽑기, 출처, 책갈피, 책장 연출 |
| [src/server/worker.mjs](src/server/worker.mjs), [chat.mjs](src/server/chat.mjs) | 요청 검증, 대화 이력 서명, 상담 API 호출 |
| [scope.mjs](src/server/scope.mjs), [budget.mjs](src/server/budget.mjs) | 상담 범위, 응답 검증, 단가와 누적 예산 |
| [src/catalog.mjs](src/catalog.mjs), [eda.mjs](src/eda.mjs), [build.mjs](src/build.mjs) | JSON 읽기, 인물 통계 생성, 배포 파일 생성 |

## 배포 전 검증

- `npm run check`로 소스 형식, 서버와 데이터 테스트, 인물 통계 일치 여부, 정적 파일 빌드를 차례로 확인합니다. `npm run deploy`도 먼저 이 검사를 실행합니다.
- 형식 차이는 `npm run format`으로 정리합니다. 인물과 관계 데이터 수정 후에는 `npm run eda`로 통계 문서를 갱신하고 변경 내용을 검토합니다.
- `npm test`는 서버와 데이터 테스트만 실행합니다. 상담 요청은 모의 응답을 사용합니다.
- Chrome을 설치하고 `npm run dev`로 로컬 서버를 시작한 뒤 별도 터미널에서 `npm run check-ui`를 실행합니다. 화면 크기 6종에서 상담, 관계도, 책장과 책갈피를 검사합니다. 테스트 브라우저가 상담 요청을 가로채므로 유료 호출이 발생하지 않습니다.
- 화면 캡처가 필요하면 `QA_DIR=qa npm run check-ui`를 사용합니다. 한 화면만 확인하려면 `CHECK_VIEWPORT=390x844 npm run check-ui`처럼 지정합니다. `qa/`는 Git에서 제외됩니다.
- 빌드 후 `npx wrangler deploy --dry-run`으로 실제 배포 없이 서버 번들과 정적 리소스 바인딩을 확인합니다.
