export type EditorialImage = {
  src: string
  srcSet?: string
  alt: string
  width: number
  height: number
  illustrative: boolean
  sourceUrl: string
  focalPoint?: string
}

type MasterRate = {
  masters: string[]
  amount: number
  from?: boolean
}

type ServiceOption = {
  title: string
  amount: number
  maxAmount?: number
}

export type Service = {
  id: string
  title: string
  description?: string
  image: EditorialImage
} & (
  | { rates: MasterRate[]; options?: never }
  | { rates?: never; options: ServiceOption[] }
)

export type Barber = {
  name: string
  role: string
  experience?: string
  bookingUrl?: string
  image?: EditorialImage
}

export type GalleryFrame = EditorialImage & {
  id: string
  title: string
  caption: string
}

export type Review = {
  quote: string
  author: string
  sourceUrl: string
}

export const assetBaseUrl = `${import.meta.env.BASE_URL}assets/`

export const business = {
  name: 'CHAPLIN Barbershop',
  city: 'Ульяновск',
  address: 'Московское шоссе, 100',
  phone: '+7 (965) 111-67-76',
  phoneHref: 'tel:+79651116776',
  bookingUrl: 'https://dikidi.online/289341',
  vkUrl: 'https://vk.ru/chaplin_barbershop',
  workExampleUrl: 'https://vk.ru/wall-187314488_1638',
  mapUrl: 'https://yandex.ru/maps/org/chaplin/124505783057/',
  routeUrl: 'https://yandex.ru/maps/?rtext=~54.306192%2C48.351671&rtt=auto',
  hours: 'Ежедневно с 10:00 до 20:00' as string | null,
}

const dikidiShowcase = 'https://dikidi.net/289341?p=0.pi'
const dikidiService = (id: number) => `https://dikidi.net/ru/profile/service/barbershop_chaplin_289341/${id}`
const vkPost = (id: number) => `https://vk.ru/wall-187314488_${id}`

export const contentVerification = {
  booking: 'https://dikidi.online/289341',
  hours: 'https://dikidi.app/ru/profile/barbershop_chaplin_289341',
  prices: dikidiShowcase,
  team: 'https://dikidi.app/ru/profile/barbershop_chaplin_289341',
  photos: [business.vkUrl, dikidiShowcase],
  pending: [
    'Разрешение на публикацию отзывов',
  ],
}

function chaplinPhoto(
  path: string,
  widths: readonly number[],
  height: number,
  alt: string,
  sourceUrl: string,
  focalPoint?: string,
): EditorialImage {
  const width = widths[widths.length - 1]

  return {
    src: `${assetBaseUrl}${path}-${width}.webp`,
    srcSet: widths.map(size => `${assetBaseUrl}${path}-${size}.webp ${size}w`).join(', '),
    alt,
    width,
    height,
    illustrative: false,
    sourceUrl,
    focalPoint,
  }
}

export const irisImage = chaplinPhoto(
  'interior/chaplin-floor-restored',
  [480, 768, 1024, 1374],
  1145,
  'Зал CHAPLIN с барберскими креслами, шахматным полом и росписью на стене',
  dikidiShowcase,
  '50% 58%',
)

export const aboutImages = {
  main: chaplinPhoto('interior/chaplin-chairs', [480, 768, 1024], 867, 'Два кресла в CHAPLIN у зеркал и кирпичной колонны', dikidiShowcase, '45% 50%'),
  detail: chaplinPhoto('interior/chaplin-cape', [480, 768, 1024], 1024, 'Фирменная полосатая накидка CHAPLIN на фоне росписи', dikidiShowcase, '50% 58%'),
}

export const services: Service[] = [
  {
    id: 'haircut',
    title: 'Мужская стрижка',
    rates: [
      { masters: ['Кирилл'], amount: 1500 },
      { masters: ['Евгений', 'Илья'], amount: 1300 },
      { masters: ['Диана'], amount: 800 },
    ],
    image: chaplinPhoto('services/dikidi-hair', [480, 960, 1023], 1024, 'Короткая мужская стрижка с укладкой в CHAPLIN', dikidiService(2087391)),
  },
  {
    id: 'beard',
    title: 'Оформление бороды',
    rates: [
      { masters: ['Кирилл'], amount: 1100 },
      { masters: ['Евгений', 'Илья'], amount: 1000 },
    ],
    image: chaplinPhoto('services/dikidi-beard', [384, 512], 768, 'Клиент CHAPLIN после оформления бороды', dikidiService(2090347)),
  },
  {
    id: 'cut-and-beard',
    title: 'Стрижка + борода',
    rates: [
      { masters: ['Кирилл'], amount: 2500 },
      { masters: ['Евгений', 'Илья'], amount: 2200 },
    ],
    image: chaplinPhoto('services/dikidi-combo', [480, 960, 1024], 1024, 'Стрижка и оформленная борода клиента CHAPLIN в профиль', dikidiService(2087393)),
  },
  {
    id: 'child',
    title: 'Детская стрижка',
    description: 'Для детей до 12 лет.',
    rates: [
      { masters: ['Кирилл'], amount: 1100 },
      { masters: ['Евгений', 'Илья'], amount: 1000 },
      { masters: ['Диана'], amount: 700 },
    ],
    image: chaplinPhoto('services/dikidi-child', [480, 960, 1024], 1024, 'Ребёнок после стрижки в CHAPLIN', dikidiService(2090363)),
  },
  {
    id: 'clipper',
    title: 'Стрижка машинкой',
    description: '2–3 насадки, без фейда с нуля.',
    rates: [
      { masters: ['Кирилл', 'Евгений', 'Илья'], amount: 900 },
      { masters: ['Диана'], amount: 600, from: true },
    ],
    image: chaplinPhoto('services/dikidi-clipper', [480, 960, 1024], 1024, 'Стрижка машинкой в CHAPLIN, вид со стороны затылка', dikidiService(2090339)),
  },
  {
    id: 'care',
    title: 'Дополнительный уход',
    options: [
      { title: 'Укладка', amount: 300 },
      { title: 'Окантовка', amount: 300 },
      { title: 'Ваксинг', amount: 400 },
      { title: 'Моделирование бровей и уход', amount: 600 },
      { title: 'Камуфляж бороды', amount: 800 },
      { title: 'Камуфляж головы', amount: 1000 },
      { title: 'Чёрная маска', amount: 600 },
    ],
    image: chaplinPhoto('services/dikidi-styling', [400, 800], 804, 'Барбер CHAPLIN укладывает волосы клиента расчёской', dikidiService(2090371)),
  },
]

