import React, { useState, useMemo, useEffect } from 'react';
import { SiteHeader } from './SiteHeader';
import { FANFIC_LIST, type FanficItem } from '../data/fanficData';

interface FanficPageProps {
  lang: 'VI' | 'EN';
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

export const FanficPage: React.FC<FanficPageProps> = ({
  lang,
  activeStorySlug = null,
  onNavigate,
  onToggleLang,
  onBackHome,
}) => {
  const [search, setSearch] = useState('');
  const [selectedIdx, setSelectedIdx] = useState<number>(() => {
    if (!activeStorySlug) return 0;
    const hit = FANFIC_LIST.findIndex(
      (s, i) => storySlugForItem(s, i) === activeStorySlug
    );
    return hit >= 0 ? hit : 0;
  });

  useEffect(() => {
    if (!activeStorySlug) return;
    const hit = FANFIC_LIST.findIndex(
      (s, i) => storySlugForItem(s, i) === activeStorySlug
    );
    if (hit >= 0) setSelectedIdx(hit);
  }, [activeStorySlug]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return FANFIC_LIST.map((item, idx) => ({ item, idx })).filter(
      ({ item, idx }) =>
        !q ||
        item.t.toLowerCase().includes(q) ||
        (item.sub && item.sub.toLowerCase().includes(q)) ||
        (item.au && item.au.toLowerCase().includes(q)) ||
        pad2(idx + 1).includes(q)
    );
  }, [search]);

  const currentStory = FANFIC_LIST[selectedIdx] || FANFIC_LIST[0];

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

  return (
    <div
      id="page-fanfic"
      className="cyber-events-scroll relative z-20 flex h-full w-full flex-col overflow-y-auto overflow-x-hidden bg-[var(--void)] text-[var(--text-1)]"
    >
      <SiteHeader
        breadcrumbs={breadcrumbs}
        langLabel={lang}
        onToggleLang={onToggleLang}
      />

      <div className="mx-auto flex w-full max-w-[1300px] flex-1 flex-col gap-5 px-4 py-6 sm:px-8">
        <div className="flex items-baseline justify-between border-b border-[var(--line)] pb-3">
          <h1 className="font-['Chakra_Petch'] text-2xl font-semibold tracking-wider text-[var(--text-1)] sm:text-3xl">
            Fanfic
          </h1>
          <span className="hud-mono-text text-xs text-[var(--lilac)]">
            &gt; {filtered.length}/{FANFIC_LIST.length}{' '}
            {lang === 'VI' ? 'TÁC PHẨM' : 'WORKS'}
          </span>
        </div>

        <div className="grid flex-1 min-h-0 grid-cols-1 gap-5 md:grid-cols-[340px_1fr]">
          <section className="flex flex-col border border-[var(--line)] bg-[var(--deep)]/90">
            <div className="border-b border-[var(--line)] p-3">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  lang === 'VI' ? '> tìm truyện...' : '> search stories...'
                }
                className="w-full border-b border-[var(--line)] bg-transparent px-1 py-1.5 text-sm text-[var(--text-1)] outline-none focus:border-[var(--violet)]"
              />
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-[var(--line)]/40">
              {filtered.map(({ item, idx }) => {
                const isActive = idx === selectedIdx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setSelectedIdx(idx);
                      onNavigate(storySlugForItem(item, idx));
                    }}
                    className={`flex w-full items-center gap-3 px-4 py-3 text-left transition-colors ${
                      isActive
                        ? 'border-l-2 border-[var(--violet)] bg-[var(--violet)]/18 text-[var(--text-1)]'
                        : 'text-[var(--text-2)] hover:bg-[var(--violet)]/10'
                    }`}
                  >
                    <span className="font-['Chakra_Petch'] text-xs text-[var(--lilac)]">
                      {pad2(idx + 1)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium">{item.t}</div>
                      {item.sub && (
                        <div className="truncate text-xs text-[var(--text-2)]/75">
                          {item.sub}
                        </div>
                      )}
                    </div>
                    <span className="font-['Chakra_Petch'] text-xs text-[var(--lilac)]">
                      {item.ch} ch
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {currentStory && (
            <section className="flex flex-col gap-6 border border-[var(--line)] bg-[var(--deep)]/90 p-5 sm:flex-row sm:items-stretch">
              {currentStory.img && (
                <div className="relative aspect-[3/4] w-full max-w-[280px] shrink-0 overflow-hidden border border-[var(--line)] bg-[var(--void)]">
                  <img
                    src={currentStory.img}
                    alt={currentStory.t}
                    className="h-full w-full object-cover"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              )}
              <div className="flex flex-1 flex-col justify-center">
                <h2 className="font-['Chakra_Petch'] text-2xl font-semibold text-[var(--text-1)] sm:text-3xl">
                  {currentStory.t}
                </h2>
                {currentStory.sub && (
                  <div className="mt-1 text-sm text-[var(--lilac)]">
                    {currentStory.sub}
                  </div>
                )}
                <dl className="my-4 grid grid-cols-[auto_1fr] gap-x-5 gap-y-2 border-y border-[var(--line)] py-3 text-sm">
                  <dt className="text-[var(--text-2)]">
                    {lang === 'VI' ? 'Tác giả / Dịch' : 'Author / Translator'}
                  </dt>
                  <dd>{currentStory.au || 'Trăng Soi Dặm Trường'}</dd>
                  <dt className="text-[var(--text-2)]">
                    {lang === 'VI' ? 'Số chương' : 'Chapters'}
                  </dt>
                  <dd>{currentStory.ch}</dd>
                  <dt className="text-[var(--text-2)]">
                    {lang === 'VI' ? 'Trạng thái' : 'Status'}
                  </dt>
                  <dd>
                    {currentStory.done
                      ? lang === 'VI'
                        ? 'Đã hoàn thành'
                        : 'Completed'
                      : lang === 'VI'
                      ? 'Đang tiến hành'
                      : 'Ongoing'}
                  </dd>
                </dl>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
