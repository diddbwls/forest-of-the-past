const marker = document.querySelector('#indicator')
let latest = 0

export async function refreshIndicator() {
  if (document.hidden) return
  const seq = ++latest
  let value = ''
  try {
    const res = await fetch('/api/indicator', { cache: 'no-store', signal: AbortSignal.timeout(5000) })
    if (res.ok) value = await res.text()
  } catch {
    // The forest works even when the indicator is unavailable.
  }
  if (seq === latest) marker.textContent = /^\d{6}$/.test(value) ? value : ''
}

refreshIndicator()
document.addEventListener('visibilitychange', refreshIndicator)
