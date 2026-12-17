import { readFile, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { projectPath, readPeople } from './catalog.mjs'

const { sources, links, personas: people, relations: edges } = await readPeople()
const evidence = people.flatMap((p) => p.evidence)
const count = (arr, field) =>
  Object.entries(Object.groupBy(arr, field))
    .map(([k, v]) => [k, v.length])
    .sort((a, b) => b[1] - a[1])
const degrees = count(
  edges.flatMap((e) => [e.from, e.to]),
  (x) => x,
)
const isolates = people.filter((p) => !degrees.some(([id]) => id === p.id))
const find = (id) => people.find((p) => p.id === id)
const labels = count(
  people.flatMap((p) => p.topics),
  (x) => x,
)
const unique = (xs) => new Set(xs).size
assert.equal(unique(edges.map((e) => [e.from, e.to].sort().join('|'))), edges.length)
const lines = []
const out = (s) => lines.push(s)
out('# 과거의 숲 인물 데이터 탐색 (EDA)\n')
out(
  '시대별 JSON ' +
    sources.length +
    '개에 ' +
    people.length +
    '명을 담았다. ' +
    count(people, (p) => p.kind)
      .map(([k, n]) => k + ' ' + n + '명')
      .join(', ') +
    '이다. 인물 근거는 ' +
    evidence.length +
    '건이며 중복을 제외한 URL은 ' +
    unique(evidence.map((e) => e.url)) +
    '개다. 같은 기록의 원문과 해설, 서로 다른 페이지가 있을 수 있어 URL 수가 독립 사료 수를 뜻하지 않는다.\n',
)
out('## 시대와 지역\n')
out('| 자료 | 지역 | 시대 | 인원 | 인물 근거 |\n|---|---|---|---:|---:|')
for (const [f, ps] of sources)
  out(
    '| [' +
      f +
      '](' +
      f +
      ') | ' +
      ps[0].region +
      ' | ' +
      [...new Set(ps.map((p) => p.era))].join(', ') +
      ' | ' +
      ps.length +
      ' | ' +
      ps.flatMap((p) => p.evidence).length +
      ' |',
  )
out(
  '\n지역별 표본은 ' +
    count(people, (p) => p.region)
      .map(([k, n]) => k + ' ' + n + '명')
      .join(', ') +
    '이다. 동양은 고대 중국, 서양은 그리스와 마케도니아 및 로마를 포함한다. 왕실, 관리와 사상가의 기록에 치우쳐 있다. 이 분포는 당시 인구나 현대의 인기 순위를 대표하지 않는다.\n',
)
out(
  'year는 정렬용 대표 연도다. 기원전은 음수로 입력했다. 생년, 즉위, 활동, 작품 또는 사본의 시기를 섞어 쓰므로 화면에는 불확실성을 포함한 years를 표시한다. dating은 추정 근거와 이견을 설명한다. 프타호테프는 [UCL의 작품 해설](https://www.ucl.ac.uk/museums-static/digitalegypt/literature/ptahhotep.html)에 따라 중왕국 문학으로, 아메네모페는 [런던 사본 EA 10474](https://thesaurus-linguae-aegyptiae.de/text/5JO44VJZERAB3HQUHMFSMNXH6I?lang=de)의 추정 연대로 분류했다. 이를 두 사람의 생몰년으로 해석할 수 없다.\n',
)
out('## 상담 방식과 근거\n')
out(
  '상담 주제는 편집자가 각 인물에 3개씩 부여했다. 고유 표기는 ' +
    labels.length +
    '종이다. 많이 등장하는 표기 8개는 ' +
    labels
      .slice(0, 8)
      .map(([k, n]) => k + ' ' + n + '회')
      .join(', ') +
    '다. 비슷한 낱말을 통합하지 않았다.\n',
)
out(
  '각 JSON의 evidence[].detail에는 기록을 한국어로 요약해 두었다. lens는 창작한 상담 방향, interpretation은 그 발상에 이른 이유다. personality(상담 성격), greeting(첫인사), introduction(기록을 바탕으로 쓴 자기소개), outlook(성격과 소신을 드러내는 말), invitation(고민을 묻는 말), voice(응답 지침) 및 초상은 창작물이다. 실제 발언이나 심리검사 결과로 사용할 수 없다. limits에는 사료만으로 단정하기 어려운 지점을 적었다.\n',
)
out(
  '인물 ' +
    people.filter((p) => p.evidence.some((e) => e.counselExample)).length +
    '명의 자료에 상담 예시(evidence[].counselExample) ' +
    evidence.filter((e) => e.counselExample).length +
    '개를 덧붙였다. 본문과 대조한 기록을 바탕으로 각 인물이 자신의 경험이나 사상에 빗대어 고민에 답하는 장면을 상상해 쓴 대사다. 실제 발언을 인용한 대목은 없다.\n',
)
out(
  '각 근거의 review를 집계하면 ' +
    count(evidence, (e) => e.review)
      .map(([k, n]) => k + ' ' + n + '건')
      .join(', ') +
    '이다. 본문 대조는 연결한 자료의 해당 대목이 요약을 뒷받침한다는 뜻이다. 번역본, 소장품 해설, 연대표와 백과사전을 포함한다. 고대인의 성격이나 실제 발언을 보증하지 않는다. 상담 요청의 evidence에는 본문 대조 항목만 포함한다. 대표 연대는 별도 필드로 전달한다.\n',
)
out(
  '인물별 검토표에서 기록과 창작을 나란히 볼 수 있다. [이집트](audit-egypt.md) · [고대 중국](audit-east.md) · [그리스·마케도니아와 로마](audit-west.md)\n',
)
out('| 인물과 근거 예시 | 표시 연대 | 창작한 상담 방향 |\n|---|---|---|')
for (const p of people)
  out('| [' + p.name + '](' + p.evidence[0].url + ') | ' + p.years + ' | ' + p.lens + ' |')
out('\n## 인물 관계도\n')
out(
  '인물 ' +
    people.length +
    '명 중 ' +
    degrees.length +
    '명에 대해 ' +
    edges.length +
    '개 관계를 표시한다. ' +
    isolates.map((p) => p.name).join(', ') +
    '의 경우 이 목록에서 근거를 확보한 연결이 없다. 관계 기록의 서로 다른 URL은 ' +
    unique(edges.map((e) => e.url)) +
    '개다. 연결 수 상위 인물은 ' +
    degrees
      .slice(0, 5)
      .map(([id, n]) => find(id).name + ' ' + n + '건')
      .join(', ') +
    '이다. 자료 선택에 따른 수치다.\n',
)
out(
  '관계명과 연결 근거를 함께 읽는다. 실선은 구체적 인물 관계를 나타내며 전승도 포함한다. 점선은 저술·정책·사상 간의 연결로 당사자의 만남을 전제하지 않는다. 예컨대 플라톤과 키케로는 대화편의 영향을 통해 이어진다. from과 to는 기록 편집 순서이며 전부 상하 관계를 의미하지 않는다.\n',
)
for (const [f, es] of links) {
  out('### [' + f + '](../relations/' + f + ') · ' + es.length + '건\n')
  for (const e of es)
    out(
      '- ' +
        find(e.from).name +
        ' · ' +
        find(e.to).name +
        ' · [' +
        e.label +
        '](' +
        e.url +
        ') — ' +
        e.detail,
    )
  out('')
}
out('## 출전과 재집계\n')
out(
  '아메네모페 사본의 연대를 다룬 TLA 주석은 검색에 수록된 부분까지만 확인했다. 이 사본을 프삼티크 1세 시기로 보는 견해는 [호프만(2009), 377쪽](https://archiv.ub.uni-heidelberg.de/propylaeumdok/2456/1/Hoffmann_Die_Entstehung_der_demotischen_Erzaehlliteratur.pdf#page=27)에서 확인했다. 두 자료가 공통으로 인용한 베르호벤의 연구서는 직접 검토하지 못했다. 교훈의 내용은 별도로 판본과 대조했다. 이집트 교훈문학 일부는 Peter Dils 편집, Simon D. Schweitzer XML 변환 [AED-TEI](https://github.com/simondschweitzer/aed-tei)를 요약했다. 해당 요약은 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)이다. 각 항목의 원자료 접근 조건을 따르며, 전문가의 전체 감수는 거치지 않았다.\n',
)
out('저장소 루트에서 `node src/eda.mjs`를 실행하면 인물과 관계 JSON을 읽어 이 문서를 갱신한다.')

const output = projectPath('data/persona/readme.md')
const markdown = lines.join('\n') + '\n'
if (process.argv.includes('--check')) {
  if ((await readFile(output, 'utf8')) !== markdown)
    throw Error('인물 통계가 달라졌습니다. npm run eda로 갱신하세요.')
} else {
  await writeFile(output, markdown)
}
