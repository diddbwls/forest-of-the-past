// Nanodollars (integers). Standard pricing including a cache-write margin.
// See README before changing the model, endpoint, tools, or pricing.
export const MODEL = 'gpt-6-luna'
const INPUT = 150,
  OUTPUT = 600
export const TOKEN_LIMIT = 300
export const SERVICE_TIER = 'default'
export const LIMIT = 2_000_000_000

const bytes = new TextEncoder()
export const INPUT_LIMIT = 24_000
export function inputSize(payload) {
  // UTF-8 bytes are a deliberately conservative token estimate for plain text.
  return bytes.encode(payload.instructions + payload.input + JSON.stringify(payload.text)).length + 2048
}

export function estimateReservation(payload) {
  const maxInput = inputSize(payload)
  if (maxInput > INPUT_LIMIT) return null
  return maxInput * INPUT + payload.max_output_tokens * OUTPUT
}

export function settlement(amount, result) {
  const { input_tokens: input, output_tokens: output } = result.usage ?? {}
  const valid = Number.isSafeInteger(input) && Number.isSafeInteger(output) && input > 0 && output >= 0
  const mismatch =
    (result.model != null && result.model !== MODEL) ||
    (result.service_tier != null && result.service_tier !== SERVICE_TIER)
  // Incomplete usage keeps the entire reservation. Explicit changes in pricing still halt calls.
  if (!valid && !mismatch) return null
  const cost = valid ? input * INPUT + output * OUTPUT : amount
  if (result.model !== MODEL || result.service_tier !== SERVICE_TIER || cost > amount) return 'halt'
  return cost
}
