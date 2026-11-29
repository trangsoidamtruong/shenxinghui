import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ArrowUp, ChevronLeft, ChevronRight, Menu, Volume2, VolumeX } from 'lucide-react';
import { SiteHeader } from './SiteHeader';
import { soundFx } from '../utils/soundFx';
import { getAnecdoteById } from '../data/anecdotes';
import { getSiteLangSwitchTitle, type SiteLang } from '../utils/lang';

interface AnecdoteReaderPageProps {
  anecdoteId: string;
  lang: SiteLang;
  isPhone?: boolean;
  onToggleLang?: () => void;
  onBackHome: () => void;
  onBackToDating: () => void;
  onBackToAnecdotes: () => void;
}

const FONT_SIZE_STEPS = [15, 16.5, 18, 19.5] as const;

export const AnecdoteReaderPage: React.FC<AnecdoteReaderPageProps> = ({
  anecdoteId,
  lang,
  isPhone = false,
  onToggleLang,
  onBackHome,
  onBackToDating,
  onBackToAnecdotes,
}) => {
  const anecdote = getAnecdoteById(anecdoteId);
  const [activeIndex, setActiveIndex] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [fontStepIdx, setFontStepIdx] = useState(1);
  const [mobileTocOpen, setMobileTocOpen] = useState(false);
  const [isBgmPlaying, setIsBgmPlaying] = useState(false);

  const readerScrollRef = useRef<HTMLDivElement | null>(null);
  const bgmAudioRef = useRef<HTMLAudioElement | null>(null);
  const bgmUserMutedRef = useRef(false);
  const chapters = anecdote?.chapters ?? [];
  const activeChapter = chapters[activeIndex] ?? chapters[0];
  const prevChapter = activeIndex > 0 ? chapters[activeIndex - 1] : null;
  const nextChapter =
    activeIndex < chapters.length - 1 ? chapters[activeIndex + 1] : null;

  const useSimplifiedChinese =
    lang === 'SCN' &&
    Boolean(activeChapter?.paragraphsZH && activeChapter.paragraphsZH.length > 0);

  const anecdoteTitle = anecdote
    ? lang === 'VI'
      ? anecdote.titleVI
      : anecdote.titleEN
    : '';
  const proseFontSize = FONT_SIZE_STEPS[fontStepIdx];

  const getChapterTitle = (ch: NonNullable<typeof activeChapter>) =>
    lang === 'SCN'
      ? ch.titleZH || ch.titleEN || ch.title
      : lang !== 'VI'
        ? ch.titleEN || ch.title
        : ch.title || ch.titleEN || '';
  const getChapterFullTitle = (ch: NonNullable<typeof activeChapter>) =>
    lang === 'SCN'
      ? ch.fullTitleZH || ch.fullTitleEN || ch.fullTitle
      : lang !== 'VI'
        ? ch.fullTitleEN || ch.fullTitle
        : ch.fullTitle || ch.fullTitleEN || '';
  const activeParagraphs = !activeChapter
    ? []
    : useSimplifiedChinese && activeChapter.paragraphsZH
      ? activeChapter.paragraphsZH
      : lang !== 'VI'
        ? activeChapter.paragraphsEN && activeChapter.paragraphsEN.length > 0
          ? activeChapter.paragraphsEN
          : activeChapter.paragraphs
        : activeChapter.paragraphs.length > 0
          ? activeChapter.paragraphs
          : activeChapter.paragraphsEN ?? [];

  // Reset to chapter 01 when switching to a different anecdote
  useEffect(() => {
    setActiveIndex(0);
    setScrollProgress(0);
    setMobileTocOpen(false);
    bgmUserMutedRef.current = false;
    if (readerScrollRef.current) {
      readerScrollRef.current.scrollTop = 0;
    }
  }, [anecdoteId]);

  // Autoplay looping BGM when the anecdote defines a bgmUrl, with first-interaction unlock fallback
  useEffect(() => {
    const bgmUrl = anecdote?.bgmUrl;
    if (!bgmUrl) {
      if (bgmAudioRef.current) {
        bgmAudioRef.current.pause();
        bgmAudioRef.current.src = '';
        bgmAudioRef.current = null;
      }
      setIsBgmPlaying(false);
      return;
    }

    const audio = new Audio(bgmUrl);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = 0.55;
    bgmAudioRef.current = audio;

    let cancelled = false;
    let interactionListenerAttached = false;

    const handlePlay = () => {
      if (!cancelled) setIsBgmPlaying(true);
    };
    const handlePause = () => {
      if (!cancelled) setIsBgmPlaying(false);
    };

    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);

    const removeUnlockListeners = () => {
      if (!interactionListenerAttached) return;
      interactionListenerAttached = false;
      window.removeEventListener('pointerdown', handleUnlockPlay, true);
      window.removeEventListener('keydown', handleUnlockPlay, true);
    };

    function handleUnlockPlay() {
      if (cancelled || bgmUserMutedRef.current) {
        removeUnlockListeners();
        return;
      }
      audio
        .play()
        .then(() => {
          removeUnlockListeners();
        })
        .catch(() => {});
    }

    if (!bgmUserMutedRef.current) {
      audio.play().catch(() => {
        if (cancelled) return;
        setIsBgmPlaying(false);
        if (!interactionListenerAttached) {
          interactionListenerAttached = true;
          window.addEventListener('pointerdown', handleUnlockPlay, true);
          window.addEventListener('keydown', handleUnlockPlay, true);
        }
      });
    }

    return () => {
      cancelled = true;
      removeUnlockListeners();
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.pause();
      audio.src = '';
      if (bgmAudioRef.current === audio) {
        bgmAudioRef.current = null;
      }
      setIsBgmPlaying(false);
    };
  }, [anecdote?.bgmUrl]);

  const handleToggleBgm = useCallback(() => {
    const audio = bgmAudioRef.current;
    if (!audio) return;
    soundFx.playSelect();

    if (isBgmPlaying) {
      bgmUserMutedRef.current = true;
      audio.pause();
      setIsBgmPlaying(false);
    } else {
      bgmUserMutedRef.current = false;
      audio
        .play()
        .then(() => {
          setIsBgmPlaying(true);
        })
        .catch(() => {
          setIsBgmPlaying(false);
        });
    }
  }, [isBgmPlaying]);

  const handleSelectChapter = useCallback(
    (idx: number) => {
      if (idx < 0 || idx >= chapters.length) return;
      soundFx.playSelect();
      setActiveIndex(idx);
      setScrollProgress(0);
      setMobileTocOpen(false);
      if (readerScrollRef.current) {
        readerScrollRef.current.scrollTo({ top: 0, behavior: 'auto' });
      }
    },
    [chapters.length]
  );

  const handleScrollToTop = useCallback(() => {
    soundFx.playSelect();
    if (readerScrollRef.current) {
      readerScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  // Track reading progress within the independently scrollable right column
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
  }, [activeIndex, fontStepIdx, handleReaderScroll]);

  // Keyboard shortcuts: Escape returns to Anecdotes list; Left/Right arrows flip chapters
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        e.preventDefault();
        soundFx.playBack();
        onBackToAnecdotes();
        return;
      }

      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'ArrowLeft' && activeIndex > 0) {
        e.preventDefault();
        handleSelectChapter(activeIndex - 1);
      } else if (e.key === 'ArrowRight' && activeIndex < chapters.length - 1) {
        e.preventDefault();
        handleSelectChapter(activeIndex + 1);
      }
    };

    window.addEventListener('keydown', onKeyDown, { capture: true });
    return () =>
      window.removeEventListener('keydown', onKeyDown, { capture: true });
  }, [activeIndex, chapters.length, handleSelectChapter, onBackToAnecdotes]);

  if (!anecdote || !activeChapter) {
    return null;
  }

  const isCompactLayout = isPhone;

  return (
    <div
      id={`view-dating-${anecdote.id}`}
      className="relative z-20 flex h-full w-full flex-col overflow-hidden bg-[var(--void)] text-[var(--text-1)]"
    >
      {anecdote.bgmUrl && (
        <audio
          ref={bgmAudioRef}
          src={anecdote.bgmUrl}
          autoPlay
          loop
          preload="auto"
          className="hidden"
        />
      )}

      {/* Subtle atmospheric radial glow behind the reading layout */}
      <div
        className="pointer-events-none fixed inset-0 z-0 opacity-60"
        style={{
          background:
            'radial-gradient(ellipse 65% 45% at 22% 18%, rgba(130, 60, 221, 0.12), transparent 70%), radial-gradient(ellipse 50% 45% at 85% 85%, rgba(169, 100, 247, 0.08), transparent 70%)',
        }}
        aria-hidden="true"
      />

      {/* Shared Top Site Header */}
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
            label: lang === 'VI' ? 'GIAI THOẠI' : 'ANECDOTES',
            onClick: onBackToAnecdotes,
          },
          {
            label: anecdoteTitle,
          },
        ]}
        langLabel={onToggleLang ? lang : undefined}
        langTitle={getSiteLangSwitchTitle(lang)}
        langAriaLabel={getSiteLangSwitchTitle(lang)}
        onToggleLang={onToggleLang}
      />

      {/* Main Workspace: Fixed Left Cover+TOC Sidebar | Independently Scrollable Right Reader */}
      <div className="relative z-10 flex min-h-0 flex-1 flex-col overflow-hidden">
        <div
          className={`flex min-h-0 w-full flex-1 overflow-hidden ${
            isCompactLayout ? 'flex-col' : 'flex-col md:flex-row'
          }`}
        >
          {/* MOBILE / COMPACT TOP BAR + COLLAPSIBLE COVER & TOC */}
          <div
            className={`${
              isCompactLayout ? 'flex' : 'flex md:hidden'
            } shrink-0 flex-col border-b border-[var(--line)]/80 bg-[var(--deep)]/95 px-[var(--gutter)]`}
          >
            <div className="flex items-center justify-between gap-3 py-3">
              <div className="flex min-w-0 items-center gap-3">
                <div className="h-12 w-9 shrink-0 overflow-hidden border border-[var(--line)] bg-[var(--void)]">
                  <img
                    src={anecdote.coverImage}
                    alt={anecdoteTitle}
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <div className="min-w-0">
                  <div className="truncate font-[var(--font-sans)] text-sm font-semibold text-[var(--text-1)]">
                    {anecdoteTitle}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  soundFx.playSelect();
                  setMobileTocOpen((prev) => !prev);
                }}
                aria-expanded={mobileTocOpen}
                aria-label={lang === 'VI' ? 'Mục lục' : 'Contents'}
                title={lang === 'VI' ? 'Mục lục' : 'Contents'}
                className={`inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center border transition-colors ${
                  mobileTocOpen
                    ? 'border-[var(--violet)] bg-[var(--indigo-tint)]/75 text-white'
                    : 'border-[var(--line)] bg-[var(--void)] text-[var(--lilac)] hover:border-[var(--violet)] hover:text-white'
                }`}
              >
                <Menu className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {mobileTocOpen && (
              <nav
                aria-label={lang === 'VI' ? 'Mục lục chương' : 'Chapter list'}
                className="cyber-events-scroll max-h-[42dvh] overflow-y-auto border-t border-[var(--line)]/60 py-2.5"
              >
                <ul className="space-y-1">
                  {chapters.map((chapter, idx) => {
                    const isActive = idx === activeIndex;
                    return (
                      <li key={chapter.id}>
                        <button
                          type="button"
                          onClick={() => handleSelectChapter(idx)}
                          className={`flex w-full cursor-pointer items-baseline gap-2.5 border px-3 py-2 text-left transition-colors ${
                            isActive
                              ? 'border-[var(--violet)] bg-[var(--indigo-tint)]/80 text-[var(--text-1)]'
                              : 'border-transparent text-[var(--text-2)] hover:border-[var(--line)]/70 hover:bg-[var(--void)]/60 hover:text-[var(--text-1)]'
                          }`}
                        >
                          <span
                            className={`shrink-0 font-[var(--font-mono)] text-xs tabular-nums ${
                              isActive
                                ? 'text-[var(--lilac)]'
                                : 'text-[var(--text-3)]'
                            }`}
                          >
                            {chapter.number}
                          </span>
                          <span className="truncate font-[var(--font-prose)] text-[13px] font-medium">
                            {getChapterTitle(chapter)}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            )}
          </div>

          {/* DESKTOP LEFT COLUMN: FIXED COVER IMAGE + SINGLE-LINE CHAPTER LIST */}
          {!isCompactLayout && (
            <aside
              aria-label={
                lang === 'VI'
                  ? 'Ảnh bìa và danh sách chương giai thoại'
                  : 'Anecdote cover and chapter list'
              }
              className="hidden md:flex md:w-[344px] lg:w-[376px] xl:w-[396px] shrink-0 flex-col border-r border-[var(--line)]/75 bg-[var(--void)]/75 md:pl-5 lg:pl-7 xl:pl-10 pr-4 lg:pr-5 py-4 lg:py-5 overflow-hidden"
            >
              {/* Cover Image Card */}
              <div className="shrink-0">
                <div className="relative mx-auto w-fit max-w-full border border-[var(--line)] bg-[var(--deep)]">
                  {/* Subtle corner brackets matching the site's archival HUD language */}
                  <span
                    className="pointer-events-none absolute -top-[1px] -left-[1px] z-10 h-2.5 w-2.5 border-t-2 border-l-2 border-[var(--lilac)]"
                    aria-hidden="true"
                  />
                  <span
                    className="pointer-events-none absolute -right-[1px] -bottom-[1px] z-10 h-2.5 w-2.5 border-r-2 border-b-2 border-[var(--lilac)]"
                    aria-hidden="true"
                  />

                  <div className="relative aspect-[4/5] h-[clamp(160px,calc(100dvh-405px),340px)] max-w-full overflow-hidden bg-[var(--void)]">
                    <img
                      src={anecdote.coverImage}
                      alt={anecdoteTitle}
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-top"
                    />
                    <div
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(to top, rgba(7,6,15,0.62) 0%, rgba(7,6,15,0.08) 42%, transparent 100%)',
                      }}
                      aria-hidden="true"
                    />
                  </div>
                </div>

                {/* Title under cover */}
                <div className="mt-2.5 text-center">
                  <h1 className="font-[var(--font-sans)] text-[16px] lg:text-[17px] font-semibold leading-snug text-[var(--text-1)]">
                    {anecdoteTitle}
                  </h1>
                </div>
              </div>

              {/* Hairline Divider */}
              <div className="my-3 h-px w-full shrink-0 bg-[var(--line)]/70" />

              {/* Chapter List — fits cleanly without scrollbar on desktop */}
              <nav
                aria-label={lang === 'VI' ? 'Danh sách chương' : 'Chapter list'}
                className="min-h-0 flex-1 overflow-hidden"
              >
                <ol className="space-y-1">
                  {chapters.map((chapter, idx) => {
                    const isActive = idx === activeIndex;
                    return (
                      <li key={chapter.id}>
                        <button
                          type="button"
                          onMouseEnter={() => {
                            if (!isActive) soundFx.playHover();
                          }}
                          onClick={() => handleSelectChapter(idx)}
                          aria-current={isActive ? 'true' : undefined}
                          title={getChapterFullTitle(chapter)}
                          className={`group flex w-full cursor-pointer items-center gap-2 border px-2.5 py-1.5 text-left transition-colors duration-150 focus:outline-none focus-visible:border-[var(--lilac)] ${
                            isActive
                              ? 'border-[var(--violet)] bg-[var(--indigo-tint)]/85 text-[var(--text-1)]'
                              : 'border-transparent bg-transparent text-[var(--text-2)] hover:border-[var(--line)]/80 hover:bg-[var(--deep)]/80 hover:text-[var(--text-1)]'
                          }`}
                        >
                          <span
                            className={`shrink-0 font-[var(--font-mono)] text-[11px] tabular-nums transition-colors ${
                              isActive
                                ? 'text-[var(--lilac)]'
                                : 'text-[var(--text-3)] group-hover:text-[var(--lilac)]'
                            }`}
                          >
                            {chapter.number}
                          </span>
                          <span className="min-w-0 flex-1 truncate whitespace-nowrap font-[var(--font-prose)] text-[12.5px] lg:text-[13px] leading-snug font-medium">
                            {getChapterTitle(chapter)}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </nav>
            </aside>
          )}

          {/* RIGHT COLUMN: FULL-WIDTH FLUSH-RIGHT SCROLLABLE READING PANE */}
          <main className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
            {/* Subtle 2px reading depth progress bar along top of right column */}
            <div
              className="h-[2px] w-full shrink-0 bg-[var(--line)]/30"
              aria-hidden="true"
            >
              <div
                className="h-full bg-[var(--violet)] transition-[width] duration-150 ease-out"
                style={{ width: `${Math.round(scrollProgress * 100)}%` }}
              />
            </div>

            <div
              ref={readerScrollRef}
              onScroll={handleReaderScroll}
              className="cyber-events-scroll min-h-0 flex-1 overflow-y-auto overflow-x-hidden select-text"
            >
              <article className="w-full px-[var(--gutter)] py-7 md:px-10 lg:px-14 xl:px-16 md:py-10 lg:py-12">
                {/* Chapter Heading Bar */}
                <header className="mb-8 flex items-center justify-between gap-4 border-b border-[var(--line)]/70 pb-5">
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
                    <span>{getChapterTitle(activeChapter)}</span>
                  </h2>

                  {/* Quiet audio & font size controls */}
                  <div className="flex shrink-0 items-stretch gap-2">
                    {anecdote.bgmUrl && (
                      <button
                        type="button"
                        onClick={handleToggleBgm}
                        aria-pressed={isBgmPlaying}
                        aria-label={
                          isBgmPlaying
                            ? lang === 'VI'
                              ? 'Tắt nhạc nền'
                              : 'Mute background music'
                            : lang === 'VI'
                              ? 'Bật nhạc nền'
                              : 'Play background music'
                        }
                        title={
                          isBgmPlaying
                            ? lang === 'VI'
                              ? 'Tắt nhạc nền'
                              : 'Mute BGM'
                            : lang === 'VI'
                              ? 'Bật nhạc nền'
                              : 'Play BGM'
                        }
                        className={`inline-flex cursor-pointer items-center justify-center border px-2 py-1 transition-colors ${
                          isBgmPlaying
                            ? 'border-[var(--violet)]/80 bg-[var(--indigo-tint)]/75 text-[var(--lilac)] hover:border-[var(--lilac)] hover:text-white'
                            : 'border-[var(--line)]/80 bg-[var(--deep)] text-[var(--text-3)] hover:border-[var(--violet)]/70 hover:text-[var(--text-1)]'
                        }`}
                      >
                        {isBgmPlaying ? (
                          <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </button>
                    )}

                    <div
                      className="inline-flex shrink-0 items-center border border-[var(--line)]/80 bg-[var(--deep)]"
                      role="group"
                      aria-label={
                        lang === 'VI' ? 'Cỡ chữ đọc' : 'Reading text size'
                      }
                    >
                      <button
                        type="button"
                        disabled={fontStepIdx === 0}
                        onClick={() => {
                          soundFx.playSelect();
                          setFontStepIdx((i) => Math.max(0, i - 1));
                        }}
                        title={lang === 'VI' ? 'Giảm cỡ chữ' : 'Decrease font size'}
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
                        title={lang === 'VI' ? 'Tăng cỡ chữ' : 'Increase font size'}
                        className="cursor-pointer px-2 py-1 font-[var(--font-mono)] text-[11px] text-[var(--text-2)] transition-colors hover:bg-[var(--violet)]/20 hover:text-[var(--text-1)] disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        A+
                      </button>
                    </div>
                  </div>
                </header>

                {/* Chapter Prose Body */}
                <div
                  className="space-y-5 font-[var(--font-prose)] text-[#e2dcf4]"
                  style={{
                    fontSize: `${proseFontSize}px`,
                    lineHeight: 1.9,
                  }}
                >
                  {activeParagraphs.map((paragraph, pIdx) => {
                    if (paragraph === '') {
                      return (
                        <div
                          key={`brk-${pIdx}`}
                          className="my-8 flex items-center justify-center gap-4 py-1"
                          aria-hidden="true"
                        >
                          <span className="h-px w-14 bg-[var(--line)]/70" />
                          <span className="font-[var(--font-mono)] text-xs text-[var(--lilac)]/75">
                            ✦
                          </span>
                          <span className="h-px w-14 bg-[var(--line)]/70" />
                        </div>
                      );
                    }

                    if (paragraph.startsWith('(*)')) {
                      return (
                        <p
                          key={`note-${pIdx}`}
                          className="text-[0.86em] italic leading-relaxed text-[var(--text-2)]/85"
                        >
                          {paragraph}
                        </p>
                      );
                    }

                    return (
                      <p key={`p-${pIdx}`} className="text-pretty">
                        {paragraph}
                      </p>
                    );
                  })}
                </div>

                <footer className="mt-12 border-t border-[var(--line)]/75 pt-7 pb-10">
                  <div className="flex items-center justify-center gap-2.5 sm:gap-3">
                    <button
                      type="button"
                      disabled={!prevChapter}
                      title={prevChapter ? getChapterFullTitle(prevChapter) : undefined}
                      onMouseEnter={() => {
                        if (prevChapter) soundFx.playHover();
                      }}
                      onClick={() => {
                        if (prevChapter) handleSelectChapter(activeIndex - 1);
                      }}
                      className={`group inline-flex min-w-[96px] sm:min-w-[108px] items-center justify-center gap-1.5 border px-3.5 py-2.5 sm:px-5 sm:py-3 font-[var(--font-mono)] text-xs uppercase tracking-[0.14em] text-[var(--lilac)] transition-colors ${
                        prevChapter
                          ? 'cursor-pointer border-[var(--line)] bg-[var(--deep)]/75 hover:border-[var(--violet)] hover:bg-[var(--indigo-tint)]/75 hover:text-[var(--text-1)]'
                          : 'cursor-not-allowed border-[var(--line)]/35 bg-[var(--deep)]/25 opacity-40'
                      }`}
                    >
                      <ChevronLeft className="h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-hover:-translate-x-0.5" />
                      <span>
                        {lang === 'VI' ? 'Trước' : 'Prev'}
                      </span>
                    </button>

                    <button
                      type="button"
                      title={lang === 'VI' ? 'Trở lại đầu trang' : 'Back to top'}
                      aria-label={lang === 'VI' ? 'Trở lại đầu trang' : 'Back to top'}
                      onMouseEnter={() => soundFx.playHover()}
                      onClick={handleScrollToTop}
                      className="group inline-flex cursor-pointer items-center justify-center border border-[var(--line)] bg-[var(--deep)]/75 px-3 py-2.5 sm:px-3.5 sm:py-3 text-[var(--lilac)] transition-colors hover:border-[var(--violet)] hover:bg-[var(--indigo-tint)]/75 hover:text-[var(--text-1)]"
                    >
                      <ArrowUp className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:-translate-y-0.5" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      disabled={!nextChapter}
                      title={nextChapter ? getChapterFullTitle(nextChapter) : undefined}
                      onMouseEnter={() => {
                        if (nextChapter) soundFx.playHover();
                      }}
                      onClick={() => {
                        if (nextChapter) handleSelectChapter(activeIndex + 1);
                      }}
                      className={`group inline-flex min-w-[96px] sm:min-w-[108px] items-center justify-center gap-1.5 border px-3.5 py-2.5 sm:px-5 sm:py-3 font-[var(--font-mono)] text-xs uppercase tracking-[0.14em] text-[var(--lilac)] transition-colors ${
                        nextChapter
                          ? 'cursor-pointer border-[var(--line)] bg-[var(--deep)]/75 hover:border-[var(--violet)] hover:bg-[var(--indigo-tint)]/75 hover:text-[var(--text-1)]'
                          : 'cursor-not-allowed border-[var(--line)]/35 bg-[var(--deep)]/25 opacity-40'
                      }`}
                    >
                      <span>
                        {lang === 'VI' ? 'Sau' : 'Next'}
                      </span>
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5" />
                    </button>
                  </div>
                </footer>
              </article>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};
