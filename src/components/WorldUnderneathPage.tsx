import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { SiteHeader } from './SiteHeader';
import { soundFx } from '../utils/soundFx';
import {
  WORLD_UNDERNEATH_ENTRIES,
  hasWorldUnderneathContent,
  type WorldUnderneathEntry,
} from '../data/worldUnderneathData';
import { optimizeCloudinaryImage } from '../utils/media';
import type { SiteLang } from '../utils/lang';
import '../styles/worldUnderneath.css';

interface WorldUnderneathPageProps {
  lang: SiteLang;
  isPhone?: boolean;
  activeWuId?: string | null;
  onNavigate?: (slug: string) => void;
  onToggleLang?: () => void;
  onBackHome: () => void;
  onBackToStory: () => void;
  onPrefetchReader?: () => void;
}

const DESKTOP_VISIBLE_COUNT = 8;
const TABLET_VISIBLE_COUNT = 5;

function getViewportLayout(isPhone: boolean): {
  isCompact: boolean;
  visibleCount: number;
} {
  if (isPhone) return { isCompact: true, visibleCount: TABLET_VISIBLE_COUNT };
  if (typeof window === 'undefined' || !window.matchMedia) {
    return { isCompact: false, visibleCount: DESKTOP_VISIBLE_COUNT };
  }
  const isDesktopLaptop = window.matchMedia('(min-width: 1120px)').matches;
  if (isDesktopLaptop) {
    return { isCompact: false, visibleCount: DESKTOP_VISIBLE_COUNT };
  }
  const isLandscapeTablet = window.matchMedia('(min-width: 900px)').matches;
  return {
    isCompact: !isLandscapeTablet,
    visibleCount: TABLET_VISIBLE_COUNT,
  };
}

function clampWindowStart(start: number, visibleCount: number): number {
  const maxStart = Math.max(0, WORLD_UNDERNEATH_ENTRIES.length - visibleCount);
  return Math.max(0, Math.min(start, maxStart));
}

function getWindowStartForEntryId(
  id: string | null | undefined,
  visibleCount: number,
  currentStart = 0
): number {
  const clampedCurrent = clampWindowStart(currentStart, visibleCount);
  if (!id) return clampedCurrent;
  const idx = WORLD_UNDERNEATH_ENTRIES.findIndex((item) => item.id === id);
  if (idx < 0) return clampedCurrent;
  if (idx >= clampedCurrent && idx < clampedCurrent + visibleCount) {
    return clampedCurrent;
  }
  if (idx < clampedCurrent) {
    return clampWindowStart(idx, visibleCount);
  }
  return clampWindowStart(idx - visibleCount + 1, visibleCount);
}

