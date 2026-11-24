import React, { useState, useEffect, useRef, useCallback, Suspense, lazy } from 'react';
import { SiteHeader } from './SiteHeader';
import { soundFx } from '../utils/soundFx';
import { hasWorldUnderneathContent } from '../data/worldUnderneathData';
import type { SiteLang } from '../utils/lang';

const loadWorldUnderneathPage = () => import('./WorldUnderneathPage');
const WorldUnderneathPage = lazy(() =>
  loadWorldUnderneathPage().then((m) => ({ default: m.WorldUnderneathPage }))
);

const loadWorldUnderneathReaderPage = () =>
  import('./WorldUnderneathReaderPage');
const WorldUnderneathReaderPage = lazy(() =>
  loadWorldUnderneathReaderPage().then((m) => ({
    default: m.WorldUnderneathReaderPage,
  }))
);

interface StoryPageProps {
  lang: SiteLang;
  isPhone?: boolean;
  activeSection?: 'world-underneath' | null;
  activeWuId?: string | null;
  onNavigate?: (slug: string) => void;
  onToggleLang?: () => void;
  onBackHome: () => void;
}

type StorySectionId = 'main-story' | 'world-underneath' | 'spacepedia';
type VideoClipId = 'xav' | 'raf-lite' | 'zayne' | 'sylus' | 'caleb';

interface StoryPanelConfig {
  id: StorySectionId;
  variantClass: 'is-main' | 'is-under' | 'is-space';
  title: string;
  ctaVI: string;
  ctaEN: string;
}

const STORY_BG_SRC = '/assets/aistudio/storyline_bg.webp';

const VIDEO_SOURCES: Record<VideoClipId, string> = {
  xav: 'https://res.cloudinary.com/trangsoidamtruong/video/upload/f_auto,q_auto:good/v1795426972/xav-2frames.mp4',
  'raf-lite':
    'https://res.cloudinary.com/trangsoidamtruong/video/upload/f_auto,q_auto:good/v1795425454/raf-lite.mp4',
  zayne:
    'https://res.cloudinary.com/trangsoidamtruong/video/upload/f_auto,q_auto:good/v1795425453/zayne.mp4',
  sylus:
    'https://res.cloudinary.com/trangsoidamtruong/video/upload/f_auto,q_auto:good/v1795425455/sylus.mp4',
  caleb:
    'https://res.cloudinary.com/trangsoidamtruong/video/upload/f_auto,q_auto:good/v1795425454/caleb.mp4',
};

const ZONE_PLAYLISTS: Record<StorySectionId, VideoClipId[]> = {
  'main-story': ['xav'],
  'world-underneath': ['raf-lite', 'zayne'],
  spacepedia: ['sylus', 'caleb'],
};

const ALL_VIDEO_CLIPS: VideoClipId[] = [
  'xav',
  'raf-lite',
  'zayne',
  'sylus',
  'caleb',
];

const VIDEO_PLAYBACK_RATES: Record<VideoClipId, number> = {
  xav: 1,
  'raf-lite': 0.78,
  zayne: 0.62,
  sylus: 1,
  caleb: 1,
};

const FADE_TO_BLACK_MS = 280;
const PLAYLIST_BLACK_HOLD_MS = 650;
const PRE_END_FADE_SEC = 0.36;

const STORY_PANELS: StoryPanelConfig[] = [
  {
    id: 'main-story',
    variantClass: 'is-main',
    title: 'Main Story',
    ctaVI: 'MỞ',
    ctaEN: 'OPEN',
  },
  {
    id: 'world-underneath',
    variantClass: 'is-under',
    title: 'World Underneath',
    ctaVI: 'MỞ',
    ctaEN: 'OPEN',
  },
  {
    id: 'spacepedia',
    variantClass: 'is-space',
    title: 'Spacepedia',
    ctaVI: 'MỞ',
    ctaEN: 'OPEN',
  },
];

function checkLandscapeDesktop(isPhone: boolean): boolean {
  if (isPhone || typeof window === 'undefined' || !window.matchMedia) {
    return false;
  }
  return window.matchMedia('(min-width: 900px)').matches;
}

