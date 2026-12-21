import React, { useState, useEffect, useRef, useCallback, Suspense, lazy } from 'react';
import { X } from 'lucide-react';
import { soundFx } from '../utils/soundFx';
import { SiteHeader } from './SiteHeader';
import {
  DATING_SUBTAB_TO_SLUG,
  DATING_CARD_ID_TO_SLUG,
  type DatingSubTabId,
} from '../utils/router';
const READABLE_ANECDOTE_IDS = new Set(['anec-1', 'anec-2', 'anec-3', 'anec-4']);

const loadMemoriaPage = () => import('./MemoriaPage');
const MemoriaPage = lazy(() =>
  loadMemoriaPage().then((m) => ({ default: m.MemoriaPage }))
);

const loadByYourSidePage = () => import('./ByYourSidePage');
const ByYourSidePage = lazy(() =>
  loadByYourSidePage().then((m) => ({ default: m.ByYourSidePage }))
);

const loadMythPosterPage = () => import('./MythAllToDustPage');
const MythPosterPage = lazy(() =>
  loadMythPosterPage().then((m) => ({ default: m.MythPosterPage }))
);
import type { MythPosterId } from './MythAllToDustPage';

const MYTH_POSTER_IDS: readonly MythPosterId[] = [
  'shooting-stars',
  'twilights-dawn',
  'where-stars-scatter',
  'all-to-dust',
];

function isMythPosterId(id: string | null | undefined): id is MythPosterId {
  return (
    id === 'shooting-stars' ||
    id === 'twilights-dawn' ||
    id === 'where-stars-scatter' ||
    id === 'all-to-dust'
  );
}

const loadMythChapterIndexPage = () => import('./MythChapterIndexPage');
const MythChapterIndexPage = lazy(() =>
  loadMythChapterIndexPage().then((m) => ({ default: m.MythChapterIndexPage }))
);

const loadMythChapterReaderPage = () => import('./MythChapterReaderPage');
const MythChapterReaderPage = lazy(() =>
  loadMythChapterReaderPage().then((m) => ({ default: m.MythChapterReaderPage }))
);

import { AnecdoteReaderPage } from './AnecdoteReaderPage';

interface DatingPageProps {
  lang: 'VI' | 'EN' | 'SCN';
  isPhone?: boolean;
  activeSubTab?: DatingSubTabId;
  activeCardId?: string | null;
  activeMythId?: string | null;
  isMemoriaOpen?: boolean;
  isTenderMomentsOpen?: boolean;
  activeMemoriaCardId?: number | null;
  skipTransition?: boolean;
  onNavigate?: (
    slug: string,
    opts?: { replace?: boolean; skipRouterTransition?: boolean }
  ) => void;
  onToggleLang?: () => void;
  onBackHome: () => void;
}

const DATING_TABS = [
  {
    id: 'BY YOUR SIDE',
    labelVI: 'Kề bên người',
    labelEN: 'By your side',
  },
  {
    id: 'FALLING FOR YOU',
    labelVI: 'Ước hẹn rung động',
    labelEN: 'Falling for you',
  },
  {
    id: 'ANECDOTES',
    labelVI: 'Giai thoại',
    labelEN: 'Anecdotes',
  },
  {
    id: 'JOURNAL',
    labelVI: 'Sổ tay',
    labelEN: 'Journal',
  },
  {
    id: 'PLAYTIME',
    labelVI: 'Dạo chơi',
    labelEN: 'Playtime',
  },
  {
    id: 'PHOTO STUDIO',
    labelVI: 'Chụp ảnh',
    labelEN: 'Photo studio',
  },
] as const;

type DatingSubTab = (typeof DATING_TABS)[number]['id'];

interface AnecdoteCard {
  id: string;
  image: string;
  titleVI: string;
  titleEN: string;
  summaryVI: string;
  summaryEN: string;
  disabled?: boolean;
}

const ANECDOTE_CARDS: AnecdoteCard[] = [
  {
    id: 'anec-1',
    image: '/assets/media/anec1_1db1b7ec.webp',
    titleVI: 'Kỳ Nghỉ Đặc Biệt',
    titleEN: 'A Special Vacation',
    summaryVI:
      'Một kỳ nghỉ hiếm hoi giữa nhịp sống hối hả của thành phố, nơi những khoảnh khắc bình yên bất ngờ mở ra góc nhìn mới về người đồng hành trầm lặng.',
    summaryEN:
      'A rare holiday amidst the bustling city rhythm, where quiet moments unexpectedly reveal a new side of your silent companion.',
    disabled: false,
  },
  {
    id: 'anec-2',
    image: '/assets/media/anec2_f9b49633.webp',
    titleVI: 'Thoáng Qua',
    titleEN: 'Passing By',
    summaryVI:
      'Những cuộc lướt qua tưởng chừng tình cờ dưới hàng cây rợp bóng, nhưng lại là sự dõi theo âm thầm qua biết bao mùa nắng gió.',
    summaryEN:
      'Seemingly chance encounters beneath the shaded avenues that were, in truth, a silent vigil across countless seasons.',
    disabled: false,
  },
  {
    id: 'anec-3',
    image: '/assets/media/anec3_e3831a87.webp',
    titleVI: 'Khi Sao Băng Rơi',
    titleEN: 'When Shooting Stars Fall',
    summaryVI:
      'Thời niên thiếu dưới mái trường và lời hứa thầm lặng khi ngước nhìn cơn mưa sao băng đầu tiên xé ngang bầu trời đêm.',
    summaryEN:
      'Youthful days in uniform and an unspoken promise made while gazing up at the first meteor shower streaking across the night sky.',
    disabled: false,
  },
  {
    id: 'anec-4',
    image: '/assets/media/anec4_54b2635d.webp',
    titleVI: 'Tiếng Vọng Từ Tàn Tích',
    titleEN: 'Echoes of the Ruins',
    summaryVI:
      'Dư âm vọng về từ tàn tích cổ xưa, nơi chiếc mặt nạ bạc và lưỡi kiếm ánh sáng khắc ghi sứ mệnh vượt qua hàng vạn năm ánh sáng.',
    summaryEN:
      'Echoes resonating from ancient ruins, where the silver mask and blade of light bear witness to a mission spanning ten thousand light-years.',
    disabled: false,
  },
];

const BY_YOUR_SIDE_CARDS: AnecdoteCard[] = [
  {
    id: 'bys-1',
    image: '/assets/media/byyourside1_d43f3af9.webp',
    titleVI: 'Phút Giây Bí Mật',
    titleEN: 'Secret Times',
    summaryVI:
      'Những giây phút riêng tư tĩnh lặng dưới ánh đèn ấm áp, nơi hơi ấm từ bàn tay đan chặt và nhịp thở dịu dàng xua tan mọi khoảng cách.',
    summaryEN:
      'Quiet, intimate moments beneath warm lights, where interlocked hands and gentle breathing melt away every distance.',
    disabled: true,
  },
  {
    id: 'bys-2',
    image: '/assets/media/byyourside2_a0e2baeb.webp',
    titleVI: 'Khoảnh Khắc Dịu Dàng',
    titleEN: 'Tender Moments',
    summaryVI:
      'Buổi chiều nắng nhẹ bên trang sách mở và giai điệu êm đềm qua chiếc tai nghe, lưu giữ ánh nhìn dịu dàng chỉ dành riêng cho bạn.',
    summaryEN:
      'A sunlit afternoon beside an open book and soft melodies through headphones, capturing a tender gaze meant only for you.',
    disabled: false,
  },
];

const FALLING_FOR_YOU_CARDS: AnecdoteCard[] = [
  {
    id: 'ffy-1',
    image: '/assets/media/fallingforyou1_2766b618.webp',
    titleVI: 'Gắn Bó',
    titleEN: 'Bond',
    summaryVI:
      'Sợi dây gắn kết vô hình được dệt nên từ sự tin tưởng và những khoảnh khắc đời thường bình dị nhưng sâu sắc bên nhau.',
    summaryEN:
      'An unseen bond woven from trust and quiet, heartfelt everyday moments shared together.',
    disabled: true,
  },
  {
    id: 'ffy-2',
    image: '/assets/media/fallingforyou2_359eb888.webp',
    titleVI: 'Tư Niệm',
    titleEN: 'Memoria',
    summaryVI:
      'Không gian ngập tràn ánh nắng ban mai, nơi từng mảnh ký ức dịu dàng được lưu giữ nguyên vẹn theo năm tháng.',
    summaryEN:
      'A sunlit sanctuary where every tender fragment of memory is preserved untouched through time.',
    disabled: false,
  },
  {
    id: 'ffy-3',
    image: '/assets/media/fallingforyou3_8f1d3a70.webp',
    titleVI: 'Truyền Thuyết',
    titleEN: 'Myths',
    summaryVI:
      'Thánh đường cổ kính dưới ánh trăng bạc, nơi huyền thoại vượt qua hàng vạn năm ánh sáng bắt đầu và khắc ghi lời thề vĩnh cửu.',
    summaryEN:
      'An ancient moonlit cathedral where a myth spanning ten thousand light-years unfolds and etches an eternal vow.',
    disabled: false,
  },
];

