import { $ } from './ui.js'
import './sound.js'
import { spring } from './motion.js'

// Visual depth is independent of the two hit regions. Both move with the world.
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const camera = $('#camera'),
  gate = $('#gate'),
  lights = $('#lights'),
  ctx = lights.getContext('2d')
const dots = Array.from({ length: 60 }, () => [
  Math.random(),
  Math.random(),
  Math.random() * 6,
  Math.random() * 2 + 0.55,
])
let w,
  h,
  start = performance.now(),
  raf,
  x = 0,
  y = 0,
  tx = 0,
  ty = 0
function resize() {
  w = innerWidth
  h = innerHeight
  const d = Math.min(devicePixelRatio, 2)
  lights.width = w * d
  lights.height = h * d
  ctx.setTransform(d, 0, 0, d, 0, 0)
}
resize()
addEventListener('resize', resize)
addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse') return
  tx = (0.5 - e.clientX / w) * 14
  ty = (0.5 - e.clientY / h) * 10
})
// Keep the first frame and the flight on the same image layer. Start only
// after both scenes decode, and let the compositor move them without JS draws.
const forest = $('#forest')
const tunnel = $('#path')
const ease = (v) => Math.max(0, Math.min(1, v))
let arriving = true
let fallback
function finish() {
  if (!arriving) return
  arriving = false
  clearTimeout(fallback)
  gate.hidden = true
  forest.classList.add('arrived')
  motion()
}
if (!reduced.matches) {
  tunnel.src = '/assets/path.webp'
  fallback = setTimeout(finish, 6000)
  Promise.all([tunnel.decode(), $('#view').decode()])
    .then(() => {
      if (!arriving) return
      tunnel.addEventListener('animationend', finish, { once: true })
      gate.classList.add('ready')
    })
    .catch(finish)
} else finish()
reduced.addEventListener('change', finish)
// Touch browsers can retarget the click to a button revealed by the skip.
let skipping = false
forest.addEventListener('pointerdown', (event) => {
  if (!event.isPrimary) return
  skipping = arriving
  if (skipping) finish()
})
forest.addEventListener(
  'click',
  (event) => {
    if (skipping && event.detail) event.stopPropagation()
    skipping = false
  },
  true,
)
forest.addEventListener('focusin', finish, { once: true })

export function illuminate(target) {
  finish()
  if (reduced.matches) return
  forest.dataset.destination = target
}
// Reuse one soft light instead of building a gradient per firefly per frame.
const spark = document.createElement('canvas')
spark.width = spark.height = 64
const brush = spark.getContext('2d')
const glow = brush.createRadialGradient(32, 32, 0, 32, 32, 32)
glow.addColorStop(0, '#fffad7')
glow.addColorStop(0.16, '#ffeb98')
glow.addColorStop(0.45, '#ffd35255')
glow.addColorStop(1, '#ffd35200')
brush.fillStyle = glow
brush.fillRect(0, 0, 64, 64)

let lastFrame
function paint(time) {
  const t = (time - start) / 1000
  const dt = Math.min(64, time - (lastFrame ?? time))
  lastFrame = time
  if (Math.abs(tx - x) + Math.abs(ty - y) > 0.01) {
    const mix = 1 - Math.exp(-dt / 290)
    x += (tx - x) * mix
    y += (ty - y) * mix
    camera.style.translate = x + 'px ' + y + 'px'
  }
  ctx.clearRect(0, 0, w, h)
  for (const [a, b, phase, r] of dots) {
    const px = w * a + 18 * Math.sin(t * 0.32 + phase) + r * x
    const py = ((b * h - t * (r * 3) + h * 100) % h) + 9 * Math.cos(t * 0.46 + phase) + r * y
    ctx.globalAlpha = 0.54 + 0.45 * Math.sin(phase + t * r * 0.67)
    ctx.drawImage(spark, px - r * 5, py - r * 5, r * 10, r * 10)
  }
  raf = requestAnimationFrame(paint)
}
function motion() {
  cancelAnimationFrame(raf)
  if (!arriving && !reduced.matches && !document.hidden && !$('dialog').open)
    raf = requestAnimationFrame(paint)
  else ctx.clearRect(0, 0, w, h)
}
document.addEventListener('visibilitychange', motion)
reduced.addEventListener('change', motion)
new MutationObserver(motion).observe($('dialog'), { attributes: true, attributeFilter: ['open'] })
motion()

