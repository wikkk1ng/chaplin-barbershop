import { useEffect, useRef } from 'react'
import { business } from './data/content'

const navigation = [
  { href: '#about', label: 'О нас' },
  { href: '#services', label: 'Услуги' },
  { href: '#barbers', label: 'Мастера' },
  { href: '#gallery', label: 'Работы' },
  { href: '#contacts', label: 'Контакты' },
]

const sceneNumbers: Record<string, string> = {
  top: '01',
  about: '02',
  services: '03',
  barbers: '04',
  gallery: '05',
  'before-after': '05',
  booking: '06',
  contacts: '06',
}

function Brand({ onClick }: { onClick?: () => void }) {
  return (
    <a className="brand" href="#top" onClick={onClick} aria-label="CHAPLIN — на главную">
      <span className="brand-mark" aria-hidden="true" />
      <span className="brand-type"><strong>CHAPLIN</strong><small>BARBERSHOP</small></span>
    </a>
  )
}

export function SiteHeader() {
  const header = useRef<HTMLElement>(null)
  const menu = useRef<HTMLDialogElement>(null)
  const mobileBooking = useRef<HTMLAnchorElement>(null)
  const menuToggle = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const headerElement = header.current!
    const sections = Array.from(document.querySelectorAll<HTMLElement>('main [data-theme], footer[data-theme]')).reverse()
    const bookingCta = document.querySelector<HTMLElement>('#booking .chapter-button')
    let animationFrame = 0

    function update() {
      animationFrame = 0
      const scrolled = window.scrollY > 24
      const headerEdge = headerElement.offsetHeight + (scrolled ? 20 : 2)
      const active = sections.find(section => section.getBoundingClientRect().top <= headerEdge)

      headerElement.dataset.theme = active?.dataset.theme ?? 'dark'
      headerElement.dataset.scrolled = String(scrolled)
      const extent = document.documentElement.scrollHeight - window.innerHeight
      const progress = extent > 0 ? Math.min(1, Math.max(0, window.scrollY / extent)) : 0
      headerElement.style.setProperty('--reading-progress', String(progress))
      headerElement.dataset.scene = sceneNumbers[active?.id ?? 'top'] ?? '06'
      const bookingBounds = bookingCta?.getBoundingClientRect()
      const bookingInView = bookingBounds && bookingBounds.top >= headerEdge && bookingBounds.bottom <= window.innerHeight - 60
      const showBooking = window.scrollY > window.innerHeight * 0.64 && !bookingInView
      if (mobileBooking.current) mobileBooking.current.dataset.visible = String(showBooking)
    }

    function scheduleUpdate() {
      if (!animationFrame) animationFrame = requestAnimationFrame(update)
    }

    const desktop = window.matchMedia('(min-width: 900px)')
    const onDesktop = () => { if (desktop.matches) menu.current?.close() }
    update()
    window.addEventListener('scroll', scheduleUpdate, { passive: true })
    window.addEventListener('resize', scheduleUpdate, { passive: true })
    window.addEventListener('load', scheduleUpdate, { once: true })
    desktop.addEventListener('change', onDesktop)

    return () => {
      cancelAnimationFrame(animationFrame)
      window.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('resize', scheduleUpdate)
      window.removeEventListener('load', scheduleUpdate)
      desktop.removeEventListener('change', onDesktop)
    }
  }, [])

  function openMenu() {
    menu.current?.showModal()
    menuToggle.current?.setAttribute('aria-expanded', 'true')
  }

  function closeMenu() {
    menu.current?.close()
  }

  return (
    <>
      <a className="skip-link" href="#main-content">Перейти к содержанию</a>
      <header className="site-header" data-theme="dark" data-scene="01" ref={header}>
        <div className="header-inner">
          <Brand />
          <nav className="desktop-nav" aria-label="Основная навигация">
            {navigation.map(link => <a key={link.href} href={link.href}>{link.label}</a>)}
          </nav>
          <div className="header-actions">
            <a className="header-booking" href={business.bookingUrl} target="_blank" rel="noopener noreferrer">Записаться <span aria-hidden="true">↗</span></a>
            <button type="button" className="menu-toggle" onClick={openMenu} ref={menuToggle} aria-expanded="false" aria-controls="mobile-menu" aria-label="Открыть меню">
              <span /><span />
            </button>
          </div>
        </div>
        <div className="reading-strip" aria-hidden="true"><div /></div>
        <span className="header-frame-number" aria-hidden="true" />
      </header>
      <dialog className="mobile-menu" id="mobile-menu" ref={menu} aria-label="Меню" onClose={() => menuToggle.current?.setAttribute('aria-expanded', 'false')}>
        <div className="mobile-menu-top">
          <Brand onClick={closeMenu} />
          <button type="button" className="menu-close" onClick={closeMenu} aria-label="Закрыть меню">×</button>
        </div>
        <nav className="mobile-nav" aria-label="Навигация по разделам">
          {navigation.map((link, index) => (
            <a key={link.href} href={link.href} onClick={closeMenu}>
              <span className="eyebrow" aria-hidden="true">0{index + 2}</span>{link.label}
            </a>
          ))}
        </nav>
        <a className="primary-button mobile-menu-booking" href={business.bookingUrl} target="_blank" rel="noopener noreferrer" onClick={closeMenu}>Записаться онлайн <span aria-hidden="true">↗</span></a>
      </dialog>
      <a className="primary-button mobile-booking" ref={mobileBooking} href={business.bookingUrl} target="_blank" rel="noopener noreferrer">Записаться <span aria-hidden="true">↗</span></a>
    </>
  )
}
