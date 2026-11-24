import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { SiteHeader } from './SiteHeader';
import { soundFx } from '../utils/soundFx';
import { FANFIC_LIST, type FanficItem } from '../data/fanficData';
import '../styles/fanficPage.css';

interface FanficPageProps {
  lang: 'VI' | 'EN' | 'SCN';
  isPhone?: boolean;
  activeStorySlug?: string | null;
  onNavigate: (slug: string) => void;
  onToggleLang?: () => void;
  onBackHome: () => void;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function storySlugForItem(item: FanficItem, idx: number): string {
  const cleanUrl = item.url.replace(/^[#/]+|[#/]+$/g, '').toLowerCase();
  const leafId = cleanUrl.replace(/^fanfic\//, '') || `truyen-${idx + 1}`;
  return `fanfic/${leafId}`;
}

/** Deterministic organic book height & spine thickness per volume */
const HEIGHT_RATIOS = [1.0, 0.92, 0.97, 0.94, 0.98, 0.91] as const;

function getBookWidth(ch: number, isCompact: boolean): number {
  if (isCompact) return 46;
  const clamped = Math.max(12, Math.min(40, ch || 20));
  return Math.round(48 + ((clamped - 12) / 28) * 14);
}

export const FanficPage: React.FC<FanficPageProps> = ({
  lang,
  isPhone = false,
  activeStorySlug = null,
  onNavigate,
  onToggleLang,
  onBackHome,
}) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const shelfRef = useRef<HTMLDivElement | null>(null);
  const bookRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const toastTimerRef = useRef<number | null>(null);

  const [activeIdx, setActiveIdx] = useState<number | null>(() => {
    if (!activeStorySlug) return null;
    const hit = FANFIC_LIST.findIndex(
      (s, i) => storySlugForItem(s, i) === activeStorySlug
    );
    return hit >= 0 ? hit : null;
  });

  const [bookHeightPx, setBookHeightPx] = useState<number>(360);
  const [isNarrow, setIsNarrow] = useState<boolean>(
    () => isPhone || (typeof window !== 'undefined' && window.innerWidth <= 600)
  );
  const [toastMsg, setToastMsg] = useState<string>('');
  const [toastVisible, setToastVisible] = useState<boolean>(false);

  // Sync active book when route slug changes externally (browser back/forward or direct URL)
  useEffect(() => {
    if (!activeStorySlug) {
      setActiveIdx(null);
      return;
    }
    const hit = FANFIC_LIST.findIndex(
      (s, i) => storySlugForItem(s, i) === activeStorySlug
    );
    setActiveIdx(hit >= 0 ? hit : null);
  }, [activeStorySlug]);

  // Measure actual --h book height on resize so neighboring books part by the exact right offset
  useEffect(() => {
    const measure = () => {
      const compact = isPhone || window.innerWidth <= 600;
      setIsNarrow(compact);
      const vh = window.innerHeight;
      const computedH = Math.max(230, Math.min(470, vh * 0.5));
      setBookHeightPx(computedH);
    };

    measure();
    window.addEventListener('resize', measure, { passive: true });
    return () => window.removeEventListener('resize', measure);
  }, [isPhone]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setToastVisible(true);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastVisible(false);
    }, 2600);
  }, []);

  const selectBook = useCallback(
    (nextIdx: number | null, playAudio = true) => {
      if (playAudio) {
        if (nextIdx === null) {
          soundFx.playBack();
        } else {
          soundFx.playSelect();
        }
      }
      setActiveIdx(nextIdx);
      if (nextIdx === null) {
        onNavigate('gallery/fanfic');
      } else {
        const story = FANFIC_LIST[nextIdx];
        if (story) {
          onNavigate(storySlugForItem(story, nextIdx));
        }
      }
    },
    [onNavigate]
  );

