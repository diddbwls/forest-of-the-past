import east from '../../data/relations/east.json' with { type: 'json' }
import egypt from '../../data/relations/egypt.json' with { type: 'json' }
import west from '../../data/relations/west.json' with { type: 'json' }

const edges = [...east, ...egypt, ...west]
const aliases = {
  augustus: ['옥타비아누스', '옥타비우스', '옥타비안'],
  caesar: ['시저'],
  alexander: ['알렉산더'],
}
const compact = (s) => s.normalize('NFKC').replace(/[\s\p{P}\p{Cf}]/gu, '')
const pairQuestion =
  /^(?:그래서|근데|아니|그럼|대체|역사적으로|정확히|혹시){0,3}(?:너네|너희|니네|둘이|둘은|둘의|둘|두사람|그사람|그분|너|넌|당신|@|와|과|하고|이랑|랑|는|은|가|의|도|이|무슨|뭔|어떤|어떻게된|대체|정확히|원래|서로|진짜|실제로){0,14}(?:사이|관계)(?:가|는|를)?(?:야|였어|였지|였냐고|였어요|였나요|였습니까|냐|냐고|니|지|인가요|예요|임|인데|뭐야|뭔데|어때|어땠어|어떻게돼|알려줘|말해줘)?요?$/

// Only simple questions about the speaker and one identifiable person take
// the direct route. Mixed requests and ambiguous references stay with the model.
export function relationship(persona, people, messages) {
  const question = compact(messages.at(-1).content)
  if (!/사이|관계/.test(question)) return
  const names = new Map()
  for (const { id, name } of people) {
    const full = compact(name)
    for (const n of [full, full.replace(/\d+세$/, ''), ...(aliases[id] || [])]) {
      if (n && /^[가-힣0-9]+$/.test(n)) names.set(n, id)
    }
  }
  // Match 옥타비아누스 before 옥타비아, including when both spellings occur.
  if (!names.size) return
  const pattern = new RegExp([...names.keys()].sort((a, b) => b.length - a.length).join('|'), 'gu')
  function mentions(text) {
    const ids = new Set()
    const masked = text.replace(pattern, (n) => {
      const id = names.get(n)
      if (id !== persona.id) ids.add(id)
      return '@'
    })
    return { ids, masked }
  }
  let { ids, masked } = mentions(question)
  if (!pairQuestion.test(masked)) return
  if (!ids.size) {
    if (!/너네|니네|너희|둘|두사람|그사람|그분/.test(question)) return
    // A reply may name other participants in the event. Prefer the visitor's
    // explicit subject within each exchange, then consider the speaker's reply.
    for (let i = messages.length - 3; i >= 0; i -= 2) {
      const earlier = mentions(compact(messages[i].content))
      ids = earlier.ids
      if (!ids.size && !pairQuestion.test(earlier.masked))
        ids = mentions(compact(messages[i + 1].content)).ids
      if (ids.size) break
    }
  }
  if (ids.size !== 1) return
  const [other] = ids
  const edge = edges.find(
    ({ from, to }) => (from === persona.id && to === other) || (to === persona.id && from === other),
  )
  if (!edge) return
  const name = people.find((p) => p.id === other).name
  return {
    title: edge.title,
    url: edge.url,
    detail: edge.detail,
    pair: [persona.name, name],
    label: edge.label,
  }
}
