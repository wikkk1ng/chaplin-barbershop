import { useLayoutEffect, useRef, useState } from "react"
import gsap from "gsap"
import ScrollTrigger from "gsap/ScrollTrigger"
import { aboutImages, assetBaseUrl, barbers, business, reviews, services, type EditorialImage } from "./data/content"
import "./Content.css"

gsap.registerPlugin(ScrollTrigger)

const navLinks = [
  ["О нас", "#about"],
  ["Услуги", "#services"],
  ["Мастера", "#barbers"],
  ["Работы", "#gallery"],
  ["Контакты", "#contacts"],
]

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      {diagonal ? <path d="M5 19 19 5M7 5h12v12" /> : <path d="M3 12h17m-6-6 6 6-6 6" />}
    </svg>
  )
}

function Photo({ image, sizes }: { image: EditorialImage; sizes: string }) {
  return (
    <img
      alt={image.alt}
      src={image.src}
      srcSet={image.srcSet}
      sizes={image.srcSet ? sizes : undefined}
      width={image.width}
      height={image.height}
      style={image.focalPoint ? { objectPosition: image.focalPoint } : undefined}
      loading="lazy"
      decoding="async"
    />
  )
}

export function About() {
  const section = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const element = section.current
    if (!element) return

    const motion = gsap.matchMedia()
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(".about-title span > span", {
        yPercent: 105,
        duration: 0.85,
        stagger: 0.1,
        ease: "power3.out",
        scrollTrigger: { trigger: ".about-title", start: "top 88%", once: true },
      })
      gsap.from(".about-rule", {
        scaleX: 0,
        duration: 0.8,
        ease: "power2.out",
        scrollTrigger: { trigger: ".about-rule", start: "top 90%", once: true },
      })
    }, element)
    motion.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(".about-main img", { yPercent: -4 }, {
        yPercent: 4,
        filter: "grayscale(0.12)",
        ease: "none",
        scrollTrigger: { trigger: element, start: "top bottom", end: "bottom top", scrub: true },
      })
      gsap.fromTo(".about-detail", { y: 30 }, {
        y: -25,
        ease: "none",
        scrollTrigger: { trigger: element, start: "top bottom", end: "bottom top", scrub: true },
      })
    }, element)
    return () => motion.revert()
  }, [])

  const illustrative = aboutImages.main.illustrative || aboutImages.detail.illustrative

  return (
    <section className="chapter about-chapter" id="about" data-theme="light" ref={section} aria-labelledby="about-title">
      <div className="chapter-shell about-layout">
        <div className="about-copy">
          <h2 className="chapter-title about-title" id="about-title">
            <span><span>О нашем</span></span>{" "}
            <span><span><em>бренде</em></span></span>
          </h2>
          <div className="about-rule" />
          <p>Барбершоп «Чаплин» - намного больше чем просто мужская парикмахерская, это даже больше чем мужской клуб по интересам, это именно то место, где ты найдешь себя и свой стиль.</p>
          <p>«Чаплин» - это концептуальное ретро-пространство, сочетающее в себе антураж и стиль 1920-х годов. Чарли Чаплин являлся ярким и стильным комедийным актером, которого и по сей день считают одной из культовых фигур в мужском стиле.</p>
          <svg className="about-cane" viewBox="0 0 94 18" aria-hidden="true" fill="none">
            <path d="M3 14.5h79.5a7 7 0 1 0-7-7v2.2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
            <path d="M3 14.5h6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
        </div>

        <figure className="about-visual">
          <div className="about-main">
            <Photo image={aboutImages.main} sizes="(max-width: 760px) 86vw, 45vw" />
          </div>
          <div className="about-detail">
            <Photo image={aboutImages.detail} sizes="(max-width: 760px) 37vw, 21vw" />
          </div>
          {illustrative && <figcaption className="shot-note">Атмосферные иллюстрации</figcaption>}
        </figure>
      </div>
    </section>
  )
}

const rubles = new Intl.NumberFormat("ru-RU")

function formatPrice(min: number, max = min) {
  return min === max ? `${rubles.format(min)} ₽` : `${rubles.format(min)}–${rubles.format(max)} ₽`
}

function priceSummary(service: (typeof services)[number]) {
  if (service.options) {
    const min = Math.min(...service.options.map(({ amount }) => amount))
    const max = Math.max(...service.options.map(({ amount, maxAmount }) => maxAmount ?? amount))
    return formatPrice(min, max)
  }
  const { rates } = service
  const amounts = rates.map(({ amount }) => amount)
  const min = Math.min(...amounts)
  const max = Math.max(...amounts)
  if (rates.some(({ from }) => from)) return `от ${rubles.format(min)} ₽`
  return formatPrice(min, max)
}