const masterPages = {
  diana: 'https://dikidi.app/ru/profile/289341/master/4092125',
  evgeniy: 'https://dikidi.app/ru/profile/289341/master/4258765',
  ilya: 'https://dikidi.app/ru/profile/289341/master/4190262',
  kirill: 'https://dikidi.app/ru/profile/289341/master/685387',
}

export const barbers: Barber[] = [
  {
    name: 'Кирилл',
    role: 'Амбассадор-барбер',
    experience: 'Стаж 8 лет',
    bookingUrl: masterPages.kirill,
    image: chaplinPhoto('barbers/dikidi-kirill', [400, 800, 960], 962, 'Портрет Кирилла', masterPages.kirill),
  },
  {
    name: 'Евгений',
    role: 'Топ-барбер',
    bookingUrl: masterPages.evgeniy,
    image: chaplinPhoto('barbers/dikidi-evgeniy', [400, 800, 1024], 1024, 'Портрет Евгения', masterPages.evgeniy),
  },
  {
    name: 'Илья',
    role: 'Топ-барбер',
    bookingUrl: masterPages.ilya,
    image: chaplinPhoto('barbers/dikidi-ilya', [400, 800, 1024], 1024, 'Портрет Ильи', masterPages.ilya),
  },
  {
    name: 'Диана',
    role: 'Барбер-стажёр',
    bookingUrl: masterPages.diana,
    image: chaplinPhoto('barbers/dikidi-diana', [400, 800, 958], 962, 'Портрет Дианы', masterPages.diana),
  },
]

export const gallery: GalleryFrame[] = [
  {
    ...chaplinPhoto('gallery/vk-undercut', [480, 768, 1080], 1350, 'Андеркат и оформленная борода клиента Кирилла в CHAPLIN', vkPost(1638), '50% 34%'),
    id: 'style',
    title: 'Андеркат',
    caption: 'Стрижка и силуэт',
  },
  {
    ...chaplinPhoto('gallery/vk-beard-care', [480, 768, 960], 1280, 'Барбер CHAPLIN оформляет бороду машинкой и расчёской', vkPost(1522), '50% 46%'),
    id: 'beard',
    title: 'Оформление бороды',
    caption: 'Работа с бородой',
  },
  {
    ...chaplinPhoto('gallery/vk-at-work', [480, 768, 960], 1280, 'Барбер CHAPLIN за работой у кресла клиента', vkPost(1648), '50% 41%'),
    id: 'process',
    title: 'Работа барбера',
    caption: 'Процесс стрижки',
  },
  {
    ...chaplinPhoto('interior/chaplin-mirrors', [480, 768, 1024], 854, 'Ряд кресел у зеркал и шахматный пол в зале CHAPLIN', dikidiShowcase, '50% 58%'),
    id: 'interior',
    title: 'Зал CHAPLIN',
    caption: 'Детали интерьера',
  },
  {
    ...chaplinPhoto('gallery/vk-clipper', [480, 768, 960], 1280, 'Машинка в руке барбера CHAPLIN во время стрижки', vkPost(1648), '50% 47%'),
    id: 'clipper',
    title: 'Стрижка машинкой',
    caption: 'Стрижка машинкой',
  },
  {
    ...chaplinPhoto('gallery/vk-wave', [480, 768, 1080], 1350, 'Уложенные волны и короткие виски клиента CHAPLIN', vkPost(1659), '50% 27%'),
    id: 'wave',
    title: 'Укладка',
    caption: 'Фактура волос',
  },
]

export const beforeAfter = {
  before: chaplinPhoto('gallery/vk-before-1590', [360, 600], 750, 'Клиент CHAPLIN до завивки волос', vkPost(1590)),
  after: chaplinPhoto('gallery/vk-after-1590', [360, 600], 750, 'Тот же клиент CHAPLIN после завивки волос', vkPost(1590)),
  caption: 'Химическая завивка',
  sourceUrl: vkPost(1590),
}

export const reviews: Review[] = []