  // Smoothly keep the active book centered inside the horizontal shelf
  useEffect(() => {
    if (activeIdx === null) return;
    const btn = bookRefs.current[activeIdx];
    if (btn && typeof btn.scrollIntoView === 'function') {
      btn.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [activeIdx]);

  // Keyboard navigation: Left/Right browse shelf, Escape folds book or returns to Gallery
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        if (activeIdx !== null) {
          selectBook(null);
        } else {
          soundFx.playBack();
          onNavigate('gallery');
        }
        return;
      }

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (activeIdx === null) {
          selectBook(0);
        } else if (activeIdx > 0) {
          selectBook(activeIdx - 1);
        }
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (activeIdx === null) {
          selectBook(0);
        } else if (activeIdx < FANFIC_LIST.length - 1) {
          selectBook(activeIdx + 1);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown, { capture: true });
    return () =>
      window.removeEventListener('keydown', onKeyDown, { capture: true });
  }, [activeIdx, onNavigate, selectBook]);

  const currentStory =
    activeIdx !== null ? FANFIC_LIST[activeIdx] ?? null : null;

  const activeSpineW = currentStory
    ? getBookWidth(currentStory.ch, isNarrow)
    : 54;
  const leftSpreadPx = Math.max(
    0,
    Math.round(bookHeightPx * 0.3 - activeSpineW * 0.5 + 16)
  );
  const rightSpreadPx = Math.max(
    0,
    Math.round(bookHeightPx * 0.3 + 6 - activeSpineW * 0.5 + 16)
  );

  const canGoPrev = activeIdx !== null ? activeIdx > 0 : false;
  const canGoNext =
    activeIdx !== null
      ? activeIdx < FANFIC_LIST.length - 1
      : FANFIC_LIST.length > 0;

  const breadcrumbs = useMemo(
    () => [
      {
        label: lang === 'VI' ? 'TSDT' : 'MOONSTRIDE',
        title: lang === 'VI' ? 'Quay về trang chủ' : 'Back to Home',
        onClick: onBackHome,
      },
      {
        label: lang === 'VI' ? 'TRIỂN LÃM' : 'GALLERY',
        title: lang === 'VI' ? 'Quay lại Triển lãm' : 'Back to Gallery',
        onClick: () => onNavigate('gallery'),
      },
      {
        label: 'FANFIC',
        title: 'Fanfic',
      },
    ],
    [lang, onBackHome, onNavigate]
  );

  const handleReadCurrent = () => {
    if (!currentStory) return;
    soundFx.playSelect();
    showToast(
      lang === 'VI'
        ? `> "${currentStory.t}" đang được hoàn thiện bản đọc.`
        : `> "${currentStory.t}" reading view is coming soon.`
    );
  };

  return (
    <div id="page-fanfic" ref={rootRef} className="fanfic-shelf z-20">
      {/* Subtle Moon Ambience */}
      <div className="moon" aria-hidden="true" />

      {/* Shared Site Header */}
      <SiteHeader
        breadcrumbs={breadcrumbs}
        langLabel={onToggleLang ? lang : undefined}
        langTitle={
          lang === 'VI' ? 'Switch to English' : 'Chuyển sang Tiếng Việt'
        }
        langAriaLabel={
          lang === 'VI' ? 'Switch to English' : 'Chuyển sang Tiếng Việt'
        }
        onToggleLang={onToggleLang}
      />

      {/* Top Title + Shelf Arrows */}
      <div className="top">
        <div>
          <h1>Fanfic</h1>
          <div className="hud">
            &gt; {FANFIC_LIST.length}{' '}
            {lang === 'VI' ? 'TÁC PHẨM TRÊN KỆ' : 'WORKS ON THE SHELF'}
          </div>
        </div>

        <div className="arrows">
          <button
            type="button"
            className="ar"
            disabled={!canGoPrev}
            aria-label={lang === 'VI' ? 'Cuốn trước' : 'Previous book'}
            onMouseEnter={() => {
              if (canGoPrev) soundFx.playHover();
            }}
            onClick={() => {
              if (activeIdx !== null && activeIdx > 0) {
                selectBook(activeIdx - 1);
              }
            }}
          >
            ‹
          </button>
          <button
            type="button"
            className="ar"
            disabled={!canGoNext}
            aria-label={lang === 'VI' ? 'Cuốn sau' : 'Next book'}
            onMouseEnter={() => {
              if (canGoNext) soundFx.playHover();
            }}
            onClick={() => {
              if (activeIdx === null) {
                selectBook(0);
              } else if (activeIdx < FANFIC_LIST.length - 1) {
                selectBook(activeIdx + 1);
              }
            }}
          >
            ›
          </button>
        </div>
      </div>

      {/* Interactive 3D Bookshelf Stage */}
      <div
        className="stage"
        onClick={(e) => {
          if (e.target === e.currentTarget && activeIdx !== null) {
            selectBook(null);
          }
        }}
      >
        <div
          className="shelf"
          ref={shelfRef}
          onClick={(e) => {
            if (e.target === e.currentTarget && activeIdx !== null) {
              selectBook(null);
            }
          }}
        >
          <div className="row mx-auto">
            {FANFIC_LIST.map((item, idx) => {
              const isActive = activeIdx === idx;
              const widthPx = getBookWidth(item.ch, isNarrow);
              const heightRatio = HEIGHT_RATIOS[idx % HEIGHT_RATIOS.length];
              let dxPx = 0;
              if (activeIdx !== null) {
                if (idx < activeIdx) dxPx = -leftSpreadPx;
                else if (idx > activeIdx) dxPx = rightSpreadPx;
              }

              const bookStyle = {
                '--c': item.c,
                '--w': `${widthPx}px`,
                '--k': String(heightRatio),
                '--dx': `${dxPx}px`,
              } as React.CSSProperties;

              return (
                <button
                  key={item.url || idx}
                  ref={(el) => {
                    bookRefs.current[idx] = el;
                  }}
                  type="button"
                  style={bookStyle}
                  className={`book ${isActive ? 'act' : ''}`}
                  aria-pressed={isActive}
                  aria-label={`${pad2(idx + 1)} ${item.t}`}
                  onMouseEnter={() => {
                    if (!isActive) soundFx.playHover();
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (isActive) {
                      selectBook(null);
                    } else {
                      selectBook(idx);
                    }
                  }}
                >
                  {/* Vertical Book Spine */}
                  <span className="spine">
                    <span className="tt min-h-0">{item.t}</span>
                    <span className="bt mt-auto shrink-0 pt-2">
                      <b>{pad2(idx + 1)}</b>
                      <em
                        className={item.done ? '' : 'on'}
                        aria-hidden="true"
                      />
                    </span>
                  </span>

                  {/* 3D Pulled-Out Book Cover */}
                  <span className="cover">
                    <span className="art">
                      {item.img ? (
                        <img
                          src={item.img}
                          alt={item.t}
                          decoding="async"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <svg
                          viewBox="0 0 240 400"
                          xmlns="http://www.w3.org/2000/svg"
                          aria-hidden="true"
                        >
                          <defs>
                            <linearGradient
                              id={`ff-cov-${idx}`}
                              x1="0"
                              y1="0"
                              x2="1"
                              y2="1"
                            >
                              <stop offset="0%" stopColor={item.c} />
                              <stop offset="100%" stopColor="#0e0b1c" />
                            </linearGradient>
                          </defs>
                          <rect
                            width="240"
                            height="400"
                            fill={`url(#ff-cov-${idx})`}
                          />
                        </svg>
                      )}
                      <span className="hinge" aria-hidden="true" />
                    </span>
                    <span className="pages" aria-hidden="true" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Luminous Bookshelf Ledge */}
        <div className="floor" aria-hidden="true" />
      </div>

      {/* Selected Book Info Bar */}
      <div className="info">
        {currentStory && activeIdx !== null ? (
          <>
            <span className="n">{pad2(activeIdx + 1)}</span>
            <span className="t">{currentStory.t}</span>
            <span className="m">
              {currentStory.ch}{' '}
              {lang === 'VI'
                ? 'chương'
                : currentStory.ch === 1
                ? 'chapter'
                : 'chapters'}
            </span>
            <button type="button" className="go" onClick={handleReadCurrent}>
              {lang === 'VI' ? 'ĐỌC TRUYỆN' : 'READ'}
            </button>
            <button
              type="button"
              className="back"
              onClick={() => selectBook(null)}
            >
              {lang === 'VI' ? 'ĐÓNG' : 'CLOSE'}
            </button>
          </>
        ) : (
          <span className="hud">
            &gt;{' '}
            {lang === 'VI'
              ? 'CHỌN MỘT CUỐN SÁCH TRÊN KỆ'
              : 'SELECT A BOOK ON THE SHELF'}
          </span>
        )}
      </div>

      {/* Floating Toast */}
      <div
        role="status"
        aria-live="polite"
        className="ff-toast hud"
        style={{ opacity: toastVisible ? 1 : 0 }}
      >
        {toastMsg}
      </div>
    </div>
  );
};
