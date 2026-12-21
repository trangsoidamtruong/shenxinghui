import React, { useState, useEffect, useCallback } from 'react';
import { X } from 'lucide-react';
import { SiteHeader } from './SiteHeader';
import { soundFx } from '../utils/soundFx';
import { type SiteLang } from '../utils/lang';

export const MYTH4_BG_SRC =
  'https://res.cloudinary.com/trangsoidamtruong/image/upload/f_auto,q_auto,w_1280/v1796729697/myth4-bg.webp';
const MYTH4_NODE_IMG_SRC =
  'https://res.cloudinary.com/trangsoidamtruong/image/upload/f_auto,q_auto,w_280/v1796731375/mythchapter.webp';

export interface MythChapterNode {
  id: number;
  num: string;
  /** Desktop/landscape percentage coordinates inside the centered stage */
  desktopPos: { x: number; y: number };
  /** Mobile/portrait percentage coordinates inside the centered stage */
  mobilePos: { x: number; y: number };
  titleVI: string;
  titleEN: string;
}

const MYTH4_CHAPTERS: MythChapterNode[] = [
  {
    id: 1,
    num: '01',
    desktopPos: { x: 32, y: 20.5 },
    mobilePos: { x: 25, y: 23 },
    titleVI: 'Chương 01',
    titleEN: 'Chapter 01',
  },
  {
    id: 2,
    num: '02',
    desktopPos: { x: 51, y: 24.5 },
    mobilePos: { x: 54, y: 31 },
    titleVI: 'Chương 02',
    titleEN: 'Chapter 02',
  },
  {
    id: 3,
    num: '03',
    desktopPos: { x: 75, y: 35 },
    mobilePos: { x: 78, y: 40 },
    titleVI: 'Chương 03',
    titleEN: 'Chapter 03',
  },
  {
    id: 4,
    num: '04',
    desktopPos: { x: 35.5, y: 45.5 },
    mobilePos: { x: 27, y: 49 },
    titleVI: 'Chương 04',
    titleEN: 'Chapter 04',
  },
  {
    id: 5,
    num: '05',
    desktopPos: { x: 69, y: 50 },
    mobilePos: { x: 73, y: 56 },
    titleVI: 'Chương 05',
    titleEN: 'Chapter 05',
  },
  {
    id: 6,
    num: '06',
    desktopPos: { x: 52.5, y: 62 },
    mobilePos: { x: 50, y: 65 },
    titleVI: 'Chương 06',
    titleEN: 'Chapter 06',
  },
  {
    id: 7,
    num: '07',
    desktopPos: { x: 32, y: 74 },
    mobilePos: { x: 25, y: 74 },
    titleVI: 'Chương 07',
    titleEN: 'Chapter 07',
  },
  {
    id: 8,
    num: '08',
    desktopPos: { x: 42, y: 87 },
    mobilePos: { x: 40, y: 84 },
    titleVI: 'Chương 08',
    titleEN: 'Chapter 08',
  },
  {
    id: 9,
    num: '09',
    desktopPos: { x: 61.5, y: 90 },
    mobilePos: { x: 67, y: 89 },
    titleVI: 'Chương 09',
    titleEN: 'Chapter 09',
  },
];

interface MythChapterIndexPageProps {
  lang: SiteLang;
  isPhone?: boolean;
  onToggleLang?: () => void;
  onBackHome: () => void;
  onBackToDating: () => void;
  onBackToMyths: () => void;
  onBackToAllToDust?: () => void;
  onOpenChapter?: (chapterNum: number) => void;
}

