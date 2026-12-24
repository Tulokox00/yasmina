/**
 * Configuración y contenido del Calendario de Amor.
 *
 * Para completar un nuevo día, edita `title`, `message`, `arabicPhrase`,
 * `detailBadge`, `quote`, `image`, `video` o `audio`, y cambia `filled: true`.
 *
 * Cada día se desbloquea a las `unlockHour`:`unlockMinute` (20:00 h por defecto).
 * Si algún día concreto necesita otra hora, añade `unlockHour: 12, unlockMinute: 0`
 * dentro de ese día.
 *
 * Para previsualizar todos los días abiertos mientras editas, cambia
 * `previewAll: false` a `previewAll: true` temporalmente.
 */

window.CALENDAR_CONFIG = {
  password: "2025",
  passwordHint: "¿En qué año nos conocimos?",

  // Hora diaria de desbloqueo por defecto (formato 24h, hora local del iPhone)
  unlockHour: 20,
  unlockMinute: 0,

  // Vídeo siempre disponible desde el botón principal
  alwaysVideo: {
    src: "assets/video.mp4",
    badge: "Disponible siempre",
    title: "Nuestro vídeo especial",
    subtitle: "Para verlo siempre que me eches de menos",
    caption: "Un recuerdo nuestro para verlo siempre que quieras, mi amor."
  },

  // Cambiar a true solo para previsualizar todos los días mientras editas
  previewAll: false
};

window.CALENDAR_DAYS = [
  // Los identificadores se conservan para mantener los favoritos al cambiar las fechas.
  {
    id: "2026-12-25",
    date: "2026-12-24",
    dayNumber: "24",
    monthLabel: "DIC",
    fullDateLabel: "24 de diciembre de 2026",
    unlockHour: 16,
    unlockMinute: 0,
    symbol: "lantern",
    tag: "Sorpresa de hoy",
    detailBadge: "",
    arabicPhrase: "بِسْمِ اللَّهِ",
    title: "Baby, te ha tocado el gordo",
    message: "Baby te a tocado el gordo mañana vamos a la nieve y mañana tienes tu carta. Intenta abrir el siguiente dia que es mejor que esto.",
    quote: "",
    image: null,
    video: null,
    audio: null,
    filled: true
  },
  {
    id: "2026-12-26",
    date: "2026-12-25",
    dayNumber: "25",
    monthLabel: "DIC",
    fullDateLabel: "25 de diciembre de 2026",
    symbol: "heart",
    tag: "Carta de amor",
    detailBadge: "",
    arabicPhrase: "الحمد لله على وجودك",
    title: "Gracias por Existir",
    message: "Quiero darte las gracias por estar en mi vida, tú eres el motivo por el que me levanto todos los días. Espero que esto sea para siempre.",
    quote: "",
    image: null,
    video: null,
    audio: null,
    filled: true
  },
  {
    id: "2026-12-27",
    date: "2026-12-27",
    dayNumber: "27",
    monthLabel: "DIC",
    fullDateLabel: "27 de diciembre de 2026",
    symbol: "star",
    tag: "",
    detailBadge: "",
    arabicPhrase: "",
    title: "Noche 3",
    message: "Aquí guardaremos un recuerdo o un mensaje especial para ti.",
    quote: "",
    image: null,
    video: null,
    audio: null,
    filled: false
  },
  {
    id: "2026-12-28",
    date: "2026-12-28",
    dayNumber: "28",
    monthLabel: "DIC",
    fullDateLabel: "28 de diciembre de 2026",
    symbol: "crescent",
    tag: "",
    detailBadge: "",
    arabicPhrase: "",
    title: "Noche 4",
    message: "Una sorpresa preparada con todo el corazón.",
    quote: "",
    image: null,
    video: null,
    audio: null,
    filled: false
  },
  {
    id: "2026-12-29",
    date: "2026-12-29",
    dayNumber: "29",
    monthLabel: "DIC",
    fullDateLabel: "29 de diciembre de 2026",
    symbol: "lantern",
    tag: "",
    detailBadge: "",
    arabicPhrase: "",
    title: "Noche 5",
    message: "Un pequeño rincón más de nuestra historia.",
    quote: "",
    image: null,
    video: null,
    audio: null,
    filled: false
  },
  {
    id: "2026-12-30",
    date: "2026-12-30",
    dayNumber: "30",
    monthLabel: "DIC",
    fullDateLabel: "30 de diciembre de 2026",
    symbol: "heart",
    tag: "",
    detailBadge: "",
    arabicPhrase: "",
    title: "Noche 6",
    message: "Próximamente completaremos esta noche tan especial.",
    quote: "",
    image: null,
    video: null,
    audio: null,
    filled: false
  },
  {
    id: "2026-12-31",
    date: "2026-12-31",
    dayNumber: "31",
    monthLabel: "DIC",
    fullDateLabel: "31 de diciembre de 2026",
    symbol: "star",
    tag: "",
    detailBadge: "",
    arabicPhrase: "الحمد لله",
    title: "Noche 7 · Fin de Año",
    message: "Despidiendo el año con gratitud por habernos encontrado.",
    quote: "",
    image: null,
    video: null,
    audio: null,
    filled: false
  },
  {
    id: "2027-01-01",
    date: "2027-01-01",
    dayNumber: "1",
    monthLabel: "ENE",
    fullDateLabel: "1 de enero de 2027",
    symbol: "crescent",
    tag: "",
    detailBadge: "",
    arabicPhrase: "إن شاء الله",
    title: "Noche 8 · Nuevo Año",
    message: "Un nuevo año que empieza contigo, Inshallah.",
    quote: "",
    image: null,
    video: null,
    audio: null,
    filled: false
  },
  {
    id: "2027-01-02",
    date: "2027-01-02",
    dayNumber: "2",
    monthLabel: "ENE",
    fullDateLabel: "2 de enero de 2027",
    symbol: "heart",
    tag: "",
    detailBadge: "",
    arabicPhrase: "",
    title: "Noche 9",
    message: "Una carta o sorpresa especial que iremos completando.",
    quote: "",
    image: null,
    video: null,
    audio: null,
    filled: false
  },
  {
    id: "2027-01-03",
    date: "2027-01-03",
    dayNumber: "3",
    monthLabel: "ENE",
    fullDateLabel: "3 de enero de 2027",
    symbol: "lantern",
    tag: "",
    detailBadge: "",
    arabicPhrase: "",
    title: "Noche 10",
    message: "Una luz más en nuestro calendario de amor.",
    quote: "",
    image: null,
    video: null,
    audio: null,
    filled: false
  },
  {
    id: "2027-01-04",
    date: "2027-01-04",
    dayNumber: "4",
    monthLabel: "ENE",
    fullDateLabel: "4 de enero de 2027",
    symbol: "star",
    tag: "",
    detailBadge: "",
    arabicPhrase: "",
    title: "Noche 11",
    message: "Aquí te espera otro detalle pensado solo para ti.",
    quote: "",
    image: null,
    video: null,
    audio: null,
    filled: false
  },
  {
    id: "2027-01-05",
    date: "2027-01-05",
    dayNumber: "5",
    monthLabel: "ENE",
    fullDateLabel: "5 de enero de 2027",
    symbol: "crescent",
    tag: "",
    detailBadge: "",
    arabicPhrase: "",
    title: "Noche 12",
    message: "Ya casi llegamos al final de estas noches juntos.",
    quote: "",
    image: null,
    video: null,
    audio: null,
    filled: false
  },
  {
    id: "2027-01-06",
    date: "2027-01-06",
    dayNumber: "6",
    monthLabel: "ENE",
    fullDateLabel: "6 de enero de 2027",
    symbol: "heart",
    tag: "",
    detailBadge: "",
    arabicPhrase: "ما شاء الله",
    title: "Noche 13 · Gran Final",
    message: "La última noche de este calendario, guardada con muchísimo cariño.",
    quote: "",
    image: null,
    video: null,
    audio: null,
    filled: false
  }
];

