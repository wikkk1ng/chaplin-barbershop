import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const cinematicViewport = '(min-width: 900px) and (min-height: 600px) and (pointer: fine) and (prefers-reduced-motion: no-preference)'

export function mountHeroMotion(stage: HTMLElement) {
  const media = gsap.matchMedia()

  media.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.timeline({ defaults: { ease: 'power3.out' } })
      .from('.hero-letter', { yPercent: 107, duration: 0.94, stagger: 0.035 }, 0)
      .from('.hero-hat-lift', { y: -14, opacity: 0, scale: 0.96, duration: 0.89 }, 0.23)
      .from('.hero-copy > *', { y: 15, opacity: 0, duration: 0.54, stagger: 0.075 }, 0.53)
      .from('.hero-endline > *', { opacity: 0, duration: 0.55 }, 0.9)
  }, stage)

  media.add([
    '(max-width: 899px) and (prefers-reduced-motion: no-preference)',
    '(max-height: 599px) and (prefers-reduced-motion: no-preference)',
    '(pointer: coarse) and (prefers-reduced-motion: no-preference)',
  ].join(', '), () => {
    gsap.from('.iris-message > *', {
      y: 12,
      opacity: 0,
      duration: 0.55,
      stagger: 0.075,
      ease: 'power2.out',
      scrollTrigger: { trigger: '.iris-message', start: 'top 95%', once: true },
    })
  }, stage)

  media.add(cinematicViewport, () => {
    stage.dataset.scrollScene = 'true'
    const iris = stage.querySelector<HTMLElement>('.hero-iris')!
    const irisMessage = stage.querySelector<HTMLElement>('.iris-message')!

    gsap.set(iris, { clipPath: 'circle(0% at 50% 46%)' })
    gsap.set(irisMessage, { autoAlpha: 0, y: 20 })

    gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: stage,
        start: 'top top',
        end: () => `+=${Math.round(stage.clientHeight * 1.95)}`,
        pin: true,
        scrub: 0.65,
        invalidateOnRefresh: true,
      },
    })
      .to('.hero-hat-scroll', { yPercent: -14, rotation: -13, duration: 0.2 }, 0)
      .to('.hero-heading', { yPercent: -4, scale: 1.025, duration: 0.2 }, 0)
      .to('.hero-copy, .hero-endline', { autoAlpha: 0, y: -16, duration: 0.2 }, 0)
      .to('.hero-hat-scroll', { yPercent: -143, rotation: -22, autoAlpha: 0, duration: 0.23 }, 0.2)
      .to('.hero-heading', { scale: 1.39, yPercent: -12, autoAlpha: 0, duration: 0.23 }, 0.2)
      .to('.hero-kicker, .hero-ornament', { autoAlpha: 0, duration: 0.22 }, 0.18)
      .to(iris, { clipPath: 'circle(9% at 50% 46%)', duration: 0.19 }, 0.21)
      .to(iris, { clipPath: 'circle(81% at 50% 46%)', duration: 0.42 }, 0.4)
      .fromTo('.iris-image', { scale: 1.13 }, { scale: 1, duration: 0.58 }, 0.24)
      .to(irisMessage, { autoAlpha: 1, y: 0, duration: 0.2 }, 0.8)

    const hat = stage.querySelector<HTMLElement>('.hero-hat-parallax')!
    const wordmark = stage.querySelector<HTMLElement>('.hero-type-parallax')!
    const ornaments = stage.querySelector<HTMLElement>('.hero-decoration-parallax')!
    const moveHatX = gsap.quickTo(hat, 'x', { duration: 0.75, ease: 'power3.out' })
    const moveHatY = gsap.quickTo(hat, 'y', { duration: 0.75, ease: 'power3.out' })
    const tiltHat = gsap.quickTo(hat, 'rotation', { duration: 0.85, ease: 'power3.out' })
    const moveWordX = gsap.quickTo(wordmark, 'x', { duration: 0.8, ease: 'power3.out' })
    const moveWordY = gsap.quickTo(wordmark, 'y', { duration: 0.8, ease: 'power3.out' })
    const moveOrnamentX = gsap.quickTo(ornaments, 'x', { duration: 0.9, ease: 'power3.out' })

    function move(x: number, y: number) {
      moveHatX(x * 16)
      moveHatY(y * 6)
      tiltHat(x * 2)
      moveWordX(x * -6)
      moveWordY(y * -2)
      moveOrnamentX(x * 8)
    }

    function onPointerMove(event: PointerEvent) {
      if (event.pointerType !== 'mouse') return
      const bounds = stage.getBoundingClientRect()
      move((event.clientX - bounds.left) / bounds.width * 2 - 1, (event.clientY - bounds.top) / bounds.height * 2 - 1)
    }

    const onPointerLeave = () => move(0, 0)
    stage.addEventListener('pointermove', onPointerMove)
    stage.addEventListener('pointerleave', onPointerLeave)

    return () => {
      delete stage.dataset.scrollScene
      stage.removeEventListener('pointermove', onPointerMove)
      stage.removeEventListener('pointerleave', onPointerLeave)
    }
  }, stage)

  return () => media.revert()
}

export function refreshMotionAfterFonts() {
  let active = true
  void document.fonts.ready.then(() => {
    if (active) ScrollTrigger.refresh()
  })
  return () => { active = false }
}
