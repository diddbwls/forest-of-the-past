# 과거의 숲

[과거의 숲 열기](https://forest-of-the-past.vercel.app/)

고대 이집트·중국·그리스·로마의 인물에게 고민을 털어놓고 다섯 문화권 고대 문헌의 한 대목을 펼쳐 보는 한국어 웹 앱입니다. 미니어처 디오라마와 인물 초상은 이 프로젝트에서 생성한 창작물입니다. 풍경과 책 표지의 문자 장식은 고증 자료로 사용하지 않습니다.

## 숲 이용법

- 숲길을 통과하는 동안 화면을 누르면 진입 연출을 건너뜁니다. 동작 줄이기 설정에서는 바로 숲을 엽니다.
- 바람과 새소리는 기본으로 켜져 있습니다. 브라우저가 자동 재생을 막으면 처음 화면을 누를 때 소리가 납니다. 오른쪽 위 스피커 버튼으로 끄거나 다시 켤 수 있습니다.
- 오두막에는 35명이 한 연대표에 보입니다. 가로축은 기원전 연대순으로 간격을 조정했고 세로로는 문명을 구분합니다. 인물을 누르면 바로 대화가 시작되고, 연결선을 누르거나 관계를 선택하면 기록을 읽을 수 있습니다. 점선은 저술·사상·정책의 연결을 뜻합니다.
- 처음 만난 인물은 자기 말투로 인사한 뒤 별도 말풍선으로 고민을 묻습니다. 두 문장은 인물별로 미리 작성했고 API 호출은 사용자가 보낼 때만 시작합니다. 인사와 답장이 나오기 전에 점 세 개가 움직이고 글자가 차례로 나타납니다. 인물과 기록에서 문헌 요약의 확인 범위와 창작한 설정을 구분해 볼 수 있습니다.
- 책은 마음속으로 고민을 정한 뒤 직접 넘깁니다. 표지가 열리고 여러 장이 넘어가며 확대됩니다. 왼쪽은 번역, 오른쪽은 작품과 대목, 출처 링크입니다. 좁은 화면에서는 위아래로 배치합니다. 고민을 읽거나 전송하지 않고 무작위로 한 대목을 고릅니다. 다시 펼치면 직전 12개는 제외합니다.

## Vercel에 배포하기

[이 저장소](https://github.com/diddbwls/forest-of-the-past)를 [Vercel에 가져오기](https://vercel.com/new)로 연결합니다. 웹 화면과 상담 API를 한 프로젝트에 배포합니다. 운영에 Cloudflare 계정은 필요하지 않습니다.

### 1. 프로젝트 연결

- Root Directory는 저장소 루트(`./`), Framework Preset은 **Other**, Production Branch는 `main`으로 둡니다.
- [vercel.json](vercel.json)이 빌드 명령 `npm run check:deploy`, 출력 폴더 `dist`, 상담 함수를 지정합니다. Node.js 22.x와 개발 의존성을 사용합니다.
- 키 없이 먼저 배포해도 숲과 관계도, 인물별 인사, 지혜의 책은 작동합니다.

### 2. 운영 예산 준비

[Vercel Marketplace의 Redis 연동](https://vercel.com/docs/redis)에서 Upstash Redis 하나를 연결합니다. 운영 데이터베이스는 계속 같은 것을 사용하고 자동 키 삭제 정책을 끕니다.

**처음 운영을 시작할 때 한 번만** Upstash 콘솔의 Redis CLI에서 아래 명령을 실행합니다.

```redis
HSETNX forest:{counsel}:budget spent 0
```

[HSETNX](https://redis.io/docs/latest/commands/hsetnx/)는 새 필드를 만들면 1을 반환하고, 필드가 이미 있으면 기존 누적액을 유지하며 0을 반환합니다. 이전 환경의 사용액까지 포함하려면 최초 설정 시 0 대신 그 금액을 나노달러 단위로 올림해 입력합니다. 예를 들어 0.10달러는 100000000입니다. 운영 중 기록을 잃어버리면 금액을 확인하기 전까지 다시 초기화하지 마세요.

### 3. 비밀값 등록

Vercel 프로젝트의 **Settings → Environment Variables**에서 다음 값을 **Production**에만 설정합니다. 연동으로 자동 생성된 값은 중복 등록할 필요가 없습니다. 키와 토큰은 [Secret](https://vercel.com/docs/environment-variables/sensitive-environment-variables)으로 등록합니다.

| 변수 | 값 |
| --- | --- |
| `OPENAI_API_KEY` | 이 서비스 전용 OpenAI API 키 |
| `UPSTASH_REDIS_REST_URL` | Upstash의 HTTPS REST 주소. `KV_REST_API_URL`도 지원합니다. |
| `UPSTASH_REDIS_REST_TOKEN` | 같은 데이터베이스의 쓰기 가능한 REST 토큰. `KV_REST_API_TOKEN`도 지원합니다. |

Vercel [시스템 환경변수](https://vercel.com/docs/environment-variables/system-environment-variables)를 켜 두세요. 서버는 `VERCEL_ENV`가 `production`일 때만 유료 요청을 보냅니다. Preview에는 운영 키를 등록하지 마세요. 로컬 `.env`는 Git과 배포 파일에서 제외합니다.

### 4. 배포 확인

설정을 저장한 뒤 Production을 배포하거나 다시 배포합니다. 이후에는 [GitHub 연동](https://vercel.com/docs/git/vercel-for-github)을 통해 `main`에 푸시할 때마다 배포할 수 있습니다.

1. 배포 주소에서 책 한 장을 펼치고 인물을 선택합니다. 이 과정에는 OpenAI 호출이 없습니다.
2. 실제 상담을 확인할 때는 짧은 고민 하나를 보냅니다. 이 단계에는 비용이 발생합니다.
3. Redis CLI에서 `HGETALL forest:{counsel}:budget`을 실행합니다. `spent`를 10억으로 나누면 예약액을 포함한 누적 추정 비용을 달러로 확인할 수 있습니다.

| 응답 코드 | 확인할 내용 |
| --- | --- |
| `NO_KEY` | Production 배포 여부, 시스템 환경변수, 운영 키 등록 후 재배포 여부 |
| `CONFIG` | Redis 주소, 쓰기 권한, 예산 필드 및 만료 설정, 함수 배포 오류 |
| `BUDGET` | 잔액 부족 또는 정산 오류로 잠긴 상태. 누적 기록을 지우지 말고 사용량과 단가를 확인합니다. |
| `UPSTREAM` | OpenAI 키의 권한, 모델 접근 권한, 공급자 한도 또는 연결 상태 |

## 비용과 운영 범위

**운영 사이트의 모든 방문자가 OpenAI 상담 예산 2달러를 함께 씁니다.** 같은 Redis 기록을 유지하면 월이 바뀌거나 코드를 다시 배포해도 초기화되지 않습니다. 다음 요청의 예상 최대 비용이 잔액을 넘거나 Redis에서 예약을 확인할 수 없으면 유료 호출을 차단합니다. 지혜의 책은 계속 이용할 수 있습니다.

- 역사 질문에는 영문 위키백과와 인물별 문헌 기록을 참고해 짧게 답하고 출처를 연결합니다. 문서명을 고르고 자료를 읽어 답하는 과정에서 모델을 최대 두 번 호출하며 두 호출 모두 같은 2달러 예산에 포함합니다.
- 상담 횟수에는 일일 제한이나 분당 제한이 없습니다. 모든 방문자가 하나의 예산을 사용하므로 한 사람이 여러 번 요청하면 예산이 빨리 소진될 수 있습니다. 사용자 입력은 500자, 답변은 300자까지입니다.
- 앱이 집계하는 금액은 [보수적인 단가로 계산한 추정액](src/server/README.md)입니다. 로컬 실행, 별도 데이터베이스, 같은 키의 외부 사용, 세금, Vercel과 Redis 요금은 합산하지 않습니다.
- 전용 키에 [OpenAI의 월간 강제 지출 한도](https://developers.openai.com/api/docs/guides/spend-limits)도 2달러로 설정할 수 있습니다. 공급자 측 제한은 매월 초기화되며 반영이 지연될 수 있습니다.
- 상담 답변을 생성할 때 같은 채팅방에서 주고받은 대화를 OpenAI로 전송합니다. 대화가 길어지면 최근 문답과 첫 고민, 지금 질문과 관련된 내용을 우선 참고합니다. 앱은 대화 원문을 서버에 저장하지 않습니다. 새로고침하면 대화는 사라지고 책갈피는 같은 브라우저에 남습니다. 상담 내용은 전문적인 진단이나 치료를 대신할 수 없습니다.

## 로컬 실행

Node.js 22.13 이상인 22.x 버전과 npm을 사용합니다.

```sh
npm ci
cp -n .env.example .env
npm run dev
```

[로컬 사이트](http://localhost:8787/)를 엽니다. `npm run dev`는 Wrangler 로컬 에뮬레이터와 기존 개발용 저장소를 사용합니다. 소스나 데이터를 바꾸면 다시 빌드합니다. 무료로 화면을 확인하려면 로컬 키를 비워 둡니다. 개발용 키를 넣고 서버를 재시작하면 실제 요금이 발생할 수 있습니다. 운영 키를 로컬과 공유하지 마세요.

## 자료와 출처

- [인물별 문헌과 탐색 분석](data/persona/readme.md)에 자료 파일 11개와 인물 35명, 관계 35건을 정리했습니다. 상담자의 말투와 인사, 상담 예시는 기록에서 착안해 새로 썼습니다.
- 새 고민을 들으면 각 인물이 자신의 경험이나 생각에 빗대어 답합니다. 기록과 대조한 항목에만 예시 대사(`counselExample`)를 붙였습니다. 어울리는 사건이 없을 때는 인물의 소신을 바탕으로 답하고, 이어지는 대화에서는 이미 들려준 일화를 반복하지 않도록 안내합니다.
- [지혜의 책 판본과 이용 조건](data/wisdom/readme.md)에서 작품 11편과 구절 260개의 출처를 확인할 수 있습니다.
- Noto Serif KR과 Noto Sans Egyptian Hieroglyphs는 라이선스 파일과 함께 제공합니다.

## 코드 구성


| 경로 | 역할 |
| --- | --- |
| [src/web/app.js](src/web/app.js), [ui.js](src/web/ui.js) | 화면 전환, 데이터 로딩, 공통 대화창 |
| [forest.js](src/web/forest.js), [atlas.js](src/web/atlas.js) | 숲 연출과 관계도 |
| [counselors.js](src/web/counselors.js), [dialogue.js](src/web/dialogue.js) | 인물별 대화와 입력 상태, 타이핑 효과 |
| [library.js](src/web/library.js), [folio.js](src/web/folio.js) | 구절 뽑기, 출처, 책갈피, 책장 연출 |
| [api/chat.js](api/chat.js), [vercel.mjs](src/server/vercel.mjs) | Vercel 진입점과 운영 환경 설정 |
| [chat.mjs](src/server/chat.mjs), [scope.mjs](src/server/scope.mjs) | 요청 검증, 대화 서명, 상담 범위와 응답 검사 |
| [worker.mjs](src/server/worker.mjs), [local-ledger.mjs](src/server/local-ledger.mjs) | 로컬 개발 서버와 개발 예산 |
| [redis.mjs](src/server/redis.mjs), [budget.mjs](src/server/budget.mjs) | 운영 예산 예약, 단가 계산, 정산 |
| [src/catalog.mjs](src/catalog.mjs), [eda.mjs](src/eda.mjs), [build.mjs](src/build.mjs) | JSON 읽기, 인물 통계 생성, 배포 파일 생성 |

## 배포 전 검증

- `npm run check`로 소스 형식, 서버와 데이터 테스트, 인물 통계 일치 여부, 정적 파일 빌드를 차례로 확인합니다. Vercel에서는 `npm run check:deploy`로 같은 검사를 실행하되, 빌드 환경에서 형식이 달라지는 `vercel.json`만 로컬에서 검사합니다.
- 형식 차이는 `npm run format`으로 정리합니다. 인물과 관계 데이터 수정 후에는 `npm run eda`로 통계 문서를 갱신하고 변경 내용을 검토합니다.
- `npm test`는 서버와 데이터 테스트만 실행합니다. 상담 요청은 모의 응답을 사용합니다.
- Chrome을 설치하고 `npm run dev`로 로컬 서버를 시작한 뒤 별도 터미널에서 `npm run check-ui`를 실행합니다. 화면 크기 6종에서 상담, 관계도, 책장과 책갈피를 검사합니다. 테스트 브라우저가 상담 요청을 가로채므로 유료 호출이 발생하지 않습니다.
- 로컬 서버를 켜고 `node src/check-touch.mjs`를 실행하면 Chrome에서 표지 넘기기, 끌어내리기, 도중에 다시 잡기, 동작 줄이기를 검사합니다.
- 화면 캡처가 필요하면 `QA_DIR=qa npm run check-ui`를 사용합니다. 한 화면만 확인하려면 `CHECK_VIEWPORT=390x844 npm run check-ui`처럼 지정합니다. `qa/`는 Git에서 제외됩니다.
- 로컬 서버를 켠 상태에서 `npx playwright-core install webkit`을 한 번 실행한 뒤 `npm run check-audio`로 WebKit의 첫 터치 재생과 음소거를 검사합니다. 음원은 직접 합성한 48초짜리 MP3입니다. 다시 만들려면 FFmpeg를 설치하고 `node src/render-forest-audio.mjs`를 실행합니다.
- `npm run test:redis`는 `redis-server`와 `redis-cli`를 설치한 macOS 또는 Linux에서 실행합니다. 임시 Redis 인스턴스를 사용해 동시 요청과 중복 정산을 검증합니다. 운영 저장소에는 접근하지 않습니다.
