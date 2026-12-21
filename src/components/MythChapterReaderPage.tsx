import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  X,
} from 'lucide-react';
import { SiteHeader } from './SiteHeader';
import { soundFx } from '../utils/soundFx';
import { getSiteLangSwitchTitle, type SiteLang } from '../utils/lang';
import {
  MYTH4_BG_IMAGE,
  MYTH4_CHAPTERS,
  MYTH4_COVER_IMAGE,
  getMyth4Chapter,
  parseMythDialogueLine,
} from '../data/myth4Chapters';

interface MythChapterReaderPageProps {
  chapterNum?: number;
  lang: SiteLang;
  isPhone?: boolean;
  onToggleLang?: () => void;
  onBackHome: () => void;
  onBackToDating: () => void;
  onBackToMyths: () => void;
  onBackToAllToDust: () => void;
  onSelectChapter?: (chapterNum: number) => void;
}

const FONT_SIZE_STEPS = [15, 16.5, 18, 19.5] as const;

export const MythChapterReaderPage: React.FC<MythChapterReaderPageProps> = ({
  chapterNum = 1,
  lang,
  isPhone = false,
  onToggleLang,
  onBackHome,
  onBackToDating,
  onBackToMyths,
  onBackToAllToDust,
  onSelectChapter,
}) => {
  const isVI = lang === 'VI';
  const activeChapter = getMyth4Chapter(chapterNum);

  const [scrollProgress, setScrollProgress] = useState(0);
  const [fontStepIdx, setFontStepIdx] = useState(1);
  const [bgFailed, setBgFailed] = useState(false);
  const [coverFailed, setCoverFailed] = useState(false);
  const [artworkModalOpen, setArtworkModalOpen] = useState(false);

  const readerScrollRef = useRef<HTMLDivElement | null>(null);
  const proseFontSize = FONT_SIZE_STEPS[fontStepIdx];

  const availableChapters = MYTH4_CHAPTERS.filter((c) => c.isAvailable);
  const activeAvailableIdx = availableChapters.findIndex(
    (c) => c.chapterNum === activeChapter.chapterNum
  );
  const prevChapter =
    activeAvailableIdx > 0 ? availableChapters[activeAvailableIdx - 1] : null;
  const nextChapter =
    activeAvailableIdx >= 0 && activeAvailableIdx < availableChapters.length - 1
      ? availableChapters[activeAvailableIdx + 1]
      : null;

  const paragraphs = activeChapter.paragraphsVI;

  // Reset scroll when chapter changes
  useEffect(() => {
    setScrollProgress(0);
    if (readerScrollRef.current) {
      readerScrollRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [activeChapter.chapterNum]);

  const handleScrollToTop = useCallback(() => {
    soundFx.playSelect();
    if (readerScrollRef.current) {
      readerScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleReaderScroll = useCallback(() => {
    const el = readerScrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll <= 0) {
      setScrollProgress(1);
      return;
    }
    setScrollProgress(Math.min(1, Math.max(0, el.scrollTop / maxScroll)));
  }, []);

  useEffect(() => {
    handleReaderScroll();
  }, [activeChapter.chapterNum, fontStepIdx, lang, handleReaderScroll]);

  // Escape closes artwork modal first, otherwise navigates back to Myth 4 Poster
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        e.preventDefault();
        soundFx.playBack();
        if (artworkModalOpen) {
          setArtworkModalOpen(false);
        } else {
          onBackToAllToDust();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown, { capture: true });
    return () =>
      window.removeEventListener('keydown', onKeyDown, { capture: true });
  }, [artworkModalOpen, onBackToAllToDust]);

  const handlePickChapter = (num: number, isAvailable: boolean) => {
    if (!isAvailable) return;
    soundFx.playSelect();
    if (onSelectChapter) {
      onSelectChapter(num);
    }
  };

  let firstNarrativeRendered = false;

  return (
    <div
      id={`page-myth-all-to-dust-ch-${activeChapter.id}`}
      className="relative z-20 flex h-full w-full flex-col overflow-hidden bg-[var(--void)] text-[var(--text-1)]"
    >
      {/* Shared SiteHeader Breadcrumbs */}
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
            label: 'ALL TO DUST',
            onClick: onBackToAllToDust,
          },
          {
            label: isVI
              ? `CHƯƠNG ${activeChapter.number}`
              : `CHAPTER ${activeChapter.number}`,
          },
        ]}
        langLabel={onToggleLang ? lang : undefined}
        langTitle={getSiteLangSwitchTitle(lang)}
        langAriaLabel={getSiteLangSwitchTitle(lang)}
        onToggleLang={onToggleLang}
      />

      {/* Main Split Workspace */}
      <div className="relative z-10 flex min-h-0 flex-1 flex-col overflow-hidden">
        <div
          className={`flex min-h-0 w-full flex-1 overflow-hidden ${
            isPhone ? 'flex-col' : 'flex-col md:flex-row'
          }`}
        >
          {/* COMPACT / MOBILE HEADER BAR */}
          <div
            className={`${
              isPhone ? 'flex' : 'flex md:hidden'
            } shrink-0 flex-col border-b border-[var(--line)]/80 bg-[var(--deep)]/95 px-[var(--gutter)]`}
          >
            <div className="flex items-center gap-3 py-2.5">
              <button
                type="button"
                onClick={() => {
                  soundFx.playSelect();
                  setArtworkModalOpen(true);
                }}
                title={isVI ? 'Xem ảnh minh họa' : 'View illustration'}
                className="h-11 w-14 shrink-0 cursor-pointer overflow-hidden border border-[var(--line)] bg-[var(--void)] transition-colors hover:border-[var(--lilac)] focus-visible:outline-2 focus-visible:outline-[var(--lilac)]"
              >
                {!coverFailed ? (
                  <img
                    src={MYTH4_COVER_IMAGE}
                    alt="All To Dust"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => setCoverFailed(true)}
                    className="h-full w-full object-cover object-center"
                  />
                ) : (
                  <span className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#231b3d] to-[#0b0918]">
                    <ImageIcon className="h-4 w-4 text-[var(--lilac)]/70" />
                  </span>
                )}
              </button>
              <div className="min-w-0">
                <div className="truncate font-[Cormorant_Garamond,Georgia,serif] text-base font-bold text-[var(--text-1)]">
                  All To Dust
                </div>
                <div className="truncate font-[var(--font-mono)] text-[11px] text-[var(--lilac)]/85 tabular-nums">
                  {isVI
                    ? `Chương ${activeChapter.number}`
                    : `Chapter ${activeChapter.number}`}
                </div>
              </div>
            </div>
          </div>

          {/* DESKTOP LEFT PANEL: FULL-HEIGHT MYTH 4 ARTWORK MATCHING ANECDOTE SIDEBAR WIDTH */}
          {!isPhone && (
            <aside
              aria-label="All To Dust · King of Elvenlume"
              className="hidden md:flex md:w-[344px] lg:w-[376px] xl:w-[396px] shrink-0 overflow-hidden border-r border-[var(--line)]/75 bg-[#07060f]"
            >
              <button
                type="button"
                onMouseEnter={() => soundFx.playHover()}
                onClick={() => {
                  soundFx.playSelect();
                  setArtworkModalOpen(true);
                }}
                title={isVI ? 'Nhấn để phóng to tranh' : 'Click to enlarge artwork'}
                className="group relative block h-full w-full cursor-pointer overflow-hidden border-0 bg-gradient-to-br from-[#231b3d] via-[#17122b] to-[#080614] p-0 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--lilac)]"
              >
                {!coverFailed ? (
                  <img
                    src="https://res.cloudinary.com/trangsoidamtruong/image/upload/v1796729697/myth4-bg.webp"
                    alt="All To Dust · King of Elvenlume"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => setCoverFailed(true)}
                    className="h-full w-full object-cover object-center transition-transform duration-300 ease-out group-hover:scale-[1.02]"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[var(--lilac)]/50">
                    <ImageIcon className="h-7 w-7" />
                  </div>
                )}
              </button>
            </aside>
          )}

          {/* RIGHT COLUMN: FULL-WIDTH FLUSH-RIGHT SCROLLABLE READING PANE */}
          <main className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-[var(--void)]">
            {/* Subtle Ambient Myth 4 Backdrop Layer behind right reading pane */}
            <div
              className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
              aria-hidden="true"
            >
              {!bgFailed && (
                <img
                  src={MYTH4_BG_IMAGE}
                  alt=""
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => setBgFailed(true)}
                  className="h-full w-full scale-[1.03] object-cover object-[50%_42%] opacity-[0.22] saturate-[0.9]"
                />
              )}
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(7,6,15,0.84) 0%, rgba(10,8,22,0.78) 50%, rgba(7,6,15,0.92) 100%)',
                }}
              />
            </div>

            {/* Subtle 2px reading depth progress bar along top of right column */}
            <div
              className="relative z-10 h-[2px] w-full shrink-0 bg-[var(--line)]/30"
              aria-hidden="true"
            >
              <div
                className="h-full bg-[var(--violet)] transition-[width] duration-150 ease-out"
                style={{ width: `${Math.round(scrollProgress * 100)}%` }}
              />
            </div>

            {/* Scrollable Story Surface matching AnecdoteReaderPage proportions */}
            <div
              ref={readerScrollRef}
              onScroll={handleReaderScroll}
              className="cyber-events-scroll relative z-10 min-h-0 flex-1 overflow-y-auto overflow-x-hidden select-text"
            >
              <article className="w-full px-[var(--gutter)] py-7 md:px-10 lg:px-14 xl:px-16 md:py-10 lg:py-12">
                {/* Chapter Heading Bar matching AnecdoteReaderPage */}
                <header className="mb-8 flex items-center justify-between gap-4 border-b border-[var(--line)]/70 pb-5">
                  <div className="min-w-0">
                    <h2 className="min-w-0 font-[var(--font-prose)] text-[22px] sm:text-[26px] lg:text-[28px] font-semibold leading-tight tracking-[-0.015em] text-[var(--text-1)]">
                      <span className="font-[var(--font-mono)] text-[var(--lilac)] tabular-nums">
                        {activeChapter.number}
                      </span>
                      <span
                        className="mx-2.5 font-light text-[var(--line)]"
                        aria-hidden="true"
                      >
                        |
                      </span>
                      <span>
                        {isVI ? activeChapter.titleVI : activeChapter.titleEN}
                      </span>
                    </h2>
                    {!isVI && (
                      <p className="mt-2 font-[var(--font-prose)] text-xs italic text-[var(--text-2)]/85">
                        English localization for Chapter 01 is not yet added; presenting the Vietnamese story text.
                      </p>
                    )}
                  </div>

                  {/* Quiet Reading Utility Controls (Font Size) */}
                  <div className="flex shrink-0 items-stretch gap-2">
                    <div
                      className="inline-flex shrink-0 items-center border border-[var(--line)]/80 bg-[var(--deep)]"
                      role="group"
                      aria-label={
                        isVI ? 'Cỡ chữ đọc' : 'Reading text size'
                      }
                    >
                      <button
                        type="button"
                        disabled={fontStepIdx === 0}
                        onClick={() => {
                          soundFx.playSelect();
                          setFontStepIdx((i) => Math.max(0, i - 1));
                        }}
                        title={isVI ? 'Giảm cỡ chữ' : 'Decrease font size'}
                        className="cursor-pointer px-2 py-1 font-[var(--font-mono)] text-[11px] text-[var(--text-2)] transition-colors hover:bg-[var(--violet)]/20 hover:text-[var(--text-1)] disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        A-
                      </button>
                      <span
                        className="h-3.5 w-px bg-[var(--line)]/70"
                        aria-hidden="true"
                      />
                      <button
                        type="button"
                        disabled={fontStepIdx === FONT_SIZE_STEPS.length - 1}
                        onClick={() => {
                          soundFx.playSelect();
                          setFontStepIdx((i) =>
                            Math.min(FONT_SIZE_STEPS.length - 1, i + 1)
                          );
                        }}
                        title={isVI ? 'Tăng cỡ chữ' : 'Increase font size'}
                        className="cursor-pointer px-2 py-1 font-[var(--font-mono)] text-[11px] text-[var(--text-2)] transition-colors hover:bg-[var(--violet)]/20 hover:text-[var(--text-1)] disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        A+
                      </button>
                    </div>
                  </div>
                </header>

                {/* Literary Prose Flow */}
                <div
                  className="space-y-5 font-[var(--font-prose)] text-[#eae5f7]"
                  style={{
                    fontSize: `${proseFontSize}px`,
                    lineHeight: 1.9,
                  }}
                >
                  {paragraphs.map((paragraph, pIdx) => {
                    if (paragraph === '') {
                      return (
                        <div
                          key={`brk-${pIdx}`}
                          className="my-8 flex items-center justify-center gap-4 py-1"
                          aria-hidden="true"
                        >
                          <span className="h-px w-16 bg-[#cfb1f1]/25" />
                          <span className="font-[var(--font-mono)] text-xs text-[var(--lilac)]/75">
                            ✦
                          </span>
                          <span className="h-px w-16 bg-[#cfb1f1]/25" />
                        </div>
                      );
                    }

                    const dialogue = parseMythDialogueLine(paragraph);
                    if (dialogue) {
                      const upperSpeaker = dialogue.speaker.toUpperCase();
                      const speakerTone =
                        upperSpeaker === 'XAVIER'
                          ? 'text-[var(--lilac)]'
                          : upperSpeaker === 'TÔI'
                            ? 'text-[#82c8ff]'
                            : 'text-[#e2c086]';

                      return (
                        <div
                          key={`dlg-${pIdx}`}
                          className="flex flex-wrap items-baseline gap-x-4 gap-y-1.5"
                        >
                          <div
                            className={`w-[148px] sm:w-[164px] shrink-0 font-[var(--font-mono)] text-[11px] font-bold leading-[1.4] tracking-[0.12em] uppercase [text-shadow:0_2px_8px_rgba(4,3,12,0.98),0_0_12px_rgba(4,3,12,0.9)] ${speakerTone}`}
                          >
                            {upperSpeaker} &gt;
                          </div>
                          <div
                            className={`min-w-0 flex-1 basis-[260px] text-pretty ${
                              dialogue.isThought
                                ? 'italic text-[#dcd3f2]'
                                : 'text-[#f6f3ff]'
                            }`}
                          >
                            {dialogue.speech}
                          </div>
                        </div>
                      );
                    }

                    const isFirstProse = !firstNarrativeRendered;
                    firstNarrativeRendered = true;

                    return (
                      <p
                        key={`p-${pIdx}`}
                        className={`text-pretty ${
                          isFirstProse
                            ? 'first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-[Cormorant_Garamond,Georgia,serif] first-letter:text-[3.15em] first-letter:font-bold first-letter:leading-[0.82] first-letter:text-[var(--lilac)]'
                            : ''
                        }`}
                      >
                        {paragraph}
                      </p>
                    );
                  })}
                </div>

                {/* Editorial Footer Controls */}
                <footer className="mt-12 border-t border-[#cfb1f1]/15 pt-7 pb-2">
                  <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
                    <button
                      type="button"
                      disabled={!prevChapter}
                      onMouseEnter={() => {
                        if (prevChapter) soundFx.playHover();
                      }}
                      onClick={() => {
                        if (prevChapter) {
                          handlePickChapter(
                            prevChapter.chapterNum,
                            prevChapter.isAvailable
                          );
                        }
                      }}
                      className={`group inline-flex min-w-[96px] sm:min-w-[112px] items-center justify-center gap-1.5 border px-3.5 py-2.5 sm:px-5 sm:py-3 font-[var(--font-mono)] text-xs uppercase tracking-[0.14em] text-[var(--lilac)] transition-colors ${
                        prevChapter
                          ? 'cursor-pointer border-[var(--line)] bg-[var(--deep)]/80 hover:border-[var(--violet)] hover:bg-[var(--indigo-tint)]/75 hover:text-[var(--text-1)]'
                          : 'cursor-not-allowed border-[var(--line)]/35 bg-[var(--deep)]/30 opacity-40'
                      }`}
                    >
                      <ChevronLeft className="h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-hover:-translate-x-0.5" />
                      <span>{isVI ? 'Trước' : 'Prev'}</span>
                    </button>

                    <button
                      type="button"
                      title={isVI ? 'Trở lại đầu trang' : 'Back to top'}
                      aria-label={isVI ? 'Trở lại đầu trang' : 'Back to top'}
                      onMouseEnter={() => soundFx.playHover()}
                      onClick={handleScrollToTop}
                      className="group inline-flex cursor-pointer items-center justify-center border border-[var(--line)] bg-[var(--deep)]/80 px-3.5 py-2.5 sm:px-4 sm:py-3 text-[var(--lilac)] transition-colors hover:border-[var(--violet)] hover:bg-[var(--indigo-tint)]/75 hover:text-[var(--text-1)]"
                    >
                      <ArrowUp
                        className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </button>

                    <button
                      type="button"
                      disabled={!nextChapter}
                      onMouseEnter={() => {
                        if (nextChapter) soundFx.playHover();
                      }}
                      onClick={() => {
                        if (nextChapter) {
                          handlePickChapter(
                            nextChapter.chapterNum,
                            nextChapter.isAvailable
                          );
                        }
                      }}
                      className={`group inline-flex min-w-[96px] sm:min-w-[112px] items-center justify-center gap-1.5 border px-3.5 py-2.5 sm:px-5 sm:py-3 font-[var(--font-mono)] text-xs uppercase tracking-[0.14em] text-[var(--lilac)] transition-colors ${
                        nextChapter
                          ? 'cursor-pointer border-[var(--line)] bg-[var(--deep)]/80 hover:border-[var(--violet)] hover:bg-[var(--indigo-tint)]/75 hover:text-[var(--text-1)]'
                          : 'cursor-not-allowed border-[var(--line)]/35 bg-[var(--deep)]/30 opacity-40'
                      }`}
                    >
                      <span>{isVI ? 'Sau' : 'Next'}</span>
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5" />
                    </button>
                  </div>
                </footer>
              </article>
            </div>
          </main>
        </div>
      </div>

      {/* Fullscreen Myth 4 Illustration Lightbox Modal */}
      {artworkModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 sm:p-8 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="All To Dust · King of Elvenlume"
          onClick={() => {
            soundFx.playBack();
            setArtworkModalOpen(false);
          }}
        >
          <div
            className="relative max-h-[90dvh] w-full max-w-5xl border border-[var(--line)] bg-[var(--deep)] p-2 sm:p-3 shadow-[0_24px_70px_rgba(0,0,0,0.85)]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => {
                soundFx.playBack();
                setArtworkModalOpen(false);
              }}
              aria-label={isVI ? 'Đóng ảnh' : 'Close artwork'}
              className="absolute top-4 right-4 z-10 flex h-9 w-9 cursor-pointer items-center justify-center border border-white/25 bg-[#07060f]/80 text-white/85 transition-colors hover:border-[var(--lilac)] hover:text-white focus-visible:outline-2 focus-visible:outline-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="overflow-hidden bg-[#07060f]">
              {!coverFailed ? (
                <img
                  src={MYTH4_BG_IMAGE}
                  alt="All To Dust · King of Elvenlume"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="max-h-[82dvh] w-full object-contain"
                />
              ) : (
                <div className="flex h-64 w-full items-center justify-center text-[var(--text-2)]">
                  All To Dust
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
