import React, { useEffect, useState } from 'react';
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
      { id: 0, panelId: 0, titleVI: 'Lời mở đầu', titleEN: 'Prologue' },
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
}

export const MythPosterPage: React.FC<MythPosterPageProps> = ({
  mythId = 'all-to-dust',
  lang,
  isPhone = false,
  onToggleLang,
  onBackHome,
  onBackToDating,
  onBackToMyths,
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

  // Reset transient hover & error tracking when switching between Myths
  useEffect(() => {
    setHoveredIndex(null);
    setHoveredSlot(null);
    setGhostFailed(false);
    setFailedPanels(new Set());
  }, [mythId]);

  // Escape returns to Myths menu
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        e.preventDefault();
        soundFx.playBack();
        onBackToMyths();
      }
    };
    window.addEventListener('keydown', onKeyDown, { capture: true });
    return () =>
      window.removeEventListener('keydown', onKeyDown, { capture: true });
  }, [onBackToMyths]);

  const handleToggleChapterRead = (idx: number) => {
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
              {/* 8-Pointed Star Poster Emblem */}
              <div className="m4p-emblem" aria-hidden="true">
                <svg viewBox="0 0 36 36">
                  <polygon points="18,1.5 19.6,14.1 26.6,9.4 21.9,16.4 34.5,18 21.9,19.6 26.6,26.6 19.6,21.9 18,34.5 16.4,21.9 9.4,26.6 14.1,19.6 1.5,18 14.1,16.4 9.4,9.4 16.4,14.1" />
                  <circle cx="18" cy="18" r="1.8" className="m4p-emblem-cut" />
                </svg>
              </div>
              <span className="m4p-micro-coord tabular-nums">
                {isVI ? 'MỤC LỤC CHƯƠNG' : 'CHAPTER INDEX'}
              </span>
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

          {/* RIGHT SHOWCASE: 5 VERTICAL CHAMFERED ARTWORK STRIPS */}
          <section
            className="m4p-strips-col"
            aria-label={isVI ? config.showcaseAriaVI : config.showcaseAriaEN}
          >
            {config.panels.map((panel) => {
              const isImgFailed = failedPanels.has(panel.id);
              const isEventStrip = panel.id === 4;
              const topChapterId = panel.chapterIndices[0] ?? 0;
              const botChapterId = panel.chapterIndices[1] ?? topChapterId;
              const botLabel = !isEventStrip ? p2(panel.id + 6) : 'EVENT';

              const halves = [
                { key: `${panel.id}-top`, pos: 'top' as const, chId: topChapterId },
                { key: `${panel.id}-bot`, pos: 'bot' as const, chId: botChapterId },
              ];
              const isTopCapActive = hoveredSlot
                ? hoveredSlot === `${panel.id}-top`
                : hoveredIndex !== null && hoveredIndex === topChapterId;
              const isBotCapActive = hoveredSlot
                ? hoveredSlot === `${panel.id}-bot`
                : hoveredIndex !== null &&
                  hoveredIndex === botChapterId &&
                  !isEventStrip;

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

                  {/* Vertically Split Half-Frames (2 clickable cells per strip = 10 total) */}
                  <div className="m4p-strip-frame">
                    {halves.map((half) => {
                      const isEventHalf = isEventStrip && half.pos === 'bot';
                      const chData = config.chapters[half.chId] ?? config.chapters[0];
                      const isHalfRead = readIndices.has(half.chId);
                      const isHalfActive = hoveredSlot
                        ? hoveredSlot === half.key
                        : hoveredIndex !== null &&
                          hoveredIndex === half.chId &&
                          (!isEventStrip || half.pos === 'top');

                      return (
                        <button
                          key={half.key}
                          type="button"
                          className={`m4p-strip-half is-${half.pos}${
                            isEventHalf ? ' is-event' : ''
                          }${isHalfActive ? ' is-active' : ''}${
                            isHalfRead ? ' is-read' : ''
                          }`}
                          aria-label={
                            isEventHalf
                              ? `${isVI ? 'Sự kiện' : 'Event'}: ${
                                  isVI ? panel.labelVI : panel.labelEN
                                }`
                              : `${isVI ? 'Chương' : 'Chapter'} ${p2(
                                  half.chId + 1
                                )}: ${isVI ? chData.titleVI : chData.titleEN} (${
                                  isVI ? panel.labelVI : panel.labelEN
                                })`
                          }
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
                                isEventHalf
                                  ? 'EVENT'
                                  : isVI
                                    ? chData.titleVI
                                    : chData.titleEN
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
                  </div>

                  {/* Bottom Chamfered Bevel Cap */}
                  <span
                    className={`m4p-strip-cap m4p-strip-cap-bot${
                      isEventStrip ? ' is-event' : ''
                    }${isBotCapActive ? ' is-active' : ''}`}
                    aria-hidden="true"
                  >
                    <span className="m4p-strip-cap-ch tabular-nums">
                      {botLabel}
                    </span>
                  </span>

                  {/* Soft Ground Shadow Beneath Chamfer Totem */}
                  <span className="m4p-strip-shadow" aria-hidden="true" />
                </div>
              );
            })}
          </section>
        </div>
      </main>
    </div>
  );
};

export const MythAllToDustPage: React.FC<
  Omit<MythPosterPageProps, 'mythId'>
> = (props) => <MythPosterPage {...props} mythId="all-to-dust" />;
