import { useLayoutEffect, useRef } from 'react'
import { assetBaseUrl, business, irisImage } from './data/content'
import { mountHeroMotion } from './motion'

export function Aperture({ className }: { className?: string }) {
  return (
    <svg className={className} aria-hidden="true" viewBox="0 0 48 48" fill="none">
      <circle cx="24" cy="24" r="20" stroke="currentColor" />
      <circle cx="24" cy="24" r="17" stroke="currentColor" opacity=".3" />
      <path d="m22 4 9 15m10-7H23m19 21-9-15M26 44l-9-15M7 36h18M6 15l9 15" stroke="currentColor" />
      <path d="m24 17 6 3.5v7L24 31l-6-3.5v-7L24 17Z" stroke="currentColor" opacity=".65" />
    </svg>
  )
}

function CinematicIris() {
  return (
    <figure className="hero-iris">
      <img
        className="iris-image"
        src={irisImage.src}
        srcSet={irisImage.srcSet}
        sizes="100vw"
        alt={irisImage.alt}
        width={irisImage.width}
        height={irisImage.height}
        style={irisImage.focalPoint ? { objectPosition: irisImage.focalPoint } : undefined}
        loading="lazy"
        decoding="async"
      />
      <div className="iris-screen" aria-hidden="true" />
      <figcaption className="iris-message">
        <Aperture />
        <span>Интерьер CHAPLIN</span>
        {irisImage.illustrative && <small>Иллюстрация к сцене</small>}
      </figcaption>
    </figure>
  )
}

export function Hero() {
  const stage = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (stage.current) return mountHeroMotion(stage.current)
  }, [])

  return (
    <section id="top" data-theme="dark" aria-labelledby="hero-title" className="hero">
      <div className="hero-stage" ref={stage}>
        <div className="hero-card">
          <div className="hero-frame" aria-hidden="true"><i /><i /><i /><i /></div>
          <div className="hero-light" aria-hidden="true" />
          <div className="hero-decoration-parallax" aria-hidden="true">
            <svg className="hero-ornament" viewBox="0 0 620 400" fill="none" preserveAspectRatio="xMidYMid meet">
              <ellipse cx="310" cy="200" rx="291" ry="172" />
              <ellipse cx="310" cy="200" rx="277" ry="158" />
              <path d="M310 16v24m0 320v24M5 200h28m554 0h28" />
            </svg>
          </div>
          <div className="hero-kicker eyebrow">
            <span>CHAPLIN BARBERSHOP</span>
            <i aria-hidden="true" />
            <span>УЛЬЯНОВСК</span>
          </div>
          <div className="hero-composition">
            <div className="hero-type-parallax">
              <div className="hero-hat-position" aria-hidden="true">
                <div className="hero-hat-parallax">
                  <div className="hero-hat-scroll">
                    <img className="hero-hat-lift" src={`${assetBaseUrl}hero/bowler.svg`} alt="" width="1000" height="670" fetchPriority="high" />
                  </div>
                </div>
              </div>
              <h1 className="hero-heading" id="hero-title" aria-label="CHAPLIN Barbershop">
                <span className="hero-lettermask" aria-hidden="true">
                  {'CHAPLIN'.split('').map(letter => <span className="hero-letter" key={letter}>{letter}</span>)}
                </span>
              </h1>
            </div>
          </div>
          <div className="hero-copy">
            <p className="hero-tagline">Стиль вне времени.</p>
            <p className="hero-description">Мужские стрижки, оформление бороды и внимание к деталям. Найди свой стиль в CHAPLIN.</p>
            <div className="hero-actions">
              <a className="primary-button" href={business.bookingUrl} target="_blank" rel="noopener noreferrer">Записаться <span aria-hidden="true">↗</span></a>
              <a className="hero-more" href="#about">Узнать больше <span aria-hidden="true">↓</span></a>
            </div>
          </div>
          <div className="hero-endline" aria-hidden="true">
            <Aperture className="hero-aperture" />
          </div>
        </div>
        <CinematicIris />
      </div>
    </section>
  )
}
