import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

type FrameLayout = {
  viewport: HTMLDivElement
  sheet: HTMLDivElement
  stripFrames: HTMLButtonElement[]
  sheetFrames: HTMLButtonElement[]
}

export function filmSheetOrigins({ viewport, sheet, stripFrames }: FrameLayout, offsetX = () => 0) {
  return {
    x: (index: number, frame: HTMLButtonElement) => {
      const source = stripFrames[index].getBoundingClientRect()
      const start = source.left + source.width / 2 - offsetX()
      const end = sheet.getBoundingClientRect().left + frame.offsetLeft + frame.offsetWidth / 2
      return Math.max(-viewport.clientWidth, start - end)
    },
    y: (index: number, frame: HTMLButtonElement) => {
      const source = stripFrames[index].getBoundingClientRect()
      const start = source.top + source.height / 2
      const end = sheet.getBoundingClientRect().top + frame.offsetTop + frame.offsetHeight / 2
      return start - end
    },
    scale: (index: number, frame: HTMLButtonElement) => Math.min(1.65, stripFrames[index].offsetWidth / frame.offsetWidth),
  }
}

export function mountSwipeSheet(layout: FrameLayout & {
  section: HTMLElement
  body: HTMLDivElement
  strip: HTMLDivElement
  motion: boolean
  isDialogOpen: () => boolean
}) {
  const { section, body, strip, viewport, sheet, stripFrames, sheetFrames, motion, isDialogOpen } = layout
  const origins = filmSheetOrigins(layout)
  let settleTimer = 0
  let transition: gsap.core.Timeline | undefined
  let armed = true

  section.dataset.filmLayout = 'swipe'
  section.dataset.sheetState = 'strip'
  sheet.inert = true

  const resize = new ResizeObserver(() => {
    if (section.dataset.sheetState === 'sheet') body.style.height = sheet.offsetHeight + 'px'
  })
  resize.observe(sheet)

  function open(focus = false) {
    if (section.dataset.sheetState !== 'strip' || isDialogOpen()) return
    window.clearTimeout(settleTimer)
    armed = false
    const moveFocus = focus || strip.contains(document.activeElement)
    section.dataset.sheetState = 'opening'
    strip.inert = true

    function finish() {
      section.dataset.sheetState = 'sheet'
      sheet.inert = false
      body.style.height = sheet.offsetHeight + 'px'
      if (focus) body.scrollIntoView({ block: 'start', behavior: 'instant' })
      if (moveFocus) sheetFrames[0]?.focus({ preventScroll: true })
      ScrollTrigger.refresh()
    }

    if (!motion) {
      gsap.set(strip, { autoAlpha: 0 })
      gsap.set(sheet, { autoAlpha: 1 })
      finish()
      return
    }

    transition = gsap.timeline({ onComplete: finish })
      .to(body, { height: sheet.offsetHeight, duration: .52, ease: 'power2.inOut' }, 0)
      .fromTo(sheet, { autoAlpha: 0 }, { autoAlpha: 1, duration: .22 }, 0)
      .to(strip, { autoAlpha: 0, duration: .22 }, .035)
      .fromTo(sheetFrames, origins, {
        x: 0,
        y: 0,
        scale: 1,
        duration: .43,
        stagger: .026,
        ease: 'power2.inOut',
      }, 0)
  }

  function close() {
    if (section.dataset.sheetState !== 'sheet') return
    section.dataset.sheetState = 'closing'
    sheet.inert = true

    function finish() {
      section.dataset.sheetState = 'strip'
      strip.inert = false
      gsap.set(body, { clearProps: 'height' })
      gsap.set(sheetFrames, { clearProps: 'transform' })
      const visibleFrame = stripFrames.find(frame => frame.getBoundingClientRect().right > viewport.getBoundingClientRect().right - viewport.clientWidth * .4)
      visibleFrame?.focus({ preventScroll: true })
      ScrollTrigger.refresh()
    }

    if (!motion) {
      gsap.set(strip, { autoAlpha: 1 })
      gsap.set(sheet, { autoAlpha: 0 })
      finish()
      return
    }

    transition = gsap.timeline({ onComplete: finish })
      .to(body, { height: strip.offsetHeight, duration: .4, ease: 'power2.inOut' }, 0)
      .to(sheetFrames, { ...origins, duration: .34, ease: 'power2.inOut' }, 0)
      .to(sheet, { autoAlpha: 0, duration: .23 }, .09)
      .to(strip, { autoAlpha: 1, duration: .23 }, .12)
  }

  function onScroll() {
    window.clearTimeout(settleTimer)
    if (section.dataset.sheetState !== 'strip') return
    const travel = viewport.scrollWidth - viewport.clientWidth
    if (travel <= 0) return
    const remaining = travel - viewport.scrollLeft
    if (remaining > 8) armed = true
    if (armed && remaining <= 3) settleTimer = window.setTimeout(open, 140)
  }

  return {
    open,
    close,
    onScroll,
    destroy() {
      window.clearTimeout(settleTimer)
      transition?.kill()
      resize.disconnect()
      gsap.set(body, { clearProps: 'height' })
      gsap.set([strip, sheet], { clearProps: 'opacity,visibility' })
      gsap.set(sheetFrames, { clearProps: 'transform' })
      strip.inert = false
      sheet.inert = false
      delete section.dataset.filmLayout
      delete section.dataset.sheetState
    },
  }
}