const MYTH_BG_VIDEO_SRC =
  'https://res.cloudinary.com/trangsoidamtruong/video/upload/v1795877801/myth-lightseeker.mp4';
const MYTH_LUMIERE_VIDEO_SRC =
  'https://res.cloudinary.com/trangsoidamtruong/video/upload/v1796908265/myth2-vid.mp4';
const MYTH_KING_VIDEO_SRC =
  'https://res.cloudinary.com/trangsoidamtruong/video/upload/ac_none,f_mp4,vc_h264:high,q_auto:good/v1797739509/myth3-vid.mp4';
const MYTH_KING_VIDEO_FALLBACK_SRC =
  'https://res.cloudinary.com/trangsoidamtruong/video/upload/v1797739509/myth3-vid.webm';
const MYTH4_VIDEO_SRC =
  'https://res.cloudinary.com/trangsoidamtruong/video/upload/ac_none,f_mp4,vc_h264:high,q_auto:good/v1797587667/myth4-vid.mp4';
const MYTH4_VIDEO_FALLBACK_SRC =
  'https://res.cloudinary.com/trangsoidamtruong/video/upload/v1797587667/myth4-vid.webm';
const MYTH4_BG_SRC =
  'https://res.cloudinary.com/trangsoidamtruong/image/upload/f_auto,q_auto,w_1280/v1796729697/myth4-bg.webp';
const MYTH_TRANSITION_VIDEO_SRC =
  'https://res.cloudinary.com/trangsoidamtruong/video/upload/v1795868559/myths-transition.webm';

let mythTransitionBlobUrl: string | null = null;
let mythTransitionBlobPromise: Promise<string | null> | null = null;
const mythVideoBlobCache = new Map<string, string>();
const mythVideoBlobPromises = new Map<string, Promise<string | null>>();

function preloadMythVideo(src: string): Promise<string | null> {
  const cached = mythVideoBlobCache.get(src);
  if (cached) return Promise.resolve(cached);
  const existing = mythVideoBlobPromises.get(src);
  if (existing) return existing;
  if (typeof window === 'undefined' || typeof fetch !== 'function') {
    return Promise.resolve(null);
  }
  const p = fetch(src, {
    mode: 'cors',
    credentials: 'omit',
  })
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.blob();
    })
    .then((blob) => {
      const url = URL.createObjectURL(blob);
      mythVideoBlobCache.set(src, url);
      return url;
    })
    .catch(() => {
      mythVideoBlobPromises.delete(src);
      return null;
    });
  mythVideoBlobPromises.set(src, p);
  return p;
}

function preloadOtherMythVideos(excludeSrc?: string): void {
  const urls = [
    MYTH_BG_VIDEO_SRC,
    MYTH_LUMIERE_VIDEO_SRC,
    MYTH_KING_VIDEO_SRC,
    MYTH4_VIDEO_SRC,
  ].filter((u) => u !== excludeSrc);
  urls.forEach((url, idx) => {
    window.setTimeout(() => {
      preloadMythVideo(url);
    }, 1200 + idx * 650);
  });
}

function preloadMythTransitionVideo(): Promise<string | null> {
  if (mythTransitionBlobUrl) return Promise.resolve(mythTransitionBlobUrl);
  if (mythTransitionBlobPromise) return mythTransitionBlobPromise;
  if (typeof window === 'undefined' || typeof fetch !== 'function') {
    return Promise.resolve(null);
  }
  mythTransitionBlobPromise = fetch(MYTH_TRANSITION_VIDEO_SRC, {
    mode: 'cors',
    credentials: 'omit',
  })
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.blob();
    })
    .then((blob) => {
      mythTransitionBlobUrl = URL.createObjectURL(blob);
      return mythTransitionBlobUrl;
    })
    .catch(() => {
      mythTransitionBlobPromise = null;
      return null;
    });
  return mythTransitionBlobPromise;
}

interface MythItemConfig {
  k: string;
  kEN: string;
  t: string;
  tEN: string;
  yr: string;
  log: string;
  logEN: string;
  video?: string;
  image?: string;
}

const MYTH_ITEMS: readonly MythItemConfig[] = [
  {
    k: 'Kiếp I',
    kEN: 'Myth I',
    t: 'Sao băng nơi đầu ngón tay',
    tEN: 'Shooting Stars',
    yr: 'NĂM ???',
    log: 'Khi hoa Tinh Thần nở rộ, kẻ viễn du sẽ trở về cố hương.',
    logEN: 'When the starlight blossoms bloom, the voyager will return home.',
    video: MYTH_BG_VIDEO_SRC,
  },
  {
    k: 'Kiếp II',
    kEN: 'Myth II',
    t: 'Đêm tàn hửng sáng',
    tEN: "Twilight's Dawn",
    yr: 'HIỆN TẠI',
    log: 'Khi bóng đêm lại bao trùm Linkon, liệu ánh trăng ở đại nạn năm nào có thể xua tan mây mù lần nữa?',
    logEN: 'As night falls over Linkon once more, can that moonlit legend pierce the clouds again?',
    video: MYTH_LUMIERE_VIDEO_SRC,
  },
  {
    k: 'Kiếp III',
    kEN: 'Myth III',
    t: 'Nơi muôn sao thất lạc',
    tEN: 'Where Stars Scatter',
    yr: 'NĂM ???+1',
    log: 'Đây là hồi kết của Philos, và cũng là câu chuyện cuộc đời tôi.',
    logEN: 'This is the end of Philos, and the story of my life.',
    video: MYTH_KING_VIDEO_SRC,
  },
  {
    k: 'Kiếp IV',
    kEN: 'Myth IV',
    t: 'All to dust',
    tEN: 'All to Dust',
    yr: 'NĂM ???+2',
    log: 'Mọi vương triều rồi cũng hóa bụi trần, chỉ còn lời thề vượt qua muôn kiếp mãi vọng vang.',
    logEN: 'Every kingdom eventually turns to dust, leaving only a vow echoing across lifetimes.',
    video: MYTH4_VIDEO_SRC,
  },
];

const PHOTO_STUDIO_CARDS: AnecdoteCard[] = [
  {
    id: 'ps-1',
    image: '/assets/media/photo1_bd8c8fe9.webp',
    titleVI: 'Bộ Sưu Tập',
    titleEN: 'Outfit Collection',
    summaryVI:
      'Bộ sưu tập trang phục chiến đấu và thường phục tinh xảo, tôn lên phong thái thanh lịch trong từng khung hình kỷ niệm.',
    summaryEN:
      'An exquisite collection of combat attire and casual outfits, highlighting elegance in every commemorative frame.',
    disabled: true,
  },
  {
    id: 'ps-2',
    image: '/assets/media/photo2_82afac44.webp',
    titleVI: 'Phông Nền',
    titleEN: 'Backgrounds',
    summaryVI:
      'Đa dạng phông nền nghệ thuật từ sảnh đường ngập nắng đến bầu trời đêm huyền ảo đượm sắc tím ngân hà.',
    summaryEN:
      'Diverse artistic backdrops ranging from sunlit halls to dreamy night skies bathed in cosmic violet hues.',
    disabled: true,
  },
  {
    id: 'ps-3',
    image: '/assets/media/photo3_b824d30d.webp',
    titleVI: 'Pô Ảnh',
    titleEN: 'Poses',
    summaryVI:
      'Những dáng chụp độc đáo từ khoảnh khắc trầm tư giữa dải ngân hà đến cử chỉ ăn ý khi sánh bước bên nhau.',
    summaryEN:
      'Expressive poses ranging from contemplative moments amidst the cosmos to harmonious gestures side by side.',
    disabled: true,
  },
  {
    id: 'ps-4',
    image: '/assets/media/photo4_04a87982.webp',
    titleVI: 'Mẫu Ảnh',
    titleEN: 'Templates',
    summaryVI:
      'Những mẫu thiết kế khung hình và phụ kiện nghệ thuật có sẵn, giúp tái hiện trọn vẹn thần thái điện ảnh chỉ trong một chạm.',
    summaryEN:
      'Curated artistic templates and accessory presets that capture cinematic poise and atmosphere in a single tap.',
    disabled: true,
  },
];

