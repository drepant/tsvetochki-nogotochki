import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Phone,
  MapPin,
  Clock,
  ShieldCheck,
  Sparkles,
  Heart,
  ArrowUpRight,
  Check,
  X,
  CreditCard,
  Navigation,
  Users,
  Image as ImageIcon,
  ZoomIn,
  Search,
  Star,
  Award,
  PawPrint,
  Coffee,
  ChevronRight,
} from 'lucide-react';

// Утилита ограничения значения
const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

// ============================================================================
// 1. REVEAL — ПЛАВНОЕ ДИЗАЙНЕРСКОЕ ВСПЛЫТИЕ ЭЛЕМЕНТОВ ПРИ ПРОКРУТКЕ
// ============================================================================
const Reveal = ({
  children,
  className = '',
  delay = 0,
  y = 26,
  immediate = false,
}) => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setVisible(true);
      return undefined;
    }

    if (immediate) {
      const id = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(id);
    }

    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(node);
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [immediate]);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translate3d(0, 0, 0)' : `translate3d(0, ${y}px, 0)`,
        filter: visible ? 'blur(0px)' : 'blur(5px)',
        transition: `opacity 780ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms, transform 780ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms, filter 780ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`,
        willChange: 'opacity, transform, filter',
      }}
    >
      {children}
    </div>
  );
};