// Place the glints along the miniature roof, lanterns and paper edges.
const tall = matchMedia('(max-aspect-ratio:9/10)')
function placeLights() {
  const roof = tall.matches
    ? [
        [12, 30],
        [34, 29],
        [42, 48],
        [16, 49],
        [32, 41],
        [23, 56],
      ]
    : [
        [12, 29],
        [23, 21],
        [36, 38],
        [27, 57],
        [16, 61],
        [31, 45],
      ]
  const book = tall.matches
    ? [
        [61, 61],
        [85, 58],
        [93, 63],
        [68, 69],
        [78, 65],
      ]
    : [
        [71, 51],
        [84, 52],
        [90, 63],
        [76, 65],
        [80, 60],
      ]
  for (const [where, coords] of [
    ['.cottage', roof],
    ['.volume', book],
  ]) {
    $(where)
      .querySelectorAll('i')
      .forEach((el) => el.remove())
    coords.forEach(([x, y], i) => {
      const star = document.createElement('i')
      star.style.cssText = '--x:' + x + '%;--y:' + y + '%;--delay:' + i * 50 + 'ms'
      $(where).append(star)
    })
  }
}
placeLights()
tall.addEventListener('change', placeLights)

// Only one scroll at a time, even when a pointer and keyboard share the scene.
let preview
function positionPreview() {
  if (!preview) return
  const { place, hint, touchY } = preview
  const label = hint.parentElement
  const bounds = label.getBoundingClientRect()
  const scale = bounds.width / label.offsetWidth
  const margin = (hint.offsetWidth * scale) / 2 + 14
  const center = bounds.left + bounds.width / 2
  const clamped = Math.max(margin, Math.min(innerWidth - margin, center))
  hint.style.setProperty('--hint-shift', (clamped - center) / scale + 'px')

  // The two labels are staggered in the portrait artwork.
  const hut = $('.hut span').getBoundingClientRect()
  const overlapsHut = place.matches('.stump') && clamped - margin < hut.right
  let lift = overlapsHut ? Math.max(0, bounds.top - hut.top) / scale : 0
  if (touchY != null) {
    // Keep the copy above a fingertip when there's room below the forest title.
    const top = $('.intro').getBoundingClientRect().bottom + 12
    const space = (bounds.top - top) / scale - hint.offsetHeight - 36
    lift = Math.max(lift, Math.min(space, (bounds.top - touchY) / scale + 12))
  }
  hint.style.setProperty('--hint-lift', lift + 'px')
}

for (const place of forest.querySelectorAll('.place')) {
  const hint = place.querySelector('.place-hint')
  const lift = spring((value) => {
    const progress = ease(value / 100)
    hint.style.opacity = progress
    hint.style.transform = `translateY(${8 * (1 - progress)}px) scale(${0.965 + 0.035 * progress})`
  })
  function hide() {
    if (preview?.place !== place) return
    const touching = preview.touchY != null
    preview = null
    if (touching) {
      lift.set(0)
      delete place.dataset.hint
    } else lift.to(0, () => delete place.dataset.hint, undefined, 0.17)
  }
  function reveal(touchY) {
    if (preview?.place === place || $('#sheet').open) return
    preview?.hide()
    preview = { place, hint, hide, touchY }
    positionPreview()
    place.dataset.hint = ''
    // Show the words on contact; only the last few pixels settle into place.
    if (touchY != null) lift.set(82)
    lift.to(100, undefined, undefined, touchY != null ? 0.16 : 0.24)
  }

  place.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse') reveal()
  })
  place.addEventListener('pointerleave', hide)
  place.addEventListener('focus', () => {
    if (place.matches(':focus-visible')) reveal()
  })
  place.addEventListener('blur', hide)

  // A touch on the artwork is only a preview. The pill and its icons still enter the room.
  // Remember the initial target until the synthetic click that follows pointerup.
  let artworkTouch = false
  place.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0) return
    artworkTouch = event.pointerType !== 'mouse' && event.target === place
    if (artworkTouch) {
      place.dataset.artwork = ''
      reveal(event.clientY)
    }
  })
  function release(event) {
    if (!event.isPrimary || !artworkTouch) return
    delete place.dataset.artwork
    hide()
  }
  place.addEventListener('pointerup', release)
  place.addEventListener('pointercancel', release)
  place.addEventListener('click', (event) => {
    if (artworkTouch && event.detail) event.stopPropagation()
    artworkTouch = false
    hide()
  })
}
addEventListener('resize', positionPreview)
addEventListener('keydown', (event) => {
  if (event.key === 'Escape') preview?.hide()
})