export const MythChapterIndexPage: React.FC<MythChapterIndexPageProps> = ({
  lang,
  onToggleLang,
  onBackHome,
  onBackToDating,
  onBackToMyths,
  onBackToAllToDust,
  onOpenChapter,
}) => {
  const [selectedChapter, setSelectedChapter] = useState<MythChapterNode | null>(
    null
  );
  const [bgFailed, setBgFailed] = useState(false);
  const [nodeImgFailed, setNodeImgFailed] = useState(false);

  const handleSelectChapter = useCallback((chapter: MythChapterNode) => {
    soundFx.playSelect();
    setSelectedChapter(chapter);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        e.preventDefault();
        if (selectedChapter) {
          soundFx.playBack();
          setSelectedChapter(null);
        } else {
          soundFx.playBack();
          (onBackToAllToDust ?? onBackToMyths)();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown, { capture: true });
    return () =>
      window.removeEventListener('keydown', onKeyDown, { capture: true });
  }, [selectedChapter, onBackToAllToDust, onBackToMyths]);

  return (
    <div
      id="page-myth-all-to-dust-chapters"
      className="relative z-20 flex h-full w-full flex-col overflow-hidden bg-[#07060f] text-[var(--text-1)]"
    >
      <SiteHeader
        breadcrumbs={[
          {
            label: lang === 'VI' ? 'TSDT' : 'MOONSTRIDE',
            onClick: onBackHome,
          },
          {
            label: lang === 'VI' ? 'HẸN HÒ' : 'DATING',
            onClick: onBackToDating,
          },
          {
            label: lang === 'VI' ? 'TRUYỀN THUYẾT' : 'MYTHS',
            onClick: onBackToMyths,
          },
          {
            label: 'ALL TO DUST',
            onClick: onBackToAllToDust ?? onBackToMyths,
          },
          {
            label: lang === 'VI' ? 'CHƯƠNG' : 'CHAPTERS',
          },
        ]}
        langLabel={onToggleLang ? lang : undefined}
        onToggleLang={onToggleLang}
      />

      {/* Centered portrait-proportioned scenic chapter map stage */}
      <main className="myth4-stage-viewport relative flex flex-1 min-h-0 w-full items-center justify-center overflow-hidden bg-[#07060f]">
        {/* Full-screen ethereal blurred backdrop behind the sharp centered centerpiece */}
        <div
          className="myth4-backdrop-ambient pointer-events-none absolute inset-0 overflow-hidden bg-gradient-to-b from-[#231b3d] via-[#17122b] to-[#080614]"
          aria-hidden="true"
        >
          {!bgFailed && (
            <img
              src={MYTH4_BG_SRC}
              alt=""
              decoding="async"
              referrerPolicy="no-referrer"
              className="h-full w-full scale-105 object-cover object-[50%_52%] blur-md brightness-[0.72] saturate-[1.05]"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-[#171030]/20 via-transparent to-[#07060f]/35" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_90%_at_50%_50%,transparent_45%,rgba(6,4,15,0.4)_100%)]" />
        </div>

        {/* Sharp framed centerpiece stage on top, centered with equal blurred sides on laptop */}
        <div className="myth4-stage-canvas z-10 sm:border-x sm:border-white/[0.08]">
          {/* Background artwork + fallback gradient */}
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#2b2248] via-[#1c1733] to-[#0b0918]"
            aria-hidden="true"
          >
            {!bgFailed && (
              <img
                src={MYTH4_BG_SRC}
                alt=""
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setBgFailed(true)}
                className="myth4-bg-img h-full w-full object-cover"
              />
            )}
            {/* Subtle contrast scrim for right-side title & bottom-edge polish */}
            <div className="absolute inset-0 bg-gradient-to-l from-[#0a0717]/45 via-transparent to-[#0a0717]/15" />
            <div className="absolute inset-0 bg-gradient-to-b from-[#140e2b]/30 via-transparent to-[#07060f]/50" />
          </div>

          {/* Right-side Myth Title Block anchored cleanly inside the upper-right sky */}
          <div className="pointer-events-none absolute top-4 right-4 sm:top-[6.5%] sm:right-[8.5%] z-20 flex max-w-[240px] sm:max-w-[260px] flex-col items-end text-right">
            <h1 className="font-[Cormorant_Garamond,Georgia,serif] text-[28px] sm:text-[26px] md:text-[28px] lg:text-[30px] font-bold leading-[1.05] tracking-[0.02em] text-white [text-wrap:balance] drop-shadow-[0_2px_14px_rgba(8,5,20,0.9)]">
              All To Dust
            </h1>
            <div
              className="mt-1.5 h-[1px] w-28 sm:w-28 bg-gradient-to-l from-white/75 via-white/35 to-transparent shadow-[0_0_8px_rgba(255,255,255,0.4)]"
              aria-hidden="true"
            />
          </div>

          {/* Staggered Chapter Nodes across the centered artwork */}
          <div
            className="relative z-20 h-full w-full"
            role="list"
            aria-label={
              lang === 'VI' ? 'Danh sách chương All To Dust' : 'All To Dust chapters'
            }
          >
            {MYTH4_CHAPTERS.map((ch) => {
              const isSelected = selectedChapter?.id === ch.id;
              return (
                <div
                  key={ch.id}
                  role="listitem"
                  style={
                    {
                      '--dx': `${ch.desktopPos.x}%`,
                      '--dy': `${ch.desktopPos.y}%`,
                      '--mx': `${ch.mobilePos.x}%`,
                      '--my': `${ch.mobilePos.y}%`,
                    } as React.CSSProperties
                  }
                  className="myth4-node-wrap absolute -translate-x-1/2 -translate-y-1/2"
                >
                  <button
                    type="button"
                    onMouseEnter={() => soundFx.playHover()}
                    onClick={() => handleSelectChapter(ch)}
                    aria-label={
                      lang === 'VI'
                        ? `All To Dust - ${ch.titleVI}`
                        : `All To Dust - ${ch.titleEN}`
                    }
                    aria-pressed={isSelected}
                    className={`myth4-node group relative flex h-[42px] sm:h-[46px] md:h-[50px] aspect-[1612/976] cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 transition-[transform,opacity] duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                      isSelected
                        ? 'scale-110 opacity-100'
                        : 'opacity-[0.82] hover:scale-110 hover:opacity-100 focus-visible:scale-110 focus-visible:opacity-100'
                    }`}
                  >
                    {/* Soft ambient fallback orb + glow behind node graphic */}
                    <span
                      className={`myth4-node-glow pointer-events-none absolute top-1/2 left-1/2 h-[76%] aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full transition-opacity duration-200 ${
                        isSelected
                          ? 'opacity-80 shadow-[0_0_16px_rgba(220,205,255,0.75)]'
                          : 'opacity-45 group-hover:opacity-80 group-hover:shadow-[0_0_14px_rgba(220,205,255,0.7)]'
                      }`}
                      aria-hidden="true"
                    />

                    {/* Provided node artwork overlaid cleanly */}
                    {!nodeImgFailed && (
                      <img
                        src={MYTH4_NODE_IMG_SRC}
                        alt=""
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={() => setNodeImgFailed(true)}
                        className={`pointer-events-none absolute inset-0 z-10 h-full w-full object-contain select-none transition-all duration-200 ${
                          isSelected
                            ? 'brightness-105 drop-shadow-[0_0_10px_rgba(220,204,255,0.85)]'
                            : 'brightness-[0.94] drop-shadow-[0_3px_10px_rgba(8,5,20,0.75)] group-hover:brightness-105 group-hover:drop-shadow-[0_0_10px_rgba(220,204,255,0.75)]'
                        }`}
                      />
                    )}

                    {/* Centered soft pearl-mist circular disc above artwork center & below chapter number */}
                    <span
                      className="pointer-events-none absolute top-1/2 left-1/2 z-[15] h-[47%] aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/45 bg-[radial-gradient(circle_at_38%_32%,rgba(244,242,252,0.88)_0%,rgba(222,218,240,0.84)_60%,rgba(196,191,222,0.82)_100%)] shadow-[inset_0_1px_2px_rgba(255,255,255,0.75),0_0_4px_rgba(225,220,245,0.45)]"
                      aria-hidden="true"
                    />

                    {/* Crisp centered tabular chapter number */}
                    <span className="pointer-events-none relative z-20 font-[Cormorant_Garamond,Georgia,serif] text-[13px] sm:text-[14px] md:text-[16px] font-bold leading-none tracking-[0.02em] tabular-nums text-[#19132b]">
                      {ch.num}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Active Chapter Preview Bar when a chapter node is clicked */}
        {selectedChapter && (
          <div
            role="status"
            aria-live="polite"
            className="animate-fadeIn absolute bottom-4 left-1/2 z-30 flex w-[min(92vw,420px)] -translate-x-1/2 items-center justify-between gap-3 border border-white/25 bg-[#0e0a20]/88 px-4 py-3 text-white backdrop-blur-md shadow-[0_12px_32px_rgba(0,0,0,0.65)]"
          >
            <div className="min-w-0">
              <div className="font-[Cormorant_Garamond,Georgia,serif] text-lg font-bold leading-tight text-white">
                All To Dust ·{' '}
                {lang === 'VI'
                  ? selectedChapter.titleVI
                  : selectedChapter.titleEN}
              </div>
              <p className="mt-0.5 font-[var(--font-sans)] text-xs text-white/75">
                {selectedChapter.id === 1 && onOpenChapter
                  ? lang === 'VI'
                    ? 'Đã có bản dịch Chương 01.'
                    : 'Chapter 01 story text is available.'
                  : lang === 'VI'
                    ? 'Nội dung chương đang được cập nhật.'
                    : 'Chapter story content is coming soon.'}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {selectedChapter.id === 1 && onOpenChapter && (
                <button
                  type="button"
                  onMouseEnter={() => soundFx.playHover()}
                  onClick={() => {
                    soundFx.playSelect();
                    onOpenChapter(selectedChapter.id);
                  }}
                  className="cursor-pointer whitespace-nowrap border border-[var(--lilac)]/70 bg-[var(--indigo-tint)]/85 px-3 py-1.5 font-[var(--font-mono)] text-[11px] uppercase tracking-[0.14em] text-white transition-colors hover:border-white hover:bg-[var(--violet)]/40"
                >
                  {lang === 'VI' ? 'Đọc chương' : 'Read'}
                </button>
              )}
              <button
                type="button"
                onMouseEnter={() => soundFx.playHover()}
                onClick={() => {
                  soundFx.playBack();
                  setSelectedChapter(null);
                }}
                aria-label={lang === 'VI' ? 'Đóng thông báo' : 'Close notice'}
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center border border-white/20 bg-white/5 text-white/80 transition-colors hover:border-white/50 hover:text-white focus-visible:outline-2 focus-visible:outline-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
