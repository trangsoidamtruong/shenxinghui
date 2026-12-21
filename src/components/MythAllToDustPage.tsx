import React, { useEffect, useState } from 'react';
import { ChevronRight, X } from 'lucide-react';
import { SiteHeader } from './SiteHeader';
import { soundFx } from '../utils/soundFx';
import { type SiteLang } from '../utils/lang';

export const XAVIER_CHARACTER_SRC =
  'https://res.cloudinary.com/trangsoidamtruong/image/upload/v1797562321/myth4-comp.webp';

export type MythPosterId =
  | 'shooting-stars'
  | 'twilights-dawn'
  | 'where-stars-scatter'
  | 'all-to-dust';

export const MYTH_POSTER_IDS: readonly MythPosterId[] = [
  'shooting-stars',
  'twilights-dawn',
  'where-stars-scatter',
  'all-to-dust',
];

export function isMythPosterId(
  id: string | null | undefined
): id is MythPosterId {
  return (
    id === 'shooting-stars' ||
    id === 'twilights-dawn' ||
    id === 'where-stars-scatter' ||
    id === 'all-to-dust'
  );
}

interface MythPanelAsset {
  id: number;
  src: string;
  objectPosition: string;
  chapterIndices: number[];
  labelVI: string;
  labelEN: string;
}

interface MythChapterData {
  id: number;
  panelId: number;
  titleVI: string;
  titleEN: string;
}

type MythTitleSizeClass = '' | 'is-title-medium' | 'is-title-long' | 'is-title-xl';

interface MythEventMeta {
  badgeVI: string;
  badgeEN: string;
  titleVI: string;
  titleEN: string;
  subtitleVI: string;
  subtitleEN: string;
  summaryVI: string;
  summaryEN: string;
}

interface MythPosterConfig {
  id: MythPosterId;
  domId: string;
  titleVI: string;
  titleLinesVI?: readonly string[];
  titleEN: string;
  titleClassVI: MythTitleSizeClass;
  titleClassEN: MythTitleSizeClass;
  spineLabel: string;
  ghostSrc: string;
  ghostFlipX?: boolean;
  showcaseAriaVI: string;
  showcaseAriaEN: string;
  eventMeta: MythEventMeta;
  panels: ReadonlyArray<MythPanelAsset>;
  chapters: ReadonlyArray<MythChapterData>;
}

