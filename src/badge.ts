import { spring } from 'motion'

type Point = { x: number; y: number }
type Drag = Point & { id: number; origin: Point; last: number; moved: boolean }

export function mountBadge(scene: HTMLElement) {
  const button = scene.querySelector<HTMLButtonElement>('.badge')!
  const front = button.querySelector<HTMLElement>('.front')!
  const back = button.querySelector<HTMLElement>('.back')!
  const card = scene.querySelector<HTMLElement>('.suspension')!
  const mount = scene.querySelector<HTMLElement>('.mount')!
  const strap = scene.querySelector<HTMLElement>('.strap')!
  const clasp = scene.querySelector<HTMLElement>('.clasp')!
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')

  let width = 0, length = 0, ribbon = 0
  let drag: Drag | undefined
  let frame = 0
  let flipped = false
  let dragged = false
  const position = { x: 0, y: 0 }
  const velocity = { ...position }

  function measure() {
    width = card.offsetWidth
    length = card.offsetTop + card.offsetHeight * .0533 - strap.offsetTop
    ribbon = strap.offsetHeight
    pose(position.x, position.y)
  }

  // The ribbon and clasp aim at the same attachment point. The paper can
  // twist independently and the top of the ribbon stays pinned to the masthead.
  function pose(x: number, y: number) {
    if (!width || !ribbon) return
    position.x = x
    position.y = y
    const angle = -Math.atan2(x, y + length) * 180 / Math.PI
    const stretch = 1 + (Math.hypot(x, length + y) - length) / ribbon
    const roll = 8 + angle * .43
    const tiltY = -6 - x * 42 / width
    const tiltX = 3 + y * 32 / width
    strap.style.transform = `rotate(${angle}deg) scaleY(${stretch})`
    card.style.transform = `translate3d(${x}px, ${y}px, 0) rotateZ(${roll}deg)`
    mount.style.transform = `rotateY(${tiltY}deg) rotateX(${tiltX}deg)`
    clasp.style.transform = `translateZ(6px) rotate(${angle - roll}deg)`
  }

  function settle() {
    cancelAnimationFrame(frame)
    if (reduce.matches) {
      pose(0, 0)
      return
    }
    const axis = (key: keyof Point) => spring({
      keyframes: [position[key], 0], velocity: velocity[key],
      mass: 1, stiffness: 100, damping: 10
    })
    const sx = axis('x'), sy = axis('y')
    const start = performance.now()
    function step(now: number) {
      const t = Math.max(now - start, 0)
      const px = sx.next(t), py = sy.next(t)
      pose(px.value, py.value)
      if (!px.done || !py.done) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
  }

  function resist(value: number, limit: number) {
    const extra = Math.abs(value) - limit
    if (extra <= 0) return value
    return Math.sign(value) * (limit + extra * .55 * limit / (limit + .55 * extra))
  }

  button.addEventListener('pointerdown', e => {
    if (drag || e.button !== 0 || !e.isPrimary) return
    cancelAnimationFrame(frame)
    button.setPointerCapture(e.pointerId)
    dragged = false
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, origin: { ...position }, last: e.timeStamp, moved: false }
    velocity.x = velocity.y = 0
  })

  button.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y
    if (!drag.moved && Math.hypot(dx, dy) < 6) return
    drag.moved = true
    const x = resist(drag.origin.x + dx, width * .41)
    const y = resist(drag.origin.y + dy, dy < 0 ? ribbon * .43 : width * .18)
    const dt = Math.max(8, e.timeStamp - drag.last) / 1000
    velocity.x = (x - position.x) / dt
    velocity.y = (y - position.y) / dt
    drag.last = e.timeStamp
    pose(x, y)
  })

  function release(e: PointerEvent) {
    if (!drag || e.pointerId !== drag.id) return
    dragged = drag.moved
    if (e.type !== 'pointerup' || e.timeStamp - drag.last > 50) velocity.x = velocity.y = 0
    // A hard flick should never put the card outside its column for long.
    velocity.x = Math.max(-width * 3, Math.min(width * 3, velocity.x))
    velocity.y = Math.max(-ribbon * 3, Math.min(ribbon * 3, velocity.y))
    drag = undefined
    if (position.x || position.y) settle()
  }
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
    button.addEventListener(event, release)
  }

  button.addEventListener('click', e => {
    if (e.detail && dragged) return
    flipped = !flipped
    button.classList.toggle('turning', e.detail > 0)
    button.setAttribute('aria-pressed', String(flipped))
    front.ariaHidden = String(flipped)
    back.ariaHidden = String(!flipped)
  })
  reduce.addEventListener('change', () => {
    cancelAnimationFrame(frame)
    if (!drag) pose(0, 0)
  })
  new ResizeObserver(measure).observe(scene)
  measure()
}
