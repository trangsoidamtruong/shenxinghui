import React, { useCallback, useEffect, useRef, useState } from 'react';
import { soundFx } from '../utils/soundFx';
import { isSiteLang, getSiteLangSwitchTitle } from '../utils/lang';

export interface BreadcrumbItem {
  label: string;
  onClick?: () => void;
  id?: string;
  title?: string;
}

export interface SiteSubTabItem {
  id: string;
  label: string;
}

interface SiteHeaderProps {
  breadcrumbs: BreadcrumbItem[];
  langLabel?: string;
  langButtonId?: string;
  langTitle?: string;
  langAriaLabel?: string;
  onToggleLang?: () => void;
  subTabs?: SiteSubTabItem[];
  activeSubTabId?: string;
  onSelectSubTab?: (id: string) => void;
  subTabsAriaLabel?: string;
}

export const SiteHeader: React.FC<SiteHeaderProps> = ({
  breadcrumbs,
  langLabel,
  langButtonId,
  langTitle,
  langAriaLabel,
  onToggleLang,
  subTabs,
  activeSubTabId,
  onSelectSubTab,
  subTabsAriaLabel = 'Sub Navigation',
}) => {
  const lastIndex = breadcrumbs.length - 1;
  const resolvedLangTitle = isSiteLang(langLabel)
    ? getSiteLangSwitchTitle(langLabel)
    : langTitle;
  const resolvedLangAriaLabel = isSiteLang(langLabel)
    ? getSiteLangSwitchTitle(langLabel)
    : langAriaLabel;

  const crumbNavRef = useRef<HTMLElement>(null);
  const dragStateRef = useRef<{
    active: boolean;
    startX: number;
    startScrollLeft: number;
    dragged: boolean;
  }>({
    active: false,
    startX: 0,
    startScrollLeft: 0,
    dragged: false,
  });
  const suppressClickRef = useRef(false);

  const [isDragging, setIsDragging] = useState(false);
  const [scrollFlags, setScrollFlags] = useState({
    overflow: false,
    left: false,
    right: false,
  });

  const updateScrollFlags = useCallback(() => {
    const el = crumbNavRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const overflow = maxScroll > 2;
    const left = overflow && el.scrollLeft > 2;
    const right = overflow && el.scrollLeft < maxScroll - 2;
    setScrollFlags((prev) =>
      prev.overflow === overflow && prev.left === left && prev.right === right
        ? prev
        : { overflow, left, right }
    );
  }, []);

  const breadcrumbKey = breadcrumbs.map((b) => b.label).join('\u0000');

  useEffect(() => {
    const el = crumbNavRef.current;
    if (!el) return;
    const raf = requestAnimationFrame(() => {
      const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
      if (maxScroll > 2) {
        el.scrollLeft = maxScroll;
      } else {
        el.scrollLeft = 0;
      }
      updateScrollFlags();
    });
    return () => cancelAnimationFrame(raf);
  }, [breadcrumbKey, updateScrollFlags]);

  useEffect(() => {
    const el = crumbNavRef.current;
    if (!el) return;
    updateScrollFlags();

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => updateScrollFlags())
        : null;
    ro?.observe(el);
    window.addEventListener('resize', updateScrollFlags);

    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', updateScrollFlags);
    };
  }, [updateScrollFlags]);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const drag = dragStateRef.current;
      const el = crumbNavRef.current;
      if (!drag.active || !el) return;
      const dx = e.clientX - drag.startX;
      if (!drag.dragged && Math.abs(dx) >= 5) {
        drag.dragged = true;
        setIsDragging(true);
      }
      if (drag.dragged) {
        el.scrollLeft = drag.startScrollLeft - dx;
      }
    };

    const handlePointerEnd = () => {
      const drag = dragStateRef.current;
      if (!drag.active) return;
      if (drag.dragged) {
        suppressClickRef.current = true;
        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 0);
      }
      drag.active = false;
      drag.dragged = false;
      setIsDragging(false);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerEnd);
    window.addEventListener('pointercancel', handlePointerEnd);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerEnd);
      window.removeEventListener('pointercancel', handlePointerEnd);
    };
  }, []);

  const handleCrumbPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'touch' || e.button !== 0) return;
    const el = crumbNavRef.current;
    if (!el || el.scrollWidth <= el.clientWidth + 2) return;
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startScrollLeft: el.scrollLeft,
      dragged: false,
    };
  };

  const handleCrumbClickCapture = (e: React.MouseEvent<HTMLElement>) => {
    if (suppressClickRef.current) {
      e.preventDefault();
      e.stopPropagation();
      suppressClickRef.current = false;
    }
  };

  const handleCrumbWheel = (e: React.WheelEvent<HTMLElement>) => {
    const el = crumbNavRef.current;
    if (!el || el.scrollWidth <= el.clientWidth + 2) return;
    if (e.deltaX === 0 && e.deltaY !== 0) {
      el.scrollLeft += e.deltaY;
    }
  };

  const crumbClasses = [
    'site-crumb',
    scrollFlags.overflow ? 'is-overflowing' : '',
    scrollFlags.left ? 'is-can-scroll-left' : '',
    scrollFlags.right ? 'is-can-scroll-right' : '',
    isDragging ? 'is-dragging' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <>
      <header className="site-header">
        <div className="wrap site-header-inner">
          <nav
            ref={crumbNavRef}
            aria-label="Breadcrumb"
            className={crumbClasses}
            onScroll={updateScrollFlags}
            onPointerDown={handleCrumbPointerDown}
            onClickCapture={handleCrumbClickCapture}
            onWheel={handleCrumbWheel}
          >
            {breadcrumbs.map((item, idx) => {
              const isCurrent = idx === lastIndex;
              const isRoot = idx === 0;

              if (isCurrent) {
                if (item.onClick) {
                  return (
                    <button
                      key={item.id || `${idx}-${item.label}`}
                      type="button"
                      id={item.id}
                      title={item.title}
                      onMouseEnter={() => soundFx.playHover()}
                      onClick={() => {
                        soundFx.playBack();
                        item.onClick?.();
                      }}
                      className="site-crumb-link site-crumb-current"
                    >
                      {item.label}
                    </button>
                  );
                }
                return (
                  <span
                    key={item.id || `${idx}-${item.label}`}
                    id={item.id}
                    aria-current="page"
                    className="site-crumb-current"
                  >
                    {item.label}
                  </span>
                );
              }

              return (
                <React.Fragment key={item.id || `${idx}-${item.label}`}>
                  <button
                    type="button"
                    id={item.id}
                    title={item.title}
                    onMouseEnter={() => soundFx.playHover()}
                    onClick={
                      item.onClick
                        ? () => {
                            soundFx.playBack();
                            item.onClick?.();
                          }
                        : undefined
                    }
                    className={`site-crumb-link ${isRoot ? 'site-crumb-root' : ''}`}
                  >
                    {item.label}
                  </button>
                  <span className="site-crumb-sep" aria-hidden="true">
                    &gt;
                  </span>
                </React.Fragment>
              );
            })}
          </nav>

          {langLabel !== undefined && (
            <button
              type="button"
              id={langButtonId}
              title={resolvedLangTitle}
              aria-label={resolvedLangAriaLabel}
              onMouseEnter={() => soundFx.playHover()}
              onClick={
                onToggleLang
                  ? () => {
                      soundFx.playSelect();
                      onToggleLang();
                    }
                  : undefined
              }
              className="site-lang-btn"
            >
              {langLabel}
            </button>
          )}
        </div>
      </header>

      {subTabs && subTabs.length > 0 && (
        <div className="site-subtabs">
          <div className="wrap h-full">
            <nav aria-label={subTabsAriaLabel} className="site-subtabs-nav">
              {subTabs.map((tab) => {
                const isActive = tab.id === activeSubTabId;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onMouseEnter={() => {
                      if (!isActive) soundFx.playHover();
                    }}
                    onClick={() => {
                      soundFx.playSelect();
                      onSelectSubTab?.(tab.id);
                    }}
                    className={`site-subtab-btn ${isActive ? 'is-active' : ''}`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      )}
    </>
  );
};