const MYTH_POSTER_CONFIGS: Record<MythPosterId, MythPosterConfig> = {
  'shooting-stars': {
    id: 'shooting-stars',
    domId: 'page-myth-shooting-stars',
    titleVI: 'SAO BĂNG NƠI ĐẦU NGÓN TAY',
    titleLinesVI: ['SAO BĂNG', 'NƠI ĐẦU NGÓN TAY'],
    titleEN: 'SHOOTING STARS',
    titleClassVI: 'is-title-medium',
    titleClassEN: 'is-title-medium',
    spineLabel: 'LIGHTSEEKER 01-09',
    ghostSrc:
      'https://res.cloudinary.com/trangsoidamtruong/image/upload/v1797562322/myth1-comp.webp',
    ghostFlipX: true,
    showcaseAriaVI: 'Năm khung cảnh Shooting Stars',
    showcaseAriaEN: 'Shooting Stars Five Scenes',
    eventMeta: {
      badgeVI: 'SỰ KIỆN · KIẾP I',
      badgeEN: 'EVENT · MYTH I',
      titleVI: 'Ánh Sao Truy Quang',
      titleEN: 'Lightseeker',
      subtitleVI: 'Sự kiện Truyền Thuyết · Sao Băng Nơi Đầu Ngón Tay',
      subtitleEN: 'Companion Myth Event · Shooting Stars',
      summaryVI:
        'Hồ sơ sự kiện đồng hành của Thẩm Tinh Hồi trong hình thái Hiệp Sĩ Truy Quang, ghi lại chặng đường cùng lời thề trở về cố hương khi hoa Tinh Thần nở rộ.',
      summaryEN:
        'Companion event archive featuring Xavier as Lightseeker, chronicling the journey across Philos and the vow to return when starlight blossoms.',
    },
    panels: [
      {
        id: 0,
        src: 'https://res.cloudinary.com/trangsoidamtruong/image/upload/v1797562020/myth4-bg1.webp',
        objectPosition: '50% 46%',
        chapterIndices: [0, 1],
        labelVI: 'Vườn hoa Tinh Thần',
        labelEN: 'Starfall Meadow',
      },
      {
        id: 1,
        src: 'https://res.cloudinary.com/trangsoidamtruong/image/upload/v1797562320/myth4-bg2.webp',
        objectPosition: '50% 50%',
        chapterIndices: [2, 3],
        labelVI: 'Hiệp sĩ Truy Quang',
        labelEN: 'The Lightseeker',
      },
      {
        id: 2,
        src: 'https://res.cloudinary.com/trangsoidamtruong/image/upload/v1797562049/myth4-bg3.webp',
        objectPosition: '50% 46%',
        chapterIndices: [4, 5],
        labelVI: 'Ánh sao đầu ngón tay',
        labelEN: 'Fingertip Starlight',
      },
      {
        id: 3,
        src: 'https://res.cloudinary.com/trangsoidamtruong/image/upload/v1797562321/myth4-bg4.webp',
        objectPosition: '50% 48%',
        chapterIndices: [6, 7],
        labelVI: 'Khúc ca rừng Uluru',
        labelEN: 'Uluru Forest Song',
      },
      {
        id: 4,
        src: 'https://res.cloudinary.com/trangsoidamtruong/image/upload/v1797562319/myth4-bg5.webp',
        objectPosition: '50% 46%',
        chapterIndices: [8],
        labelVI: 'Lời thề viễn du',
        labelEN: 'Voyager’s Oath',
      },
    ],
    chapters: [
      { id: 0, panelId: 0, titleVI: 'Hoa Tinh Thần nở rộ', titleEN: 'Stardust Blossoms' },
      { id: 1, panelId: 0, titleVI: 'Đội cận vệ hoàng gia', titleEN: 'Royal Guard' },
      { id: 2, panelId: 1, titleVI: 'Ánh sáng nơi đầu ngón tay', titleEN: 'Light at Fingertips' },
      { id: 3, panelId: 1, titleVI: 'Cổ rừng thầm lặng', titleEN: 'Silent Ancient Woods' },
      { id: 4, panelId: 2, titleVI: 'Dưới bầu trời Philos', titleEN: 'Beneath Philos Skies' },
      { id: 5, panelId: 2, titleVI: 'Đường kiếm Truy Quang', titleEN: 'Blade of Lightseeker' },
      { id: 6, panelId: 3, titleVI: 'Bình minh sắp tàn', titleEN: 'Fading Dawn' },
      { id: 7, panelId: 3, titleVI: 'Mùa xuân không hẹn', titleEN: 'Unpromised Spring' },
      { id: 8, panelId: 4, titleVI: 'Ngày trở về cố hương', titleEN: 'Return to Homeland' },
    ],
  },
  'twilights-dawn': {
    id: 'twilights-dawn',
    domId: 'page-myth-twilights-dawn',
    titleVI: 'ĐÊM TÀN HỬNG SÁNG',
    titleLinesVI: ['ĐÊM TÀN', 'HỬNG SÁNG'],
    titleEN: "TWILIGHT'S DAWN",
    titleClassVI: '',
    titleClassEN: 'is-title-medium',
    spineLabel: 'LUMIERE 01-09',
    ghostSrc:
      'https://res.cloudinary.com/trangsoidamtruong/image/upload/v1797562321/myth2-comp.webp',
    showcaseAriaVI: "Năm khung cảnh Twilight's Dawn",
    showcaseAriaEN: "Twilight's Dawn Five Scenes",
    eventMeta: {
      badgeVI: 'SỰ KIỆN · KIẾP II',
      badgeEN: 'EVENT · MYTH II',
      titleVI: 'Ánh Trăng Lumiere',
      titleEN: 'Lumiere',
      subtitleVI: 'Sự kiện Truyền Thuyết · Đêm Tàn Hửng Sáng',
      subtitleEN: "Companion Myth Event · Twilight's Dawn",
      summaryVI:
        'Hồ sơ sự kiện đồng hành của Thẩm Tinh Hồi dưới danh tính Lumiere giữa màn đêm Linkon, tái hiện trận chiến bên dưới ánh trăng rực sáng.',
      summaryEN:
        'Companion event archive featuring Xavier as Lumiere in Linkon nocturne, revisiting the moonlit battle beneath gathering clouds.',
    },
    panels: [
      {
        id: 0,
        src: 'https://res.cloudinary.com/trangsoidamtruong/image/upload/v1797562020/myth4-bg1.webp',
        objectPosition: '50% 46%',
        chapterIndices: [0, 1],
        labelVI: 'Bóng đêm Linkon',
        labelEN: 'Linkon Nocturne',
      },
      {
        id: 1,
        src: 'https://res.cloudinary.com/trangsoidamtruong/image/upload/v1797562320/myth4-bg2.webp',
        objectPosition: '50% 50%',
        chapterIndices: [2, 3],
        labelVI: 'Mặt nạ Lumiere',
        labelEN: 'Mask of Lumiere',
      },
      {
        id: 2,
        src: 'https://res.cloudinary.com/trangsoidamtruong/image/upload/v1797562049/myth4-bg3.webp',
        objectPosition: '50% 46%',
        chapterIndices: [4, 5],
        labelVI: 'Tia sáng xé màn mây',
        labelEN: 'Piercing Moonlight',
      },
      {
        id: 3,
        src: 'https://res.cloudinary.com/trangsoidamtruong/image/upload/v1797562321/myth4-bg4.webp',
        objectPosition: '50% 48%',
        chapterIndices: [6, 7],
        labelVI: 'Đại nạn năm xưa',
        labelEN: 'Chronofall Echo',
      },
      {
        id: 4,
        src: 'https://res.cloudinary.com/trangsoidamtruong/image/upload/v1797562319/myth4-bg5.webp',
        objectPosition: '50% 46%',
        chapterIndices: [8],
        labelVI: 'Hửng sáng chân trời',
        labelEN: 'Horizon Dawn',
      },
    ],
    chapters: [
      { id: 0, panelId: 0, titleVI: 'Màn đêm buông xuống', titleEN: 'Curtain of Night' },
      { id: 1, panelId: 0, titleVI: 'Dấu vết dị năng', titleEN: 'Evol Traces' },
      { id: 2, panelId: 1, titleVI: 'Kẻ ẩn danh trong sương', titleEN: 'Phantom in Mist' },
      { id: 3, panelId: 1, titleVI: 'Song kiếm ngân hà', titleEN: 'Twin Silver Blades' },
      { id: 4, panelId: 2, titleVI: 'Ký ức đại nạn', titleEN: 'Memories of the Rift' },
      { id: 5, panelId: 2, titleVI: 'Ánh trăng hộ mệnh', titleEN: 'Moonlight Ward' },
      { id: 6, panelId: 3, titleVI: 'Giữa lằn ranh sáng tối', titleEN: 'Edge of Twilight' },
      { id: 7, panelId: 3, titleVI: 'Bình minh trở lại', titleEN: 'Dawn Rekindled' },
      { id: 8, panelId: 4, titleVI: 'Lời hứa dưới ánh sao', titleEN: 'Promise Under Stars' },
    ],
  },
  'where-stars-scatter': {
    id: 'where-stars-scatter',
    domId: 'page-myth-where-stars-scatter',
    titleVI: 'NƠI MUÔN SAO THẤT LẠC',
    titleLinesVI: ['NƠI MUÔN SAO', 'THẤT LẠC'],
    titleEN: 'WHERE STARS SCATTER',
    titleClassVI: 'is-title-medium',
    titleClassEN: 'is-title-long',
    spineLabel: 'KING OF DARKNIGHT 01-09',
    ghostSrc:
      'https://res.cloudinary.com/trangsoidamtruong/image/upload/v1797562323/myth3-comp.webp',
    showcaseAriaVI: 'Năm khung cảnh Where Stars Scatter',
    showcaseAriaEN: 'Where Stars Scatter Five Scenes',
    eventMeta: {
      badgeVI: 'SỰ KIỆN · KIẾP III',
      badgeEN: 'EVENT · MYTH III',
      titleVI: 'Vị Vua Bóng Đêm',
      titleEN: 'King of Darknight',
      subtitleVI: 'Sự kiện Truyền Thuyết · Nơi Muôn Sao Thất Lạc',
      subtitleEN: 'Companion Myth Event · Where Stars Scatter',
      summaryVI:
        'Hồ sơ sự kiện đồng hành của Thẩm Tinh Hồi trong hình thái King of Darknight, lưu giữ chương cuối cùng của Philos và quỹ đạo muôn sao.',
      summaryEN:
        'Companion event archive featuring Xavier as King of Darknight, preserving the final chapter of Philos and scattered orbits.',
    },
    panels: [
      {
        id: 0,
        src: 'https://res.cloudinary.com/trangsoidamtruong/image/upload/v1797562020/myth4-bg1.webp',
        objectPosition: '50% 46%',
        chapterIndices: [0, 1],
        labelVI: 'Ngai vàng đêm lạnh',
        labelEN: 'Moonlit Throne',
      },
      {
        id: 1,
        src: 'https://res.cloudinary.com/trangsoidamtruong/image/upload/v1797562320/myth4-bg2.webp',
        objectPosition: '50% 50%',
        chapterIndices: [2, 3],
        labelVI: 'Thánh điện Tinh Cầu',
        labelEN: 'Astral Core Hall',
      },
      {
        id: 2,
        src: 'https://res.cloudinary.com/trangsoidamtruong/image/upload/v1797562049/myth4-bg3.webp',
        objectPosition: '50% 46%',
        chapterIndices: [4, 5],
        labelVI: 'Lưới sao định mệnh',
        labelEN: 'Orbit of Fate',
      },
      {
        id: 3,
        src: 'https://res.cloudinary.com/trangsoidamtruong/image/upload/v1797562321/myth4-bg4.webp',
        objectPosition: '50% 48%',
        chapterIndices: [6, 7],
        labelVI: 'Vị vua bóng đêm',
        labelEN: 'King of Darknight',
      },
      {
        id: 4,
        src: 'https://res.cloudinary.com/trangsoidamtruong/image/upload/v1797562319/myth4-bg5.webp',
        objectPosition: '50% 46%',
        chapterIndices: [8],
        labelVI: 'Hồi kết của Philos',
        labelEN: 'End of Philos',
      },
    ],
    chapters: [
      { id: 0, panelId: 0, titleVI: 'Bóng đổ cung điện', titleEN: 'Shadowed Spire' },
      { id: 1, panelId: 0, titleVI: 'Vương miện cô độc', titleEN: 'Solitary Crown' },
      { id: 2, panelId: 1, titleVI: 'Trái tim hành tinh', titleEN: 'Core of Philos' },
      { id: 3, panelId: 1, titleVI: 'Quỹ đạo chia lìa', titleEN: 'Severed Orbits' },
      { id: 4, panelId: 2, titleVI: 'Nơi muôn sao thất lạc', titleEN: 'Where Stars Scatter' },
      { id: 5, panelId: 2, titleVI: 'Ngọn lửa tàn tro', titleEN: 'Fading Embers' },
      { id: 6, panelId: 3, titleVI: 'Cuộc săn trong đêm', titleEN: 'Nocturnal Hunt' },
      { id: 7, panelId: 3, titleVI: 'Lời từ biệt cuối cùng', titleEN: 'Final Farewell' },
      { id: 8, panelId: 4, titleVI: 'Khúc tráng ca ngân hà', titleEN: 'Astral Requiem' },
    ],
  },
  'all-to-dust': {
    id: 'all-to-dust',
    domId: 'page-myth-all-to-dust',
    titleVI: 'ALL TO DUST',
    titleEN: 'ALL TO DUST',
    titleClassVI: '',
    titleClassEN: '',
    spineLabel: 'KING OF ELVENLUME 01-09',
    ghostSrc:
      'https://res.cloudinary.com/trangsoidamtruong/image/upload/v1797562321/myth4-comp.webp',
    showcaseAriaVI: 'Năm khung cảnh All To Dust',
    showcaseAriaEN: 'All To Dust Five Scenes',
    eventMeta: {
      badgeVI: 'SỰ KIỆN · KIẾP IV',
      badgeEN: 'EVENT · MYTH IV',
      titleVI: 'Vương Quốc Elvenlume',
      titleEN: 'King of Elvenlume',
      subtitleVI: 'Sự kiện Truyền Thuyết · All To Dust',
      subtitleEN: 'Companion Myth Event · All To Dust',
      summaryVI:
        'Hồ sơ sự kiện đồng hành của Thẩm Tinh Hồi trong hình thái King of Elvenlume, nơi vạn vật hóa tro bụi nhưng lời thề vẫn vang vọng.',
      summaryEN:
        'Companion event archive featuring Xavier as King of Elvenlume, where kingdoms fade to dust yet an eternal vow endures.',
    },
    panels: [
      {
        id: 0,
        src: 'https://res.cloudinary.com/trangsoidamtruong/image/upload/v1797562020/myth4-bg1.webp',
        objectPosition: '50% 46%',
        chapterIndices: [0, 1],
        labelVI: 'Cánh đồng hoa dại',
        labelEN: 'Wildflower Meadow',
      },
      {
        id: 1,
        src: 'https://res.cloudinary.com/trangsoidamtruong/image/upload/v1797562320/myth4-bg2.webp',
        objectPosition: '50% 50%',
        chapterIndices: [2, 3],
        labelVI: 'Ban công đêm trăng',
        labelEN: 'Moonlit Balcony',
      },
      {
        id: 2,
        src: 'https://res.cloudinary.com/trangsoidamtruong/image/upload/v1797562049/myth4-bg3.webp',
        objectPosition: '50% 46%',
        chapterIndices: [4, 5],
        labelVI: 'Triền hoa Ngân Hà',
        labelEN: 'Milky Way Slope',
      },
      {
        id: 3,
        src: 'https://res.cloudinary.com/trangsoidamtruong/image/upload/v1797562321/myth4-bg4.webp',
        objectPosition: '50% 48%',
        chapterIndices: [6, 7],
        labelVI: 'Thư viện cổ phủ rêu',
        labelEN: 'Ivy Gothic Library',
      },
      {
        id: 4,
        src: 'https://res.cloudinary.com/trangsoidamtruong/image/upload/v1797562319/myth4-bg5.webp',
        objectPosition: '50% 46%',
        chapterIndices: [8],
        labelVI: 'Đình đá hoa & thác nước',
        labelEN: 'Floral Gazebo & Falls',
      },
    ],
    chapters: [
      { id: 0, panelId: 0, titleVI: 'Chương 01', titleEN: 'Chapter 01' },
      { id: 1, panelId: 0, titleVI: 'Cánh cổng phía Bắc', titleEN: 'The Northern Gate' },
      { id: 2, panelId: 1, titleVI: 'Tiếng vọng', titleEN: 'Echoes' },
      { id: 3, panelId: 1, titleVI: 'Thác nước im lặng', titleEN: 'Silent Waterfall' },
      { id: 4, panelId: 2, titleVI: 'Người gác tháp', titleEN: 'The Tower Keeper' },
      { id: 5, panelId: 2, titleVI: 'Con đường bạc', titleEN: 'The Silver Path' },
      { id: 6, panelId: 3, titleVI: 'Làng bên suối', titleEN: 'Riverside Village' },
      { id: 7, panelId: 3, titleVI: 'Cây cầu cũ', titleEN: 'The Old Bridge' },
      { id: 8, panelId: 4, titleVI: 'Tro bụi', titleEN: 'Ashes & Dust' },
    ],
  },
};