export const StoryPage: React.FC<StoryPageProps> = ({
  lang,
  isPhone = false,
  activeSection = null,
  activeWuId = null,
  onNavigate,
  onToggleLang,
  onBackHome,
}) => {
  const isWorldUnderneathOpen = activeSection === 'world-underneath';
  const [isLandscapeDesktop, setIsLandscapeDesktop] = useState<boolean>(() =>
    checkLandscapeDesktop(isPhone)
  );
  const [activeMobileId, setActiveMobileId] =
    useState<StorySectionId>('main-story');
  const [activeZone, setActiveZone] = useState<StorySectionId>('main-story');
  const [playlistIdx, setPlaylistIdx] = useState<number>(0);
  const [readyClips, setReadyClips] = useState<Partial<Record<VideoClipId, boolean>>>({});
  const [failedClips, setFailedClips] = useState<Partial<Record<VideoClipId, boolean>>>({});
  const [isVeilBlack, setIsVeilBlack] = useState<boolean>(false);
  const [transitionLines, setTransitionLines] = useState<string[] | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const timersRef = useRef<number[]>([]);
  const toastTimerRef = useRef<number | null>(null);
  const videoRefs = useRef<Partial<Record<VideoClipId, HTMLVideoElement | null>>>({});

  // Refs for dip-to-black video transition state machine
  const activeZoneRef = useRef<StorySectionId>(activeZone);
  activeZoneRef.current = activeZone;
  const desiredZoneRef = useRef<StorySectionId>('main-story');
  const playlistIdxRef = useRef<number>(playlistIdx);
  playlistIdxRef.current = playlistIdx;

  const activePlaylist = ZONE_PLAYLISTS[activeZone];
  const activeClip: VideoClipId =
    activePlaylist[playlistIdx % activePlaylist.length] ?? 'xav';
  const activeClipRef = useRef<VideoClipId>(activeClip);
  activeClipRef.current = activeClip;

  const isVeilBlackRef = useRef<boolean>(isVeilBlack);
  isVeilBlackRef.current = isVeilBlack;
  const blackStartedAtRef = useRef<number>(0);
  const isDippingRef = useRef<boolean>(false);
  const swapTokenRef = useRef<number>(0);
  const swapTimerRef = useRef<number | null>(null);
  const revealTimerRef = useRef<number | null>(null);
  const awaitingRevealClipRef = useRef<VideoClipId | null>(null);

  // Track laptop / landscape tablet viewport (>= 900px and not phone frame)
  useEffect(() => {
    if (isPhone || typeof window === 'undefined' || !window.matchMedia) {
      setIsLandscapeDesktop(false);
      return;
    }
    const mq = window.matchMedia('(min-width: 900px)');
    const sync = () => setIsLandscapeDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, [isPhone]);

  const clearVideoTimers = useCallback(() => {
    if (swapTimerRef.current !== null) {
      window.clearTimeout(swapTimerRef.current);
      swapTimerRef.current = null;
    }
    if (revealTimerRef.current !== null) {
      window.clearTimeout(revealTimerRef.current);
      revealTimerRef.current = null;
    }
  }, []);

  const revealFromBlack = useCallback((delayMs = 50) => {
    if (revealTimerRef.current !== null) {
      window.clearTimeout(revealTimerRef.current);
    }
    revealTimerRef.current = window.setTimeout(() => {
      awaitingRevealClipRef.current = null;
      isDippingRef.current = false;
      setIsVeilBlack(false);
      revealTimerRef.current = null;
    }, delayMs);
  }, []);

  const startBlackVeil = useCallback(() => {
    if (!isVeilBlackRef.current) {
      blackStartedAtRef.current = performance.now();
      isVeilBlackRef.current = true;
      setIsVeilBlack(true);
    }
  }, []);

  const playClipFromStart = useCallback(
    (clip: VideoClipId) => {
      ALL_VIDEO_CLIPS.forEach((c) => {
        if (c === clip) return;
        const other = videoRefs.current[c];
        if (other && !other.paused) {
          other.pause();
        }
      });

      const vid = videoRefs.current[clip];
      if (!vid) {
        revealFromBlack(80);
        return;
      }

      const rate = VIDEO_PLAYBACK_RATES[clip];
      vid.defaultMuted = true;
      vid.muted = true;
      vid.playsInline = true;
      vid.setAttribute('playsinline', '');
      vid.setAttribute('webkit-playsinline', '');
      vid.defaultPlaybackRate = rate;
      vid.playbackRate = rate;
      if (vid.readyState >= 1) {
        try {
          vid.currentTime = 0;
        } catch {
          // ignore seek error before metadata ready
        }
      }

      const playPromise = vid.play();
      if (playPromise) {
        playPromise.catch(() => {});
      }

      if (vid.readyState >= 2) {
        revealFromBlack(70);
      } else {
        awaitingRevealClipRef.current = clip;
        // Failsafe: never stay black if network is slow
        revealFromBlack(1400);
      }
    },
    [revealFromBlack]
  );

  // Dip to black, switch to (targetZone, targetIdx), restart clip from 0, then fade back in
  const dipAndSwitch = useCallback(
    (targetZone: StorySectionId, targetIdx: number, blackHoldMs = 0) => {
      clearVideoTimers();
      const token = ++swapTokenRef.current;
      isDippingRef.current = true;
      startBlackVeil();

      const elapsed = performance.now() - blackStartedAtRef.current;
      const remainingFadeMs = Math.max(0, FADE_TO_BLACK_MS - elapsed);
      const waitMs = Math.max(40, remainingFadeMs + blackHoldMs);

      swapTimerRef.current = window.setTimeout(() => {
        swapTimerRef.current = null;
        if (swapTokenRef.current !== token) return;

        const targetList = ZONE_PLAYLISTS[targetZone];
        const normalizedIdx = targetIdx % targetList.length;
        const nextClip = targetList[normalizedIdx] ?? 'xav';

        activeZoneRef.current = targetZone;
        playlistIdxRef.current = normalizedIdx;
        activeClipRef.current = nextClip;

        setActiveZone(targetZone);
        setPlaylistIdx(normalizedIdx);

        playClipFromStart(nextClip);
      }, waitMs);
    },
    [clearVideoTimers, startBlackVeil, playClipFromStart]
  );

  // Initial autoplay on mount (Zone 1 expanded & autoplaying by default on both desktop and phone)
  useEffect(() => {
    if (isWorldUnderneathOpen) {
      clearVideoTimers();
      isDippingRef.current = false;
      awaitingRevealClipRef.current = null;
      setIsVeilBlack(false);
      ALL_VIDEO_CLIPS.forEach((clip) => {
        const vid = videoRefs.current[clip];
        if (vid && !vid.paused) {
          vid.pause();
        }
      });
      return;
    }

    const currentClip = activeClipRef.current;
    ALL_VIDEO_CLIPS.forEach((clip) => {
      if (clip === currentClip) return;
      const other = videoRefs.current[clip];
      if (other && !other.paused) {
        other.pause();
      }
    });

    const vid = videoRefs.current[currentClip];
    if (vid && !document.hidden) {
      const rate = VIDEO_PLAYBACK_RATES[currentClip];
      vid.defaultMuted = true;
      vid.muted = true;
      vid.playsInline = true;
      vid.setAttribute('playsinline', '');
      vid.setAttribute('webkit-playsinline', '');
      vid.defaultPlaybackRate = rate;
      vid.playbackRate = rate;
      vid.play().catch(() => {});
    }

    const handleVisibilityChange = () => {
      const activeVid = videoRefs.current[activeClipRef.current];
      if (!activeVid) return;
      if (document.hidden) {
        if (!activeVid.paused) activeVid.pause();
      } else {
        const rate = VIDEO_PLAYBACK_RATES[activeClipRef.current];
        activeVid.defaultPlaybackRate = rate;
        activeVid.playbackRate = rate;
        activeVid.play().catch(() => {});
      }
    };

    // Fallback unlock for mobile browsers that defer muted autoplay until first touch
    const handleFirstTouchUnlock = () => {
      const activeVid = videoRefs.current[activeClipRef.current];
      if (activeVid && activeVid.paused && !document.hidden) {
        activeVid.muted = true;
        activeVid.play().catch(() => {});
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pointerdown', handleFirstTouchUnlock, { passive: true });
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pointerdown', handleFirstTouchUnlock);
    };
  }, [isWorldUnderneathOpen, clearVideoTimers]);

  // Clean up timers on unmount
  const clearTransitionTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearTransitionTimers();
      clearVideoTimers();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [clearTransitionTimers, clearVideoTimers]);

  const showToast = useCallback((message: string) => {
    setToastMsg(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
      toastTimerRef.current = null;
    }, 2600);
  }, []);

  useEffect(() => {
    if (isWorldUnderneathOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (transitionLines) {
        clearTransitionTimers();
        setTransitionLines(null);
        return;
      }
      soundFx.playBack();
      onBackHome();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isWorldUnderneathOpen, transitionLines, clearTransitionTimers, onBackHome]);

  const handleActivateZone = useCallback(
    (zone: StorySectionId) => {
      if (desiredZoneRef.current === zone) return;
      desiredZoneRef.current = zone;
      dipAndSwitch(zone, 0);
    },
    [dipAndSwitch]
  );

  const handleVideoTimeUpdate = useCallback(
    (clip: VideoClipId, vid: HTMLVideoElement) => {
      if (isWorldUnderneathOpen || activeClipRef.current !== clip) return;
      if (isDippingRef.current) return;
      const dur = vid.duration;
      if (!Number.isFinite(dur) || dur <= 1) return;
      const rate = VIDEO_PLAYBACK_RATES[clip] || 1;
      const remainingRealSec = (dur - vid.currentTime) / rate;
      if (remainingRealSec <= PRE_END_FADE_SEC) {
        // Begin fading to black right before the clip finishes
        isDippingRef.current = true;
        startBlackVeil();
      }
    },
    [isWorldUnderneathOpen, startBlackVeil]
  );

  const handleVideoEnded = useCallback(
    (clip: VideoClipId) => {
      if (isWorldUnderneathOpen || activeClipRef.current !== clip) return;
      const zone = desiredZoneRef.current;
      const playlist = ZONE_PLAYLISTS[zone];
      const isSameZone = zone === activeZoneRef.current;
      const nextIdx = isSameZone
        ? (playlistIdxRef.current + 1) % playlist.length
        : 0;
      const blackHoldMs =
        isSameZone && playlist.length > 1 ? PLAYLIST_BLACK_HOLD_MS : 0;
      dipAndSwitch(zone, nextIdx, blackHoldMs);
    },
    [isWorldUnderneathOpen, dipAndSwitch]
  );

  const handlePanelClick = (panelId: StorySectionId) => {
    if (isLandscapeDesktop) {
      if (desiredZoneRef.current !== panelId) {
        soundFx.playSelect();
        handleActivateZone(panelId);
      }
      return;
    }
    if (activeMobileId !== panelId) {
      soundFx.playSelect();
      setActiveMobileId(panelId);
    }
    if (desiredZoneRef.current !== panelId) {
      handleActivateZone(panelId);
    } else {
      const activeVid = videoRefs.current[activeClipRef.current];
      if (activeVid && activeVid.paused) {
        activeVid.muted = true;
        activeVid.play().catch(() => {});
      }
    }
  };

  const handleOpenSection = (
    e: React.MouseEvent,
    panel: StoryPanelConfig
  ) => {
    e.preventDefault();
    e.stopPropagation();
    soundFx.playSelect();
    clearTransitionTimers();

    if (panel.id === 'world-underneath') {
      loadWorldUnderneathPage();
      if (onNavigate) {
        onNavigate('story/world-underneath');
      }
      return;
    }

    const upper = panel.title.toUpperCase();
    const lines =
      lang === 'VI'
        ? [
            `ĐANG MỞ ${upper}...`,
            'TẢI DỮ LIỆU CỐT TRUYỆN [HOÀN TẤT]',
            'ĐỒNG BỘ GÓC NHÌN [HOÀN TẤT]',
          ]
        : [
            `OPENING ${upper}...`,
            'LOADING STORYLINE DATA [DONE]',
            'SYNCING PERSPECTIVE [DONE]',
          ];

    setTransitionLines([]);

    lines.forEach((line, idx) => {
      const tid = window.setTimeout(() => {
        setTransitionLines((prev) => (prev ? [...prev, line] : [line]));
      }, idx * 280);
      timersRef.current.push(tid);
    });

    const endId = window.setTimeout(() => {
      setTransitionLines(null);
      showToast(
        lang === 'VI'
          ? `Mục ${panel.title} đang được hoàn thiện nội dung.`
          : `${panel.title} content is coming soon.`
      );
    }, 1300);
    timersRef.current.push(endId);
  };

  const getPreloadMode = (clip: VideoClipId): 'auto' | 'metadata' => {
    // Always prioritize the currently active clip and its zone partner
    if (clip === activeClip) {
      return 'auto';
    }
    if (clip === 'zayne' && activeZone === 'world-underneath') {
      return 'auto';
    }
    if (clip === 'caleb' && activeZone === 'spacepedia') {
      return 'auto';
    }
    // Warm up other zone lead clips only after initial xav clip is ready
    if (readyClips.xav && (clip === 'raf-lite' || clip === 'sylus')) {
      return 'auto';
    }
    return 'metadata';
  };

  if (isWorldUnderneathOpen) {
    const isWuReaderOpen =
      Boolean(activeWuId) && hasWorldUnderneathContent(activeWuId);

    return (
      <div className="relative z-20 h-full w-full overflow-hidden bg-[var(--void)]">
        <Suspense fallback={<div className="h-full w-full bg-[var(--void)]" />}>
          {isWuReaderOpen && activeWuId ? (
            <WorldUnderneathReaderPage
              entryId={activeWuId}
              lang={lang}
              isPhone={isPhone}
              onToggleLang={onToggleLang}
              onBackHome={onBackHome}
              onBackToStory={() => {
                if (onNavigate) {
                  onNavigate('story');
                } else {
                  onBackHome();
                }
              }}
              onBackToWorldUnderneath={() => {
                if (onNavigate) {
                  onNavigate('story/world-underneath');
                } else {
                  onBackHome();
                }
              }}
            />
          ) : (
            <WorldUnderneathPage
              lang={lang}
              isPhone={isPhone}
              activeWuId={activeWuId}
              onNavigate={onNavigate}
              onToggleLang={onToggleLang}
              onBackHome={onBackHome}
              onPrefetchReader={() => {
                loadWorldUnderneathReaderPage();
              }}
              onBackToStory={() => {
                if (onNavigate) {
                  onNavigate('story');
                } else {
                  onBackHome();
                }
              }}
            />
          )}
        </Suspense>
      </div>
    );
  }

  return (
    <div
      id="page-story"
      className={`story-page-root has-video ${isPhone ? 'is-phone' : ''}`}
    >
      <SiteHeader
        breadcrumbs={[
          {
            label: lang === 'VI' ? 'TSDT' : 'MOONSTRIDE',
            onClick: onBackHome,
            title: lang === 'VI' ? 'Quay về trang chủ' : 'Back to home',
          },
          {
            label: lang === 'VI' ? 'CỐT TRUYỆN' : 'STORYLINE',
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

      <main id="story-hub" className="story-hub">
        {/* Unified full-hub video stage (zone-controlled on desktop/landscape tablet; sequential loop on phone) */}
        <div className="story-video-stage" aria-hidden="true">
          <img
            src={STORY_BG_SRC}
            alt=""
            className="story-video-fallback"
            referrerPolicy="no-referrer"
            draggable={false}
          />
          {ALL_VIDEO_CLIPS.map((clip) => {
            if (failedClips[clip]) return null;
            const isActive = activeClip === clip;
            const isVisible = isActive && Boolean(readyClips[clip]);

            return (
              <video
                key={clip}
                ref={(el) => {
                  videoRefs.current[clip] = el;
                  if (el) {
                    const rate = VIDEO_PLAYBACK_RATES[clip];
                    el.defaultPlaybackRate = rate;
                    el.playbackRate = rate;
                    el.setAttribute('playsinline', '');
                    el.setAttribute('webkit-playsinline', '');
                  }
                }}
                src={VIDEO_SOURCES[clip]}
                className={`story-video-el is-clip-${clip} ${
                  isVisible ? 'is-active' : ''
                }`}
                muted
                playsInline
                autoPlay={isActive}
                preload={getPreloadMode(clip)}
                onLoadedData={(e) => {
                  const rate = VIDEO_PLAYBACK_RATES[clip];
                  e.currentTarget.defaultPlaybackRate = rate;
                  e.currentTarget.playbackRate = rate;
                  setReadyClips((prev) =>
                    prev[clip] ? prev : { ...prev, [clip]: true }
                  );
                  if (activeClipRef.current === clip) {
                    videoRefs.current[clip]?.play().catch(() => {});
                  }
                  if (awaitingRevealClipRef.current === clip) {
                    revealFromBlack(60);
                  }
                }}
                onCanPlay={(e) => {
                  const rate = VIDEO_PLAYBACK_RATES[clip];
                  e.currentTarget.defaultPlaybackRate = rate;
                  e.currentTarget.playbackRate = rate;
                  setReadyClips((prev) =>
                    prev[clip] ? prev : { ...prev, [clip]: true }
                  );
                  if (activeClipRef.current === clip) {
                    videoRefs.current[clip]?.play().catch(() => {});
                  }
                  if (awaitingRevealClipRef.current === clip) {
                    revealFromBlack(60);
                  }
                }}
                onPlaying={(e) => {
                  const rate = VIDEO_PLAYBACK_RATES[clip];
                  if (e.currentTarget.playbackRate !== rate) {
                    e.currentTarget.playbackRate = rate;
                  }
                  setReadyClips((prev) =>
                    prev[clip] ? prev : { ...prev, [clip]: true }
                  );
                  if (awaitingRevealClipRef.current === clip) {
                    revealFromBlack(60);
                  }
                }}
                onTimeUpdate={(e) =>
                  handleVideoTimeUpdate(clip, e.currentTarget)
                }
                onEnded={() => handleVideoEnded(clip)}
                onError={() => {
                  setFailedClips((prev) => ({ ...prev, [clip]: true }));
                  if (awaitingRevealClipRef.current === clip) {
                    revealFromBlack(60);
                  }
                  if (activeClipRef.current === clip) {
                    const playlist = ZONE_PLAYLISTS[activeZoneRef.current];
                    if (playlist.length > 1) {
                      dipAndSwitch(
                        activeZoneRef.current,
                        (playlistIdxRef.current + 1) % playlist.length
                      );
                    }
                  }
                }}
              />
            );
          })}
          <div
            className={`story-video-veil ${isVeilBlack ? 'is-black' : ''}`}
          />
        </div>

        {STORY_PANELS.map((panel) => {
          const isOpen = isLandscapeDesktop
            ? activeZone === panel.id
            : activeMobileId === panel.id;

          return (
            <section
              key={panel.id}
              className={`story-pn ${panel.variantClass} story-tick ${
                isOpen ? 'is-open' : ''
              }`}
              onMouseEnter={() => {
                if (panel.id === 'world-underneath') {
                  loadWorldUnderneathPage();
                }
                if (isLandscapeDesktop) {
                  soundFx.playHover();
                  handleActivateZone(panel.id);
                }
              }}
              onFocus={() => {
                if (isLandscapeDesktop) {
                  handleActivateZone(panel.id);
                }
              }}
              onClick={() => handlePanelClick(panel.id)}
            >

              <h2 className="story-h2">{panel.title}</h2>

              <div className="story-ds">
                <button
                  type="button"
                  className="story-go"
                  onMouseEnter={() => soundFx.playHover()}
                  onClick={(e) => handleOpenSection(e, panel)}
                >
                  {lang === 'VI' ? panel.ctaVI : panel.ctaEN}
                </button>
              </div>
            </section>
          );
        })}
      </main>

      {transitionLines !== null && (
        <div className="story-go-overlay" role="status" aria-live="polite">
          {transitionLines.map((line, i) => (
            <div key={i}>{line}</div>
          ))}
        </div>
      )}

      {toastMsg && (
        <div className="story-toast" role="status" aria-live="polite">
          {toastMsg}
        </div>
      )}
    </div>
  );
};