const MinimalArrowIcon: React.FC = () => (
  <svg
    className="wu-open-btn-svg"
    width="30"
    height="16"
    viewBox="0 0 30 16"
    fill="none"
    aria-hidden="true"
  >
    <line
      x1="1"
      y1="8"
      x2="28"
      y2="8"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <polyline
      points="22.5 2.5 28.5 8 22.5 13.5"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const WorldUnderneathPage: React.FC<WorldUnderneathPageProps> = ({
  lang,
  isPhone = false,
  activeWuId = null,
  onNavigate,
  onToggleLang,
  onBackHome,
  onBackToStory,
  onPrefetchReader,
}) => {
  const [viewportLayout, setViewportLayout] = useState(() =>
    getViewportLayout(isPhone)
  );
  const { isCompact, visibleCount } = viewportLayout;
  const [windowStart, setWindowStart] = useState<number>(() =>
    getWindowStartForEntryId(activeWuId, viewportLayout.visibleCount, 0)
  );
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [pinnedId, setPinnedId] = useState<string | null>(activeWuId);
  const [isSliding, setIsSliding] = useState<boolean>(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const slideTimerRef = useRef<number | null>(null);
  const mobileStripRef = useRef<HTMLDivElement | null>(null);
  const mobilePointerStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    return () => {
      if (slideTimerRef.current !== null) {
        window.clearTimeout(slideTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    setPinnedId(activeWuId ?? null);
    if (activeWuId) {
      setWindowStart((prev) =>
        getWindowStartForEntryId(activeWuId, visibleCount, prev)
      );
    }
  }, [activeWuId, visibleCount]);

  useEffect(() => {
    if (isPhone || typeof window === 'undefined' || !window.matchMedia) {
      setViewportLayout({ isCompact: true, visibleCount: TABLET_VISIBLE_COUNT });
      return;
    }
    const mqTablet = window.matchMedia('(min-width: 900px)');
    const mqDesktop = window.matchMedia('(min-width: 1120px)');
    const sync = () => {
      const next = getViewportLayout(false);
      setViewportLayout(next);
      setWindowStart((prev) => clampWindowStart(prev, next.visibleCount));
    };
    sync();
    mqTablet.addEventListener('change', sync);
    mqDesktop.addEventListener('change', sync);
    return () => {
      mqTablet.removeEventListener('change', sync);
      mqDesktop.removeEventListener('change', sync);
    };
  }, [isPhone]);

  const safeStart = clampWindowStart(windowStart, visibleCount);
  const pageEntries = WORLD_UNDERNEATH_ENTRIES.slice(
    safeStart,
    safeStart + visibleCount
  );

  // Active expanded card: hovered card takes immediate visual lead, falling back to pinned card
  const expandedId = hoveredId ?? pinnedId;
  const expandedIndex = expandedId
    ? WORLD_UNDERNEATH_ENTRIES.findIndex((item) => item.id === expandedId)
    : -1;
  const expandedEntry: WorldUnderneathEntry | null =
    expandedIndex >= 0 ? WORLD_UNDERNEATH_ENTRIES[expandedIndex] : null;
  const expandedLocalIndex = expandedId
    ? pageEntries.findIndex((item) => item.id === expandedId)
    : -1;

  // Softly fade top-left editorial heading when a card on the left side expands full-height into it
  const leftObscureMax = visibleCount >= DESKTOP_VISIBLE_COUNT ? 2 : 1;
  const headingObscured =
    !isCompact &&
    expandedLocalIndex >= 0 &&
    expandedLocalIndex <= leftObscureMax;

  const getTitle = (entry: WorldUnderneathEntry) =>
    lang === 'VI' ? entry.titleVI : entry.titleEN;

  const handleShiftWindow = useCallback(
    (direction: -1 | 1) => {
      const maxStart = Math.max(
        0,
        WORLD_UNDERNEATH_ENTRIES.length - visibleCount
      );
      if (maxStart === 0) return;

      // Step cleanly so a single click reveals remaining chapters while always keeping a full row
      const step = Math.min(visibleCount, maxStart);
      let nextStart = safeStart + direction * step;
      if (direction > 0) {
        nextStart = safeStart >= maxStart ? 0 : Math.min(maxStart, nextStart);
      } else {
        nextStart = safeStart <= 0 ? maxStart : Math.max(0, nextStart);
      }

      soundFx.playSelect();
      setHoveredId(null);
      setPinnedId(null);
      setIsSliding(true);
      if (slideTimerRef.current !== null) {
        window.clearTimeout(slideTimerRef.current);
      }
      slideTimerRef.current = window.setTimeout(() => {
        setIsSliding(false);
        slideTimerRef.current = null;
      }, 540);
      setWindowStart(nextStart);
      if (onNavigate) {
        onNavigate('story/world-underneath');
      }
    },
    [safeStart, visibleCount, onNavigate]
  );

  // Focus/pin an entry on the World Underneath gallery strip WITHOUT opening the text reader
  const handleFocusEntry = useCallback(
    (entry: WorldUnderneathEntry) => {
      soundFx.playSelect();
      setPinnedId(entry.id);
      setWindowStart((prev) =>
        getWindowStartForEntryId(entry.id, visibleCount, prev)
      );
      if (hasWorldUnderneathContent(entry.id)) {
        onPrefetchReader?.();
      }
    },
    [visibleCount, onPrefetchReader]
  );

  // Open an entry's text reader page — triggered ONLY by clicking the arrow button on the card
  const handleOpenEntry = useCallback(
    (entry: WorldUnderneathEntry) => {
      soundFx.playSelect();
      setPinnedId(entry.id);
      setWindowStart((prev) =>
        getWindowStartForEntryId(entry.id, visibleCount, prev)
      );
      if (onNavigate) {
        onNavigate(`story/world-underneath/${entry.id}`);
      }
    },
    [visibleCount, onNavigate]
  );

  const handleClearPin = useCallback(() => {
    if (!pinnedId) return;
    soundFx.playBack();
    setPinnedId(null);
    setHoveredId(null);
    if (onNavigate) {
      onNavigate('story/world-underneath');
    }
  }, [pinnedId, onNavigate]);

  const handleStepEntry = useCallback(
    (delta: number) => {
      const fallbackIdx = isCompact ? 0 : delta > 0 ? -1 : WORLD_UNDERNEATH_ENTRIES.length;
      const currentIdx = expandedIndex >= 0 ? expandedIndex : fallbackIdx;
      const nextIdx =
        (currentIdx + delta + WORLD_UNDERNEATH_ENTRIES.length) %
        WORLD_UNDERNEATH_ENTRIES.length;
      const nextEntry = WORLD_UNDERNEATH_ENTRIES[nextIdx];
      if (!nextEntry) return;
      soundFx.playSelect();
      setPinnedId(nextEntry.id);
      setHoveredId(null);
      setWindowStart((prev) =>
        getWindowStartForEntryId(nextEntry.id, visibleCount, prev)
      );
      if (hasWorldUnderneathContent(nextEntry.id)) {
        onPrefetchReader?.();
      }
    },
    [expandedIndex, isCompact, visibleCount, onPrefetchReader]
  );

  // Keyboard shortcuts: Escape unpins -> returns to Storyline; Arrows step entries
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        if (pinnedId) {
          handleClearPin();
          return;
        }
        soundFx.playBack();
        onBackToStory();
        return;
      }

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleStepEntry(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleStepEntry(-1);
      }
    };

    window.addEventListener('keydown', onKeyDown, { capture: true });
    return () =>
      window.removeEventListener('keydown', onKeyDown, { capture: true });
  }, [pinnedId, handleClearPin, handleStepEntry, onBackToStory]);

  const activeMobileEntry: WorldUnderneathEntry =
    expandedEntry ?? WORLD_UNDERNEATH_ENTRIES[0];
  const ambientEntry = isCompact ? activeMobileEntry : expandedEntry;

  // Keep the active slanted thumbnail gently centered inside the mobile dock
  useEffect(() => {
    if (!isCompact || !mobileStripRef.current) return;
    const activeBtn = mobileStripRef.current.querySelector<HTMLButtonElement>(
      `[data-wu-id="${activeMobileEntry.id}"]`
    );
    if (activeBtn) {
      const reduceMotion =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      activeBtn.scrollIntoView({
        behavior: reduceMotion ? 'auto' : 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [isCompact, activeMobileEntry.id]);

  return (
    <div
      id="page-story-world-underneath"
      className={`wu-page-root ${isPhone ? 'is-phone' : ''} ${
        expandedEntry ? 'has-expanded' : ''
      }`}
    >
      {/* Subtle atmospheric ambient backdrop tied to currently focused artwork */}
      <div className="wu-ambient" aria-hidden="true">
        {ambientEntry && !failedImages[ambientEntry.id] && (
          <img
            key={ambientEntry.id}
            src={optimizeCloudinaryImage(ambientEntry.image, 360)}
            alt=""
            className="wu-ambient-img"
            referrerPolicy="no-referrer"
            draggable={false}
          />
        )}
        <div className="wu-ambient-vignette" />
      </div>

      {/* Shared Top Site Header (synced identically with all other pages across desktop, tablet, and mobile) */}
      <SiteHeader
        breadcrumbs={[
          {
            label: lang === 'VI' ? 'TSDT' : 'MOONSTRIDE',
            onClick: onBackHome,
            title: lang === 'VI' ? 'Quay về trang chủ' : 'Back to home',
          },
          {
            label: lang === 'VI' ? 'CỐT TRUYỆN' : 'STORYLINE',
            onClick: onBackToStory,
            title: lang === 'VI' ? 'Quay về Cốt truyện' : 'Back to Storyline',
          },
          {
            label: 'WORLD UNDERNEATH',
          },
        ]}
        langLabel={lang}
        langTitle={
          lang === 'VI' ? 'Switch to English' : 'Chuyển sang Tiếng Việt'
        }
        langAriaLabel={
          lang === 'VI' ? 'Switch to English' : 'Chuyển sang Tiếng Việt'
        }
        onToggleLang={onToggleLang}
      />

      {/* DESKTOP / LANDSCAPE TABLET: Native Pre-Cut Slanted Parallelograms (5 per view) + "1500w" In-Place Tower Expansion */}
      {!isCompact ? (
        <main
          className="wu-stage"
          onClick={(e) => {
            if (e.target === e.currentTarget && pinnedId) {
              handleClearPin();
            }
          }}
        >
          {/* Top-left editorial header */}
          <header
            className={`wu-hero-head ${headingObscured ? 'is-obscured' : ''}`}
          >
            <h1 className="wu-hero-title">World Underneath</h1>
            <p className="wu-hero-lead">
              {lang === 'VI'
                ? 'Bước vào bóng tối nơi phố xá và ngõ hẻm, thế giới ngầm dần hé mở.'
                : 'Stepping into the shadows of the streets and alleys, the world underneath unfolds.'}
            </p>
          </header>

          {/* Top-right Collapse button (only shown when a card is pinned) */}
          {pinnedId && (
            <div className="wu-controls-bar">
              <button
                type="button"
                className="wu-pin-reset"
                onClick={handleClearPin}
              >
                {lang === 'VI' ? 'Thu gọn' : 'Collapse'}
              </button>
            </div>
          )}

          {/* Native Pre-Cut Slanted Strip with Left & Right Navigation Arrows */}
          <div
            className={`wu-strip ${
              visibleCount >= DESKTOP_VISIBLE_COUNT ? 'is-eight' : ''
            }`}
          >
            <button
              type="button"
              className="wu-side-arrow wu-side-arrow-prev"
              onMouseEnter={() => soundFx.playHover()}
              onClick={(e) => {
                e.stopPropagation();
                handleShiftWindow(-1);
              }}
              aria-label={lang === 'VI' ? 'Nhóm trước' : 'Previous set'}
            >
              <ChevronLeft className="h-7 w-7" strokeWidth={1.5} />
            </button>

            <div
              className={`wu-cards-viewport ${
                expandedLocalIndex >= 0 ? 'is-interacting' : ''
              } ${expandedLocalIndex === 0 ? 'has-first-expanded' : ''} ${
                expandedLocalIndex === visibleCount - 1
                  ? 'has-last-expanded'
                  : ''
              } ${isSliding ? 'is-sliding' : ''}`}
              style={
                {
                  '--wu-start': safeStart,
                  '--wu-visible': visibleCount,
                } as React.CSSProperties
              }
              onMouseLeave={() => setHoveredId(null)}
            >
              <div
                className={`wu-cards-row ${
                  expandedLocalIndex >= 0 ? 'is-interacting' : ''
                } ${isSliding ? 'is-sliding' : ''}`}
              >
                {WORLD_UNDERNEATH_ENTRIES.map((entry, idx) => {
                  const isVisibleInWindow =
                    idx >= safeStart && idx < safeStart + visibleCount;
                  const isWindowFirst = idx === safeStart;
                  const isExpanded = isVisibleInWindow && expandedId === entry.id;
                  const isPinned = isVisibleInWindow && pinnedId === entry.id;
                  const title = getTitle(entry);
                  const imgFailed = Boolean(failedImages[entry.id]);

                  return (
                    <article
                      key={entry.id}
                      aria-hidden={!isVisibleInWindow}
                      className={`wu-item ${isExpanded ? 'is-expanded' : ''} ${
                        isPinned ? 'is-pinned' : ''
                      } ${idx === 0 ? 'is-first' : ''} ${
                        isWindowFirst ? 'is-window-first' : ''
                      } ${!isVisibleInWindow ? 'is-offwindow' : ''}`}
                    >
                      <div
                        role="button"
                        tabIndex={isVisibleInWindow ? 0 : -1}
                        aria-expanded={isExpanded}
                        aria-label={`${entry.code} — ${title}`}
                        className="wu-cutout-hit"
                        onMouseEnter={() => {
                          if (!isVisibleInWindow || isSliding) return;
                          if (hasWorldUnderneathContent(entry.id)) {
                            onPrefetchReader?.();
                          }
                          if (hoveredId !== entry.id) {
                            soundFx.playHover();
                            setHoveredId(entry.id);
                          }
                        }}
                        onFocus={() => {
                          if (isVisibleInWindow) {
                            if (hasWorldUnderneathContent(entry.id)) {
                              onPrefetchReader?.();
                            }
                            setHoveredId(entry.id);
                          }
                        }}
                        onClick={(e) => {
                          if (!isVisibleInWindow) return;
                          e.stopPropagation();
                          handleFocusEntry(entry);
                        }}
                        onKeyDown={(e) => {
                          if (!isVisibleInWindow) return;
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleFocusEntry(entry);
                          }
                        }}
                      >
                        {!imgFailed ? (
                          <img
                            src={optimizeCloudinaryImage(entry.image, 1000)}
                            alt={title}
                            loading={isVisibleInWindow ? 'eager' : 'lazy'}
                            decoding="async"
                            referrerPolicy="no-referrer"
                            draggable={false}
                            onError={() =>
                              setFailedImages((prev) => ({
                                ...prev,
                                [entry.id]: true,
                              }))
                            }
                            className="wu-cutout-img"
                          />
                        ) : (
                          <div className="wu-art-fallback">
                            <span className="tabular-nums">{entry.code}</span>
                          </div>
                        )}

                        {/* Top dark gradient + chapter numeral aligned to the native slanted top edge */}
                        <div className="wu-cutout-top-scrim" aria-hidden="true" />
                        <div className="wu-cutout-top-num" aria-hidden="true">
                          <span className="wu-cutout-code tabular-nums">
                            {entry.code}
                          </span>
                        </div>

                        {/* Bottom reveal overlay shown only when expanded into the large "1500w"-style slash */}
                        <div className="wu-cutout-scrim" aria-hidden="true" />
                        <div className="wu-cutout-info">
                          <h2 className="wu-expanded-title">{title}</h2>
                          <button
                            type="button"
                            tabIndex={isExpanded ? 0 : -1}
                            className="wu-open-btn"
                            aria-label={lang === 'VI' ? 'Xem hồ sơ' : 'Open Entry'}
                            onMouseEnter={() => soundFx.playHover()}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenEntry(entry);
                            }}
                          >
                            <MinimalArrowIcon />
                          </button>
                        </div>

                        {/* Purple slanted parallelogram border hugging the exact ~9deg WebP silhouette */}
                        <svg
                          className="wu-cutout-frame"
                          viewBox="0 0 980 1220"
                          preserveAspectRatio="none"
                          aria-hidden="true"
                        >
                          <polygon
                            className="wu-cutout-frame-poly"
                            points="254,3 896,3 704,1217 60,1217"
                            vectorEffect="non-scaling-stroke"
                          />
                        </svg>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              className="wu-side-arrow wu-side-arrow-next"
              onMouseEnter={() => soundFx.playHover()}
              onClick={(e) => {
                e.stopPropagation();
                handleShiftWindow(1);
              }}
              aria-label={lang === 'VI' ? 'Nhóm tiếp theo' : 'Next set'}
            >
              <ChevronRight className="h-7 w-7" strokeWidth={1.5} />
            </button>
          </div>
        </main>
      ) : (
        /* MOBILE / PORTRAIT / PHONE FRAME: Shared SiteHeader + Uncropped Native-Slant Hero Card + Single-Divider Thumbnail Dock */
        <main className="wu-mobile-stage">
          {/* Spacious Native-Angle (~9deg) Hero Cutout with Swipe Navigation (Pointer + Touch) */}
          <section
            className="wu-mobile-featured"
            onPointerDown={(e) => {
              mobilePointerStartRef.current = { x: e.clientX, y: e.clientY };
            }}
            onPointerUp={(e) => {
              const start = mobilePointerStartRef.current;
              mobilePointerStartRef.current = null;
              if (!start) return;
              const dx = e.clientX - start.x;
              const dy = e.clientY - start.y;
              if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy)) {
                handleStepEntry(dx < 0 ? 1 : -1);
              }
            }}
            onPointerCancel={() => {
              mobilePointerStartRef.current = null;
            }}
          >
            <div
              key={activeMobileEntry.id}
              className="wu-mobile-hero-cutout"
              aria-label={`${activeMobileEntry.code} — ${getTitle(activeMobileEntry)}`}
            >
              {!failedImages[activeMobileEntry.id] ? (
                <img
                  src={optimizeCloudinaryImage(activeMobileEntry.image, 1000)}
                  alt={getTitle(activeMobileEntry)}
                  decoding="async"
                  referrerPolicy="no-referrer"
                  draggable={false}
                  className="wu-cutout-img"
                  onError={() =>
                    setFailedImages((prev) => ({
                      ...prev,
                      [activeMobileEntry.id]: true,
                    }))
                  }
                />
              ) : (
                <div className="wu-art-fallback">
                  <span className="tabular-nums">
                    {activeMobileEntry.code}
                  </span>
                </div>
              )}

              <div className="wu-cutout-top-scrim" aria-hidden="true" />
              <div className="wu-mobile-hero-num" aria-hidden="true">
                <span className="wu-mobile-hero-code tabular-nums">
                  {activeMobileEntry.code}
                </span>
              </div>

              <div className="wu-mobile-hero-scrim" aria-hidden="true" />
              <div className="wu-mobile-hero-overlay">
                <h2 className="wu-mobile-hero-title">
                  {getTitle(activeMobileEntry)}
                </h2>
                <button
                  type="button"
                  className="wu-open-btn wu-mobile-open-btn"
                  aria-label={lang === 'VI' ? 'Xem hồ sơ' : 'Open Entry'}
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpenEntry(activeMobileEntry);
                  }}
                >
                  <MinimalArrowIcon />
                </button>
              </div>

              <svg
                className="wu-cutout-frame is-strong"
                viewBox="0 0 980 1220"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <polygon
                  className="wu-cutout-frame-poly"
                  points="254,3 896,3 704,1217 60,1217"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            </div>
          </section>

          {/* Single Horizontal Divider + Scrollable Slanted Thumbnail Dock with Right-Edge Fade */}
          <div className="wu-mobile-dock">
            <div className="wu-mobile-strip" ref={mobileStripRef}>
              {WORLD_UNDERNEATH_ENTRIES.map((entry, idx) => {
                const isSelected = activeMobileEntry.id === entry.id;
                const title = getTitle(entry);
                const imgFailed = Boolean(failedImages[entry.id]);

                return (
                  <button
                    key={entry.id}
                    data-wu-id={entry.id}
                    type="button"
                    className={`wu-mobile-item ${
                      isSelected ? 'is-selected' : ''
                    } ${idx === 0 ? 'is-first' : ''}`}
                    onClick={() => handleFocusEntry(entry)}
                    aria-label={`${entry.code} — ${title}`}
                    aria-pressed={isSelected}
                  >
                    {!imgFailed ? (
                      <img
                        src={optimizeCloudinaryImage(entry.image, 360)}
                        alt={title}
                        loading={idx < 8 || isSelected ? 'eager' : 'lazy'}
                        decoding="async"
                        referrerPolicy="no-referrer"
                        draggable={false}
                        className="wu-cutout-img"
                        onError={() =>
                          setFailedImages((prev) => ({
                            ...prev,
                            [entry.id]: true,
                          }))
                        }
                      />
                    ) : (
                      <span className="wu-art-fallback">
                        <span className="tabular-nums">{entry.code}</span>
                      </span>
                    )}
                    <span className="wu-cutout-top-scrim" aria-hidden="true" />
                    <span
                      className="wu-mobile-item-code tabular-nums"
                      aria-hidden="true"
                    >
                      {entry.code}
                    </span>
                    <svg
                      className="wu-cutout-frame"
                      viewBox="0 0 980 1220"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <polygon
                        className="wu-cutout-frame-poly"
                        points="254,3 896,3 704,1217 60,1217"
                        vectorEffect="non-scaling-stroke"
                      />
                    </svg>
                  </button>
                );
              })}
            </div>
          </div>
        </main>
      )}
    </div>
  );
};