const p2 = (n: number) => String(n).padStart(2, '0');

export interface MythPosterPageProps {
  mythId?: MythPosterId;
  lang: SiteLang;
  isPhone?: boolean;
  onToggleLang?: () => void;
  onBackHome: () => void;
  onBackToDating: () => void;
  onBackToMyths: () => void;
  onOpenChapters?: () => void;
  onOpenChapter?: (chapterIdx: number) => void;
  availableChapterIndices?: ReadonlySet<number>;
  onOpenEvent?: () => void;
}

export const MythPosterPage: React.FC<MythPosterPageProps> = ({
  mythId = 'all-to-dust',
  lang,
  isPhone = false,
  onToggleLang,
  onBackHome,
  onBackToDating,
  onBackToMyths,
  onOpenChapter,
  availableChapterIndices,
  onOpenEvent,
}) => {
  const isVI = lang === 'VI';
  const config = MYTH_POSTER_CONFIGS[mythId] ?? MYTH_POSTER_CONFIGS['all-to-dust'];
  const displayTitle = isVI ? config.titleVI : config.titleEN;
  const displayTitleLines = isVI ? config.titleLinesVI : undefined;
  const displayTitleClass = isVI ? config.titleClassVI : config.titleClassEN;

  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [hoveredSlot, setHoveredSlot] = useState<string | null>(null);
  const [readIndices, setReadIndices] = useState<Set<number>>(() => new Set([0, 1, 2]));
  const [ghostFailed, setGhostFailed] = useState(false);
  const [failedPanels, setFailedPanels] = useState<Set<number>>(() => new Set());
  const [isEventOpen, setIsEventOpen] = useState(false);

  // Reset transient hover & error tracking when switching between Myths
  useEffect(() => {
    setHoveredIndex(null);
    setHoveredSlot(null);
    setGhostFailed(false);
    setFailedPanels(new Set());
    setIsEventOpen(false);
  }, [mythId]);

  // Escape closes Event modal first, otherwise returns to Myths menu
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        e.preventDefault();
        soundFx.playBack();
        if (isEventOpen) {
          setIsEventOpen(false);
        } else {
          onBackToMyths();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown, { capture: true });
    return () =>
      window.removeEventListener('keydown', onKeyDown, { capture: true });
  }, [isEventOpen, onBackToMyths]);

  const handleOpenEvent = () => {
    soundFx.playSelect();
    if (onOpenEvent) {
      onOpenEvent();
      return;
    }
    setIsEventOpen(true);
  };

  const handleToggleChapterRead = (idx: number) => {
    if (
      onOpenChapter &&
      (!availableChapterIndices || availableChapterIndices.has(idx))
    ) {
      soundFx.playSelect();
      onOpenChapter(idx);
      return;
    }
    soundFx.playSelect();
    setReadIndices((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) {
        next.delete(idx);
      } else {
        next.add(idx);
      }
      return next;
    });
  };

  return (
    <div
      id={config.domId}
      className={`m4p-root relative z-20 flex h-full w-full flex-col overflow-hidden ${
        isPhone ? 'is-phone' : ''
      }`}
    >
      <SiteHeader
        breadcrumbs={[
          {
            label: isVI ? 'TSDT' : 'MOONSTRIDE',
            onClick: onBackHome,
          },
          {
            label: isVI ? 'HẸN HÒ' : 'DATING',
            onClick: onBackToDating,
          },
          {
            label: isVI ? 'TRUYỀN THUYẾT' : 'MYTHS',
            onClick: onBackToMyths,
          },
          {
            label: displayTitle,
          },
        ]}
        langLabel={onToggleLang ? lang : undefined}
        onToggleLang={onToggleLang}
      />

      <main className="m4p-stage">
        {/* Technical Architectural Grid & Poster Hairlines */}
        <div className="m4p-drafting-layer" aria-hidden="true">
          <svg
            className="m4p-drafting-svg"
            viewBox="0 0 1440 820"
            preserveAspectRatio="none"
          >
            {/* Light Cool Technical Hairlines */}
            <line x1="0" y1="74" x2="1440" y2="74" className="m4p-line-subtle" />
            <line x1="0" y1="748" x2="1440" y2="748" className="m4p-line-subtle" />
            <line x1="158" y1="0" x2="158" y2="820" className="m4p-line-subtle" />
            <line x1="392" y1="0" x2="392" y2="820" className="m4p-line-subtle" />
            <line x1="664" y1="0" x2="664" y2="820" className="m4p-line-subtle" />
            <line x1="142" y1="680" x2="320" y2="502" className="m4p-line-subtle" />

            {/* Top-Right Crimson Drafting Guidelines */}
            <line x1="1015" y1="0" x2="1015" y2="112" className="m4p-line-crimson" />
            <line x1="1015" y1="68" x2="1396" y2="68" className="m4p-line-crimson" />
            <line x1="1210" y1="22" x2="1210" y2="118" className="m4p-line-crimson" />
            <rect x="78" y="396" width="52" height="2" className="m4p-mark-muted" />
            <polygon points="88,412 96,420 88,428 80,420" className="m4p-mark-muted" />
          </svg>
        </div>

        {/* Ghosted Desaturated Background Portrait behind Hero Lockup */}
        {!ghostFailed && (
          <div className="m4p-ghost-wrap" aria-hidden="true">
            <img
              key={config.ghostSrc}
              src={config.ghostSrc}
              alt=""
              className={`m4p-ghost-img${config.ghostFlipX ? ' is-flipped' : ''}`}
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setGhostFailed(true)}
            />
            <div className="m4p-ghost-fade" />
          </div>
        )}

        {/* Top-Left Indigo Corner Tab + Architectural Notch */}
        <div className="m4p-corner-tl" aria-hidden="true">
          <span className="m4p-corner-wedge" />
          <span className="m4p-corner-notch" />
        </div>

        {/* Right Stepped Graphic Edge */}
        <aside className="m4p-spine-right" aria-hidden="true">
          <div className="m4p-spine-right-top" />
          <div className="m4p-spine-right-rail">
            <span className="m4p-spine-right-label">{config.spineLabel}</span>
          </div>
          <div className="m4p-spine-right-bot" />
        </aside>

        {/* Main Poster Content Grid */}
        <div className="m4p-content">
          {/* LEFT HERO */}
          <section className="m4p-left-col">
            <div className="m4p-top-row">
              <button
                type="button"
                className="m4p-event-btn"
                onMouseEnter={() => soundFx.playHover()}
                onClick={handleOpenEvent}
              >
                {/* 8-Pointed Star Poster Emblem */}
                <span className="m4p-emblem" aria-hidden="true">
                  <svg viewBox="0 0 36 36">
                    <polygon points="18,1.5 19.6,14.1 26.6,9.4 21.9,16.4 34.5,18 21.9,19.6 26.6,26.6 19.6,21.9 18,34.5 16.4,21.9 9.4,26.6 14.1,19.6 1.5,18 14.1,16.4 9.4,9.4 16.4,14.1" />
                    <circle cx="18" cy="18" r="1.8" className="m4p-emblem-cut" />
                  </svg>
                </span>
                <span className="m4p-micro-coord tabular-nums">
                  {isVI ? 'SỰ KIỆN' : 'EVENT'}
                </span>
                <ChevronRight className="m4p-event-arrow" aria-hidden="true" />
              </button>
            </div>

            <div className="m4p-hero-block">
              <div className="m4p-title-wrap">
                <h1
                  className={`m4p-title${
                    displayTitleClass ? ` ${displayTitleClass}` : ''
                  }`}
                  aria-label={displayTitle}
                >
                  {displayTitleLines
                    ? displayTitleLines.map((line) => (
                        <span key={line} className="m4p-title-line">
                          {line}
                        </span>
                      ))
                    : displayTitle}
                </h1>
              </div>
            </div>
          </section>

          {/* RIGHT SHOWCASE: 5 TOP ARTWORK CELLS (01-05) + 4 BOTTOM ARTWORK CELLS (06-09) */}
          <section
            className="m4p-strips-col"
            aria-label={isVI ? config.showcaseAriaVI : config.showcaseAriaEN}
          >
            {config.panels.map((panel) => {
              const isImgFailed = failedPanels.has(panel.id);
              const isFifthStrip = panel.id === 4;
              const topChapterId = panel.chapterIndices[0] ?? 0;
              const botChapterId = panel.chapterIndices[1] ?? topChapterId;
              const botLabel = !isFifthStrip ? p2(panel.id + 6) : '';

              const halves = isFifthStrip
                ? [{ key: `${panel.id}-top`, pos: 'top' as const, chId: topChapterId }]
                : [
                    { key: `${panel.id}-top`, pos: 'top' as const, chId: topChapterId },
                    { key: `${panel.id}-bot`, pos: 'bot' as const, chId: botChapterId },
                  ];
              const isTopCapActive = hoveredSlot
                ? hoveredSlot === `${panel.id}-top`
                : hoveredIndex !== null && hoveredIndex === topChapterId;
              const isBotCapActive =
                !isFifthStrip &&
                (hoveredSlot
                  ? hoveredSlot === `${panel.id}-bot`
                  : hoveredIndex !== null && hoveredIndex === botChapterId);

              return (
                <div key={panel.id} className="m4p-strip">
                  {/* Top Chamfered Bevel Cap */}
                  <span
                    className={`m4p-strip-cap m4p-strip-cap-top${
                      isTopCapActive ? ' is-active' : ''
                    }`}
                    aria-hidden="true"
                  >
                    <span className="m4p-strip-cap-code tabular-nums">
                      {p2(panel.id + 1)}
                    </span>
                  </span>

                  {/* Vertically Split Half-Frames (5 top + 4 bottom = 9 chapters total) */}
                  <div className="m4p-strip-frame">
                    {halves.map((half) => {
                      const chData = config.chapters[half.chId] ?? config.chapters[0];
                      const isHalfRead = readIndices.has(half.chId);
                      const isHalfActive = hoveredSlot
                        ? hoveredSlot === half.key
                        : hoveredIndex !== null && hoveredIndex === half.chId;

                      return (
                        <button
                          key={half.key}
                          type="button"
                          className={`m4p-strip-half is-${half.pos}${
                            isHalfActive ? ' is-active' : ''
                          }${isHalfRead ? ' is-read' : ''}`}
                          aria-label={`${isVI ? 'Chương' : 'Chapter'} ${p2(
                            half.chId + 1
                          )}: ${isVI ? chData.titleVI : chData.titleEN} (${
                            isVI ? panel.labelVI : panel.labelEN
                          })`}
                          aria-pressed={isHalfRead}
                          onMouseEnter={() => {
                            soundFx.playHover();
                            setHoveredSlot(half.key);
                            setHoveredIndex(half.chId);
                          }}
                          onMouseLeave={() => {
                            setHoveredSlot(null);
                            setHoveredIndex(null);
                          }}
                          onFocus={() => {
                            setHoveredSlot(half.key);
                            setHoveredIndex(half.chId);
                          }}
                          onBlur={() => {
                            setHoveredSlot(null);
                            setHoveredIndex(null);
                          }}
                          onClick={() => handleToggleChapterRead(half.chId)}
                        >
                          {!isImgFailed ? (
                            <img
                              src={panel.src}
                              alt={`${isVI ? panel.labelVI : panel.labelEN} — ${
                                isVI ? chData.titleVI : chData.titleEN
                              }`}
                              className="m4p-strip-img"
                              style={{ objectPosition: panel.objectPosition }}
                              decoding="async"
                              referrerPolicy="no-referrer"
                              onError={() =>
                                setFailedPanels((prev) =>
                                  new Set(prev).add(panel.id)
                                )
                              }
                            />
                          ) : (
                            <span className="m4p-strip-fallback" />
                          )}
                          <span className="m4p-strip-sheen" aria-hidden="true" />
                          <span className="m4p-half-outline" aria-hidden="true" />
                        </button>
                      );
                    })}
                    {isFifthStrip && (
                      <span className="m4p-strip-half-spacer" aria-hidden="true" />
                    )}
                  </div>

                  {/* Bottom Chamfered Bevel Cap (only columns 1-4: 06-09) */}
                  {!isFifthStrip ? (
                    <>
                      <span
                        className={`m4p-strip-cap m4p-strip-cap-bot${
                          isBotCapActive ? ' is-active' : ''
                        }`}
                        aria-hidden="true"
                      >
                        <span className="m4p-strip-cap-ch tabular-nums">
                          {botLabel}
                        </span>
                      </span>
                      <span className="m4p-strip-shadow" aria-hidden="true" />
                    </>
                  ) : (
                    <span
                      className="m4p-strip-cap m4p-strip-cap-bot is-spacer"
                      aria-hidden="true"
                    />
                  )}
                </div>
              );
            })}
          </section>
        </div>
      </main>

      {isEventOpen && (
        <div
          className="m4p-event-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={isVI ? config.eventMeta.titleVI : config.eventMeta.titleEN}
          onClick={() => {
            soundFx.playBack();
            setIsEventOpen(false);
          }}
        >
          <div
            className="m4p-event-dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="m4p-event-dialog-head">
              <div className="m4p-event-dialog-badge-row">
                <span className="m4p-emblem is-sm" aria-hidden="true">
                  <svg viewBox="0 0 36 36">
                    <polygon points="18,1.5 19.6,14.1 26.6,9.4 21.9,16.4 34.5,18 21.9,19.6 26.6,26.6 19.6,21.9 18,34.5 16.4,21.9 9.4,26.6 14.1,19.6 1.5,18 14.1,16.4 9.4,9.4 16.4,14.1" />
                    <circle cx="18" cy="18" r="1.8" className="m4p-emblem-cut" />
                  </svg>
                </span>
                <span className="m4p-event-dialog-badge">
                  {isVI ? config.eventMeta.badgeVI : config.eventMeta.badgeEN}
                </span>
              </div>
              <button
                type="button"
                className="m4p-event-close"
                aria-label={isVI ? 'Đóng sự kiện' : 'Close event'}
                onClick={() => {
                  soundFx.playBack();
                  setIsEventOpen(false);
                }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <h2 className="m4p-event-dialog-title">
              {isVI ? config.eventMeta.titleVI : config.eventMeta.titleEN}
            </h2>
            <p className="m4p-event-dialog-sub">
              {isVI ? config.eventMeta.subtitleVI : config.eventMeta.subtitleEN}
            </p>
            <p className="m4p-event-dialog-desc">
              {isVI ? config.eventMeta.summaryVI : config.eventMeta.summaryEN}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export const MythAllToDustPage: React.FC<
  Omit<MythPosterPageProps, 'mythId'>
> = (props) => <MythPosterPage {...props} mythId="all-to-dust" />;
