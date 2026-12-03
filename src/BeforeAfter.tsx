import { useState } from 'react'
import type { CSSProperties } from 'react'
import { beforeAfter, type EditorialImage } from './data/content'
import './BeforeAfter.css'

function ComparisonPhoto({ image, className }: { image: EditorialImage; className: string }) {
  return (
    <img
      className={className}
      src={image.src}
      srcSet={image.srcSet}
      sizes="(max-width: 760px) calc(100vw - 40px), (max-width: 1220px) 46vw, 520px"
      width={image.width}
      height={image.height}
      alt={image.alt}
      loading="lazy"
      decoding="async"
      draggable={false}
    />
  )
}

export function BeforeAfter() {
  const [position, setPosition] = useState(50)
  const split = { '--comparison-position': `${position}%` } as CSSProperties

  return (
    <section className="chapter before-after" id="before-after" data-theme="light" aria-labelledby="before-after-title">
      <div className="chapter-shell before-after__layout">
        <div className="before-after__copy">
          <h2 className="chapter-title before-after__title" id="before-after-title">
            Завивка <em>до и после</em>
          </h2>
          <p>{beforeAfter.caption}</p>
          <a className="chapter-text-link before-after__source" href={beforeAfter.sourceUrl} target="_blank" rel="noopener noreferrer">
            Оригинал во ВКонтакте
          </a>
        </div>
        <figure className="before-after__figure">
          <div className="before-after__stage" style={split}>
            <ComparisonPhoto image={beforeAfter.after} className="before-after__photo" />
            <ComparisonPhoto image={beforeAfter.before} className="before-after__photo before-after__photo--before" />
            {position >= 22 && <span className="eyebrow before-after__tag before-after__tag--before" aria-hidden="true">До</span>}
            {position <= 68 && <span className="eyebrow before-after__tag before-after__tag--after" aria-hidden="true">После</span>}
            <input
              className="before-after__range"
              type="range"
              min="0"
              max="100"
              value={position}
              onChange={(event) => setPosition(event.currentTarget.valueAsNumber)}
              aria-label="Граница между фотографиями до и после"
              aria-valuetext={`До ${position}%, после ${100 - position}%`}
              aria-describedby="before-after-instructions"
            />
            <div className="before-after__divider" aria-hidden="true">
              <span>
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M12 20V7a3 3 0 0 1 6 0v1M6.5 10 4 12.5 6.5 15m11-5 2.5 2.5-2.5 2.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
            </div>
          </div>
          <figcaption className="before-after__instructions" id="before-after-instructions">
            Перемещайте разделитель, чтобы сравнить фотографии.
          </figcaption>
        </figure>
      </div>
    </section>
  )
}