// ============================================================================
// 2. 3D TILT & DEPTH FRAME CARD (Для карточек филиалов и отзывов)
// ============================================================================
const TiltDepthCard = ({
  children,
  className = '',
  active = false,
  onClick,
  maxTilt = 4,
}) => {
  const cardRef = useRef(null);
  const frameRef = useRef(0);
  const stateRef = useRef({
    rx: 0,
    ry: 0,
    targetRx: 0,
    targetRy: 0,
    glareX: 50,
    glareY: 50,
    hovered: false,
  });

  useEffect(() => {
    const el = cardRef.current;
    if (!el || typeof window === 'undefined') return undefined;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return undefined;

    const tick = () => {
      frameRef.current = 0;
      const s = stateRef.current;
      s.rx += (s.targetRx - s.rx) * 0.12;
      s.ry += (s.targetRy - s.ry) * 0.12;

      const settled =
        Math.abs(s.targetRx - s.rx) < 0.01 &&
        Math.abs(s.targetRy - s.ry) < 0.01 &&
        !s.hovered;

      if (settled) {
        s.rx = 0;
        s.ry = 0;
        el.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
        return;
      }

      const liftZ = s.hovered ? 6 : 0;
      el.style.transform = `perspective(1200px) rotateX(${s.rx.toFixed(2)}deg) rotateY(${s.ry.toFixed(
        2
      )}deg) translateZ(${liftZ}px)`;
      el.style.setProperty('--glare-x', `${s.glareX.toFixed(1)}%`);
      el.style.setProperty('--glare-y', `${s.glareY.toFixed(1)}%`);

      frameRef.current = requestAnimationFrame(tick);
    };

    const schedule = () => {
      if (!frameRef.current) frameRef.current = requestAnimationFrame(tick);
    };

    const handleMove = (e) => {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = clamp((e.clientX - rect.left) / rect.width, 0, 1);
      const ny = clamp((e.clientY - rect.top) / rect.height, 0, 1);
      const s = stateRef.current;
      s.hovered = true;
      s.targetRx = (0.5 - ny) * (maxTilt * 2);
      s.targetRy = (nx - 0.5) * (maxTilt * 2);
      s.glareX = nx * 100;
      s.glareY = ny * 100;
      schedule();
    };

    const handleLeave = () => {
      const s = stateRef.current;
      s.hovered = false;
      s.targetRx = 0;
      s.targetRy = 0;
      schedule();
    };

    el.addEventListener('pointermove', handleMove);
    el.addEventListener('pointerleave', handleLeave);

    return () => {
      el.removeEventListener('pointermove', handleMove);
      el.removeEventListener('pointerleave', handleLeave);
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [maxTilt]);

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      className={`group relative rounded-[28px] transition-colors duration-500 ${
        active
          ? 'bg-[#171216] border border-[#F43F5E]/60 shadow-[0_28px_60px_-20px_rgba(244,63,94,0.28),0_10px_0_-3px_rgba(136,19,55,0.42)]'
          : 'bg-[#131013] border border-white/[0.08] hover:border-[#F43F5E]/40 shadow-[0_24px_50px_-22px_rgba(0,0,0,0.85),0_8px_0_-3px_rgba(28,20,25,0.9)]'
      } ${className}`}
      style={{
        transformStyle: 'preserve-3d',
        willChange: 'transform',
        '--glare-x': '50%',
        '--glare-y': '50%',
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[28px] opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          background:
            'radial-gradient(440px circle at var(--glare-x) var(--glare-y), rgba(244, 63, 94, 0.12), transparent 68%)',
        }}
      />
      <div className="relative z-10 h-full flex flex-col justify-between">{children}</div>
    </div>
  );
};

// ============================================================================
// 3. DATA: ГАЛЕРЕЯ, ПОЛНЫЙ ПРАЙС-ЛИСТ (46 УСЛУГ), ФИЛИАЛЫ И ОТЗЫВЫ
// ============================================================================
const GALLERY_PHOTOS = [
  {
    id: 1,
    title: 'Нюдовый маникюр с укреплением',
    tag: 'Архитектура гелем',
    url: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 2,
    title: 'Фирменный французский маникюр',
    tag: 'Френч Ц•Н',
    url: 'https://images.unsplash.com/photo-1632345031435-8727f6897d53?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 3,
    title: 'Идеальный глянцевый блик',
    tag: 'Покрытие гель-лак',
    url: 'https://images.unsplash.com/photo-1519014816548-bf5fe059798b?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 4,
    title: 'Эстетичный SMART-педикюр',
    tag: 'Уход за стопами',
    url: 'https://images.unsplash.com/photo-1522337660859-02fbefca4702?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 5,
    title: 'Атмосфера и бьюти-бар студии',
    tag: 'Интерьер в Самаре',
    url: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 6,
    title: 'Макияж и оформление бровей',
    tag: 'Визаж & Брови',
    url: 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?auto=format&fit=crop&w=900&q=80',
  },
];

// Блок 1: Популярные услуги студии (5)
const POPULAR_SERVICES = [
  {
    title: 'Комбинированный маникюр',
    price: '1 300 ₽',
    desc: 'В стоимость процедуры уже включены обработка кутикулы и придание формы.',
  },
  {
    title: 'Французский маникюр',
    price: '2 800 ₽',
    desc: 'Фирменный дизайн в Ц•Н, признанный всеми девушками.',
  },
  {
    title: 'Маникюр с укреплением гелем',
    price: '1 800 ₽',
    desc: 'Маникюр с укреплением в Ц•Н — идеальная архитектура и стойкость.',
  },
  {
    title: 'Полный смарт педикюр без покрытия',
    price: '1 700 ₽',
    desc: 'Педикюр smart с обработкой стоп без покрытия.',
  },
  {
    title: 'Педикюр пальчики с покрытием',
    price: '2 300 ₽',
    desc: 'Процедура включает гигиеническую обработку пальчиков и стойкое покрытие.',
  },
];

// Блок 2: Маникюр и педикюр — по категориям мастеров (18)
const NAILS_BY_TIER = [
  {
    tier: 'Ведущий мастер',
    items: [
      {
        title: 'Педикюр полный без покрытия',
        price: '2 000 ₽',
        desc: 'Комплексный уход за стопами и ногтями: обработка ногтевой пластины, кутикулы и стоп, удаление огрубевшей кожи.',
      },
      {
        title: 'Педикюр полный + покрытие',
        price: '3 100 ₽',
        desc: 'Комплексный уход за стопами и ногтями с нанесением стойкого покрытия.',
      },
      {
        title: 'Педикюр пальчики + покрытие',
        price: '2 500 ₽',
        desc: 'Аккуратная обработка ногтей и кутикулы пальцев ног с нанесением стойкого покрытия.',
      },
      {
        title: 'Дизайн',
        price: '100 ₽',
        desc: 'Декоративное оформление маникюра или педикюра: рисунки, френч, втирка, блёстки и другие элементы.',
      },
      {
        title: 'Наращивание ногтей твёрдым гелем',
        price: '3 200 ₽',
        desc: 'Моделирование прочных и красивых ногтей с нужной длиной и формой.',
      },
      {
        title: 'Френч',
        price: '500 ₽',
        desc: 'Классический дизайн ногтей с натуральной базой и аккуратной белой линией улыбки.',
      },
      {
        title: 'Маникюр с укреплением твёрдым гелем',
        price: '2 500 ₽',
        desc: 'Укрепление натуральных ногтей с выравниванием и защитой пластины.',
      },
      {
        title: 'Комбинированный маникюр без покрытия',
        price: '1 300 ₽',
        desc: 'Тщательная обработка ногтей и кутикулы с использованием аппаратной и классической техники.',
      },
    ],
  },
  {
    tier: 'Топ-мастер',
    items: [
      {
        title: 'Педикюр полный без покрытия',
        price: '1 800 ₽',
        desc: 'Комплексный уход за стопами и ногтями: обработка пластины, кутикулы и стоп.',
      },
      {
        title: 'Педикюр полный + покрытие',
        price: '2 900 ₽',
        desc: 'Комплексный уход за стопами и ногтями с покрытием.',
      },
      {
        title: 'Педикюр пальчики + покрытие',
        price: '2 300 ₽',
        desc: 'Аккуратная обработка ногтей и кутикулы пальцев ног со стойким покрытием.',
      },
      {
        title: 'Наращивание ногтей твёрдым гелем',
        price: '2 800 ₽',
        desc: 'Создание прочного и аккуратного покрытия с формированием желаемой длины и формы.',
      },
      {
        title: 'Френч',
        price: '500 ₽',
        desc: 'Классический дизайн ногтей с натуральной базой и аккуратной белой улыбкой.',
      },
      {
        title: 'Маникюр с укреплением твёрдым гелем',
        price: '2 300 ₽',
        desc: 'Укрепление натуральных ногтей, выравнивание поверхности и защита пластины.',
      },
      {
        title: 'Комбинированный маникюр без покрытия',
        price: '1 200 ₽',
        desc: 'Тщательная обработка ногтей и кутикулы аппаратной и классической техникой.',
      },
    ],
  },
  {
    tier: 'Мастер',
    items: [
      {
        title: 'Френч',
        price: '300 ₽',
        desc: 'Классический дизайн с аккуратной линией улыбки и натуральной основой.',
      },
      {
        title: 'Маникюр с укреплением твёрдым гелем',
        price: '2 000 ₽',
        desc: 'Укрепление натуральных ногтей с выравниванием и защитой пластины.',
      },
      {
        title: 'Комбинированный маникюр без покрытия',
        price: '1 000 ₽',
        desc: 'Тщательная обработка ногтей и кутикулы с использованием аппаратной и классической техники.',
      },
    ],
  },
];

// Блок 3: Мужской, детский маникюр/педикюр и SPA-уход (16)
const MEN_KIDS_SPA_BY_TIER = [
  {
    tier: 'Ведущий мастер и SPA-уход',
    items: [
      {
        title: 'Японское укрепление',
        price: '700 ₽',
        desc: 'Бережная процедура ухода для восстановления и укрепления ногтевой пластины.',
      },
      {
        title: 'SPA-уход с холодной парафинотерапией',
        price: '550 ₽',
        desc: 'Интенсивное увлажнение и питание кожи рук или ног, снимает сухость и смягчает кожу.',
      },
      {
        title: 'Покрытие лак',
        price: '200 ₽',
        desc: 'Аккуратное нанесение цветного или прозрачного лака.',
      },
      {
        title: 'Покрытие гель-лак',
        price: '800 ₽',
        desc: 'Стойкое цветное покрытие ногтей с идеальным бликом и ровным нанесением.',
      },
      {
        title: 'Детский педикюр',
        price: '1 800 ₽',
        desc: 'Мягкий и безопасный уход за ногтями и кожей стоп ребёнка.',
      },
      {
        title: 'Детский маникюр',
        price: '1 500 ₽',
        desc: 'Деликатный уход за ногтями ребёнка: обработка формы, мягкое удаление заусенцев.',
      },
      {
        title: 'Мужской маникюр',
        price: '1 950 ₽',
        desc: 'Профессиональный уход за ногтями и кожей рук: форма, кутикула и полировка пластины.',
      },
      {
        title: 'Мужской педикюр',
        price: '3 150 ₽',
        desc: 'Профессиональный уход за ногтями и кожей стоп: удаление ороговевшей кожи и мозолей.',
      },
    ],
  },
  {
    tier: 'Топ-мастер',
    items: [
      {
        title: 'Детский педикюр',
        price: '1 500 ₽',
        desc: 'Мягкий и безопасный уход за ногтями и кожей стоп ребёнка.',
      },
      {
        title: 'Детский маникюр',
        price: '1 200 ₽',
        desc: 'Бережный и безопасный уход за ногтями ребёнка.',
      },
      {
        title: 'Мужской маникюр',
        price: '1 700 ₽',
        desc: 'Профессиональный уход за ногтями и кожей рук.',
      },
      {
        title: 'Мужской педикюр',
        price: '2 900 ₽',
        desc: 'Профессиональный уход за ногтями и кожей стоп: обработка и удаление огрубевшей кожи.',
      },
    ],
  },
  {
    tier: 'Мастер',
    items: [
      {
        title: 'Детский педикюр',
        price: '1 100 ₽',
        desc: 'Мягкий и безопасный уход за ногтями и кожей стоп ребёнка.',
      },
      {
        title: 'Детский маникюр',
        price: '800 ₽',
        desc: 'Бережный уход за ногтями ребёнка: форма и гигиеническая обработка.',
      },
      {
        title: 'Мужской маникюр',
        price: '1 300 ₽',
        desc: 'Профессиональный уход за ногтями и кожей рук.',
      },
      {
        title: 'Мужской педикюр',
        price: '2 400 ₽',
        desc: 'Аккуратная обработка ногтей и стоп, удаление ороговевших участков.',
      },
    ],
  },
];

// Блок 4: Макияж, брови и ресницы (7)
const MAKEUP_BROWS_SERVICES = [
  {
    title: 'Макияж любой сложности (свадебный, вечерний, для фотосессии)',
    price: '4 000 ₽',
    desc: 'Профессиональный визаж с учётом вашего образа и события.',
  },
  {
    title: 'Экспресс-макияж',
    price: '3 000 ₽',
    desc: 'Быстрый профессиональный макияж, который подчёркивает естественную красоту и освежает образ.',
  },
  {
    title: 'Удаление пушковых волос (воск или нить, 1 зона)',
    price: '300 ₽',
    desc: 'Деликатная процедура для гладкости кожи лица.',
  },
  {
    title: 'Окрашивание ресниц',
    price: '400 ₽',
    desc: 'Придаёт ресницам насыщенный и выразительный цвет без макияжа.',
  },
  {
    title: 'Коррекция бровей',
    price: '500 ₽',
    desc: 'Придание бровям аккуратной и гармоничной формы с учётом черт лица.',
  },
  {
    title: 'Комплекс (окрашивание + коррекция бровей)',
    price: '1 100 ₽',
    desc: 'Оформление бровей с приданием идеальной формы и насыщенного оттенка.',
  },
  {
    title: 'Комплекс (ламинирование, окрашивание, коррекция)',
    price: '1 600 ₽',
    desc: 'Идеальная форма, укладка и фиксация волосков бровей.',
  },
];

const NAILS_COUNT = NAILS_BY_TIER.reduce((sum, g) => sum + g.items.length, 0);
const MEN_KIDS_COUNT = MEN_KIDS_SPA_BY_TIER.reduce((sum, g) => sum + g.items.length, 0);
const TOTAL_SERVICES_COUNT =
  POPULAR_SERVICES.length + NAILS_COUNT + MEN_KIDS_COUNT + MAKEUP_BROWS_SERVICES.length;

const SERVICE_FILTERS = [
  { id: 'all', label: `Все услуги (${TOTAL_SERVICES_COUNT})` },
  { id: 'hits', label: `Популярные (${POPULAR_SERVICES.length})` },
  { id: 'nails', label: `Маникюр и педикюр (${NAILS_COUNT})` },
  { id: 'men_kids', label: `Мужской, детский и SPA (${MEN_KIDS_COUNT})` },
  { id: 'makeup_brows', label: `Макияж и брови (${MAKEUP_BROWS_SERVICES.length})` },
];

const TECHNIQUES = [
  'SPA-маникюр',
  'Пилочный маникюр',
  'Комби-маникюр',
  'Аппаратный маникюр',
  'Горячий маникюр',
  'Медицинский маникюр',
  'Перманентный маникюр',
  'SMART-педикюр',
  'Парафинотерапия',
  'Ламинирование ресниц',
  'Артдизайн',
  'Визаж',
];

const BRANCHES = [
  {
    id: 0,
    badge: 'Филиал №1 • ЖК «Орбита»',
    address: 'Московское шоссе, 199',
    floor: '1 этаж, вход со стороны двора • Самара',
    rating: '4.8',
    ratingMeta: 'Яндекс Карты (90 оценок)',
    landmark: 'остановки «Улица Бубнова» (218 м) и «14-й микрорайон» (250 м)',
    accessibility: 'бесплатная парковка, кнопка вызова персонала у входа',
    hours: 'ежедневно с 10:00 до 22:00',
    phone: '+7 (937) 664-44-39',
    yandexUrl: 'https://yandex.ru/maps/org/tsvetochki_nogotochki/173344336983/',
    gisUrl: 'https://2gis.ru/samara/search/Московское%20шоссе%2C%20199',
    modalValue: 'Московское шоссе, 199 (ЖК «Орбита»)',
  },
  {
    id: 1,
    badge: 'Филиал №2 • ЖК «Королёв»',
    address: 'Пролетарская ул., 150',
    floor: '1 этаж • Самара',
    rating: '5.0',
    ratingMeta: 'Яндекс Карты (105 оценок)',
    landmark: 'ЖК «Королёв», рядом станция метро «Московская»',
    accessibility: 'есть удобный пандус и парковка для гостей',
    hours: 'ежедневно с 10:00 до 22:00',
    phone: '+7 (937) 664-44-39',
    yandexUrl: 'https://yandex.ru/maps/?text=Самара,+Пролетарская+улица,+150',
    gisUrl: 'https://2gis.ru/samara/search/Пролетарская%20улица%2C%20150',
    modalValue: 'Пролетарская ул., 150 (ЖК «Королёв»)',
  },
];

const REVIEWS = [
  {
    source: 'Яндекс Карты',
    text: '«Очень уютная и светлая студия! Делала маникюр с укреплением твёрдым гелем — форма идеальная, покрытие относилось ровно 4 недели без единого скола и отслойки. Предложили вкусный кофе с конфетками, а в конце сделали приятный массаж рук.»',
    author: 'Анастасия К.',
    branch: 'Московское ш., 199',
  },
  {
    source: '2ГИС',
    text: '«Хожу сюда на комплекс: маникюр + оформление бровей. Экономит кучу времени, а качество на высоте! Мастера очень аккуратные, крафт-пакеты вскрывают при тебе, стерильность чувствуется во всём. Огромный плюс, что можно прийти с маленькой собачкой.»',
    author: 'Екатерина М.',
    branch: 'Пролетарская ул., 150',
  },
  {
    source: 'DIKIDI',
    text: '«Была на SMART-педикюре и френче — пятки как у младенца, френч нарисовали тончайшими линиями, очень аккуратно и быстро. Администратор вежливая, помогла подобрать удобное время. Теперь только в “Цветочки•Ноготочки”!»',
    author: 'Дарья С.',
    branch: 'Постоянный гость',
  },
];

// ============================================================================
// 4. MAIN APPLICATION
// ============================================================================
export default function App() {
  const [serviceFilter, setServiceFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBranch, setSelectedBranch] = useState(0);
  const [lightboxPhoto, setLightboxPhoto] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [bookingSubmitted, setBookingSubmitted] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  const todayISO = useMemo(() => new Date().toISOString().split('T')[0], []);

  const [formData, setFormData] = useState({
    branch: BRANCHES[0].modalValue,
    service: 'Маникюр с укреплением гелем (1 800 ₽)',
    date: todayISO,
    time: '12:00 – 15:00',
    name: '',
    phone: '',
  });

  // Плавный прогресс-бар прокрутки в самом верху экрана
  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? clamp((scrollTop / docHeight) * 100, 0, 100) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const openBooking = (serviceName = '', branchName = '') => {
    setBookingSubmitted(false);
    setFormData((prev) => ({
      ...prev,
      service: serviceName || prev.service,
      branch: branchName || prev.branch,
      date: prev.date || todayISO,
    }));
    setModalOpen(true);
  };

  const closeBooking = () => setModalOpen(false);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setModalOpen(false);
        setLightboxPhoto(null);
      }
    };
    if (modalOpen || lightboxPhoto) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [modalOpen, lightboxPhoto]);

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.phone.trim()) return;
    setBookingSubmitted(true);
  };

  // Фильтрация услуг
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const matchesQuery = useCallback(
    (item) => {
      if (!normalizedQuery) return true;
      return (
        item.title.toLowerCase().includes(normalizedQuery) ||
        item.desc.toLowerCase().includes(normalizedQuery) ||
        item.price.toLowerCase().includes(normalizedQuery)
      );
    },
    [normalizedQuery]
  );

  const filteredPopular = useMemo(() => POPULAR_SERVICES.filter(matchesQuery), [matchesQuery]);

  const filteredNailsByTier = useMemo(
    () =>
      NAILS_BY_TIER.map((group) => ({
        ...group,
        items: group.items.filter(matchesQuery),
      })).filter((group) => group.items.length > 0),
    [matchesQuery]
  );

  const filteredMenKidsByTier = useMemo(
    () =>
      MEN_KIDS_SPA_BY_TIER.map((group) => ({
        ...group,
        items: group.items.filter(matchesQuery),
      })).filter((group) => group.items.length > 0),
    [matchesQuery]
  );

  const filteredMakeupBrows = useMemo(
    () => MAKEUP_BROWS_SERVICES.filter(matchesQuery),
    [matchesQuery]
  );

  const showPopular = (serviceFilter === 'all' || serviceFilter === 'hits') && filteredPopular.length > 0;
  const showNails = (serviceFilter === 'all' || serviceFilter === 'nails') && filteredNailsByTier.length > 0;
  const showMenKids = (serviceFilter === 'all' || serviceFilter === 'men_kids') && filteredMenKidsByTier.length > 0;
  const showMakeupBrows =
    (serviceFilter === 'all' || serviceFilter === 'makeup_brows') && filteredMakeupBrows.length > 0;
  const hasAnyMatches = showPopular || showNails || showMenKids || showMakeupBrows;

  return (
    <div className="min-h-screen bg-[#09080A] text-[#FAF7F8] antialiased selection:bg-[#F43F5E] selection:text-white overflow-x-hidden">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500;1,600&family=Manrope:wght@400;500;600;700;800&display=swap');

        html {
          scroll-behavior: smooth;
          background-color: #09080A;
        }
        body {
          font-family: 'Manrope', system-ui, -apple-system, sans-serif;
          background-color: #09080A;
          color: #FAF7F8;
        }
        .font-editorial {
          font-family: 'Cormorant Garamond', Georgia, serif;
        }

        /* Шёлковый перелив розового градиента только для "Идеальный маникюр" */
        .rose-shimmer-text {
          background: linear-gradient(
            110deg,
            #E11D48 0%,
            #FB7185 24%,
            #FFE4E6 46%,
            #FDA4AF 58%,
            #F43F5E 80%,
            #E11D48 100%
          );
          background-size: 240% auto;
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: roseShimmer 5.2s linear infinite;
        }

        @keyframes roseShimmer {
          0% { background-position: 0% center; }
          100% { background-position: 240% center; }
        }

        /* Мягкое дыхание фонового свечения */
        @keyframes ambientFloat {
          0%, 100% { transform: translate3d(0, 0, 0) scale(1); opacity: 0.55; }
          50% { transform: translate3d(18px, -14px, 0) scale(1.06); opacity: 0.78; }
        }
        .ambient-orb {
          animation: ambientFloat 11s ease-in-out infinite;
        }

        /* Плавная бегущая строка техник */
        @keyframes marqueeFlow {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(-50%, 0, 0); }
        }
        .marquee-track {
          display: flex;
          width: max-content;
          animation: marqueeFlow 36s linear infinite;
        }
        .marquee-track:hover {
          animation-play-state: paused;
        }

        /* Стеклянная шапка */
        .glass-header {
          background: rgba(9, 8, 10, 0.76);
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
        }

        /* Кнопка с мягким бликом при наведении */
        .btn-rose {
          position: relative;
          overflow: hidden;
          background: linear-gradient(135deg, #F43F5E 0%, #E11D48 100%);
          box-shadow: 0 14px 36px -10px rgba(244, 63, 94, 0.55);
          transition: transform 280ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 280ms ease;
        }
        .btn-rose:hover {
          transform: translateY(-2px);
          box-shadow: 0 20px 44px -10px rgba(244, 63, 94, 0.7);
        }
        .btn-rose::after {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(110deg, transparent 25%, rgba(255, 255, 255, 0.24) 50%, transparent 75%);
          transform: translateX(-100%);
          transition: transform 650ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .btn-rose:hover::after {
          transform: translateX(100%);
        }

        @keyframes modalIn {
          from { opacity: 0; transform: translateY(14px) scale(0.98); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .animate-modal-in {
          animation: modalIn 320ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        @media (prefers-reduced-motion: reduce) {
          .rose-shimmer-text,
          .ambient-orb,
          .marquee-track {
            animation: none;
          }
        }
      `}</style>

      {/* Тонкая полоса прогресса чтения */}
      <div className="fixed top-0 left-0 right-0 z-50 h-[2px] bg-transparent pointer-events-none">
        <div
          className="h-full bg-gradient-to-r from-[#E11D48] via-[#FB7185] to-[#FFE4E6] transition-[width] duration-150 ease-out"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* ====================================================================
          HEADER
      ==================================================================== */}
      <header className="sticky top-0 z-40 glass-header border-b border-white/[0.07]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[74px] flex items-center justify-between gap-4">
          <a href="#" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#F43F5E] to-[#BE123C] flex items-center justify-center text-white font-editorial italic font-semibold text-lg shadow-lg shadow-[#F43F5E]/30 group-hover:scale-105 transition-transform duration-300">
              ЦН
            </div>
            <div>
              <span className="font-bold text-[15px] sm:text-base tracking-tight block leading-none text-[#FAF7F8]">
                Цветочки•Ноготочки
              </span>
              <span className="text-[10px] text-[#9E9599] tracking-[0.18em] uppercase mt-1 block">
                Самара • Ногтевая студия
              </span>
            </div>
          </a>

          <nav className="hidden lg:flex items-center gap-8 text-[13px] font-medium text-[#9E9599]">
            <a href="#services" className="hover:text-[#FAF7F8] transition-colors duration-200">Услуги и цены</a>
            <a href="#gallery" className="hover:text-[#FAF7F8] transition-colors duration-200">Галерея</a>
            <a href="#about" className="hover:text-[#FAF7F8] transition-colors duration-200">О студии</a>
            <a href="#branches" className="hover:text-[#FAF7F8] transition-colors duration-200">Филиалы</a>
            <a href="#reviews" className="hover:text-[#FAF7F8] transition-colors duration-200">Отзывы</a>
          </nav>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <a
              href="tel:+79376644439"
              className="hidden md:inline-flex items-center gap-2 text-[13px] font-semibold text-[#FAF7F8]/85 hover:text-[#FB7185] transition-colors px-3 py-2 rounded-xl hover:bg-white/[0.04]"
            >
              <Phone className="w-3.5 h-3.5 text-[#FB7185]" />
              <span>+7 (937) 664-44-39</span>
            </a>
            <button
              onClick={() => openBooking()}
              className="btn-rose text-white text-xs sm:text-[13px] font-semibold px-4 sm:px-5 py-2.5 rounded-xl cursor-pointer"
            >
              Записаться
            </button>
          </div>
        </div>
      </header>

      {/* ====================================================================
          HERO SECTION (Editorial luxury, rose shimmer ONLY on "Идеальный маникюр")
      ==================================================================== */}
      <section className="relative pt-14 pb-20 lg:pt-24 lg:pb-28 border-b border-white/[0.06] overflow-hidden">
        {/* Мягкие дизайнерские световые пятна */}
        <div
          aria-hidden="true"
          className="ambient-orb pointer-events-none absolute -top-28 left-1/4 w-[520px] h-[340px] rounded-full bg-[#F43F5E]/15 blur-[130px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 right-1/4 w-[400px] h-[260px] rounded-full bg-[#BE123C]/10 blur-[120px]"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Левая колонка */}
          <div className="lg:col-span-7 space-y-8">
            <Reveal immediate delay={40} y={18}>
              <div className="inline-flex flex-wrap items-center gap-2.5 bg-white/[0.03] border border-white/[0.09] backdrop-blur-md px-4 py-2 rounded-full text-xs font-medium text-[#FAF7F8]/90">
                <Award className="w-3.5 h-3.5 text-[#FB7185]" />
                <span>Премия 2ГИС</span>
                <span className="w-1 h-1 rounded-full bg-white/25" />
                <span className="inline-flex items-center gap-1 text-amber-300 font-semibold">
                  <Star className="w-3 h-3 fill-amber-300" />
                  4.8–5.0
                </span>
                <span className="text-[#9E9599]">Яндекс Карты • Самара</span>
              </div>
            </Reveal>

            <Reveal immediate delay={120} y={24}>
              <h1 className="text-[38px] sm:text-5xl lg:text-[62px] font-extrabold tracking-[-0.035em] leading-[1.05] text-[#FAF7F8]">
                <span className="rose-shimmer-text">Идеальный маникюр</span>{' '}
                без сколов на 3–4 недели в Самаре
              </h1>
            </Reveal>

            <Reveal immediate delay={200} y={22}>
              <p className="text-base sm:text-[17px] text-[#9E9599] max-w-xl leading-[1.7] font-normal">
                Ногтевая студия, салон бровей и ресниц и уютный бьюти-бар. Безупречная архитектура ногтей, SMART-педикюр, визаж, 100% стерильность по СанПиН и pet-friendly атмосфера в двух филиалах Самары.
              </p>
            </Reveal>

            <Reveal immediate delay={280} y={20}>
              <div className="flex flex-col sm:flex-row gap-3.5 pt-1">
                <button
                  onClick={() => openBooking()}
                  className="btn-rose inline-flex items-center justify-center gap-2 text-white font-semibold px-7 py-4 rounded-2xl cursor-pointer text-sm sm:text-[15px]"
                >
                  <span>Записаться онлайн</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
                <a
                  href="#services"
                  className="inline-flex items-center justify-center gap-2 bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.11] hover:border-[#F43F5E]/40 text-[#FAF7F8] font-semibold px-7 py-4 rounded-2xl transition-all duration-300 text-sm sm:text-[15px]"
                >
                  <span>Смотреть прайс-лист</span>
                  <ChevronRight className="w-4 h-4 text-[#FB7185]" />
                </a>
              </div>
            </Reveal>

            {/* Лаконичные метрики без визуального шума */}
            <Reveal immediate delay={360} y={18}>
              <div className="grid grid-cols-3 gap-6 pt-7 border-t border-white/[0.08] max-w-lg">
                <div>
                  <div className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#FAF7F8]">2 филиала</div>
                  <div className="text-xs text-[#9E9599] mt-1">Орбита и Королёв</div>
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#FAF7F8]">100%</div>
                  <div className="text-xs text-[#9E9599] mt-1">Стерильность СанПиН</div>
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#FAF7F8]">10–22</div>
                  <div className="text-xs text-[#9E9599] mt-1">Без выходных</div>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Правая колонка: Editorial-карточка */}
          <Reveal immediate delay={220} y={28} className="lg:col-span-5">
            <div className="group relative rounded-[32px] overflow-hidden border border-white/[0.1] bg-[#141013] shadow-[0_32px_80px_-24px_rgba(0,0,0,0.85)] aspect-[4/5]">
              <img
                src="https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=900&q=80"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
                alt="Эстетичный маникюр в студии Цветочки-Ноготочки Самара"
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#09080A] via-[#09080A]/25 to-transparent" />

              {/* Верхняя минималистичная метка */}
              <div className="absolute top-5 left-5 inline-flex items-center gap-2 bg-[#09080A]/65 backdrop-blur-md border border-white/[0.12] px-3.5 py-1.5 rounded-full text-[11px] font-semibold text-[#FAF7F8]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#FB7185] animate-pulse" />
                <span>Открыта запись на сегодня</span>
              </div>

              {/* Нижняя стеклянная карточка */}
              <div className="absolute bottom-5 left-5 right-5 bg-[#120F12]/80 backdrop-blur-xl border border-white/[0.1] rounded-2xl p-4 sm:p-5">
                <div className="flex items-center justify-between gap-3 mb-3 pb-3 border-b border-white/[0.08]">
                  <div>
                    <div className="text-[11px] uppercase tracking-[0.14em] text-[#FB7185] font-semibold">
                      Хит студии
                    </div>
                    <div className="text-sm sm:text-base font-bold text-[#FAF7F8] mt-0.5">
                      Укрепление твёрдым гелем
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-base sm:text-lg font-extrabold text-[#FAF7F8]">1 800 ₽</div>
                    <div className="text-[11px] text-[#9E9599]">стойкость 4 нед.</div>
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs text-[#9E9599]">
                  <span className="inline-flex items-center gap-1.5">
                    <PawPrint className="w-3.5 h-3.5 text-[#FB7185]" />
                    Можно с собакой до 35 см
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Coffee className="w-3.5 h-3.5 text-[#FB7185]" />
                    Кофе и чай
                  </span>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ====================================================================
          EDITORIAL MARQUEE STRIP (Плавная дизайнерская лента техник)
      ==================================================================== */}
      <div className="border-b border-white/[0.06] bg-[#0D0A0C] py-4 overflow-hidden select-none">
        <div className="marquee-track">
          {[...TECHNIQUES, ...TECHNIQUES].map((tech, idx) => (
            <div key={idx} className="inline-flex items-center gap-6 px-6 text-xs sm:text-[13px] font-medium text-[#9E9599]">
              <span className="hover:text-[#FAF7F8] transition-colors">{tech}</span>
              <span className="w-1 h-1 rounded-full bg-[#F43F5E]/60" />
            </div>
          ))}
        </div>
      </div>

      {/* ====================================================================
          SECTION: УСЛУГИ И ЦЕНЫ (Полный сгруппированный прайс)
      ==================================================================== */}
      <section id="services" className="py-24 lg:py-28 bg-[#09080A] border-b border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FB7185] block mb-3">
                  Прайс-лист студии
                </span>
                <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold tracking-[-0.03em] text-[#FAF7F8] leading-tight">
                  Услуги и цены
                </h2>
                <p className="text-sm sm:text-base text-[#9E9599] mt-3 max-w-xl">
                  Все {TOTAL_SERVICES_COUNT} услуг с прозрачными ценами по категориям мастеров. Нажмите на любую позицию для мгновенной записи.
                </p>
              </div>

              {/* Поиск */}
              <div className="relative w-full lg:w-80 shrink-0">
                <Search className="w-4 h-4 text-[#9E9599] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Найти услугу (френч, педикюр)..."
                  className="w-full bg-[#131013] border border-white/[0.1] rounded-2xl pl-11 pr-10 py-3.5 text-sm text-[#FAF7F8] placeholder:text-[#9E9599]/60 focus:outline-none focus:border-[#F43F5E]/70 transition-colors"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Очистить поиск"
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#9E9599] hover:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </Reveal>

          {/* Фильтры */}
          <Reveal delay={80}>
            <div
              className="flex flex-wrap gap-2 bg-[#120F12] p-1.5 rounded-2xl border border-white/[0.08] mb-14"
              role="tablist"
            >
              {SERVICE_FILTERS.map((filter) => {
                const isActive = serviceFilter === filter.id;
                return (
                  <button
                    key={filter.id}
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setServiceFilter(filter.id)}
                    className={`px-4 py-2.5 rounded-xl text-xs sm:text-[13px] font-semibold transition-all duration-300 cursor-pointer ${
                      isActive
                        ? 'bg-[#F43F5E] text-white shadow-lg shadow-[#F43F5E]/25'
                        : 'text-[#9E9599] hover:text-[#FAF7F8] hover:bg-white/[0.04]'
                    }`}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>
          </Reveal>

          {!hasAnyMatches ? (
            <div className="bg-[#131013] border border-white/[0.08] rounded-3xl p-12 text-center space-y-4">
              <p className="text-base font-semibold text-[#FAF7F8]">
                По запросу «{searchQuery}» ничего не найдено
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setServiceFilter('all');
                }}
                className="btn-rose text-white text-xs font-semibold px-6 py-3 rounded-xl cursor-pointer"
              >
                Показать все услуги
              </button>
            </div>
          ) : (
            <div className="space-y-16">
              {/* БЛОК 1: Популярные услуги */}
              {showPopular && (
                <Reveal>
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                      <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-[#FAF7F8] flex items-center gap-2.5">
                        <Sparkles className="w-5 h-5 text-[#FB7185]" />
                        <span>Популярные услуги студии</span>
                      </h3>
                      <span className="text-xs font-medium text-[#9E9599] bg-[#131013] border border-white/[0.08] px-3.5 py-1.5 rounded-full">
                        Женский маникюр с покрытием: 1 700–2 500 ₽
                      </span>
                    </div>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {filteredPopular.map((item, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => openBooking(`${item.title} — ${item.price}`)}
                          className="group text-left bg-[#131013] hover:bg-[#191418] border border-white/[0.08] hover:border-[#F43F5E]/45 rounded-3xl p-6 transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between gap-5 cursor-pointer"
                        >
                          <div className="space-y-2.5">
                            <div className="flex items-start justify-between gap-3">
                              <h4 className="text-[15px] sm:text-base font-bold text-[#FAF7F8] group-hover:text-white leading-snug">
                                {item.title}
                              </h4>
                              <span className="text-base sm:text-lg font-extrabold text-[#FB7185] whitespace-nowrap">
                                {item.price}
                              </span>
                            </div>
                            <p className="text-xs sm:text-sm text-[#9E9599] leading-relaxed">
                              {item.desc}
                            </p>
                          </div>
                          <div className="pt-3.5 border-t border-white/[0.06] flex items-center justify-between text-xs font-semibold text-[#9E9599] group-hover:text-[#FB7185] transition-colors">
                            <span>Записаться онлайн</span>
                            <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </Reveal>
              )}

              {/* БЛОК 2: Маникюр и педикюр по грейдам */}
              {showNails && (
                <Reveal>
                  <div>
                    <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-[#FAF7F8] mb-6">
                      Маникюр и педикюр — по категориям мастеров
                    </h3>
                    <div className="grid lg:grid-cols-3 gap-5 items-start">
                      {filteredNailsByTier.map((group) => (
                        <div
                          key={group.tier}
                          className="bg-[#131013] border border-white/[0.08] rounded-3xl overflow-hidden"
                        >
                          <div className="px-6 py-4 bg-white/[0.02] border-b border-white/[0.07] flex items-center justify-between">
                            <h4 className="text-[15px] font-bold text-[#FAF7F8]">{group.tier}</h4>
                            <span className="text-[11px] font-semibold text-[#FB7185] bg-[#F43F5E]/12 px-2.5 py-0.5 rounded-full">
                              {group.items.length} усл.
                            </span>
                          </div>
                          <div className="divide-y divide-white/[0.05]">
                            {group.items.map((item, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => openBooking(`${item.title} (${group.tier}) — ${item.price}`)}
                                className="w-full text-left px-6 py-4 hover:bg-white/[0.03] transition-colors duration-200 cursor-pointer group"
                              >
                                <div className="flex items-start justify-between gap-3">
                                  <span className="text-sm font-semibold text-[#FAF7F8] group-hover:text-[#FB7185] transition-colors leading-snug">
                                    {item.title}
                                  </span>
                                  <span className="text-sm font-bold text-[#FB7185] whitespace-nowrap">
                                    {item.price}
                                  </span>
                                </div>
                                <p className="text-xs text-[#9E9599] mt-1.5 leading-relaxed">{item.desc}</p>
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </Reveal>
              )}

              {/* БЛОК 3: Мужской, детский и SPA */}
              {showMenKids && (
                <Reveal>
                  <div>
                    <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-[#FAF7F8] mb-6">
                      Мужской, детский маникюр/педикюр и SPA-уход
                    </h3>
                    <div className="grid lg:grid-cols-3 gap-5 items-start">
                      {filteredMenKidsByTier.map((group) => (
                        <div
                          key={group.tier}
                          className="bg-[#131013] border border-white/[0.08] rounded-3xl overflow-hidden"
                        >
                          <div className="px-6 py-4 bg-white/[0.02] border-b border-white/[0.07] flex items-center justify-between">
                            <h4 className="text-[15px] font-bold text-[#FAF7F8]">{group.tier}</h4>
                            <span className="text-[11px] font-semibold text-[#FB7185] bg-[#F43F5E]/12 px-2.5 py-0.5 rounded-full">
                              {group.items.length} усл.
                            </span>
                          </div>
                          <div className="divide-y divide-white/[0.05]">
                            {group.items.map((item, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => openBooking(`${item.title} (${group.tier}) — ${item.price}`)}
                                className="w-full text-left px-6 py-4 hover:bg-white/[0.03] transition-colors duration-200 cursor-pointer group"
                              >
                                <div className="flex items-start justify-between gap-3">
                                  <span className="text-sm font-semibold text-[#FAF7F8] group-hover:text-[#FB7185] transition-colors leading-snug">
                                    {item.title}
                                  </span>
                                  <span className="text-sm font-bold text-[#FB7185] whitespace-nowrap">
                                    {item.price}
                                  </span>
                                </div>
                                <p className="text-xs text-[#9E9599] mt-1.5 leading-relaxed">{item.desc}</p>
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </Reveal>
              )}

              {/* БЛОК 4: Макияж, брови и ресницы */}
              {showMakeupBrows && (
                <Reveal>
                  <div>
                    <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-[#FAF7F8] mb-6">
                      Макияж, брови и ресницы
                    </h3>
                    <div className="grid md:grid-cols-2 gap-4">
                      {filteredMakeupBrows.map((item, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => openBooking(`${item.title} — ${item.price}`)}
                          className="group text-left bg-[#131013] hover:bg-[#191418] border border-white/[0.08] hover:border-[#F43F5E]/45 rounded-2xl p-5 transition-all duration-300 hover:-translate-y-0.5 flex items-start justify-between gap-4 cursor-pointer"
                        >
                          <div className="space-y-1.5">
                            <h4 className="text-sm sm:text-[15px] font-bold text-[#FAF7F8] group-hover:text-[#FB7185] transition-colors leading-snug">
                              {item.title}
                            </h4>
                            <p className="text-xs sm:text-sm text-[#9E9599] leading-relaxed">{item.desc}</p>
                          </div>
                          <span className="text-base sm:text-lg font-extrabold text-[#FB7185] whitespace-nowrap shrink-0">
                            {item.price}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </Reveal>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ====================================================================
          SECTION: ФОТОГАЛЕРЕЯ
      ==================================================================== */}
      <section id="gallery" className="py-24 lg:py-28 bg-[#0D0A0C] border-b border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FB7185] block mb-3">
                  Атмосфера и работы
                </span>
                <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold tracking-[-0.03em] text-[#FAF7F8]">
                  Фотогалерея студии
                </h2>
              </div>
              <a
                href="https://yandex.ru/maps/org/tsvetochki_nogotochki/173344336983/gallery/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#FB7185] hover:text-[#FAF7F8] transition-colors self-start md:self-auto"
              >
                <ImageIcon className="w-4 h-4" />
                <span>Больше фото на Яндекс Картах</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {GALLERY_PHOTOS.map((photo, idx) => (
              <Reveal key={photo.id} delay={idx * 70}>
                <button
                  type="button"
                  onClick={() => setLightboxPhoto(photo)}
                  className="group relative w-full rounded-[26px] overflow-hidden border border-white/[0.08] hover:border-[#F43F5E]/40 bg-[#131013] aspect-[4/3] text-left cursor-pointer transition-colors duration-300"
                >
                  <img
                    src={photo.url}
                    alt={photo.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#09080A]/90 via-[#09080A]/15 to-transparent" />
                  <div className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#09080A]/65 backdrop-blur-md border border-white/15 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100 transition-all duration-300">
                    <ZoomIn className="w-4 h-4" />
                  </div>
                  <div className="absolute bottom-5 left-5 right-5">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FB7185] block">
                      {photo.tag}
                    </span>
                    <span className="text-sm sm:text-base font-bold text-[#FAF7F8] mt-0.5 block">
                      {photo.title}
                    </span>
                  </div>
                </button>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION: О СТУДИИ И ОСОБЕННОСТИ
      ==================================================================== */}
      <section id="about" className="py-24 lg:py-28 bg-[#09080A] border-b border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="max-w-2xl mb-12">
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FB7185] block mb-3">
                Стандарты и комфорт
              </span>
              <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold tracking-[-0.03em] text-[#FAF7F8]">
                О студии и особенности
              </h2>
            </div>
          </Reveal>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: ShieldCheck,
                title: 'Стерильность СанПиН',
                text: 'Многоэтапная стерилизация инструментов, одноразовые расходники и вскрытие крафт-пакета при вас.',
              },
              {
                icon: Heart,
                title: 'Бьюти-бар и Pet-friendly',
                text: 'Угощаем кофе и чаем, есть Wi-Fi, подарочные сертификаты и бонусы. Можно прийти с собакой до 35 см.',
              },
              {
                icon: Users,
                title: 'Для всей семьи',
                text: 'Женский, мужской и детский ногтевой сервис, оформление бровей, ресниц, визаж и салон для кудрявых.',
              },
              {
                icon: CreditCard,
                title: 'Удобная оплата и запись',
                text: 'Онлайн и предварительная запись. Оплата картой, кредитной картой, СБП, наличными, предоплата и постоплата.',
              },
            ].map((card, idx) => {
              const Icon = card.icon;
              return (
                <Reveal key={card.title} delay={idx * 80}>
                  <div className="h-full bg-[#131013] hover:bg-[#171317] border border-white/[0.08] hover:border-[#F43F5E]/35 rounded-[26px] p-7 space-y-4 transition-all duration-300 hover:-translate-y-1">
                    <div className="w-11 h-11 rounded-2xl bg-[#F43F5E]/12 border border-[#F43F5E]/20 text-[#FB7185] flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg font-bold text-[#FAF7F8]">{card.title}</h3>
                    <p className="text-sm text-[#9E9599] leading-relaxed">{card.text}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION: НАШИ ФИЛИАЛЫ (Восстановлен + 3D TiltDepthCard рамки)
      ==================================================================== */}
      <section id="branches" className="py-24 lg:py-28 bg-[#0D0A0C] border-b border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FB7185] block mb-3">
                  Локации в Самаре
                </span>
                <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold tracking-[-0.03em] text-[#FAF7F8]">
                  Наши филиалы
                </h2>
                <p className="text-sm sm:text-base text-[#9E9599] mt-2">
                  Выберите удобный адрес — работаем ежедневно с 10:00 до 22:00.
                </p>
              </div>

              <div className="inline-flex bg-[#131013] p-1.5 rounded-2xl border border-white/[0.08] self-start">
                {BRANCHES.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setSelectedBranch(b.id)}
                    className={`px-4 py-2.5 rounded-xl text-xs sm:text-[13px] font-semibold transition-all duration-300 cursor-pointer ${
                      selectedBranch === b.id
                        ? 'bg-[#F43F5E] text-white shadow-lg shadow-[#F43F5E]/25'
                        : 'text-[#9E9599] hover:text-[#FAF7F8]'
                    }`}
                  >
                    {b.address}
                  </button>
                ))}
              </div>
            </div>
          </Reveal>

          <div className="grid lg:grid-cols-2 gap-6">
            {BRANCHES.map((branch, idx) => (
              <Reveal key={branch.id} delay={idx * 100}>
                <TiltDepthCard
                  active={selectedBranch === branch.id}
                  onClick={() => setSelectedBranch(branch.id)}
                  className="p-7 sm:p-8 h-full cursor-pointer"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4 mb-6">
                      <div>
                        <span
                          className={`inline-block text-xs font-semibold px-3 py-1 rounded-full mb-3 ${
                            selectedBranch === branch.id
                              ? 'bg-[#F43F5E]/15 text-[#FB7185] border border-[#F43F5E]/30'
                              : 'bg-white/[0.05] text-[#9E9599] border border-white/[0.08]'
                          }`}
                        >
                          {branch.badge}
                        </span>
                        <h3 className="text-2xl font-extrabold tracking-tight text-[#FAF7F8]">
                          {branch.address}
                        </h3>
                        <p className="text-sm text-[#9E9599] mt-1">{branch.floor}</p>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="inline-flex items-center gap-1 text-sm font-bold text-[#FAF7F8]">
                          <Star className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
                          <span>{branch.rating}</span>
                        </div>
                        <div className="text-[11px] text-[#9E9599] mt-0.5">{branch.ratingMeta}</div>
                      </div>
                    </div>

                    <div className="space-y-3 text-sm text-[#FAF7F8]/85 bg-[#09080A]/70 border border-white/[0.06] rounded-2xl p-5 mb-7">
                      <div className="flex items-start gap-3">
                        <Navigation className="w-4 h-4 text-[#FB7185] shrink-0 mt-0.5" />
                        <span>
                          <strong className="text-[#FAF7F8]">Ориентиры:</strong>{' '}
                          <span className="text-[#9E9599]">{branch.landmark}</span>
                        </span>
                      </div>
                      <div className="flex items-start gap-3">
                        <MapPin className="w-4 h-4 text-[#FB7185] shrink-0 mt-0.5" />
                        <span>
                          <strong className="text-[#FAF7F8]">Доступность:</strong>{' '}
                          <span className="text-[#9E9599]">{branch.accessibility}</span>
                        </span>
                      </div>
                      <div className="flex items-start gap-3">
                        <Clock className="w-4 h-4 text-[#FB7185] shrink-0 mt-0.5" />
                        <span>
                          <strong className="text-[#FAF7F8]">График:</strong>{' '}
                          <span className="text-[#9E9599]">{branch.hours}</span>
                        </span>
                      </div>
                      <div className="flex items-start gap-3">
                        <Phone className="w-4 h-4 text-[#FB7185] shrink-0 mt-0.5" />
                        <span>
                          <strong className="text-[#FAF7F8]">Телефон:</strong>{' '}
                          <a
                            href="tel:+79376644439"
                            onClick={(e) => e.stopPropagation()}
                            className="text-[#FB7185] font-semibold hover:underline"
                          >
                            {branch.phone}
                          </a>
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openBooking('', branch.modalValue);
                      }}
                      className="btn-rose flex-1 sm:flex-none text-white text-sm font-semibold px-6 py-3.5 rounded-xl cursor-pointer"
                    >
                      Записаться сюда
                    </button>
                    <a
                      href={branch.yandexUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 bg-white/[0.04] hover:bg-white/[0.08] text-[#FAF7F8] border border-white/[0.1] text-sm font-semibold px-5 py-3.5 rounded-xl transition-colors"
                    >
                      <span>Яндекс Карты</span>
                      <ArrowUpRight className="w-4 h-4 text-[#FB7185]" />
                    </a>
                    <a
                      href={branch.gisUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 bg-white/[0.04] hover:bg-white/[0.08] text-[#FAF7F8] border border-white/[0.1] text-sm font-semibold px-5 py-3.5 rounded-xl transition-colors"
                    >
                      <span>2ГИС</span>
                      <ArrowUpRight className="w-4 h-4 text-[#FB7185]" />
                    </a>
                  </div>
                </TiltDepthCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION: ОТЗЫВЫ ГОСТЕЙ (3D TiltDepthCard рамки)
      ==================================================================== */}
      <section id="reviews" className="py-24 lg:py-28 bg-[#09080A] border-b border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FB7185] block mb-3">
                  Репутация в Самаре
                </span>
                <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold tracking-[-0.03em] text-[#FAF7F8]">
                  Отзывы гостей
                </h2>
              </div>

              <div className="flex flex-wrap gap-2.5">
                {[
                  { rating: '4.8–5.0', label: 'Яндекс Карты' },
                  { rating: '4.9', label: '2ГИС' },
                  { rating: '4.9', label: 'DIKIDI' },
                ].map((badge) => (
                  <div
                    key={badge.label}
                    className="inline-flex items-center gap-1.5 bg-[#131013] border border-white/[0.08] px-4 py-2.5 rounded-2xl text-xs text-[#FAF7F8]"
                  >
                    <Star className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
                    <span className="font-bold">{badge.rating}</span>
                    <span className="text-[#9E9599]">{badge.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          <div className="grid md:grid-cols-3 gap-6">
            {REVIEWS.map((review, index) => (
              <Reveal key={index} delay={index * 100}>
                <TiltDepthCard maxTilt={4} className="p-7 h-full">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-0.5 text-amber-300">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-amber-300" />
                        ))}
                      </div>
                      <span className="text-[11px] font-semibold text-[#FB7185] bg-[#F43F5E]/12 border border-[#F43F5E]/20 px-2.5 py-0.5 rounded-full">
                        {review.source}
                      </span>
                    </div>
                    <p className="text-sm text-[#FAF7F8]/88 leading-[1.7]">{review.text}</p>
                  </div>
                  <div className="pt-5 mt-6 border-t border-white/[0.07] flex items-center justify-between text-xs">
                    <span className="font-bold text-[#FAF7F8]">{review.author}</span>
                    <span className="text-[#9E9599]">{review.branch}</span>
                  </div>
                </TiltDepthCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================
          FOOTER
      ==================================================================== */}
      <footer className="bg-[#09080A] text-[#9E9599] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-4 gap-10">
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#F43F5E] to-[#BE123C] flex items-center justify-center text-white font-editorial italic font-semibold">
                ЦН
              </div>
              <span className="text-[#FAF7F8] font-bold text-lg tracking-tight">
                Цветочки•Ноготочки
              </span>
            </div>
            <p className="text-sm text-[#9E9599] max-w-md leading-relaxed">
              Ногтевая студия, салон бровей и ресниц и школа маникюра в Самаре. Ежедневно с 10:00 до 22:00.
            </p>
          </div>

          <div className="space-y-2.5 text-sm">
            <div className="text-[#FAF7F8] font-bold mb-3">Филиалы в Самаре</div>
            <p className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#FB7185] shrink-0" />
              <span>Московское шоссе, 199</span>
            </p>
            <p className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#FB7185] shrink-0" />
              <span>Пролетарская ул., 150</span>
            </p>
          </div>

          <div className="space-y-2.5 text-sm">
            <div className="text-[#FAF7F8] font-bold mb-3">Контакты</div>
            <a href="tel:+79376644439" className="block text-[#FAF7F8] font-semibold hover:text-[#FB7185] transition-colors">
              +7 (937) 664-44-39
            </a>
            <a
              href="https://dikidi.ru/2071062"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#FB7185] hover:underline"
            >
              <span>Онлайн-запись DIKIDI</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <br />
            <a
              href="https://vk.com/tsvetochki.nogotochki"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#9E9599] hover:text-[#FAF7F8] transition-colors"
            >
              <span>ВКонтакте</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-6 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#9E9599]/70">
          <span>© 2026 Студия «Цветочки•Ноготочки», Самара.</span>
          <span>Оплата: карта, СБП, наличные • Pet-friendly студия</span>
        </div>
      </footer>

      {/* ====================================================================
          LIGHTBOX MODAL
      ==================================================================== */}
      {lightboxPhoto && (
        <div
          onClick={() => setLightboxPhoto(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#09080A]/90 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-modal-in relative max-w-3xl w-full bg-[#131013] border border-white/[0.12] rounded-3xl overflow-hidden shadow-2xl"
          >
            <button
              onClick={() => setLightboxPhoto(null)}
              aria-label="Закрыть фото"
              className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-[#09080A]/75 hover:bg-[#F43F5E] text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={lightboxPhoto.url}
              alt={lightboxPhoto.title}
              className="w-full max-h-[75vh] object-cover"
            />
            <div className="p-5 flex items-center justify-between gap-4">
              <div>
                <span className="text-xs font-semibold text-[#FB7185]">{lightboxPhoto.tag}</span>
                <h4 className="text-lg font-bold text-[#FAF7F8]">{lightboxPhoto.title}</h4>
              </div>
              <button
                onClick={() => {
                  const title = lightboxPhoto.title;
                  setLightboxPhoto(null);
                  openBooking(title);
                }}
                className="btn-rose text-white text-xs sm:text-sm font-semibold px-5 py-2.5 rounded-xl cursor-pointer shrink-0"
              >
                Хочу так же
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          BOOKING MODAL
      ==================================================================== */}
      {modalOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) closeBooking();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#09080A]/85 backdrop-blur-md"
        >
          <div className="animate-modal-in bg-[#131013] text-[#FAF7F8] w-full max-w-lg rounded-3xl shadow-2xl border border-white/[0.12] overflow-hidden">
            <div className="bg-white/[0.02] border-b border-white/[0.08] px-6 py-5 flex items-center justify-between">
              <div>
                <span className="text-[11px] uppercase tracking-[0.18em] text-[#FB7185] font-bold">
                  Онлайн-запись
                </span>
                <h3 className="text-xl font-bold text-[#FAF7F8] mt-0.5">Цветочки•Ноготочки • Самара</h3>
              </div>
              <button
                onClick={closeBooking}
                aria-label="Закрыть"
                className="w-9 h-9 rounded-full bg-white/[0.05] hover:bg-[#F43F5E]/20 border border-white/10 flex items-center justify-center text-[#FAF7F8] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {!bookingSubmitted ? (
              <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9E9599] mb-1.5">
                    Филиал в Самаре
                  </label>
                  <select
                    value={formData.branch}
                    onChange={(e) => setFormData({ ...formData, branch: e.target.value })}
                    className="w-full bg-[#09080A] border border-white/[0.12] rounded-xl px-4 py-3 text-sm font-medium text-[#FAF7F8] focus:outline-none focus:border-[#F43F5E]"
                  >
                    {BRANCHES.map((b) => (
                      <option key={b.id} value={b.modalValue}>
                        {b.modalValue}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9E9599] mb-1.5">
                    Услуга
                  </label>
                  <input
                    type="text"
                    value={formData.service}
                    onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                    className="w-full bg-[#09080A] border border-white/[0.12] rounded-xl px-4 py-3 text-sm font-medium text-[#FAF7F8] focus:outline-none focus:border-[#F43F5E]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9E9599] mb-1.5">
                      Дата
                    </label>
                    <input
                      type="date"
                      min={todayISO}
                      required
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      className="w-full bg-[#09080A] border border-white/[0.12] rounded-xl px-4 py-3 text-sm font-medium text-[#FAF7F8] focus:outline-none focus:border-[#F43F5E]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9E9599] mb-1.5">
                      Время
                    </label>
                    <select
                      value={formData.time}
                      onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                      className="w-full bg-[#09080A] border border-white/[0.12] rounded-xl px-4 py-3 text-sm font-medium text-[#FAF7F8] focus:outline-none focus:border-[#F43F5E]"
                    >
                      <option value="10:00 – 12:00">Утро (10:00 – 12:00)</option>
                      <option value="12:00 – 15:00">День (12:00 – 15:00)</option>
                      <option value="15:00 – 18:00">После обеда (15:00 – 18:00)</option>
                      <option value="18:00 – 21:00">Вечер (18:00 – 21:00)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9E9599] mb-1.5">
                      Ваше имя *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Анна"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full bg-[#09080A] border border-white/[0.12] rounded-xl px-4 py-3 text-sm font-medium text-[#FAF7F8] placeholder:text-[#9E9599]/50 focus:outline-none focus:border-[#F43F5E]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-[#9E9599] mb-1.5">
                      Телефон *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="+7 (___) ___-__-__"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full bg-[#09080A] border border-white/[0.12] rounded-xl px-4 py-3 text-sm font-medium text-[#FAF7F8] placeholder:text-[#9E9599]/50 focus:outline-none focus:border-[#F43F5E]"
                    />
                  </div>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row gap-3">
                  <button
                    type="submit"
                    className="btn-rose flex-1 text-white font-semibold py-3.5 px-6 rounded-xl cursor-pointer text-sm"
                  >
                    Подтвердить заявку
                  </button>
                  <a
                    href="https://dikidi.ru/2071062"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1 bg-white/[0.04] hover:bg-white/[0.08] text-[#FAF7F8] border border-white/[0.12] font-semibold py-3.5 px-5 rounded-xl transition-colors text-sm"
                  >
                    <span>В DIKIDI</span>
                    <ArrowUpRight className="w-4 h-4 text-[#FB7185]" />
                  </a>
                </div>
              </form>
            ) : (
              <div className="p-8 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-[#F43F5E]/15 border border-[#F43F5E]/35 text-[#FB7185] flex items-center justify-center mx-auto">
                  <Check className="w-7 h-7" />
                </div>
                <h4 className="text-2xl font-extrabold text-[#FAF7F8]">Заявка принята!</h4>
                <p className="text-sm text-[#9E9599] leading-relaxed">
                  <strong className="text-[#FAF7F8]">{formData.name}</strong>, спасибо! Мы получили заявку на{' '}
                  <strong className="text-[#FB7185]">«{formData.service}»</strong> в филиал{' '}
                  <strong className="text-[#FAF7F8]">{formData.branch}</strong> ({formData.date}, {formData.time}).
                  <br />
                  Администратор свяжется с вами по номеру <strong className="text-[#FAF7F8]">{formData.phone}</strong>.
                </p>
                <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
                  <a
                    href="https://dikidi.ru/2071062"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-rose inline-flex items-center justify-center gap-1.5 text-white text-sm font-semibold px-6 py-3 rounded-xl"
                  >
                    <span>Выбрать окно в DIKIDI</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                  <button
                    onClick={closeBooking}
                    className="bg-white/[0.05] hover:bg-white/[0.1] text-[#FAF7F8] border border-white/[0.1] text-sm font-semibold px-6 py-3 rounded-xl transition-colors cursor-pointer"
                  >
                    Закрыть
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
