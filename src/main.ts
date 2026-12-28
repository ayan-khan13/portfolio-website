import { mountBadge } from './badge'

mountBadge(document.querySelector<HTMLElement>('.lanyard')!)

const time = document.querySelector('time')!
const localTime = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: true
})
function setTime() {
  time.textContent = localTime.format(new Date())
}
setTime()
setInterval(setTime, 10000)

document.querySelector('#year')!.textContent = String(new Date().getFullYear())
const menu = document.querySelector<HTMLElement>('#mobile-nav')!
menu.addEventListener('click', event => {
  if (event.target instanceof Element && event.target.closest('a')) menu.hidePopover()
})
matchMedia('(width > 800px)').addEventListener('change', () => menu.hidePopover?.())

// Keep keyboard navigation instant, including skip links and focus changes.
window.addEventListener('pointerdown', () => document.documentElement.classList.add('pointer'))
window.addEventListener('keydown', () => document.documentElement.classList.remove('pointer'))

const sections = [...document.querySelectorAll<HTMLElement>('main > section[id]')]
const links = document.querySelectorAll<HTMLAnchorElement>('nav a')
let current = ''
function syncNavigation() {
  const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
  const threshold = Math.max(110, window.innerHeight * .32)
  let active = ''
  for (const section of sections) {
    const top = section.getBoundingClientRect().top
    if (bottom || top <= threshold) active = '#' + section.id
    // A tall display may reach the page end with multiple anchor targets fully visible.
    if (bottom && top >= 65 && location.hash === '#' + section.id) break
  }
  if (active === current) return
  current = active
  for (const link of links) {
    if (link.hash === active) link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  }
}
window.addEventListener('scroll', syncNavigation, { passive: true })
window.addEventListener('resize', syncNavigation)
window.addEventListener('hashchange', syncNavigation)
document.addEventListener('toggle', syncNavigation, true)
syncNavigation()

const copy = document.querySelector<HTMLButtonElement>('.copy')!
const address = document.querySelector<HTMLAnchorElement>('.address a')!
const status = document.querySelector<HTMLElement>('.address [role=status]')!
let resetTimer: number
copy.addEventListener('click', async () => {
  window.clearTimeout(resetTimer)
  try {
    await navigator.clipboard.writeText(address.pathname)
    copy.classList.add('copied')
    status.textContent = 'Email copied'
  } catch {
    const range = document.createRange()
    range.selectNodeContents(address)
    const selection = window.getSelection()
    selection?.removeAllRanges()
    selection?.addRange(range)
    status.textContent = 'Copy the selected email address'
  }
  resetTimer = window.setTimeout(() => {
    copy.classList.remove('copied')
    status.textContent = ''
  }, 2400)
})