window.SPECIAL_DAY = {
  id: "2028-03-25",
  date: "2028-03-25",
  badge: "Día destacado",
  displayDate: "25 de marzo de 2028",
  fullDateLabel: "25 de marzo de 2028",
  subtitle: "Una promesa guardada bajo las estrellas · 20:00",
  tag: "Promesa",
  detailBadge: "Inshallah",
  arabicPhrase: "إن شاء الله",
  title: "25 de marzo de 2028",
  message: "Este día especial está reservado para el capítulo más bonito de nuestra historia. Inshallah, cuando llegue el momento, se abrirá aquí.",
  quote: "",
  image: null,
  video: null,
  audio: null,
  filled: false
};

/**
 * Mensajes para el botón "¿Me echas de menos?".
 * Puedes añadir, cambiar o borrar los que quieras.
 */
window.LOVE_NOTES = [
  {
    arabic: "الحمد لله",
    text: "Cada día le doy gracias a Allah por haberte puesto en mi camino. Eres lo más bonito que me ha pasado."
  },
  {
    arabic: "إن شاء الله",
    text: "No importa la distancia ni las horas: en cada du'a estás tú, y cada futuro que imagino empieza contigo."
  },
  {
    arabic: "ما شاء الله",
    text: "Tienes la sonrisa más bonita que he visto en mi vida. Ojalá nunca me falte tu luz."
  },
  {
    arabic: "بِسْمِ اللَّهِ",
    text: "Desde 2025 cada capítulo de mi vida lleva tu nombre. Qué suerte la mía haberte conocido."
  },
  {
    arabic: "",
    text: "Si estás leyendo esto porque me echas de menos, recuerda que yo estoy pensando en ti justo ahora."
  },
  {
    arabic: "الحمد لله على وجودك",
    text: "Eres mi paz en los días difíciles y mi alegría en los días buenos. Gracias por existir."
  },
  {
    arabic: "",
    text: "Prometo cuidarte, respetarte y quererte bonito, siempre con la intención limpia y el corazón lleno de ti."
  },
  {
    arabic: "إن شاء الله",
    text: "Cuando llegue el 25 de marzo de 2028 miraremos atrás y sonreiremos por todo lo que construimos juntos."
  },
  {
    arabic: "",
    text: "No hace falta un motivo especial para recordártelo: te quiero más de lo que caben en todas las noches de este calendario."
  },
  {
    arabic: "ما شاء الله",
    text: "Me encanta cómo eres, cómo hablas, cómo ríes y cómo haces que cualquier momento normal se vuelva inolvidable."
  }
];


