// Measure both states in the same dialog. Animate the spine from the closed
// cover's left edge to the middle of the final spread.
export function fanPages(sheet, origin, oldDialog, cover) {
  const spread = sheet.querySelector('.spread')
  spread.style.animation = 'none'
  const box = spread.getBoundingClientRect(),
    end = sheet.getBoundingClientRect()
  const dx = origin.left - box.left - box.width / 2
  const dy = origin.top + origin.height / 2 - box.top - box.height / 2
  const sx = (origin.width * 2) / box.width,
    sy = origin.height / box.height
  const stage = document.createElement('div')
  stage.className = 'folio'
  stage.setAttribute('aria-hidden', 'true')
  const count = 13
  stage.innerHTML =
    '<div class="binding"></div>' +
    Array.from(
      { length: count },
      (_, i) => '<div class="paper" style="--offset:' + i + '"><i></i></div>',
    ).join('')
  cover.className = 'cover coverFlight'
  stage.append(cover)
  sheet.append(stage)
  Object.assign(stage.style, {
    left: box.left - end.left + 'px',
    top: box.top - end.top + 'px',
    width: box.width + 'px',
    height: box.height + 'px',
  })
  const ease = 'cubic-bezier(.22,.7,.21,1)'
  sheet.animate(
    [
      {
        clipPath:
          'inset(' +
          Math.max(0, (end.height - oldDialog.height) / 2) +
          'px ' +
          Math.max(0, (end.width - oldDialog.width) / 2) +
          'px round 8px)',
      },
      { clipPath: 'inset(0px 0px round 8px)' },
    ],
    { duration: 860, easing: ease },
  )
  stage.animate(
    [
      { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(5deg) scale(' + sx + ',' + sy + ')' },
      { transform: 'translate(0,0) rotate(-1deg) scale(.91,.87)', offset: 0.7 },
      { transform: 'none' },
    ],
    { duration: 1480, easing: 'cubic-bezier(.32,.05,.23,1)', fill: 'forwards' },
  )
  const panels = [...stage.querySelectorAll('.paper')].reverse()
  panels.unshift(cover)
  panels.forEach((leaf, i) => {
    const delay = i === 0 ? 0 : 170 + i * 55
    const duration = i === 0 ? 550 : 525
    leaf.animate(
      [
        { transform: 'rotateY(0deg)', filter: 'brightness(1)' },
        { transform: 'rotateY(-64deg) skewY(-4deg)', filter: 'brightness(1.05)', offset: 0.38 },
        { transform: 'rotateY(-110deg) skewY(4deg)', filter: 'brightness(.85)', offset: 0.6 },
        { transform: 'rotateY(-179.7deg)', filter: 'brightness(1)' },
      ],
      { duration, delay, easing: 'ease-in-out', fill: 'forwards' },
    )
    // Front sheets are above the stack on the right and below it on the left.
    leaf.animate([{ zIndex: 50 - i }, { zIndex: i + 1 }], {
      duration: 1,
      delay: delay + duration * 0.5,
      fill: 'both',
    })
  })
  const body = sheet.querySelector('.body')
  body.inert = true
  const fadeIn = body.animate(
    [
      { opacity: 0, transform: 'scale(.985)' },
      { opacity: 1, transform: 'none' },
    ],
    { duration: 320, delay: 1320, fill: 'backwards' },
  )
  stage.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 255, delay: 1350, fill: 'forwards' })
  const done = () => {
    body.inert = false
    stage.remove()
  }
  fadeIn.finished.then(done, done)
}