const JOURNAL_CARDS: AnecdoteCard[] = [
  {
    id: 'jn-1',
    image: '/assets/media/journal1_40ca89cb.webp',
    titleVI: 'Lưu Trữ',
    titleEN: 'Archive',
    summaryVI:
      'Kho lưu trữ những dấu ấn, bức vẽ và kỷ vật đặc biệt khắc ghi lời hứa vĩnh cửu qua từng chặng đường bên nhau.',
    summaryEN:
      'An archive of cherished keepsakes, sketches, and milestones etching an eternal promise across every shared journey.',
    disabled: true,
  },
  {
    id: 'jn-2',
    image: '/assets/media/journal2_bbfb2f85.webp',
    titleVI: 'Góc DIY',
    titleEN: 'Your DIY',
    summaryVI:
      'Không gian sáng tạo mang đậm dấu ấn cá nhân, nơi từng trang sổ tay được trang trí bằng sticker, ruy băng và những món quà kỷ niệm đáng yêu.',
    summaryEN:
      'A creative personal space where every journal page is decorated with stickers, ribbons, and adorable commemorative gifts.',
    disabled: true,
  },
];

const PLAYTIME_CARDS: AnecdoteCard[] = [
  {
    id: 'pt-1',
    image: '/assets/media/playtime1_35dbcaeb.webp',
    titleVI: 'Máy Gắp Thú',
    titleEN: 'Claw Machine',
    summaryVI:
      'Những giờ phút vui nhộn bên máy gắp thú bông, cùng nhau mang về bộ sưu tập thú nhồi bông đáng yêu.',
    summaryEN:
      'Playful moments by the claw machine, teaming up to win an adorable collection of plushies.',
    disabled: true,
  },
  {
    id: 'pt-2',
    image: '/assets/media/playtime2_4c251c41.webp',
    titleVI: 'Bài Mèo',
    titleEN: 'Kitty Cards',
    summaryVI:
      'Những ván Bài Mèo đầy kịch tính nhưng không kém phần đáng yêu bên tách trà chiều ấm áp.',
    summaryEN:
      'Lively and endearing rounds of Kitty Cards shared over a warm afternoon cup of tea.',
    disabled: true,
  },
];

const ALL_DATING_CARDS: AnecdoteCard[] = [
  ...ANECDOTE_CARDS,
  ...BY_YOUR_SIDE_CARDS,
  ...FALLING_FOR_YOU_CARDS,
  ...JOURNAL_CARDS,
  ...PHOTO_STUDIO_CARDS,
  ...PLAYTIME_CARDS,
];

const ALL_CARD_IMAGES = ALL_DATING_CARDS.map((c) => c.image);

/**
 * Subtle Star Particles & Very Light Falling Meteors on #05040f
 */
const SubtleStarfieldCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number | null = null;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize, { passive: true });

    // Small static/slow-twinkling star specks
    const stars = Array.from({ length: 36 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 0.55 + Math.random() * 0.85,
      baseAlpha: 0.12 + Math.random() * 0.32,
      phase: Math.random() * Math.PI * 2,
      speed: 0.008 + Math.random() * 0.014,
    }));

    // 2 very light, sparse falling meteors
    const angle = 28 * (Math.PI / 180);
    const createFaintMeteor = (initial = false) => {
      const spd = 2.4 + Math.random() * 1.4;
      return {
        x: initial ? Math.random() * width : width * 0.35 + Math.random() * width * 0.8,
        y: initial ? Math.random() * height * 0.6 : -30,
        vx: -Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        len: 42 + Math.random() * 38,
        life: 0,
        maxLife: 130 + Math.floor(Math.random() * 90),
        delay: initial ? Math.floor(Math.random() * 120) : 140 + Math.floor(Math.random() * 220),
        maxAlpha: 0.16 + Math.random() * 0.12,
      };
    };

    const meteors = [createFaintMeteor(true), createFaintMeteor(true)];

    const render = () => {
      if (document.hidden) {
        animId = null;
        return;
      }

      ctx.clearRect(0, 0, width, height);

      // Draw tiny star specks (--text-2 #a79fc7)
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.phase += s.speed;
        const alpha = s.baseAlpha + Math.sin(s.phase) * 0.08;
        ctx.fillStyle = `rgba(167, 159, 199, ${Math.max(0.04, Math.min(0.45, alpha))})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw very light falling meteors (--text-1 #e6e2f5 -> --text-2 #a79fc7)
      for (let i = 0; i < meteors.length; i++) {
        const m = meteors[i];
        if (m.delay > 0) {
          m.delay--;
          continue;
        }

        m.x += m.vx;
        m.y += m.vy;
        m.life++;

        const p = m.life / m.maxLife;
        const alpha =
          p < 0.2
            ? (p / 0.2) * m.maxAlpha
            : p > 0.75
            ? ((1 - p) / 0.25) * m.maxAlpha
            : m.maxAlpha;

        if (alpha > 0.01) {
          const spd = Math.hypot(m.vx, m.vy) || 1;
          const tx = m.x - (m.vx / spd) * m.len;
          const ty = m.y - (m.vy / spd) * m.len;

          const grad = ctx.createLinearGradient(m.x, m.y, tx, ty);
          grad.addColorStop(0, `rgba(230, 226, 245, ${alpha})`);
          grad.addColorStop(1, 'rgba(167, 159, 199, 0)');

          ctx.strokeStyle = grad;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(m.x, m.y);
          ctx.lineTo(tx, ty);
          ctx.stroke();
        }

        if (m.life >= m.maxLife || m.x < -80 || m.y > height + 80) {
          meteors[i] = createFaintMeteor(false);
        }
      }

      animId = requestAnimationFrame(render);
    };

    const handleVis = () => {
      if (!document.hidden && animId === null) {
        animId = requestAnimationFrame(render);
      } else if (document.hidden && animId !== null) {
        cancelAnimationFrame(animId);
        animId = null;
      }
    };

    document.addEventListener('visibilitychange', handleVis);
    animId = requestAnimationFrame(render);

    return () => {
      if (animId !== null) cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVis);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
      aria-hidden="true"
    />
  );
};

export const DatingPage: React.FC<DatingPageProps> = ({
  lang,
  isPhone = false,
  activeSubTab: externalSubTab,
  activeCardId: externalCardId,
  activeMythId: externalMythId,
  isMemoriaOpen: externalMemoriaOpen,
  isTenderMomentsOpen: externalTenderMomentsOpen,
  activeMemoriaCardId = null,
  skipTransition = false,
  onNavigate,
  onToggleLang,
  onBackHome,
}) => {
  const [internalSubTab, setInternalSubTab] = useState<DatingSubTab>(
    externalSubTab ?? 'FALLING FOR YOU'
  );
  const [internalCardId, setInternalCardId] = useState<string | null>(
    externalCardId ?? null
  );
  const [internalMythId, setInternalMythId] = useState<string | null>(
    externalMythId ?? null
  );
  const [internalMemoriaOpen, setInternalMemoriaOpen] = useState<boolean>(
    Boolean(externalMemoriaOpen)
  );
  const [internalTenderMomentsOpen, setInternalTenderMomentsOpen] = useState<boolean>(
    Boolean(externalTenderMomentsOpen)
  );
  const [isMythsOpen, setIsMythsOpen] = useState<boolean>(
    externalCardId === 'ffy-3' && !externalMythId
  );

  const activeSubTab: DatingSubTab = externalSubTab ?? internalSubTab;
  const currentCardId: string | null =
    externalCardId !== undefined ? externalCardId : internalCardId;
  const currentMythId: string | null =
    externalMythId !== undefined ? externalMythId : internalMythId;
  const isMemoriaGalleryOpen: boolean =
    externalMemoriaOpen !== undefined ? externalMemoriaOpen : internalMemoriaOpen;
  const isTenderMomentsPageOpen: boolean =
    externalTenderMomentsOpen !== undefined
      ? externalTenderMomentsOpen
      : internalTenderMomentsOpen;
  const isMythsActive: boolean =
    !currentMythId && (isMythsOpen || currentCardId === 'ffy-3');

  const activeAnecdoteId =
    currentCardId && READABLE_ANECDOTE_IDS.has(currentCardId)
      ? currentCardId
      : null;
  const selectedCard: AnecdoteCard | null =
    currentCardId && !activeAnecdoteId && currentCardId !== 'ffy-3'
      ? ALL_DATING_CARDS.find((c) => c.id === currentCardId) ?? null
      : null;

  // Full-screen Myth Selector (#s2) Refs & Imperative Controller matching the demo design
  const s2Ref = useRef<HTMLElement | null>(null);
  const bgRef = useRef<HTMLDivElement | null>(null);
  const vwRef = useRef<HTMLDivElement | null>(null);
  const vRef = useRef<HTMLVideoElement | null>(null);
  const viRef = useRef<HTMLImageElement | null>(null);
  const imRef = useRef<HTMLDivElement | null>(null);
  const flRef = useRef<HTMLDivElement | null>(null);
  const tvRef = useRef<HTMLVideoElement | null>(null);
  const rdRef = useRef<HTMLDivElement | null>(null);
  const rnRef = useRef<HTMLElement | null>(null);
  const rgRef = useRef<HTMLElement | null>(null);
  const tRef = useRef<HTMLHeadingElement | null>(null);
  const dRef = useRef<HTMLParagraphElement | null>(null);
  const goRef = useRef<HTMLButtonElement | null>(null);
  const spRef = useRef<HTMLDivElement | null>(null);

  const mythCurRef = useRef<number>(0);
  const mythBusyRef = useRef<boolean>(false);
  const mythOpenStateRef = useRef<boolean>(false);
  const mythIntroPendingRef = useRef<boolean>(false);
  const mythReturnIndexRef = useRef<number | null>(null);
  const mythCtRef = useRef<number>(0);
  const mythTimersRef = useRef<number[]>([]);
  const mythWheelTimeRef = useRef<number>(0);

  const clearMythTimers = useCallback(() => {
    mythTimersRef.current.forEach((id) => window.clearTimeout(id));
    mythTimersRef.current = [];
  }, []);

  const addMythTimeout = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    mythTimersRef.current.push(id);
    return id;
  }, []);

  const ensureCurrentMythVideoPlaying = useCallback(() => {
    const v = vRef.current;
    if (!v || !mythOpenStateRef.current || mythIntroPendingRef.current) return;
    if (!MYTH_ITEMS[mythCurRef.current]?.video) return;
    v.muted = true;
    v.loop = true;
    if (v.paused) {
      v.play().catch(() => {});
    }
  }, []);

  const fillMyth = useCallback((i: number): boolean => {
    const m = MYTH_ITEMS[i];
    if (!m) return false;
    let srcChanged = false;
    if (s2Ref.current) {
      s2Ref.current.dataset.k = String(i + 1);
    }
    if (m.image) {
      if (vRef.current) {
        vRef.current.pause();
      }
      if (viRef.current && viRef.current.dataset.mythImg !== m.image) {
        viRef.current.dataset.mythImg = m.image;
        viRef.current.src = m.image;
      }
      loadMythPosterPage();
      loadMythChapterIndexPage();
      loadMythChapterReaderPage();
      const elfPreload = new Image();
      elfPreload.decoding = 'async';
      elfPreload.src = '/assets/media/myth4-elf.webp';
    } else if (m.video && vRef.current) {
      const v = vRef.current;
      v.preload = 'auto';
      const cachedBlob = mythVideoBlobCache.get(m.video);
      const nextSrc = cachedBlob ?? m.video;
      if (v.dataset.mythSrc !== m.video || (cachedBlob && v.src !== cachedBlob)) {
        v.pause();
        v.dataset.mythSrc = m.video;
        v.dataset.mythFallbackTried = '';
        v.src = nextSrc;
        v.load();
        srcChanged = true;
      } else if (v.readyState === 0) {
        v.load();
        srcChanged = true;
      }
      loadMythPosterPage();
    }
    if (tRef.current) {
      tRef.current.textContent = lang === 'VI' ? m.t : m.tEN;
    }
    if (dRef.current) {
      dRef.current.textContent = lang === 'VI' ? m.log : m.logEN;
    }
    if (spRef.current) {
      const nodes = spRef.current.querySelectorAll('button.n');
      nodes.forEach((n, j) => n.classList.toggle('on', j === i));
    }
    if (goRef.current) {
      goRef.current.disabled = false;
    }
    return srcChanged;
  }, [lang]);

  // Sync Myth selector title & subtitle immediately when language toggles
  useEffect(() => {
    const m = MYTH_ITEMS[mythCurRef.current];
    if (!m) return;
    if (tRef.current) {
      tRef.current.textContent = lang === 'VI' ? m.t : m.tEN;
    }
    if (dRef.current) {
      dRef.current.textContent = lang === 'VI' ? m.log : m.logEN;
    }
  }, [lang]);

  const paintMythCounter = useCallback((t: number) => {
    const rn = rnRef.current;
    const rg = rgRef.current;
    if (!rn || !rg) return;

    const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
    const rr = () => (Math.random() * 10) | 0;
    const RN = (a: number, b: number) => a + Math.random() * (b - a);

    let M = 0;
    let e = 0;
    let ro = 0;

    if (t < 0.9) {
      M = 6.51;
      e = Math.round(30 * (1 - Math.pow(cl(t / 0.9), 1.15)));
      if (Math.random() < 0.25) {
        e = Math.max(0, e + Math.round(RN(-3, 3)));
      }
    } else if (t < 1) {
      M = 6.5;
      e = 0;
    } else {
      const A = 1 - cl((t - 1.3) / 1);
      M =
        6.51 * (1 - Math.pow(cl((t - 1) / 1.3), 1.3)) +
        RN(-0.7, 0.7) * A * (t > 1.3 ? 1 : 0);
      e =
        t < 1.3
          ? Math.round((97 * (t - 1)) / 0.3)
          : Math.round(97 * (1 - cl(t - 1.3)) + RN(-14, 14) * A);
      ro = 1;
    }

    if (t >= 2.3) {
      M = 0;
      e = 0;
      ro = 0;
    }

    M = Math.max(0, M);
    e = cl(e, 0, 99);

    let s = ro
      ? `${Math.floor(M)}.${Math.floor(M * 10) % 10}${rr()}`
      : M.toFixed(2);
    s += 'E' + String(e).padStart(2, '\u00a0');

    rn.innerHTML = [...s]
      .map((c, i) => (ro && i >= 2 && i !== 4 ? `<span class="ro">${c}</span>` : c))
      .join('');

    const g = t < 2.3 && Math.random() < (ro ? 0.3 : 0.08);
    rn.style.transform = g
      ? `translate(${RN(-4, 4)}px,${RN(-2, 2)}px) skewX(${RN(-6, 6)}deg)`
      : '';
    rn.style.textShadow = g
      ? `${RN(-3, -1)}px 0 rgba(255,70,110,.45),${RN(1, 3)}px 0 rgba(70,220,255,.45)`
      : '';

    if (g && Math.random() < 0.2) {
      rg.textContent = `${rr()}.${rr()}${rr()}E${String(Math.round(RN(0, 97))).padStart(
        2,
        '\u00a0'
      )}`;
      rg.style.transform = `translate(${RN(-4, 4)}px,${RN(-8, 8)}px)`;
      rg.style.opacity = '0.25';
    } else {
      rg.style.opacity = '0';
    }
  }, []);

  const countMythCounter = useCallback(() => {
    const id = ++mythCtRef.current;
    const t0 = performance.now();
    const frame = (now: number) => {
      if (id !== mythCtRef.current) return;
      const t = (now - t0) / 1400;
      paintMythCounter(Math.min(t, 2.4));
      if (t < 2.4) {
        requestAnimationFrame(frame);
      }
    };
    frame(t0);
  }, [paintMythCounter]);

  const jumpMyth = useCallback(
    (i: number) => {
      if (mythBusyRef.current || i === mythCurRef.current) return;
      const vw = vwRef.current;
      const v = vRef.current;
      const vi = viRef.current;
      const targetMyth = MYTH_ITEMS[i];
      if (!vw || !v || !targetMyth) return;

      mythBusyRef.current = true;

      const fadeOut = vw.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 350,
        easing: 'ease-out',
        fill: 'forwards',
      });

      addMythTimeout(() => {
        vw.style.opacity = '0';
        fadeOut.cancel();

        mythCurRef.current = i;
        const srcChanged = fillMyth(i);

        let revealed = false;
        const reveal = () => {
          if (revealed) return;
          revealed = true;
          v.removeEventListener('canplay', onVideoReady);
          v.removeEventListener('canplaythrough', onVideoReady);
          if (vi) vi.onload = null;
          if (targetMyth.video && mythCurRef.current === i) {
            ensureCurrentMythVideoPlaying();
          }
          vw.style.opacity = '1';
          vw.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: 450,
            easing: 'ease-in-out',
          });
          addMythTimeout(() => {
            mythBusyRef.current = false;
          }, 450);
        };

        const onVideoReady = () => {
          if (mythCurRef.current !== i) return;
          ensureCurrentMythVideoPlaying();
          reveal();
        };

        if (targetMyth.image) {
          if (!vi || vi.complete) {
            reveal();
          } else {
            vi.onload = reveal;
            addMythTimeout(reveal, 600);
          }
        } else {
          if (!srcChanged && v.readyState >= 1) {
            v.currentTime = 0;
          }
          if (v.readyState >= 3) {
            ensureCurrentMythVideoPlaying();
            reveal();
          } else {
            v.addEventListener('canplay', onVideoReady, { once: true });
            v.addEventListener('canplaythrough', onVideoReady, { once: true });
            v.play().catch(() => {});
            // Generous fallback so slow connections still unlock UI cleanly
            addMythTimeout(reveal, 2400);
          }
        }
      }, 360);
    },
    [addMythTimeout, ensureCurrentMythVideoPlaying, fillMyth]
  );

  const openMythSelector = useCallback(
    (initialIndex = 0, skipIntro = false) => {
      if (mythBusyRef.current || mythOpenStateRef.current) return;
      const s2 = s2Ref.current;
      const bg = bgRef.current;
      const vw = vwRef.current;
      const v = vRef.current;
      const im = imRef.current;
      const tv = tvRef.current;
      const rd = rdRef.current;
      if (!s2 || !bg || !vw || !v || !im || !tv || !rd) return;

      clearMythTimers();
      mythOpenStateRef.current = true;
      setIsMythsOpen(true);

      s2.classList.add('open');
      mythCurRef.current = initialIndex;
      const srcChanged = fillMyth(initialIndex);
      preloadOtherMythVideos(MYTH_ITEMS[initialIndex]?.video);

      if (skipIntro) {
        mythIntroPendingRef.current = false;
        mythBusyRef.current = false;
        tv.style.transition = 'none';
        tv.style.opacity = '0';
        im.style.opacity = '0';
        rd.getAnimations().forEach((x) => x.cancel());
        rd.style.opacity = '0';
        document.body.classList.add('cold');
        bg.style.transition = 'opacity .3s ease-out';
        bg.style.opacity = '1';
        vw.style.opacity = '1';
        if (MYTH_ITEMS[initialIndex]?.video) {
          if (!srcChanged && v.readyState >= 1) {
            v.currentTime = 0;
          }
          ensureCurrentMythVideoPlaying();
        }
        s2.classList.add('live');
        return;
      }

      mythIntroPendingRef.current = true;
      mythBusyRef.current = true;
      if (!srcChanged && v.readyState >= 1) {
        v.currentTime = 0;
      }
      v.pause();
      vw.style.opacity = '0';
      tv.style.transition = 'none';
      tv.style.opacity = '0';
      im.style.opacity = '0';

      rd.getAnimations().forEach((x) => x.cancel());
      rd.style.opacity = '0';
      paintMythCounter(0);

      document.body.classList.add('cold');
      bg.style.transition = 'opacity .45s ease-out';
      bg.style.opacity = '1';

      let a = 0;
      let b = 0;
      let rdFaded = 0;
      let tvFadedOut = 0;
      let finished = false;
      const done = () => {
        if (finished) return;
        finished = true;
        mythIntroPendingRef.current = false;
        tv.ontimeupdate = null;
        tv.onplaying = null;
        tv.onended = null;
        tv.onerror = null;
        tv.onpause = null;
        tv.pause();
        if (!a) {
          a = 1;
          if (MYTH_ITEMS[mythCurRef.current]?.video) {
            if (v.readyState >= 1) {
              v.currentTime = 0;
            }
            ensureCurrentMythVideoPlaying();
          }
        }
        vw.style.opacity = '1';
        tv.style.opacity = '0';
        mythCtRef.current++;
        rd.getAnimations().forEach((x) => x.cancel());
        rd.style.opacity = '0';
        if (!b) {
          b = 1;
          s2.classList.add('live');
        }
        mythBusyRef.current = false;
      };

      tv.ontimeupdate = () => {
        if (finished) return;
        const t = tv.currentTime;
        if (!rdFaded && t > 2.2) {
          rdFaded = 1;
          rd.animate([{ opacity: 1 }, { opacity: 0 }], {
            duration: 350,
            fill: 'forwards',
          });
        }
        if (!a && t > 2.55) {
          a = 1;
          mythIntroPendingRef.current = false;
          vw.style.opacity = '1';
          if (MYTH_ITEMS[mythCurRef.current]?.video) {
            if (v.readyState >= 1) {
              v.currentTime = 0;
            }
            ensureCurrentMythVideoPlaying();
          }
        }
        if (!b && t > 3.15) {
          b = 1;
          s2.classList.add('live');
        }
        if (!tvFadedOut && t > 3.25) {
          tvFadedOut = 1;
          tv.style.transition = 'opacity .35s ease-out';
          tv.style.opacity = '0';
        }
      };
      tv.onended = done;
      tv.onerror = done;
      tv.onpause = () => {
        if (!finished && mythOpenStateRef.current && !tv.ended && tv.currentTime < 3.4) {
          tv.play().catch(() => {});
        }
      };

      // Pre-warm transition video into memory if not cached yet, or apply cached Blob at t=0
      if (mythTransitionBlobUrl && tv.dataset.blobApplied !== '1') {
        tv.dataset.blobApplied = '1';
        tv.src = mythTransitionBlobUrl;
        tv.load();
      } else {
        preloadMythTransitionVideo().then((blobUrl) => {
          if (blobUrl && tvRef.current && tvRef.current.dataset.blobApplied !== '1') {
            const el = tvRef.current;
            // Only swap src before playback starts to avoid interrupting an active play
            if (el.paused && el.currentTime === 0) {
              el.dataset.blobApplied = '1';
              el.src = blobUrl;
              el.load();
            }
          }
        });
      }

      // 1. Start counter on pure black background
      addMythTimeout(() => {
        rd.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 250,
          fill: 'forwards',
        });
        countMythCounter();
      }, 350);

      // 2. Fade in sword transition video after ~1.35s of black background
      // so by the time the counter jumps near 0 (~3.35s), tv is already 2.0s in
      addMythTimeout(() => {
        if (finished) return;
        if (tv.readyState >= 1 && tv.currentTime > 0.05) {
          tv.currentTime = 0;
        }
        tv.style.transition = 'opacity .5s ease-out';
        tv.style.opacity = '1';
        const pr = tv.play();
        if (pr && typeof pr.catch === 'function') {
          pr.catch(done);
        }
      }, 1350);

      // 3. Hard failsafe so #s2 never freezes if network stalls or video ended event is missed
      addMythTimeout(done, 5400);
    },
    [addMythTimeout, clearMythTimers, countMythCounter, ensureCurrentMythVideoPlaying, fillMyth, paintMythCounter]
  );

  const closeMythSelector = useCallback(() => {
    if (!mythOpenStateRef.current) return;
    const s2 = s2Ref.current;
    const bg = bgRef.current;
    const vw = vwRef.current;
    const v = vRef.current;
    const tv = tvRef.current;
    const rd = rdRef.current;
    if (!s2 || !bg || !vw || !v || !tv || !rd) return;

    clearMythTimers();
    mythIntroPendingRef.current = false;
    mythBusyRef.current = true;
    mythCtRef.current++;
    s2.classList.remove('live');
    tv.ontimeupdate = null;
    tv.onplaying = null;
    tv.onended = null;
    tv.onerror = null;
    tv.onpause = null;
    tv.pause();
    tv.style.opacity = '0';
    rd.getAnimations().forEach((x) => x.cancel());
    rd.style.opacity = '0';

    document.body.classList.remove('cold');
    bg.style.transition = 'opacity .45s ease-out';
    bg.style.opacity = '0';

    vw.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 450,
      fill: 'forwards',
    });

    setIsMythsOpen(false);
    setInternalCardId(null);
    setInternalMythId(null);
    if (onNavigate) {
      onNavigate('dating/falling-for-you', { skipRouterTransition: true });
    }

    addMythTimeout(() => {
      s2.classList.remove('open');
      v.pause();
      vw.getAnimations().forEach((x) => x.cancel());
      vw.style.opacity = '0';
      mythBusyRef.current = false;
      mythOpenStateRef.current = false;
    }, 480);
  }, [addMythTimeout, clearMythTimers, onNavigate]);

  const handleEnterMythClick = useCallback(() => {
    const currentIdx = mythCurRef.current;
    const targetMythId = MYTH_POSTER_IDS[currentIdx] ?? 'shooting-stars';

    clearMythTimers();
    mythReturnIndexRef.current = currentIdx;
    mythBusyRef.current = false;
    mythOpenStateRef.current = false;
    if (s2Ref.current) {
      s2Ref.current.classList.remove('live', 'open');
    }
    if (vRef.current) {
      vRef.current.pause();
    }
    if (tvRef.current) {
      tvRef.current.pause();
      tvRef.current.style.opacity = '0';
    }
    document.body.classList.remove('cold');
    setIsMythsOpen(false);
    setInternalMythId(targetMythId);
    if (onNavigate) {
      onNavigate(`dating/falling-for-you/ffy3/${targetMythId}`);
    }
  }, [clearMythTimers, onNavigate]);

  // Open Myth selector automatically if navigating directly to /dating/falling-for-you/ffy3
  useEffect(() => {
    if (currentMythId) {
      clearMythTimers();
      mythBusyRef.current = false;
      mythOpenStateRef.current = false;
      document.body.classList.remove('cold');
      return;
    }
    if (currentCardId === 'ffy-3' && !mythOpenStateRef.current) {
      const returnIdx = mythReturnIndexRef.current;
      mythReturnIndexRef.current = null;
      if (returnIdx !== null) {
        openMythSelector(returnIdx, true);
      } else {
        openMythSelector(0, false);
      }
    }
  }, [clearMythTimers, currentCardId, currentMythId, openMythSelector]);

  // Keyboard & mouse wheel navigation inside #s2 when live
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const s2 = s2Ref.current;
      if (!s2 || !s2.classList.contains('live')) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        jumpMyth(Math.min(mythCurRef.current + 1, MYTH_ITEMS.length - 1));
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        jumpMyth(Math.max(mythCurRef.current - 1, 0));
      } else if (e.key === 'Escape') {
        e.stopPropagation();
        e.preventDefault();
        closeMythSelector();
      }
    };

    const onWheel = (e: WheelEvent) => {
      const s2 = s2Ref.current;
      if (
        !s2 ||
        !s2.classList.contains('live') ||
        Date.now() - mythWheelTimeRef.current < 1100
      ) {
        return;
      }
      mythWheelTimeRef.current = Date.now();
      jumpMyth(
        Math.max(
          0,
          Math.min(
            MYTH_ITEMS.length - 1,
            mythCurRef.current + (e.deltaY > 0 ? 1 : -1)
          )
        )
      );
    };

    window.addEventListener('keydown', onKeyDown, { capture: true });
    window.addEventListener('wheel', onWheel, { passive: true });
    return () => {
      window.removeEventListener('keydown', onKeyDown, { capture: true });
      window.removeEventListener('wheel', onWheel);
    };
  }, [closeMythSelector, jumpMyth]);

  // Cleanup timers and body.cold on unmount
  useEffect(() => {
    return () => {
      clearMythTimers();
      document.body.classList.remove('cold');
    };
  }, [clearMythTimers]);

  const handleSelectSubTab = useCallback(
    (nextTab: DatingSubTab) => {
      soundFx.playSelect();
      setInternalSubTab(nextTab);
      setInternalCardId(null);
      setInternalMemoriaOpen(false);
      setInternalTenderMomentsOpen(false);
      if (onNavigate) {
        onNavigate(DATING_SUBTAB_TO_SLUG[nextTab]);
      }
    },
    [onNavigate]
  );

  const handleCloseCardModal = useCallback(() => {
    soundFx.playBack();
    setInternalCardId(null);
    if (onNavigate) {
      onNavigate(DATING_SUBTAB_TO_SLUG[activeSubTab]);
    }
  }, [activeSubTab, onNavigate]);

  // Close card modal on Escape before page-level Escape returns home
  useEffect(() => {
    if (!selectedCard) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        e.preventDefault();
        handleCloseCardModal();
      }
    };
    window.addEventListener('keydown', onKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', onKeyDown, { capture: true });
  }, [selectedCard, handleCloseCardModal]);

  // Preload active tab images immediately, then warm up remaining tab images during browser idle time
  useEffect(() => {
    const activeImages = new Set(FALLING_FOR_YOU_CARDS.map((c) => c.image));
    activeImages.forEach((src) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
    });

    const preloadRemaining = () => {
      ALL_CARD_IMAGES.forEach((src) => {
        if (activeImages.has(src)) return;
        const img = new Image();
        img.decoding = 'async';
        img.src = src;
      });
      preloadMythTransitionVideo();
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof win.requestIdleCallback === 'function') {
      const idleId = win.requestIdleCallback(preloadRemaining, { timeout: 1500 });
      return () => win.cancelIdleCallback?.(idleId);
    }

    const timerId = window.setTimeout(preloadRemaining, 450);
    return () => window.clearTimeout(timerId);
  }, []);

  const activeDeck =
    activeSubTab === 'BY YOUR SIDE'
      ? BY_YOUR_SIDE_CARDS
      : activeSubTab === 'FALLING FOR YOU'
      ? FALLING_FOR_YOU_CARDS
      : activeSubTab === 'JOURNAL'
      ? JOURNAL_CARDS
      : activeSubTab === 'PHOTO STUDIO'
      ? PHOTO_STUDIO_CARDS
      : activeSubTab === 'PLAYTIME'
      ? PLAYTIME_CARDS
      : ANECDOTE_CARDS;

  const activeTabObj =
    DATING_TABS.find((t) => t.id === activeSubTab) ?? DATING_TABS[1];
  const activeTabTitle =
    lang === 'VI' ? activeTabObj.labelVI : activeTabObj.labelEN;

  if (isTenderMomentsPageOpen) {
    return (
      <div className="relative z-20 h-full w-full overflow-hidden bg-[var(--void)]">
        <Suspense fallback={<div className="h-full w-full bg-[var(--void)]" />}>
          <ByYourSidePage
            lang={lang}
            isPhone={isPhone}
            onToggleLang={onToggleLang}
            onBackHome={onBackHome}
            onBackToDating={() => {
              setInternalTenderMomentsOpen(false);
              setInternalSubTab('BY YOUR SIDE');
              if (onNavigate) {
                onNavigate('dating/by-your-side');
              }
            }}
            onClose={() => {
              setInternalTenderMomentsOpen(false);
              if (onNavigate) {
                onNavigate('dating/by-your-side');
              }
            }}
          />
        </Suspense>
      </div>
    );
  }

  if (activeAnecdoteId) {
    return (
      <div className="relative z-20 h-full w-full overflow-hidden bg-[var(--void)]">
        <Suspense fallback={<div className="h-full w-full bg-[var(--void)]" />}>
          <AnecdoteReaderPage
            anecdoteId={activeAnecdoteId}
            lang={lang}
            isPhone={isPhone}
            onToggleLang={onToggleLang}
            onBackHome={onBackHome}
            onBackToDating={() => {
              setInternalCardId(null);
              setInternalSubTab('FALLING FOR YOU');
              if (onNavigate) {
                onNavigate('dating');
              }
            }}
            onBackToAnecdotes={() => {
              setInternalCardId(null);
              setInternalSubTab('ANECDOTES');
              if (onNavigate) {
                onNavigate('dating/anecdotes');
              }
            }}
          />
        </Suspense>
      </div>
    );
  }

  if (isMythPosterId(currentMythId)) {
    const mythReturnIdx = MYTH_POSTER_IDS.indexOf(currentMythId);
    return (
      <div className="relative z-20 h-full w-full overflow-hidden bg-[var(--void)]">
        <Suspense fallback={<div className="h-full w-full bg-[#04060f]" />}>
          <MythPosterPage
            mythId={currentMythId}
            lang={lang}
            isPhone={isPhone}
            onToggleLang={onToggleLang}
            onBackHome={onBackHome}
            onBackToDating={() => {
              mythReturnIndexRef.current = null;
              setInternalMythId(null);
              setInternalCardId(null);
              setInternalSubTab('FALLING FOR YOU');
              if (onNavigate) {
                onNavigate('dating/falling-for-you');
              }
            }}
            onBackToMyths={() => {
              mythReturnIndexRef.current = mythReturnIdx >= 0 ? mythReturnIdx : 0;
              setInternalMythId(null);
              setInternalCardId('ffy-3');
              if (onNavigate) {
                onNavigate('dating/falling-for-you/ffy3', {
                  skipRouterTransition: true,
                });
              }
            }}
            onOpenChapters={
              currentMythId === 'all-to-dust'
                ? () => {
                    setInternalMythId('all-to-dust-chapters');
                    if (onNavigate) {
                      onNavigate('dating/falling-for-you/ffy3/all-to-dust/chapters');
                    }
                  }
                : undefined
            }
            availableChapterIndices={
              currentMythId === 'all-to-dust' ? new Set([0]) : undefined
            }
            onOpenChapter={
              currentMythId === 'all-to-dust'
                ? (chapterIdx) => {
                    if (chapterIdx === 0) {
                      setInternalMythId('all-to-dust-01');
                      if (onNavigate) {
                        onNavigate('dating/falling-for-you/ffy3/all-to-dust/01');
                      }
                    }
                  }
                : undefined
            }
          />
        </Suspense>
      </div>
    );
  }

  if (currentMythId === 'all-to-dust-chapters') {
    return (
      <div className="relative z-20 h-full w-full overflow-hidden bg-[var(--void)]">
        <Suspense fallback={<div className="h-full w-full bg-[var(--void)]" />}>
          <MythChapterIndexPage
            lang={lang}
            isPhone={isPhone}
            onToggleLang={onToggleLang}
            onBackHome={onBackHome}
            onBackToDating={() => {
              mythReturnIndexRef.current = null;
              setInternalMythId(null);
              setInternalCardId(null);
              setInternalSubTab('FALLING FOR YOU');
              if (onNavigate) {
                onNavigate('dating/falling-for-you');
              }
            }}
            onBackToMyths={() => {
              mythReturnIndexRef.current = 3;
              setInternalMythId(null);
              setInternalCardId('ffy-3');
              if (onNavigate) {
                onNavigate('dating/falling-for-you/ffy3', {
                  skipRouterTransition: true,
                });
              }
            }}
            onBackToAllToDust={() => {
              setInternalMythId('all-to-dust');
              if (onNavigate) {
                onNavigate('dating/falling-for-you/ffy3/all-to-dust');
              }
            }}
            onOpenChapter={(chapterNum) => {
              if (chapterNum === 1) {
                setInternalMythId('all-to-dust-01');
                if (onNavigate) {
                  onNavigate('dating/falling-for-you/ffy3/all-to-dust/01');
                }
              }
            }}
          />
        </Suspense>
      </div>
    );
  }

  const myth4ChapterMatch = currentMythId?.match(/^all-to-dust-(\d+)$/);
  if (myth4ChapterMatch) {
    const activeChapterNum = Number(myth4ChapterMatch[1]) || 1;
    return (
      <div className="relative z-20 h-full w-full overflow-hidden bg-[var(--void)]">
        <Suspense fallback={<div className="h-full w-full bg-[var(--void)]" />}>
          <MythChapterReaderPage
            chapterNum={activeChapterNum}
            lang={lang}
            isPhone={isPhone}
            onToggleLang={onToggleLang}
            onBackHome={onBackHome}
            onBackToDating={() => {
              mythReturnIndexRef.current = null;
              setInternalMythId(null);
              setInternalCardId(null);
              setInternalSubTab('FALLING FOR YOU');
              if (onNavigate) {
                onNavigate('dating/falling-for-you');
              }
            }}
            onBackToMyths={() => {
              mythReturnIndexRef.current = 3;
              setInternalMythId(null);
              setInternalCardId('ffy-3');
              if (onNavigate) {
                onNavigate('dating/falling-for-you/ffy3', {
                  skipRouterTransition: true,
                });
              }
            }}
            onBackToAllToDust={() => {
              setInternalMythId('all-to-dust');
              if (onNavigate) {
                onNavigate('dating/falling-for-you/ffy3/all-to-dust');
              }
            }}
            onSelectChapter={(num) => {
              const pad = String(num).padStart(2, '0');
              setInternalMythId(`all-to-dust-${pad}`);
              if (onNavigate) {
                onNavigate(`dating/falling-for-you/ffy3/all-to-dust/${pad}`);
              }
            }}
          />
        </Suspense>
      </div>
    );
  }

  if (isMemoriaGalleryOpen) {
    return (
      <div className="relative z-20 h-full w-full overflow-hidden bg-[var(--void)]">
        <Suspense fallback={<div className="h-full w-full bg-[var(--void)]" />}>
          <MemoriaPage
            lang={lang}
            isPhone={isPhone}
            skipBoot={skipTransition || activeMemoriaCardId !== null}
            selectedCardId={activeMemoriaCardId}
            onSelectCard={(cardId) => {
              if (onNavigate) {
                onNavigate(`dating/falling-for-you/memoria/mem${cardId}`);
              }
            }}
            onOpenTranslation={(cardId, url) => {
              if (onNavigate) {
                const cleanSlug =
                  url.replace(/^[#/]+|[#/]+$/g, '') ||
                  `memoria/mem_${String(cardId).padStart(2, '0')}/dich`;
                onNavigate(cleanSlug);
              }
            }}
            onToggleLang={onToggleLang}
            onBackHome={onBackHome}
            onBackToDating={() => {
              setInternalMemoriaOpen(false);
              setInternalSubTab('FALLING FOR YOU');
              if (onNavigate) {
                onNavigate('dating/falling-for-you');
              }
            }}
            onClose={() => {
              setInternalMemoriaOpen(false);
              if (onNavigate) {
                onNavigate('dating/falling-for-you');
              }
            }}
          />
        </Suspense>
      </div>
    );
  }

  return (
    <div
      id="page-dating"
      className="cyber-events-scroll relative z-20 flex h-full w-full flex-col overflow-y-auto sm:overflow-y-hidden overflow-x-hidden bg-[var(--void)] text-[var(--text-1)]"
    >
      {/* Subtle Star Specks & Very Light Falling Meteors */}
      <SubtleStarfieldCanvas />

      {/* SHARED HEADER & SUB-TAB BAR */}
      <SiteHeader
        breadcrumbs={
          isMythsActive
            ? [
                {
                  label: lang === 'VI' ? 'TSDT' : 'MOONSTRIDE',
                  onClick: () => {
                    document.body.classList.remove('cold');
                    onBackHome();
                  },
                },
                {
                  label: lang === 'VI' ? 'HẸN HÒ' : 'DATING',
                  onClick: closeMythSelector,
                },
                {
                  label: lang === 'VI' ? 'TRUYỀN THUYẾT' : 'MYTHS',
                },
              ]
            : [
                {
                  label: lang === 'VI' ? 'TSDT' : 'MOONSTRIDE',
                  onClick: onBackHome,
                },
                {
                  label: lang === 'VI' ? 'HẸN HÒ' : 'DATING',
                },
              ]
        }
        langLabel={onToggleLang ? lang : undefined}
        langTitle={lang === 'VI' ? 'Switch to English' : 'Chuyển sang Tiếng Việt'}
        langAriaLabel={lang === 'VI' ? 'Switch to English' : 'Chuyển sang Tiếng Việt'}
        onToggleLang={onToggleLang}
        subTabs={
          isMythsActive
            ? undefined
            : DATING_TABS.map((tab) => ({
                id: tab.id,
                label: lang === 'VI' ? tab.labelVI : tab.labelEN,
              }))
        }
        activeSubTabId={isMythsActive ? undefined : activeSubTab}
        onSelectSubTab={
          isMythsActive
            ? undefined
            : (id) => {
                handleSelectSubTab(id as DatingSubTab);
              }
        }
        subTabsAriaLabel="Dating Sub Navigation"
      />

      {/* MAIN CONTENT AREA */}
      <div className="relative z-10 flex flex-1 min-h-0 flex-col">
        <div className="wrap flex flex-1 min-h-0 flex-col justify-center py-4 sm:py-[clamp(10px,1.8dvh,24px)]">
          {/* Page Title */}
          <div className="mb-4 sm:mb-[clamp(10px,1.8dvh,22px)] shrink-0">
            <h1 className="font-[var(--font-mono)] text-2xl sm:text-[clamp(24px,3.6dvh,38px)] font-bold tracking-[-0.02em] text-[var(--text-1)] leading-tight">
              {activeTabTitle}
            </h1>
          </div>

          {/* Cards Grid:
              - Mobile: 1-2 columns preserving vertical aspect ratio
              - Tablet & Desktop: 4 columns single row sized to fit 100% within laptop/desktop viewport height */}
          <div className="grid w-full min-h-0 grid-cols-1 min-[360px]:grid-cols-2 sm:grid-cols-4 sm:grid-rows-[minmax(0,1fr)] gap-3.5 sm:gap-3 md:gap-4 lg:gap-6">
            {activeDeck.map((card, idx) => {
              const cardTitle = lang === 'VI' ? card.titleVI : card.titleEN;
              const isCardDisabled = Boolean(card.disabled);
              return (
                <button
                  key={card.id}
                  type="button"
                  disabled={isCardDisabled}
                  aria-disabled={isCardDisabled || undefined}
                  tabIndex={isCardDisabled ? -1 : 0}
                  style={
                    !skipTransition
                      ? {
                          animationDuration: '280ms',
                          animationDelay: `${idx * 65}ms`,
                        }
                      : undefined
                  }
                  onMouseEnter={() => {
                    if (isCardDisabled) return;
                    soundFx.playHover();
                    if (card.id === 'ffy-2') {
                      loadMemoriaPage();
                    } else if (card.id === 'ffy-3') {
                      preloadMythTransitionVideo();
                      preloadOtherMythVideos();
                      if (vRef.current) {
                        vRef.current.preload = 'auto';
                      }
                    } else if (card.id === 'bys-2') {
                      loadByYourSidePage();
                    }
                  }}
                  onClick={() => {
                    if (isCardDisabled) return;
                    soundFx.playSelect();
                    if (
                      card.id === 'bys-2' ||
                      (activeSubTab === 'BY YOUR SIDE' &&
                        (card.titleEN === 'Tender Moments' ||
                          card.titleVI === 'Khoảnh Khắc Dịu Dàng'))
                    ) {
                      setInternalTenderMomentsOpen(true);
                      if (onNavigate) {
                        onNavigate('dating/by-your-side/bys2');
                      }
                      return;
                    }
                    if (
                      card.id === 'ffy-2' ||
                      (activeSubTab === 'FALLING FOR YOU' &&
                        (card.titleEN === 'Memoria' || card.titleVI === 'Tư Niệm'))
                    ) {
                      setInternalMemoriaOpen(true);
                      if (onNavigate) {
                        onNavigate('dating/falling-for-you/memoria');
                      }
                      return;
                    }
                    if (
                      card.id === 'ffy-3' ||
                      (activeSubTab === 'FALLING FOR YOU' &&
                        (card.titleEN === 'Myths' || card.titleVI === 'Truyền Thuyết'))
                    ) {
                      setInternalCardId('ffy-3');
                      openMythSelector();
                      if (onNavigate) {
                        onNavigate('dating/falling-for-you/ffy3', {
                          skipRouterTransition: true,
                        });
                      }
                      return;
                    }
                    setInternalCardId(card.id);
                    const targetSlug = DATING_CARD_ID_TO_SLUG[card.id];
                    if (onNavigate && targetSlug) {
                      onNavigate(targetSlug);
                    }
                  }}
                  className={` relative flex aspect-[10/14] sm:aspect-auto sm:h-[min(calc(100dvh-228px),35vw,420px)] w-full flex-col rounded-none border border-[var(--line)] bg-[var(--void)] text-left transition-colors duration-[400ms] ease-in-out focus:outline-none ${
                    isCardDisabled
                      ? 'pointer-events-none cursor-default'
                      : 'group cursor-pointer hover:border-[var(--accent)] focus:border-[var(--accent)]'
                  } ${
                    !skipTransition ? 'events-card-reveal-anim' : ''
                  }`}
                >
                  {/* 2 Corner Brackets: Top-Left & Bottom-Right */}
                  <span
                    className="pointer-events-none absolute -top-[1px] -left-[1px] z-20 h-2.5 w-2.5 border-t-2 border-l-2 border-[var(--text-2)] transition-colors duration-[400ms] ease-in-out group-hover:border-[var(--accent)]"
                    aria-hidden="true"
                  />
                  <span
                    className="pointer-events-none absolute -right-[1px] -bottom-[1px] z-20 h-2.5 w-2.5 border-r-2 border-b-2 border-[var(--text-2)] transition-colors duration-[400ms] ease-in-out group-hover:border-[var(--accent)]"
                    aria-hidden="true"
                  />

                  {/* Top Image Area: Fills remaining card height cleanly */}
                  <div className="relative min-h-0 flex-1 w-full overflow-hidden bg-[var(--void)]">
                    <img
                      src={card.image}
                      alt={cardTitle}
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="anecdote-card-img h-full w-full object-cover object-top"
                    />

                    {/* Subtle #1a1233 multiply overlay (15% -> 3% on hover) */}
                    <div
                      className="anecdote-card-tint pointer-events-none absolute inset-0"
                      aria-hidden="true"
                    />

                    {/* Scanlines (hidden unless card has .is-locked) */}
                    <div
                      className="anecdote-card-scanlines pointer-events-none absolute inset-0"
                      aria-hidden="true"
                    />
                  </div>

                  {/* Bottom Info Area: uniform height across all cards so image frames and borders always align */}
                  <div className="flex h-[48px] sm:h-[46px] md:h-[48px] lg:h-[52px] shrink-0 w-full items-center border-t border-[var(--line)] bg-[var(--void)] px-2.5 sm:px-2.5 md:px-3 lg:px-4">
                    <div className="w-full font-[var(--font-sans)] text-[12px] min-[420px]:text-[13px] sm:text-[12px] md:text-[13px] lg:text-[15px] font-semibold leading-[1.25] text-[var(--text-1)]">
                      {cardTitle}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Decoded Memory Detail Modal when a card is clicked */}
      {selectedCard && (
        <div
          id={`view-dating-${selectedCard.id}`}
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
          onClick={handleCloseCardModal}
        >
          <div
            className="relative flex w-full max-w-lg flex-col sm:flex-row gap-5 rounded-none border border-[var(--line)] bg-[var(--deep)] p-5 text-[var(--text-1)]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Corner brackets on modal */}
            <span
              className="pointer-events-none absolute -top-[1px] -left-[1px] h-3 w-3 border-t-2 border-l-2 border-[var(--lilac)]"
              aria-hidden="true"
            />
            <span
              className="pointer-events-none absolute -right-[1px] -bottom-[1px] h-3 w-3 border-r-2 border-b-2 border-[var(--lilac)]"
              aria-hidden="true"
            />

            <button
              type="button"
              onClick={handleCloseCardModal}
              className="absolute top-3 right-3 flex h-7 w-7 cursor-pointer items-center justify-center rounded-none border border-[var(--line)] bg-[var(--void)] text-[var(--text-2)] transition-colors hover:border-[var(--violet)] hover:text-[var(--text-1)]"
              aria-label="Close detail"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="relative mx-auto w-36 sm:w-44 shrink-0 overflow-hidden rounded-none border border-[var(--line)] bg-[var(--void)]">
              <img
                src={selectedCard.image}
                alt={lang === 'VI' ? selectedCard.titleVI : selectedCard.titleEN}
                decoding="async"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>

            <div className="flex flex-col justify-center pr-4">
              <h3 className="mb-2.5 font-[var(--font-sans)] text-lg font-semibold text-[var(--text-1)]">
                {lang === 'VI' ? selectedCard.titleVI : selectedCard.titleEN}
              </h3>
              <p className="font-[var(--font-sans)] text-xs sm:text-sm leading-relaxed text-[var(--text-2)]">
                {lang === 'VI' ? selectedCard.summaryVI : selectedCard.summaryEN}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Full-Screen Myth Selection Overlay (#s2) */}
      <section
        id="s2"
        ref={s2Ref}
        data-k="1"
        aria-label={lang === 'VI' ? 'Chọn myth' : 'Select myth'}
      >
        <div id="bg" ref={bgRef} />
        <div id="vw" ref={vwRef}>
          <video
            id="v"
            ref={vRef}
            muted
            loop
            playsInline
            disablePictureInPicture
            disableRemotePlayback
            preload="auto"
            onLoadedData={ensureCurrentMythVideoPlaying}
            onCanPlay={ensureCurrentMythVideoPlaying}
            onError={() => {
              const v = vRef.current;
              const fallbackUrl = v?.dataset.mythSrc;
              if (!v || !fallbackUrl) return;
              if (v.src.startsWith('blob:')) {
                v.src = fallbackUrl;
              } else if (v.dataset.mythFallbackTried !== '1') {
                if (fallbackUrl === MYTH4_VIDEO_SRC) {
                  v.dataset.mythFallbackTried = '1';
                  v.src = MYTH4_VIDEO_FALLBACK_SRC;
                } else if (fallbackUrl === MYTH_KING_VIDEO_SRC) {
                  v.dataset.mythFallbackTried = '1';
                  v.src = MYTH_KING_VIDEO_FALLBACK_SRC;
                }
              }
            }}
          />
          <img
            id="vi"
            ref={viRef}
            src={MYTH4_BG_SRC}
            data-myth-img={MYTH4_BG_SRC}
            alt=""
            decoding="async"
            referrerPolicy="no-referrer"
          />
          <div className="shade" />
        </div>
        <div
          id="im"
          ref={imRef}
          style={{
            backgroundImage: 'url(/assets/media/fallingforyou3_8f1d3a70.webp)',
          }}
        />
        <div id="fl" ref={flRef} />
        <video
          id="tv"
          ref={tvRef}
          src={MYTH_TRANSITION_VIDEO_SRC}
          muted
          playsInline
          preload="auto"
        />
        <div id="rd" ref={rdRef}>
          <span>-</span>
          <span className="w">
            <b id="rn" ref={rnRef}>
              6.51E30
            </b>
            <b id="rg" ref={rgRef} />
          </span>
          <span>
            ly<sup>3</sup>
          </span>
          <span>-</span>
        </div>
        <div className="ui">
          <div className="txt">
            <h2 id="t" ref={tRef} />
            <div className="myth-rule" aria-hidden="true" />
            <p id="d" ref={dRef} />
            <button
              id="go"
              ref={goRef}
              type="button"
              onMouseEnter={() => {
                soundFx.playHover();
                loadMythPosterPage();
                if (mythCurRef.current === 3) {
                  loadMythChapterIndexPage();
                  loadMythChapterReaderPage();
                }
              }}
              onClick={() => {
                soundFx.playSelect();
                handleEnterMythClick();
              }}
            >
              {lang === 'VI' ? 'Xem' : 'View'}
            </button>
          </div>
          <div id="sp" ref={spRef}>
            {MYTH_ITEMS.map((m, i) => (
              <button
                key={m.k}
                type="button"
                className={i === 0 ? 'n on' : 'n'}
                aria-label={lang === 'VI' ? `${m.k} ${m.t}` : `${m.kEN} ${m.tEN}`}
                onClick={() => jumpMyth(i)}
              />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
