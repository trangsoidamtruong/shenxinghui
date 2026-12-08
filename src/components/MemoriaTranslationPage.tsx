import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { ArrowUp, Menu } from 'lucide-react';
import { SiteHeader } from './SiteHeader';
import { MEMORIA_CARDS } from '../memoria/data/cards';
import { optimizeCloudinaryImage } from '../utils/media';
import '../styles/memoriaDich.css';

export const MEDIA_BASE = 'https://res.cloudinary.com/trangsoidamtruong/image/upload';

export interface MemoriaMapNode {
  id: string;
  title: string;
  titleEn?: string;
  next?: string[];
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  kind?: 'start' | 'normal';
  hasBg?: boolean;
  translated?: boolean;
  end?: boolean;
}

export interface MemoriaChapterContent {
  title: string;
  titleEn?: string;
  lines: Array<[string, string, string]>;
}

export interface MemoriaTranslationData {
  id: string;
  title: string;
  titleEn?: string;
  stars?: number;
  accent?: string;
  bgImage?: string;
  poster?: string;
  youtube?: string;
  totalChapters?: number;
  nodes: MemoriaMapNode[];
  chapters: Record<string, MemoriaChapterContent>;
}

interface MemoriaTranslationPageProps {
  lang: 'VI' | 'EN' | 'SCN';
  cardId: number;
  onNavigate: (slug: string) => void;
  onToggleLang?: () => void;
  onBackHome: () => void;
}

function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

export function resolveMediaUrl(path?: string, fallback = ''): string {
  const clean = (path || '').trim();
  if (!clean) return optimizeCloudinaryImage(fallback, 1280);
  if (/^https?:\/\//i.test(clean) || clean.startsWith('/')) {
    return optimizeCloudinaryImage(clean, 1280);
  }
  return optimizeCloudinaryImage(
    `${MEDIA_BASE.replace(/\/+$/, '')}/${clean.replace(/^\/+/, '')}`,
    1280
  );
}

function extractYoutubeId(input?: string): string | null {
  const raw = (input || '').trim();
  if (!raw) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(raw)) return raw;
  const match = raw.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  return match ? match[1] : null;
}

interface ComputedNode extends MemoriaMapNode {
  x: number;
  y: number;
  w: number;
  h: number;
}

function buildStoryMapGeometry(nodes: MemoriaMapNode[]): {
  computedNodes: ComputedNode[];
  svgPaths: string[];
  svgDots: Array<{ cx: number; cy: number }>;
  mapHeight: number;
} {
  const computedNodes: ComputedNode[] = nodes.map((n, idx) => {
    const isStart = n.kind === 'start' || n.id === 'start';
    const w = n.w ?? (n.hasBg ? 200 : n.end && idx === nodes.length - 1 ? 210 : 150);
    const h = n.h ?? (isStart ? 30 : n.hasBg ? 64 : 34);
    const x = n.x ?? Math.round((300 - w) / 2);
    const y = n.y ?? idx * 64;
    return { ...n, x, y, w, h };
  });

  const byId = new Map<string, ComputedNode>();
  computedNodes.forEach((n) => byId.set(n.id, n));

  const svgPaths: string[] = [];
  const dotKeySet = new Set<string>();
  const svgDots: Array<{ cx: number; cy: number }> = [];

  const addDot = (cx: number, cy: number) => {
    const key = `${Math.round(cx)}:${Math.round(cy)}`;
    if (!dotKeySet.has(key)) {
      dotKeySet.add(key);
      svgDots.push({ cx, cy });
    }
  };

  computedNodes.forEach((u) => {
    const nextIds = u.next || [];
    nextIds.forEach((targetId) => {
      const v = byId.get(targetId);
      if (!v) return;
      const ux = u.x + u.w / 2;
      const uy = u.y + u.h;
      const vx = v.x + v.w / 2;
      const vy = v.y;

      addDot(ux, uy);
      addDot(vx, vy);

      if (Math.abs(ux - vx) < 1) {
        svgPaths.push(`M${ux} ${uy}V${vy}`);
      } else {
        const midY = Math.round(uy + (vy - uy) / 2);
        const r = Math.min(10, Math.abs(vx - ux) / 2, Math.abs(vy - uy) / 2);
        const dir = vx > ux ? 1 : -1;
        svgPaths.push(
          `M${ux} ${uy}V${midY - r}Q${ux} ${midY} ${ux + dir * r} ${midY}H${
            vx - dir * r
          }Q${vx} ${midY} ${vx} ${midY + r}V${vy}`
        );
      }
    });
  });

  const maxBottom = computedNodes.reduce(
    (acc, n) => Math.max(acc, n.y + n.h + 16),
    590
  );

  return {
    computedNodes,
    svgPaths,
    svgDots,
    mapHeight: Math.max(590, maxBottom),
  };
}