export function Services() {
  const [selected, setSelected] = useState(services[0]?.id ?? "")
  const [hovered, setHovered] = useState<string | null>(null)
  const [expanded, setExpanded] = useState(services[0]?.id ?? "")
  const preview = hovered ?? selected
  const active = services.find((service) => service.id === preview)

  return (
    <section className="chapter services-chapter" id="services" data-theme="light" aria-labelledby="services-title">
      <div className="chapter-shell">
        <header className="services-heading">
          <h2 className="chapter-title" id="services-title">Услуги <em>и цены</em></h2>
        </header>

        <div className="services-layout">
          <div className="services-copy">
            <ul className="service-list" onMouseLeave={() => setHovered(null)}>
              {services.map((service, index) => {
                const open = expanded === service.id
                return (
                  <li
                    className={preview === service.id ? "service-row is-current" : "service-row"}
                    key={service.id}
                    onPointerEnter={(event) => {
                      if (event.pointerType === "mouse") setHovered(service.id)
                    }}
                  >
                    <button
                      type="button"
                      className="service-toggle"
                      aria-expanded={open}
                      aria-controls={"service-" + service.id}
                      onClick={() => {
                        setSelected(service.id)
                        setExpanded(open ? "" : service.id)
                        setHovered(null)
                      }}
                    >
                      <span className="service-number">{String(index + 1).padStart(2, "0")}</span>
                      <span className="service-name">{service.title}</span>
                      <span className="service-price">{priceSummary(service)}</span>
                      <span className="service-arrow"><Arrow /></span>
                    </button>
                    <div className="service-description" id={"service-" + service.id} hidden={!open}>
                      {service.description && <p>{service.description}</p>}
                      <dl className="service-rates">
                        {service.options ? service.options.map(({ title, amount, maxAmount }) => (
                          <div key={title}>
                            <dt>{title}</dt>
                            <dd>{formatPrice(amount, maxAmount)}</dd>
                          </div>
                        )) : service.rates.map(({ masters, amount, from }) => (
                          <div key={masters.join(", ")}>
                            <dt>{masters.join(", ")}</dt>
                                <dd>{from ? "от " : ""}{formatPrice(amount)}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  </li>
                )
              })}
            </ul>
            <p className="service-price-note">Цены из формы записи DIKIDI.</p>
            <a className="chapter-button" href={business.bookingUrl}>Выбрать услугу и записаться <Arrow diagonal /></a>
          </div>

          <figure className="service-preview">
            <div className="service-preview-media">
              {services.map((service) => (
                <div
                  className={preview === service.id ? "service-shot is-current" : "service-shot"}
                  aria-hidden={preview !== service.id}
                  key={service.id}
                >
                  <Photo image={service.image} sizes="(max-width: 760px) 100vw, 42vw" />
                </div>
              ))}
            </div>
            {active && <figcaption className="service-preview-caption">
              <span>{active.title}</span>
              {active.image.illustrative && <span className="shot-note">Иллюстрация</span>}
            </figcaption>}
          </figure>
        </div>
      </div>
    </section>
  )
}

export function Barbers() {
  return (
    <section className="chapter barbers-chapter" id="barbers" data-theme="dark" aria-labelledby="barbers-title">
      <div className="chapter-shell">
        <h2 className="chapter-title" id="barbers-title">Мастера</h2>
        {barbers.length > 0 ? (
          <ul className="barber-list">
            {barbers.map((barber) => (
              <li className="barber" key={barber.name}>
                <div className={barber.image ? "barber-portrait" : "barber-portrait barber-initial"}>
                  {barber.image
                    ? <Photo image={barber.image} sizes="(max-width: 760px) 46vw, 23vw" />
                    : <span aria-hidden="true">{Array.from(barber.name)[0]}</span>}
                </div>
                <div className="barber-caption">
                  <div>
                    <h3>{barber.name}</h3>
                    <p>{barber.role}{barber.experience ? " · " + barber.experience : ""}</p>
                  </div>
                  <a className="chapter-text-link" href={barber.bookingUrl ?? business.bookingUrl} aria-label={"Записаться к мастеру " + barber.name}>Записаться <Arrow diagonal /></a>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="cast-empty">
            <div className="cast-emblem" aria-hidden="true">
              <svg viewBox="0 0 160 160" fill="none">
                <circle cx="80" cy="80" r="77" />
                <circle cx="80" cy="80" r="62" />
                <path d="M80 0v34m0 92v34M0 80h34m92 0h34M34 80h92M80 34v92M60 100l40-40m-40 0 40 40" />
                <circle cx="80" cy="80" r="25" />
              </svg>
            </div>
            <div className="cast-copy">
              <p>Выберите мастера и посмотрите свободное время в онлайн-записи.</p>
              <a className="chapter-text-link" href={business.bookingUrl}>Выбрать мастера <Arrow diagonal /></a>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

export function Reviews() {
  const [index, setIndex] = useState(0)
  const review = reviews[index]
  if (!review) return null

  return (
    <section className="chapter reviews-chapter" data-theme="light" aria-labelledby="reviews-title">
      <div className="chapter-shell">
        <h2 className="chapter-title" id="reviews-title">Зрители <em>говорят.</em></h2>
        <figure className="review" aria-live="polite">
          <blockquote><p>«{review.quote}»</p></blockquote>
          <figcaption><a className="chapter-text-link" href={review.sourceUrl}>{review.author} <Arrow diagonal /></a></figcaption>
        </figure>
        {reviews.length > 1 && <div className="review-controls">
          <button type="button" aria-label="Предыдущий отзыв" onClick={() => setIndex((index + reviews.length - 1) % reviews.length)}>←</button>
          <span>{index + 1} / {reviews.length}</span>
          <button type="button" aria-label="Следующий отзыв" onClick={() => setIndex((index + 1) % reviews.length)}>→</button>
        </div>}
      </div>
    </section>
  )
}

export function BookingCTA() {
  const section = useRef<HTMLElement>(null)

  useLayoutEffect(() => {
    const element = section.current
    if (!element) return

    const motion = gsap.matchMedia()
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(".booking-hat", {
        y: -32,
        rotate: -7,
        duration: 1.15,
        ease: "power3.out",
        scrollTrigger: { trigger: ".booking-hat", start: "top 85%", once: true },
      })
    }, element)
    return () => motion.revert()
  }, [])

  return (
    <section className="chapter booking-chapter" id="booking" data-theme="dark" ref={section} aria-labelledby="booking-title">
      <div className="booking-aperture" aria-hidden="true">
        <img className="booking-hat" src={`${assetBaseUrl}hero/bowler.svg`} alt="" width="1000" height="670" loading="lazy" decoding="async" />
      </div>
      <div className="chapter-shell booking-copy">
        <h2 className="chapter-title" id="booking-title">Запись <em>в CHAPLIN</em></h2>
        <p>Выберите мастера и время в DIKIDI.</p>
        <a className="chapter-button" href={business.bookingUrl}>Записаться онлайн <Arrow diagonal /></a>
      </div>
    </section>
  )
}

export function Contacts() {
  return (
    <section className="chapter contacts-chapter" id="contacts" data-theme="light" aria-labelledby="contacts-title">
      <div className="chapter-shell contacts-layout">
        <div>
          <h2 className="chapter-title" id="contacts-title">Контакты.</h2>
          <address className="contact-address">
            <p>{business.city},<br />{business.address}</p>
            <a href={business.phoneHref}>{business.phone}</a>
            {business.hours && <p>{business.hours}</p>}
          </address>
          <div className="contact-links">
            <a className="chapter-text-link" href={business.vkUrl}>ВКонтакте <Arrow diagonal /></a>
            <a className="chapter-text-link" href={business.bookingUrl}>Онлайн-запись <Arrow diagonal /></a>
          </div>
        </div>
        <figure className="contact-map">
          <a className="route-tile" href={business.routeUrl} aria-label={"Построить маршрут до CHAPLIN, " + business.city + ", " + business.address}>
            <img className="route-sketch" src={`${assetBaseUrl}brand/route-map.svg`} alt="" width="640" height="405" loading="lazy" decoding="async" />
            <span className="route-action">Построить маршрут <Arrow diagonal /></span>
          </a>
          <figcaption><a href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a><a href={business.mapUrl} className="chapter-text-link">Яндекс Карты <Arrow diagonal /></a></figcaption>
        </figure>
      </div>
    </section>
  )
}

export function Footer() {
  return (
    <footer className="site-end" data-theme="dark">
      <div className="chapter-shell">
        <div className="site-end-top">
          <a href="#top" className="site-end-home" aria-label="CHAPLIN, в начало страницы">CHAPLIN <span>BARBERSHOP</span></a>
          <nav aria-label="Навигация в подвале">
            {navLinks.map(([label, href]) => <a href={href} key={href}>{label}</a>)}
          </nav>
          <a className="chapter-text-link" href={business.bookingUrl}>Записаться <Arrow diagonal /></a>
        </div>
        <div className="site-end-word" aria-hidden="true">
          {Array.from("CHAPLIN", (letter) => <span key={letter}>{letter}</span>)}
        </div>
        <div className="site-end-meta">
          <span>{business.city}</span>
          <a href={business.vkUrl}>ВКонтакте</a>
        </div>
      </div>
    </footer>
  )
}
