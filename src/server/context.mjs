import { INPUT_LIMIT, inputSize } from './budget.mjs'

const encoder = new TextEncoder()
const size = (value) => encoder.encode(JSON.stringify(value)).length

// Leave room for the next 500-character question, escaping and the request envelope.
export const MAX_BODY = 256 * 1024
export function signedWindow(turns, roomId) {
  let remaining = (roomId ? MAX_BODY : 32_768) - 4096
  for (let i = turns.length - 2; i >= 0; i -= 2) {
    remaining -= size(turns.slice(i, i + 2))
    if (remaining < 0) return turns.slice(i + 2)
  }
  return turns
}

// The same input ceiling applies to both classification and the sourced answer.
// When a room grows past it, keep pairs intact and restore chronological order.
export function fitContext(payload) {
  if (inputSize(payload) <= INPUT_LIMIT) return payload
  const input = JSON.parse(payload.input)
  const history = input.history
  if (!history.length) return payload
  input.history = []
  const terms = new Set(
    (input.current.match(/[가-힣a-zA-Z0-9]{2,}/gu) || []).map((word) =>
      word.replace(/^([가-힣]{2,})(?:에게|이랑|랑|하고|은|는|이|가|을|를|와|과|의|도|에)$/u, '$1'),
    ),
  )
  const pairs = []
  for (let i = 0; i < history.length; i += 2) {
    const turns = history.slice(i, i + 2)
    const text = turns.map((m) => m.content).join(' ')
    const score = [...terms].filter((term) => text.includes(term)).length
    const priority = i >= history.length - 4 ? 3 : i === 0 ? 2 : score ? 1 : 0
    pairs.push({ i, turns, priority, score })
  }
  pairs.sort((a, b) => b.priority - a.priority || b.score - a.score || b.i - a.i)
  const selected = []
  let remaining = INPUT_LIMIT - inputSize({ ...payload, input: JSON.stringify(input) })
  for (const pair of pairs) {
    const cost = size(pair.turns)
    if (cost <= remaining) {
      selected.push(pair)
      remaining -= cost
    }
  }
  input.history = selected.sort((a, b) => a.i - b.i).flatMap((p) => p.turns)
  return { ...payload, input: JSON.stringify(input) }
}
