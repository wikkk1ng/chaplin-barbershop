import { useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { business, gallery } from './data/content'
import { filmSheetOrigins, mountSwipeSheet } from './filmSheetMotion'
import './FilmStripGallery.css'

gsap.registerPlugin(ScrollTrigger)

const desktopMotion = '(min-width: 900px) and (min-height: 620px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'
const frameCount = gallery.length
const frameNumber = (index: number) => String(index + 1).padStart(2, '0')
const hasOnlyIllustrations = frameCount > 0 && gallery.every((frame) => frame.illustrative)

function FilmFrame({
  frame,
  index,
  layout = 'strip',
  onOpen,
  onFocus,
}: {
  frame: (typeof gallery)[number]
  index: number
  layout?: 'strip' | 'sheet'
  onOpen: (index: number, opener: HTMLButtonElement) => void
  onFocus?: (frame: HTMLButtonElement) => void
}) {
  const isSheet = layout === 'sheet'

  return (
    <button
      className="film-frame"
      type="button"
      aria-label={'Открыть кадр ' + frameNumber(index) + '. ' + frame.title}
      onClick={(event) => onOpen(index, event.currentTarget)}
      onFocus={onFocus ? (event) => onFocus(event.currentTarget) : undefined}
    >
      <span className="film-frame__media">
        <img
          src={frame.src}
          srcSet={frame.srcSet}
          sizes={isSheet ? '(max-width: 680px) 46vw, 30vw' : '(max-width: 680px) 84vw, (max-width: 1050px) 65vw, 48vw'}
          width={frame.width}
          height={frame.height}
          style={frame.focalPoint ? { objectPosition: frame.focalPoint } : undefined}
          alt={frame.alt}
          loading="lazy"
          decoding="async"
        />
        <span className="film-frame__expand" aria-hidden="true">+</span>
      </span>
      <span className="film-frame__label">
        <span>
          {frame.title}
          {frame.illustrative && !hasOnlyIllustrations && (
            <span className="film-frame__credit">Иллюстративная фотография</span>
          )}
        </span>
        <span className="film-frame__number" aria-hidden="true">{isSheet ? frameNumber(index) : 'FRAME ' + frameNumber(index)}</span>
      </span>
    </button>
  )
}

export function FilmStripGallery() {
  const sectionRef = useRef<HTMLElement>(null)
  const bodyRef = useRef<HTMLDivElement>(null)
  const stripRef = useRef<HTMLDivElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const sheetRef = useRef<HTMLDivElement>(null)
  const markerRef = useRef<HTMLSpanElement>(null)
  const triggerRef = useRef<ScrollTrigger | null>(null)
  const swipeRef = useRef<ReturnType<typeof mountSwipeSheet> | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const openerRef = useRef<HTMLButtonElement | null>(null)
  const [activeFrame, setActiveFrame] = useState(0)
  const [selectedFrame, setSelectedFrame] = useState(0)
  const selected = gallery[selectedFrame]

  function showProgress(progress: number) {
    const fraction = Math.min(1, Math.max(0, progress))
    if (markerRef.current) markerRef.current.style.transform = 'scaleX(' + fraction + ')'
    setActiveFrame(Math.round(fraction * (frameCount - 1)))
  }

  useLayoutEffect(() => {
    const section = sectionRef.current
    const body = bodyRef.current
    const strip = stripRef.current
    const viewport = viewportRef.current
    const track = trackRef.current
    const sheet = sheetRef.current
    if (!section || !body || !strip || !viewport || !track || !sheet || frameCount < 2) return
    const stripFrames = [...track.querySelectorAll<HTMLButtonElement>('.film-frame')]
    const sheetFrames = [...sheet.querySelectorAll<HTMLButtonElement>('.film-frame')]

    const media = gsap.matchMedia()
    const distance = () => Math.max(0, track.scrollWidth - viewport.clientWidth)

    media.add({ cinematic: desktopMotion, motion: '(prefers-reduced-motion: no-preference)', available: 'all' }, ({ conditions }) => {
      if (!conditions?.cinematic) {
        const swipe = mountSwipeSheet({
          section, body, strip, viewport, sheet, stripFrames, sheetFrames,
          motion: Boolean(conditions?.motion),
          isDialogOpen: () => Boolean(dialogRef.current?.open),
        })
        swipeRef.current = swipe
        showProgress(distance() ? viewport.scrollLeft / distance() : 0)
        return () => {
          swipe.destroy()
          swipeRef.current = null
        }
      }

      viewport.scrollLeft = 0
      section.dataset.filmLayout = 'cinematic'

      const animation = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => '+=' + (distance() + Math.min(window.innerHeight * .65, 560)),
          pin: true,
          scrub: 0.55,
          invalidateOnRefresh: true,
        },
      })
      gsap.set(sheet, { autoAlpha: 0 })
      animation
        .to(track, {
          x: () => -distance(),
          ease: 'none',
          duration: 1,
          onUpdate(this: gsap.core.Tween) {
            showProgress(this.progress())
          },
        }, 0)
        .addLabel('assemble', 1)
        .to(sheet, { autoAlpha: 1, duration: .12, ease: 'none' }, 'assemble')
        .to(strip, { autoAlpha: 0, duration: .12, ease: 'none' }, 'assemble+=0.02')
        .fromTo(sheetFrames, filmSheetOrigins({ viewport, sheet, stripFrames, sheetFrames },
          () => (Number(gsap.getProperty(track, 'x')) || 0) + distance()), {
          x: 0,
          y: 0,
          scale: 1,
          duration: .23,
          stagger: .017,
          ease: 'power2.inOut',
          immediateRender: false,
        }, 'assemble')

      triggerRef.current = animation.scrollTrigger ?? null
      return () => {
        delete section.dataset.filmLayout
        triggerRef.current = null
      }
    })

    return () => media.revert()
  }, [])

  if (!selected) return null

  function trackNativeScroll() {
    const viewport = viewportRef.current
    if (!viewport || triggerRef.current) return

    const distance = viewport.scrollWidth - viewport.clientWidth
    if (distance > 0) showProgress(viewport.scrollLeft / distance)
    swipeRef.current?.onScroll()
  }

  function showFocusedFrame(frame: HTMLButtonElement) {
    const viewport = viewportRef.current
    const track = trackRef.current
    const trigger = triggerRef.current
    if (!viewport || !track || !trigger || dialogRef.current?.open) return

    const viewportBounds = viewport.getBoundingClientRect()
    const frameBounds = frame.getBoundingClientRect()
    if (frameBounds.left >= viewportBounds.left && frameBounds.right <= viewportBounds.right) return

    const travel = track.scrollWidth - viewport.clientWidth
    if (travel <= 0) return

    const leadingFrame = track.firstElementChild
    const inset = leadingFrame instanceof HTMLElement ? leadingFrame.offsetLeft : 0
    const progress = Math.min(1, Math.max(0, (frame.offsetLeft - inset) / travel))
    window.scrollTo({ top: trigger.start + progress * (trigger.labelToScroll('assemble') - trigger.start), behavior: 'instant' })
    ScrollTrigger.update()
    trigger.getTween()?.progress(1)
  }

  function showContactSheet() {
    if (swipeRef.current) {
      swipeRef.current.open(true)
      return
    }

    const sheet = sheetRef.current
    if (!sheet) return

    const trigger = triggerRef.current
    if (trigger) {
      window.scrollTo({ top: trigger.end, behavior: 'instant' })
      ScrollTrigger.update()
      trigger.getTween()?.progress(1)
    } else {
      sheet.scrollIntoView({ block: 'start', behavior: 'instant' })
    }

    sheet.querySelector<HTMLButtonElement>('.film-frame')?.focus({ preventScroll: true })
  }

  function openFrame(index: number, opener: HTMLButtonElement) {
    const dialog = dialogRef.current
    if (!dialog || dialog.open) return

    openerRef.current = opener
    setSelectedFrame(index)
    dialog.showModal()
    closeRef.current?.focus({ preventScroll: true })
  }

  function restoreFocus() {
    openerRef.current?.focus({ preventScroll: true })
    openerRef.current = null
    swipeRef.current?.onScroll()
  }

  function stepFrame(direction: number) {
    setSelectedFrame((index) => (index + direction + frameCount) % frameCount)
  }

  function handleDialogKeys(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.altKey || event.ctrlKey || event.metaKey) return

    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      stepFrame(event.key === 'ArrowLeft' ? -1 : 1)
    }
  }

  return (
    <section
      className="film-scene"
      id="gallery"
      data-theme="dark"
      aria-labelledby="film-heading"
      ref={sectionRef}
    >
      <div className="film-scene__heading">
        <h2 id="film-heading">Работы <em>CHAPLIN</em></h2>
      </div>

      <div className="film-scene__body" ref={bodyRef}>
        <div className="film-scene__strip" ref={stripRef}>
          <div className="film-scene__perforation" aria-hidden="true" />
          <div className="film-scene__viewport" ref={viewportRef} onScroll={trackNativeScroll}>
            <div className="film-scene__track" ref={trackRef}>
              {gallery.map((frame, index) => (
                <FilmFrame
                  key={frame.id}
                  frame={frame}
                  index={index}
                  onOpen={openFrame}
                  onFocus={showFocusedFrame}
                />
              ))}
            </div>
          </div>
          <div className="film-scene__perforation" aria-hidden="true" />
        </div>

        {frameCount > 1 && <div className="film-sheet" ref={sheetRef} aria-labelledby="film-sheet-title" role="group">
          <div className="film-sheet__heading">
            <h3 id="film-sheet-title">Все работы</h3>
            <button type="button" className="film-scene__source-link film-scene__sheet-link film-sheet__return" onClick={() => swipeRef.current?.close()}>К ленте</button>
          </div>
          <div className="film-sheet__grid">
            {gallery.map((frame, index) => (
              <FilmFrame
                key={frame.id}
                frame={frame}
                index={index}
                layout="sheet"
                onOpen={openFrame}
              />
            ))}
          </div>
        </div>}
      </div>

      <div className="film-scene__footer">
        <div className="film-scene__sources">
          {frameCount > 1 && <button className="film-scene__source-link film-scene__sheet-link" type="button" onClick={showContactSheet}>Ко всем работам</button>}
          {hasOnlyIllustrations && <p className="film-scene__credit">Иллюстративные кадры барберинга</p>}
          {business.workExampleUrl && (
            <a className="film-scene__source-link" href={business.workExampleUrl} target="_blank" rel="noreferrer">
              Работа Кирилла во ВКонтакте
            </a>
          )}
        </div>
        <div
          className="film-scene__progress"
          role="progressbar"
          aria-label="Положение киноплёнки"
          aria-valuemin={1}
          aria-valuemax={frameCount}
          aria-valuenow={activeFrame + 1}
          aria-valuetext={'Кадр ' + (activeFrame + 1) + ' из ' + frameCount}
        >
          <span className="film-scene__progress-line" aria-hidden="true"><span ref={markerRef} /></span>
          <span aria-hidden="true">{frameNumber(activeFrame)} / {frameNumber(frameCount - 1)}</span>
        </div>
      </div>

      <dialog
        className="film-dialog"
        ref={dialogRef}
        aria-labelledby="film-dialog-title"
        onClose={restoreFocus}
        onKeyDown={handleDialogKeys}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialogRef.current?.close()
        }}
      >
        <div className="film-dialog__stage">
          <button
            className="film-dialog__close"
            aria-label="Закрыть галерею"
            type="button"
            ref={closeRef}
            onClick={() => dialogRef.current?.close()}
          >
            <span aria-hidden="true">×</span>
          </button>
          <figure>
            <img
              key={selected.id}
              src={selected.src}
              srcSet={selected.srcSet}
              sizes="92vw"
              width={selected.width}
              height={selected.height}
              alt={selected.alt}
              loading="lazy"
            />
            <figcaption className="film-dialog__caption" aria-live="polite">
              <h3 id="film-dialog-title">{selected.title}</h3>
              {selected.caption !== selected.title && <p>{selected.caption}</p>}
              {selected.illustrative && <p className="film-dialog__credit">Иллюстративная фотография</p>}
            </figcaption>
          </figure>
          {frameCount > 1 && (
            <div className="film-dialog__controls">
              <button aria-label="Предыдущий кадр" type="button" onClick={() => stepFrame(-1)}>
                <span aria-hidden="true">‹</span>
              </button>
              <span aria-label={'Кадр ' + (selectedFrame + 1) + ' из ' + frameCount}>
                {frameNumber(selectedFrame)} / {frameNumber(frameCount - 1)}
              </span>
              <button aria-label="Следующий кадр" type="button" onClick={() => stepFrame(1)}>
                <span aria-hidden="true">›</span>
              </button>
            </div>
          )}
        </div>
      </dialog>
    </section>
  )
}
