# 상담 API와 누적 예산

이 서비스는 Cloudflare Workers의 서버 코드를 사용한다. GitHub Pages에 정적 파일만 올리는 경우 상담은 작동하지 않는다. Git 연동 빌드는 프로젝트 루트에서 실행하고 Worker 하나에만 운영 키를 등록한다.

## 운영 전

- 전용 OpenAI 프로젝트와 키를 만든다. 개발 중에는 프로젝트 루트의 `.env`에 `OPENAI_API_KEY`를 넣는다. 빈 값으로 두면 AI 호출 없이 정적 페이지와 지혜의 책을 이용할 수 있다.
- 운영 키는 Cloudflare Worker의 Secret에 `OPENAI_API_KEY`로 등록한다. 로컬 파일은 Git으로 전송되지 않는다. 공개 미리보기나 별도 테스트 배포에는 운영 키를 넣지 않는다. [Workers 비밀값 관리](https://developers.cloudflare.com/workers/configuration/secrets/)
- [OpenAI 지출 제한](https://developers.openai.com/api/docs/guides/spend-limits)에서 가능하면 전용 프로젝트 또는 키의 월간 지출 한도도 2달러로 설정하고 강제 차단을 켠다. 경보만 켜면 호출이 계속된다. 공급자 차단은 반영이 늦을 수 있으며 매월 초기화된다.
- 이 앱의 누적 한도는 매월 초기화되지 않는다. 로컬과 배포 서버의 저장소가 다르며 새 Worker나 다른 환경, 새 Durable Object 네임스페이스에는 별도 한도가 생긴다. 총 2달러 안에 운영하려면 유료 키를 한 환경에서만 쓴다.

## 한도 적용 방식

상담 요청은 `POST /api/chat`에서만 처리한다. 같은 Worker에 연결된 모든 사용자가 `CounselBudget`의 `global-lifetime` 인스턴스 하나를 공유한다. [Cloudflare의 SQLite 기반 저장소](https://developers.cloudflare.com/durable-objects/api/sqlite-storage-api/)에서 동기 트랜잭션으로 동시 예약을 직렬화한다.

1. 서버가 [정적 파일 바인딩](https://developers.cloudflare.com/workers/static-assets/binding/)에서 해당 인물의 근거와 설정을 읽는다. 사용자 입력은 최근 메시지 최대 7개만 포함하며 메시지마다 사용자 500자, 답장 300자로 제한한다. 요청 본문은 32 KiB 이하다.
2. 요청 전 입력 두 문자열의 UTF-8 바이트 합에 2,048을 더한 값을 토큰 예산으로 잡고 최대 출력 300토큰을 포함해 선점한다. 합계가 2,000,000,000 나노달러를 넘으면 차단한다. 남은 예산이 선점액에 못 미치면 조금 일찍 닫힐 수 있다. 디스크 반영까지 기다린 후 한 번만 발송한다.
3. [GPT-6 Luna](https://developers.openai.com/api/docs/models/gpt-6-luna)의 [표준 가격표](https://developers.openai.com/api/docs/pricing)를 2026-12-17에 확인했다. 100만 토큰당 입력 0.10달러, 캐시 쓰기 0.125달러, 출력 0.50달러이며 내부 계산은 각각 입력 0.15달러, 출력 0.60달러를 적용한다. 응답의 실제 입력·출력 토큰 수로 다시 계산하고 남는 예약분만 돌려준다. 단가 변경 전에 보수적 단가를 다시 확인해야 한다.
4. 네트워크 오류, 시간 초과, 사용량 누락 시 이미 발송된 호출의 예약액을 유지한다. 자동 재시도는 없다. 사용량이 계산 범위를 넘거나 모델 및 서비스 등급이 달라지면 후속 호출을 잠근다.
5. 운영 중 저장소를 지우거나 과거 백업으로 되돌리지 않는다. 내부 예산은 이 배포에서 발생한 텍스트 API 비용을 추정·제한한다. 공급자 단가 변경, 해당 키의 외부 사용, 세금, Cloudflare 비용 등 실제 청구서 전체에 대한 보장은 없다.

## 대화와 개인정보

[Responses API](https://developers.openai.com/api/reference/resources/responses/methods/create)에 `store: false`, 추론 강도 `none`, 표준 처리, 도구 없음, 출력 한도 300토큰을 사용한다. 응답 본문은 다시 유니코드 코드 포인트 기준 최대 300자로 다듬는다. 모델의 출력 토큰 한도에 먼저 도달하면 답변이 짧아지거나 문장이 끊길 수 있다.

원문과 키를 앱 로그나 예산 저장소에 남기지 않는다. 사용자가 입력한 내용은 OpenAI에 전달되므로 본인이나 타인의 식별 정보와 민감한 정보는 입력하지 않도록 안내한다. `store: false`만으로 API 제공자의 모든 보관을 없애지는 못한다. [OpenAI 데이터 처리](https://developers.openai.com/api/docs/guides/your-data)

UTC 날짜와 접속 IP를 이용한 일일 HMAC 값당 5회, 전체 분당 30회로 제한한다. 다음 UTC 날짜의 첫 예약이 이전 방문자 집계를 교체한다. IP를 공유하는 방문자는 횟수를 나눠 쓴다. 출처 및 요청 제한은 공개 서비스의 남용을 완전히 차단하지 못한다. 상담은 문학적 역할극이다. 일부 위험 문구는 API로 보내지 않고 안전 안내를 즉시 제공하지만 정규식과 모델만으로 모든 위험을 감지할 수 없다.

## 검증

프로젝트 루트의 `npm test`는 모의 전송으로 요청 형식, 위기 안내, 인물 선택, 동시 예산 예약, 불확실한 과금, 출력 길이 및 호출 횟수를 점검한다. 키와 결제가 필요하지 않다. 추가로 로컬 Miniflare에서 같은 IP의 동시 7건 중 5건에만 모의 답변이 전달되고 2건은 차단됨을 확인했다. 실제 OpenAI 응답과 원격 운영 환경은 시험하지 않았다.
