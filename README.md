# 과거의 숲

고대 이집트의 인물에게 고민을 털어놓고 교훈문학의 한 대목을 펼쳐 보는 한국어 웹 앱입니다. 미니어처 디오라마와 인물 초상은 이 프로젝트에서 생성한 창작물입니다. 풍경과 책 표지의 문자 장식은 고증 자료로 사용하지 않습니다.

## 로컬에서 열기

Node.js 22.13 이상과 npm을 사용하세요. 이 저장소의 루트가 project 폴더입니다.

1. 처음 받은 저장소에서는 `npm ci`를 실행합니다.
2. 처음 복제한 경우 `cp -n .env.example .env`로 빈 키 파일을 만듭니다. 작업 중인 로컬 프로젝트에는 이미 만들어져 있습니다.
3. `npm run dev`를 실행하고 [과거의 숲](http://localhost:8787/)을 엽니다. 소스나 데이터 변경 시 다시 빌드하세요.
4. 지혜의 책과 상담자 소개, 인물별 출처에는 API 키가 필요하지 않습니다. 로컬에서 실제 대화를 시험할 때만 .env의 OPENAI_API_KEY= 뒤에 개발용 키를 넣고 서버를 재시작합니다. 운영 키와 저장소를 공유하지 않습니다.

## Git으로 공개하기

1. project 자체를 GitHub 저장소 루트로 사용합니다. .env는 Git에서 제외되어야 합니다. [Cloudflare Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/)에서 이 저장소의 main 브랜치를 연결하고 Worker 이름을 `forest-of-the-past`로 지정합니다. 서버와 Durable Object가 필요하므로 GitHub Pages 전용 배포는 지원하지 않습니다.
2. 빌드 명령은 `npm run build && npm test`, 배포 명령은 `npx wrangler deploy`입니다. 빌드 환경에서 개발 의존성을 설치하고 Node.js 22.13 이상을 사용합니다. 첫 배포는 키 없이도 됩니다. 프리뷰 브랜치에는 운영 키를 등록하지 마세요.
3. [OpenAI 프로젝트](https://platform.openai.com/settings/)에서 이 서비스 전용 키를 만들고 가능한 경우 Limits → Spend → Monthly spend limit에서 2 USD와 Enforce a hard limit을 함께 설정합니다. 월별 한도는 초기화되며 적용에 지연이 있습니다.
4. [Worker의 런타임 Secrets](https://developers.cloudflare.com/workers/configuration/secrets/)에서 OPENAI_API_KEY를 Secret으로 등록하고 배포합니다. 키를 코드, 브라우저 변수, 빌드 출력에 넣지 마세요. 로컬 .env는 자동으로 올라가지 않습니다. CLI 사용 시 계정 인증 후 `npm run deploy`와 `npx wrangler secret put OPENAI_API_KEY`를 사용할 수도 있습니다.
5. 배포 URL에서 지혜의 책, 상담자 선택과 짧은 테스트 질문으로 확인합니다. 지혜의 책은 앱에 포함한 카드만 열며 외부 언어 모델을 호출하지 않습니다.

## 운영 범위

- [상담 서버와 예산 계산](src/server/README.md)에는 가정한 요금과 한계, 응답 길이, 개인정보 범위를 기록했습니다. 단일 운영 Worker에서 전 사용자가 누적 2달러의 추정 사용료를 공유합니다. 다음 달에도 자동 충전되지 않습니다. 저장소 삭제, 환경 추가, 다른 앱의 키 사용은 합산되지 않습니다. 단가 변경 시 서버의 단가를 재검토하세요.
- 대화는 페이지 메모리에만 유지하며 최근 최대 7개 메시지를 전송합니다. 역할극은 전문가 상담을 대체할 수 없습니다. 일일 5회는 UTC 기준으로 같은 공인 IP가 공유합니다.
- [인물별 문헌과 EDA](data/persona/readme.md)에 5개 시대 파일과 10명 선정 기준을 기록했습니다. [문헌 카드와 판본](data/wisdom/readme.md)에 122개 구절의 추출과 중역 기준, CC BY-SA 4.0 표시를 기록했습니다.
- 사용 화면, 서버, 검증 및 빌드 코드는 모두 src 아래에 있습니다. dist는 빌드 때 교체되는 정적 배포 파일입니다. Noto Serif KR과 Noto Sans Egyptian Hieroglyphs는 라이선스 파일과 함께 자체 호스팅합니다.

## 검증

- `npm test`는 API 형식과 동시 예산 제한 등을 유료 호출 없이 확인합니다.
- 서버를 실행한 상태에서 별도 터미널로 `npm run check-ui`를 실행합니다. Chrome 설치가 필요하며 상담 API는 모의 응답으로 대체합니다. 화면 크기 5종에서 로컬 qa 폴더에 검증 이미지를 생성합니다.
- `npx wrangler deploy --dry-run`으로 실제 배포 없이 서버 번들과 정적 리소스 바인딩을 확인할 수 있습니다.