export const MemoriaTranslationPage: React.FC<MemoriaTranslationPageProps> = ({
  lang,
  cardId,
  onNavigate,
  onToggleLang,
  onBackHome,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const cardKey = `mem_${pad2(cardId)}`;
  const storageKey = `moonstride_memoria_read_${cardKey}`;

  const [data, setData] = useState<MemoriaTranslationData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<boolean>(false);

  const [currentChapterId, setCurrentChapterId] = useState<string>('ep1');
  const [visited, setVisited] = useState<Record<string, boolean>>({ ep1: true });
  const [fontSize, setFontSize] = useState<number>(17);
  const [mapOpen, setMapOpen] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [posterUseFallback, setPosterUseFallback] = useState<boolean>(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          setVisited(parsed as Record<string, boolean>);
          return;
        }
      }
    } catch {
    }
    setVisited({ ep1: true });
  }, [storageKey]);

  const markVisited = useCallback(
    (chapId: string) => {
      setVisited((prev) => {
        const next = { ...prev, [chapId]: true };
        try {
          window.localStorage.setItem(storageKey, JSON.stringify(next));
        } catch {
        }
        return next;
      });
    },
    [storageKey]
  );

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadError(false);
    setIsPlaying(false);
    setMapOpen(false);
    setPosterUseFallback(false);

    fetch(`/data/memoria/${cardKey}.json`)
      .then((res) => {
        if (!res.ok) throw new Error('Not found');
        return res.json() as Promise<MemoriaTranslationData>;
      })
      .then((json) => {
        if (cancelled) return;
        setData(json);
        const firstTranslated =
          json.nodes.find((n) => n.translated && json.chapters[n.id])?.id ||
          Object.keys(json.chapters)[0] ||
          'ep1';
        setCurrentChapterId(firstTranslated);
        markVisited(firstTranslated);
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError(true);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [cardKey, markVisited]);

  const [lastParentId, setLastParentId] = useState<string | null>(null);

  const translatedOrder = useMemo(() => {
    if (!data) return [];
    const fromNodes = data.nodes
      .filter((n) => n.translated && data.chapters[n.id])
      .map((n) => n.id);
    return fromNodes.length > 0 ? fromNodes : Object.keys(data.chapters);
  }, [data]);

  const totalChapters = useMemo(() => {
    if (!data) return 8;
    if (typeof data.totalChapters === 'number' && data.totalChapters > 0) {
      return data.totalChapters;
    }
    return data.nodes.filter((n) => n.kind !== 'start' && n.id !== 'start').length || 8;
  }, [data]);

  const currentIdx = Math.max(0, translatedOrder.indexOf(currentChapterId));
  const currentChapter = data?.chapters[currentChapterId] ?? null;

  const currentNode = useMemo(
    () => data?.nodes.find((n) => n.id === currentChapterId) ?? null,
    [data, currentChapterId]
  );

  const nextNodes = useMemo(() => {
    if (!data || !currentNode || !Array.isArray(currentNode.next)) return [];
    return currentNode.next
      .map((nextId) => data.nodes.find((n) => n.id === nextId))
      .filter((n): n is MemoriaMapNode =>
        Boolean(n && n.translated && data.chapters[n.id])
      );
  }, [data, currentNode]);

  const prevNode = useMemo(() => {
    if (!data) return null;
    const parents = data.nodes.filter(
      (n) =>
        n.kind !== 'start' &&
        n.id !== 'start' &&
        n.translated &&
        Boolean(data.chapters[n.id]) &&
        Array.isArray(n.next) &&
        n.next.includes(currentChapterId)
    );
    if (parents.length === 0) return null;
    if (parents.length === 1) return parents[0];
    const fromLast = parents.find((p) => p.id === lastParentId);
    return fromLast || parents[0];
  }, [data, currentChapterId, lastParentId]);

  const goToChapter = useCallback(
    (chapId: string) => {
      if (!data || !data.chapters[chapId]) return;
      setLastParentId(currentChapterId);
      setCurrentChapterId(chapId);
      markVisited(chapId);
      setIsPlaying(false);
      setMapOpen(false);
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTop = 0;
      }
    },
    [data, currentChapterId, markVisited]
  );

  const handleScrollToTop = useCallback(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('input, textarea, select')) return;

      if (e.key === 'Escape') {
        e.stopPropagation();
        if (mapOpen) {
          setMapOpen(false);
        } else {
          onNavigate(`dating/falling-for-you/memoria/mem${cardId}`);
        }
        return;
      }

      if (
        e.key.toLowerCase() === 'm' &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey
      ) {
        e.preventDefault();
        setMapOpen((prev) => !prev);
        return;
      }

      if (e.key === 'ArrowLeft' && prevNode) {
        e.preventDefault();
        goToChapter(prevNode.id);
      } else if (e.key === 'ArrowRight' && nextNodes.length === 1) {
        e.preventDefault();
        goToChapter(nextNodes[0].id);
      }
    };

    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [mapOpen, prevNode, nextNodes, goToChapter, onNavigate, cardId]);

  const { computedNodes, svgPaths, svgDots, mapHeight } = useMemo(() => {
    if (!data) {
      return {
        computedNodes: [],
        svgPaths: [],
        svgDots: [],
        mapHeight: 590,
      };
    }
    return buildStoryMapGeometry(data.nodes);
  }, [data]);

  const cardDisplayTitle = useMemo(() => {
    if (!data) return `MEM_${pad2(cardId)}`;
    return lang !== 'VI' && data.titleEn ? data.titleEn : data.title;
  }, [data, lang, cardId]);

  const breadcrumbs = useMemo(
    () => [
      {
        label: lang === 'VI' ? 'TSDT' : 'MOONSTRIDE',
        title: lang === 'VI' ? 'Quay về trang chủ' : 'Back to Home',
        onClick: onBackHome,
      },
      {
        label: lang === 'VI' ? 'HẸN HÒ' : 'DATING',
        title: lang === 'VI' ? 'Quay lại Hẹn hò' : 'Back to Dating',
        onClick: () => onNavigate('dating/falling-for-you'),
      },
      {
        label: lang === 'VI' ? 'TƯ NIỆM' : 'MEMORIA',
        title: lang === 'VI' ? 'Quay lại Tư Niệm' : 'Back to Memoria',
        onClick: () => onNavigate(`dating/falling-for-you/memoria/mem${cardId}`),
      },
      {
        label: cardDisplayTitle.toUpperCase(),
        title: cardDisplayTitle,
      },
    ],
    [lang, onBackHome, onNavigate, cardId, cardDisplayTitle]
  );

  const cardMeta = useMemo(
    () => MEMORIA_CARDS.find((c) => c.id === cardId),
    [cardId]
  );
  const bgImageUrl = resolveMediaUrl(
    data?.bgImage,
    'https://res.cloudinary.com/trangsoidamtruong/image/upload/f_auto,q_auto,w_900/v1793886550/bound-by-starlight.webp'
  );
  const youtubeId = extractYoutubeId(data?.youtube);
  const youtubeThumbUrl = youtubeId
    ? `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`
    : bgImageUrl;
  const primaryPosterUrl = resolveMediaUrl(data?.poster, youtubeThumbUrl);
  const activePosterUrl = posterUseFallback
    ? youtubeThumbUrl || bgImageUrl
    : primaryPosterUrl;
  const cardVideoSrc = !youtubeId && cardMeta?.src ? cardMeta.src : '';
  const progressPct =
    currentNode?.end || nextNodes.length === 0
      ? 100
      : Math.min(
          100,
          Math.round(((currentIdx + 1) / Math.max(1, totalChapters)) * 100)
        );

  return (
    <div
      id={`view-memoria-dich-${pad2(cardId)}`}
      className={`memoria-dich-page${mapOpen ? ' map-open' : ''}`}
      style={
        {
          '--accent': data?.accent || '#9d7bff',
          '--fs': `${fontSize}px`,
        } as React.CSSProperties
      }
    >
      <div className="md-bg-stage" aria-hidden="true">
        {bgImageUrl && (
          <img
            src={bgImageUrl}
            alt=""
            loading="lazy"
            decoding="async"
            className="md-bg-img"
          />
        )}
        <div className="md-bg-tint" />
        <div className="md-bg-scan" />
      </div>

      <SiteHeader
        breadcrumbs={breadcrumbs}
        langLabel={lang}
        langTitle={lang === 'VI' ? 'Switch to English' : 'Chuyển sang Tiếng Việt'}
        langAriaLabel={lang === 'VI' ? 'Switch to English' : 'Chuyển sang Tiếng Việt'}
        onToggleLang={onToggleLang}
      />

      <div className="progress" aria-hidden="true">
        <i id="md-bar" style={{ width: `${progressPct}%` }} />
      </div>

      <div ref={scrollContainerRef} className="md-scroll">
        {loading ? (
          <div className="head">
            <div className="chap">&gt; ĐANG TẢI BẢN DỊCH...</div>
          </div>
        ) : loadError || !data ? (
          <div className="head">
            <h1>Chưa tìm thấy dữ liệu bản dịch ({cardKey}.json)</h1>
            <div style={{ marginTop: 16 }}>
              <button
                type="button"
                className="btn"
                onClick={() =>
                  onNavigate(`dating/falling-for-you/memoria/mem${cardId}`)
                }
              >
                &lt; {lang === 'VI' ? 'QUAY LẠI TƯ NIỆM' : 'BACK TO MEMORIA'}
              </button>
            </div>
          </div>
        ) : (
          <>
            <section className="head">
              <div className="head-row">
                <div>
                  <h1>{cardDisplayTitle}</h1>
                </div>
                <div className="tools">
                  <button
                    type="button"
                    className={`btn icon-btn${mapOpen ? ' on' : ''}`}
                    id="md-mapBtn"
                    aria-expanded={mapOpen}
                    aria-controls="md-drawer"
                    aria-label={lang === 'VI' ? 'Mục lục' : 'Story map'}
                    title={lang === 'VI' ? 'Mục lục' : 'Story map'}
                    onClick={() => setMapOpen((prev) => !prev)}
                  >
                    <Menu size={16} aria-hidden="true" />
                  </button>
                  <div className="group">
                    <button
                      type="button"
                      className="btn"
                      id="md-fMinus"
                      aria-label={lang === 'VI' ? 'Giảm cỡ chữ' : 'Decrease font size'}
                      onClick={() => setFontSize((fs) => Math.max(14, fs - 1))}
                    >
                      A-
                    </button>
                    <button
                      type="button"
                      className="btn"
                      id="md-fPlus"
                      aria-label={lang === 'VI' ? 'Tăng cỡ chữ' : 'Increase font size'}
                      onClick={() => setFontSize((fs) => Math.min(24, fs + 1))}
                    >
                      A+
                    </button>
                  </div>
                </div>
              </div>
            </section>

            <main className="main">
              <div className="video-col">
                <div className="halo" />
                <div
                  className={`frame${isPlaying && youtubeId ? ' playing' : ''}${!youtubeId ? ' image-only' : ''}`}
                  id="md-frame"
                >
                  <div className="poster">
                    {cardVideoSrc ? (
                      <video
                        src={cardVideoSrc}
                        poster={activePosterUrl}
                        muted
                        loop
                        playsInline
                        autoPlay
                        preload="auto"
                        crossOrigin="anonymous"
                      />
                    ) : (
                      activePosterUrl && (
                        <img
                          src={activePosterUrl}
                          alt={cardDisplayTitle}
                          loading="lazy"
                          decoding="async"
                          onError={() => {
                            if (!posterUseFallback && bgImageUrl) {
                              setPosterUseFallback(true);
                            }
                          }}
                        />
                      )
                    )}
                  </div>
                  {youtubeId && (
                    <>
                      <div className="play-wrap">
                        <button
                          type="button"
                          className="play"
                          id="md-playBtn"
                          aria-label={lang === 'VI' ? 'Phát video' : 'Play video'}
                          onClick={() => setIsPlaying(true)}
                        >
                          <svg
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="#f1edff"
                            aria-hidden="true"
                          >
                            <path d="M8 5l12 7-12 7z" />
                          </svg>
                        </button>
                        <div className="play-hint">
                          {lang === 'VI' ? 'BẤM ĐỂ TẢI VIDEO' : 'CLICK TO LOAD VIDEO'}
                        </div>
                      </div>

                      <div className="player has-iframe">
                        {isPlaying && (
                          <iframe
                            src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0&playsinline=1`}
                            title={cardDisplayTitle}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          />
                        )}
                      </div>
                    </>
                  )}

                  <div className="scan" />
                  {youtubeId && (
                    <div className="hud tl">
                      <i>●</i> REC
                    </div>
                  )}
                  <div className="corner a" />
                  <div className="corner b" />
                  <div className="corner c" />
                  <div className="corner d" />
                </div>
              </div>

              <div className="text-col">
                <div className="text-head">
                  <div className="chap" id="md-chapTitle">
                    {lang !== 'VI' && currentChapter?.titleEn
                      ? currentChapter.titleEn
                      : currentChapter?.title || currentChapterId.toUpperCase()}
                  </div>
                </div>

                <div className="lines" id="md-lines">
                  {(currentChapter?.lines || []).map(([who, vi, en], idx) => {
                    const rawWho = (who || '').trim();
                    const upperWho = rawWho.toUpperCase();
                    const lineText = lang === 'VI' ? vi : en || vi;

                    if (!rawWho) {
                      const isNote = lineText.trim().startsWith('(*');
                      return (
                        <div
                          key={idx}
                          className={`line ${isNote ? 'note' : 'narr'}`}
                        >
                          <div className="say">{lineText}</div>
                        </div>
                      );
                    }

                    const isXavier =
                      upperWho === 'XAVIER' || upperWho === 'THẨM TINH HỒI';
                    const isPlayer =
                      upperWho === 'TÔI' ||
                      upperWho === 'TA' ||
                      upperWho === 'BẠN' ||
                      upperWho === 'MC' ||
                      upperWho === 'YOU' ||
                      upperWho === 'ME';

                    let speakerLabel = rawWho.toUpperCase();
                    if (lang !== 'VI') {
                      if (upperWho === 'TÔI' || upperWho === 'TA') speakerLabel = 'ME';
                      else if (upperWho === 'THẨM TINH HỒI') speakerLabel = 'XAVIER';
                      else if (upperWho === 'BẠN') speakerLabel = 'YOU';
                      else if (upperWho === 'CHÀNG TRAI') speakerLabel = 'YOUNG MAN';
                      else if (upperWho === 'CHÚ CỪU NHỎ') speakerLabel = 'LITTLE LAMB';
                      else if (upperWho === 'NGƯỜI ĐÀN ÔNG') speakerLabel = 'MAN';
                      else if (upperWho === 'CÔN ĐỒ ĐƯỜNG PHỐ') speakerLabel = 'STREET THUG';
                      else if (upperWho === 'ĐỒNG NGHIỆP A') speakerLabel = 'COLLEAGUE A';
                      else if (upperWho === 'TRỢ LÝ AI') speakerLabel = 'AI ASSISTANT';
                      else if (upperWho === 'LOA PHÁT THANH TÀU ĐIỆN') speakerLabel = 'TRAIN PA';
                      else if (upperWho === 'CÔ BÉ') speakerLabel = 'LITTLE GIRL';
                      else if (upperWho === 'CẬU BÉ') speakerLabel = 'LITTLE BOY';
                      else if (upperWho === 'NHÂN VIÊN') speakerLabel = 'STAFF';
                      else if (upperWho === 'HỆ THỐNG') speakerLabel = 'SYSTEM';
                      else if (upperWho === 'LÕI MÁY PHỎNG SINH') speakerLabel = 'BIONIC CORE';
                      else if (upperWho === 'CỘNG SỰ CỦA TÔI') speakerLabel = 'MY PARTNER';
                      else if (upperWho === 'MÁY BÁN NƯỚC') speakerLabel = 'VENDING MACHINE';
                      else if (upperWho === 'NGƯỜI ĐÀN ÔNG KHẢ NGHI') speakerLabel = 'SUSPICIOUS MAN';
                      else if (upperWho === 'NGƯỜI QUA ĐƯỜNG') speakerLabel = 'PASSERBY';
                      else if (upperWho === 'NGƯỜI QUA ĐƯỜNG KHÁC') speakerLabel = 'ANOTHER PASSERBY';
                      else if (upperWho === 'THÀNH VIÊN NOCT A') speakerLabel = 'NOCT MEMBER A';
                      else if (upperWho === 'THÀNH VIÊN NOCT B') speakerLabel = 'NOCT MEMBER B';
                      else if (upperWho === 'THÀNH VIÊN NOCT') speakerLabel = 'NOCT MEMBER';
                      else if (upperWho === 'THANG MÁY') speakerLabel = 'ELEVATOR';
                      else if (upperWho === 'HẦU NỮ TRẺ') speakerLabel = 'YOUNG MAID';
                      else if (upperWho === 'HẦU NỮ LỚN TUỔI') speakerLabel = 'ELDER MAID';
                      else if (upperWho === 'HẦU GÁI') speakerLabel = 'MAID';
                      else if (upperWho === 'THÀNH VIÊN GIA TỘC PHISSE') speakerLabel = 'PHISSE CLAN MEMBER';
                      else if (upperWho === 'THÀNH VIÊN GIA TỘC LAYLET') speakerLabel = 'LAYLET CLAN MEMBER';
                      else if (upperWho === 'THÀNH VIÊN GIA TỘC LAYLET 1') speakerLabel = 'LAYLET CLAN MEMBER 1';
                      else if (upperWho === 'THÀNH VIÊN GIA TỘC LAYLET 2') speakerLabel = 'LAYLET CLAN MEMBER 2';
                      else if (upperWho === 'THÀNH VIÊN GIA TỘC LAYLET & THÀNH VIÊN GIA TỘC PHISSE') speakerLabel = 'LAYLET & PHISSE CLAN MEMBERS';
                      else if (upperWho === 'NGƯỜI PHỤ TRÁCH TRƯỜNG ĐUA') speakerLabel = 'RACECOURSE MANAGER';
                      else if (upperWho === 'GIẢNG VIÊN CẮM HOA') speakerLabel = 'FLORAL INSTRUCTOR';
                      else if (upperWho === 'CHỦ HIỆU SÁCH') speakerLabel = 'BOOKSHOP OWNER';
                      else if (upperWho === 'NGƯỜI THUYẾT MINH') speakerLabel = 'DOCENT';
                      else if (upperWho === 'VỊ DU HIỆP ĐẾN XEM NÁO NHIỆT') speakerLabel = 'CURIOUS WANDERER';
                      else if (upperWho === 'NỮ ĐẠO SĨ TRẦM TĨNH') speakerLabel = 'CALM TAOIST PRIESTESS';
                      else if (upperWho === 'KHÁN GIẢ HIẾU SỰ') speakerLabel = 'EAGER SPECTATOR';
                      else if (upperWho === 'TIỂU THIẾU GIA HOẠT BÁT') speakerLabel = 'LIVELY YOUNG MASTER';
                      else if (upperWho === 'THIẾU NỮ DÕI THEO ĐẾN XUẤT THẦN') speakerLabel = 'ENTRANCED MAIDEN';
                      else if (upperWho === 'CHỦ QUÁN') speakerLabel = 'SHOPKEEPER';
                      else if (upperWho === 'KIẾM KHÁCH VEN ĐƯỜNG') speakerLabel = 'ROADSIDE SWORDSMAN';
                      else if (upperWho === 'LÃO GIẢ') speakerLabel = 'ELDER';
                      else if (upperWho === 'THIẾU NỮ ĐƯỢC CỨU') speakerLabel = 'RESCUED MAIDEN';
                      else if (upperWho === 'CHƯỞNG QUỸ TÚY NGUYỆT LÂU') speakerLabel = 'PAVILION MANAGER';
                      else if (upperWho === 'HIỆP KHÁCH NHIỆT TÌNH') speakerLabel = 'ENTHUSIASTIC HERO';
                      else if (upperWho === 'NỮ HIỆP THẲNG THẮN') speakerLabel = 'FORTHRIGHT HEROINE';
                      else if (upperWho === 'TRƯỞNG LÃO HÒA ÁI') speakerLabel = 'AMIABLE ELDER';
                      else if (upperWho === 'ĐẠI PHU') speakerLabel = 'PHYSICIAN';
                      else if (upperWho === 'NGƯỜI VÂY XEM') speakerLabel = 'ONLOOKER';
                      else if (upperWho === 'ĐỆ TỬ LÃM TINH MÔN') speakerLabel = 'SECT DISCIPLE';
                      else if (upperWho === 'CHỦ NHÀ') speakerLabel = 'LANDLADY';
                      else if (upperWho === 'HÀNG XÓM 1') speakerLabel = 'NEIGHBOR 1';
                      else if (upperWho === 'HÀNG XÓM 2') speakerLabel = 'NEIGHBOR 2';
                      else if (upperWho === 'HÀNG XÓM 3') speakerLabel = 'NEIGHBOR 3';
                      else if (upperWho === 'HÀNG XÓM 4') speakerLabel = 'NEIGHBOR 4';
                      else if (upperWho === 'LÍNH GÁC 1') speakerLabel = 'GUARD 1';
                      else if (upperWho === 'LÍNH GÁC 2') speakerLabel = 'GUARD 2';
                      else if (upperWho === 'NỮ QUAN') speakerLabel = 'LADY-IN-WAITING';
                      else if (upperWho === 'CHỦ CỬA HÀNG' || upperWho === 'CHỦ TIỆM') speakerLabel = 'SHOPKEEPER';
                      else if (upperWho === 'ĐẠI NƯƠNG') speakerLabel = 'MADAM';
                      else if (upperWho === 'NỮ THẦN THỦY TIÊN') speakerLabel = 'DAFFODIL GODDESS';
                      else if (upperWho === 'NỮ THẦN MẪU ĐƠN') speakerLabel = 'PEONY GODDESS';
                      else if (upperWho === 'LÃO NHÂN') speakerLabel = 'ELDER';
                      else if (upperWho === 'LÃO SƯ') speakerLabel = 'TEACHER';
                      else if (upperWho === 'THỊ NỮ') speakerLabel = 'MAID';
                      else if (upperWho === 'ĐỨA TRẺ') speakerLabel = 'CHILD';
                      else if (upperWho === 'SỨ GIẢ') speakerLabel = 'ENVOY';
                      else if (upperWho === 'CHỦ TIỆM MÁY ẢNH') speakerLabel = 'CAMERA SHOP OWNER';
                      else if (upperWho === 'CHỦ TRANG TRẠI') speakerLabel = 'RANCH OWNER';
                      else if (upperWho === 'Y TÁ') speakerLabel = 'NURSE';
                      else if (upperWho === 'NGƯỜI QUA ĐƯỜNG A') speakerLabel = 'PASSERBY A';
                      else if (upperWho === 'NGƯỜI QUA ĐƯỜNG B') speakerLabel = 'PASSERBY B';
                      else if (upperWho === 'NHÂN VIÊN CHĂM SÓC') speakerLabel = 'CARE WORKER';
                      else if (upperWho === 'KHÁCH HÀNG (NÓI CHUYỆN QUA ĐIỆN THOẠI)') speakerLabel = 'CUSTOMER (ON PHONE)';
                      else if (upperWho === 'KHÁCH HÀNG') speakerLabel = 'CUSTOMER';
                      else if (upperWho === 'BẢN TIN THỜI TIẾT') speakerLabel = 'WEATHER BROADCAST';
                      else if (upperWho === 'DỰ BÁO THỜI TIẾT') speakerLabel = 'WEATHER FORECAST';
                      else if (upperWho === 'ĐỒNG HỒ THỢ SĂN') speakerLabel = "HUNTER'S WATCH";
                      else if (upperWho === 'CHỦ TIỆM ẢNH') speakerLabel = 'PHOTO STUDIO OWNER';
                      else if (upperWho === 'CHỦ QUẦY') speakerLabel = 'STALL OWNER';
                    }

                    const whoClass = isXavier ? 'x' : isPlayer ? 'y' : 'npc';

                    return (
                      <div key={idx} className="line">
                        <div className={`who ${whoClass}`}>
                          {speakerLabel} &gt;
                        </div>
                        <div className="say">{lineText}</div>
                      </div>
                    );
                  })}
                </div>

                <div className="pager">
                  <div className="pager-nav">
                    <button
                      type="button"
                      className="btn prev"
                      id="md-prevBtn"
                      disabled={!prevNode}
                      onClick={() => {
                        if (prevNode) {
                          goToChapter(prevNode.id);
                        }
                      }}
                    >
                      &lt; {lang === 'VI' ? 'TRƯỚC' : 'PREV'}
                    </button>

                    <button
                      type="button"
                      className="btn top-btn"
                      id="md-topBtn"
                      title={lang === 'VI' ? 'Trở lại đầu trang' : 'Back to top'}
                      aria-label={lang === 'VI' ? 'Trở lại đầu trang' : 'Back to top'}
                      onClick={handleScrollToTop}
                    >
                      <ArrowUp size={15} aria-hidden="true" />
                    </button>

                    {nextNodes.length === 1 && (
                      <button
                        type="button"
                        className="btn next"
                        id="md-nextBtn"
                        onClick={() => goToChapter(nextNodes[0].id)}
                      >
                        {lang === 'VI' ? 'SAU' : 'NEXT'} &gt;
                      </button>
                    )}

                    {nextNodes.length === 0 && (
                      <button
                        type="button"
                        className="btn next"
                        id="md-nextBtn"
                        disabled
                      >
                        {lang === 'VI' ? 'SAU' : 'NEXT'} &gt;
                      </button>
                    )}
                  </div>

                  {nextNodes.length > 1 && (
                    <div className="branch-box">
                      <div className="branch-label">
                        &gt;{' '}
                        {lang === 'VI'
                          ? 'CHỌN NHÁNH RẼ TIẾP THEO'
                          : 'CHOOSE NEXT BRANCH'}
                      </div>
                      <div className="branch-options">
                        {nextNodes.map((bNode) => {
                          const bTitle =
                            lang !== 'VI' && bNode.titleEn
                              ? bNode.titleEn
                              : bNode.title;
                          return (
                            <button
                              key={bNode.id}
                              type="button"
                              className="branch-btn"
                              onClick={() => goToChapter(bNode.id)}
                            >
                              <span>{bTitle}</span>
                              <span aria-hidden="true">&gt;</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </main>
          </>
        )}
      </div>

      <div
        className="scrim"
        id="md-scrim"
        onClick={() => setMapOpen(false)}
      />
      <aside
        className="drawer"
        id="md-drawer"
        aria-label={lang === 'VI' ? 'Mục lục chương' : 'Chapter Story Map'}
      >
        <div className="drawer-head">
          <button
            type="button"
            className="btn"
            id="md-mapClose"
            aria-label={lang === 'VI' ? 'Đóng mục lục' : 'Close story map'}
            onClick={() => setMapOpen(false)}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              style={{ margin: 0 }}
              aria-hidden="true"
            >
              <path d="M2 2l10 10M12 2L2 12" />
            </svg>
          </button>
        </div>
        <div className="drawer-body">
          <div
            className="map"
            id="md-map"
            style={{ height: `${mapHeight}px` }}
          >
            <svg
              width="300"
              height={mapHeight}
              viewBox={`0 0 300 ${mapHeight}`}
              fill="none"
              stroke="#6a58c8"
              strokeWidth="1.4"
              aria-hidden="true"
            >
              {svgPaths.map((d, i) => (
                <path key={i} d={d} />
              ))}
              <g fill="#b9a7ff" stroke="none">
                {svgDots.map((dot, i) => (
                  <circle key={i} cx={dot.cx} cy={dot.cy} r="2.6" />
                ))}
              </g>
            </svg>

            {computedNodes.map((n) => {
              const isStart = n.kind === 'start' || n.id === 'start';
              const isLocked = isStart || !n.translated;
              const isCurrent = n.id === currentChapterId;
              const isDone = Boolean(visited[n.id]) && !isCurrent;

              const cls = [
                'node',
                n.hasBg ? 'img' : '',
                isStart ? 'start' : '',
                isCurrent ? 'cur' : '',
                isDone ? 'done' : '',
              ]
                .filter(Boolean)
                .join(' ');

              return (
                <button
                  key={n.id}
                  type="button"
                  className={cls}
                  style={{
                    left: `${n.x}px`,
                    top: `${n.y}px`,
                    width: `${n.w}px`,
                    height: `${n.h}px`,
                  }}
                  disabled={isLocked}
                  onClick={() => {
                    if (!isLocked) goToChapter(n.id);
                  }}
                >
                  <span>{lang !== 'VI' && n.titleEn ? n.titleEn : n.title}</span>
                </button>
              );
            })}
          </div>
        </div>
      </aside>
    </div>
  );
};
