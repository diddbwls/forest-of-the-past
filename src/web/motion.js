// A one-dimensional spring. Position and velocity survive retargeting and grabs.
export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches
export function spring(paint) {
  let x = 0,
    speed = 0,
    raf
  function stop() {
    cancelAnimationFrame(raf)
    return x
  }
  function set(value) {
    stop()
    speed = 0
    paint((x = value))
  }
  function to(target, done, velocity = speed, response = 0.3) {
    stop()
    if (reducedMotion()) {
      set(target)
      done?.()
      return
    }
    speed = velocity
    const omega = (2 * Math.PI) / response
    const damping = Math.abs(velocity) > 80 ? 0.84 : 1
    let last = performance.now()
    function step(now) {
      let dt = Math.min((now - last) / 1000, 0.064)
      last = now
      // Short integration steps keep the spring stable on slower displays.
      while (dt > 0) {
        const t = Math.min(dt, 1 / 240)
        speed += (omega * omega * (target - x) - 2 * damping * omega * speed) * t
        x += speed * t
        dt -= t
      }
      if (reducedMotion() || (Math.abs(target - x) < 0.45 && Math.abs(speed) < 12)) {
        set(target)
        done?.()
      } else {
        paint(x)
        raf = requestAnimationFrame(step)
      }
    }
    raf = requestAnimationFrame(step)
  }
  return { set, stop, to }
}

// Track one axis in CSS pixels. Include release time so a pause kills momentum.
export function track(handle, axis, { start, move, end }) {
  let drag
  const coordinate = axis === 'x' ? 'clientX' : 'clientY'
  handle.addEventListener('pointerdown', (e) => {
    if (drag || !e.isPrimary || e.button !== 0 || start(e) === false) return
    handle.setPointerCapture(e.pointerId)
    drag = {
      id: e.pointerId,
      origin: e[coordinate],
      samples: [[e.timeStamp, e[coordinate]]],
      moved: false,
    }
  })
  function sample(e) {
    const pos = e[coordinate],
      delta = pos - drag.origin
    const samples = drag.samples
    samples.push([e.timeStamp, pos])
    while (samples.length > 1 && e.timeStamp - samples[0][0] > 90) samples.shift()
    if (Math.abs(delta) > 7) drag.moved = true
    if (drag.moved) move(delta)
  }
  handle.addEventListener('pointermove', (e) => {
    if (e.pointerId === drag?.id) sample(e)
  })
  function release(e) {
    if (e.pointerId !== drag?.id) return
    const cancel = e.type !== 'pointerup'
    if (!cancel) sample(e)
    const { samples, moved } = drag
    drag = null
    const [time, position] = samples[0]
    const velocity =
      cancel || !moved ? 0 : ((e[coordinate] - position) * 1000) / Math.max(12, e.timeStamp - time)
    end({ cancel, moved, velocity: Math.max(-3000, Math.min(3000, velocity)) })
  }
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'])
    handle.addEventListener(event, release)
}
export function projected(position, velocity) {
  const decay = 0.994
  return position + ((velocity / 1000) * decay) / (1 - decay)
}

// Some touch browsers defer :active until they have ruled out scrolling.
// Paint on contact, but let native clicks and scroll cancellation decide the action.
export function pressFeedback() {
  let press
  function clear(e) {
    if (!press || (e.pointerId != null && press.id !== e.pointerId)) return
    delete press.button.dataset.pressed
    press = undefined
  }
  document.addEventListener(
    'pointerdown',
    (e) => {
      const button = e.target.closest('button:enabled')
      if (!button || !e.isPrimary || e.button !== 0 || e.pointerType === 'mouse') return
      clear(e)
      press = { id: e.pointerId, button, box: button.getBoundingClientRect() }
      button.dataset.pressed = ''
    },
    true,
  )
  document.addEventListener(
    'pointermove',
    (e) => {
      if (press?.id !== e.pointerId) return
      const { left, right, top, bottom } = press.box
      press.button.toggleAttribute(
        'data-pressed',
        e.clientX > left - 10 &&
          e.clientX < right + 10 &&
          e.clientY > top - 10 &&
          e.clientY < bottom + 10,
      )
    },
    { passive: true },
  )
  for (const name of ['pointerup', 'pointercancel']) document.addEventListener(name, clear, true)
  window.addEventListener('blur', clear)
}
