export interface BysTrack {
  name: string | { vi?: string; en?: string };
  desc?: string | { vi?: string; en?: string };
  dur: number;
  src: string | null;
  bg?: string | null;
  thumb?: string | null;
  script: string[] | { vi?: string[]; en?: string[] };
}

export interface MountedBys {
  unmount: () => void;
}

export interface MountBysOptions {
  onExit?: () => void;
}

const DEMO_TONE = true;

function resolveBysAsset(path?: string | null): string {
  if (!path) return '';
  if (/^https?:\/\//i.test(path) || path.startsWith('/')) return path;
  return `/ke-ben-nguoi/${path.replace(/^\/+/, '')}`;
}

export function mountByYourSide(
  root: HTMLElement,
  options: MountBysOptions = {}
): MountedBys {
  if (!root) {
    return { unmount: () => {} };
  }

  root.innerHTML = `<main class="stage" id="stage">
 <div class="bgw"><img class="bg" id="bgimg" src="/ke-ben-nguoi/assets/byyourside.jpg" alt=""><i class="g tint"></i><i class="g left"></i><i class="g wash"></i><i class="g vig"></i><i class="g pulse" id="pulse"></i><i class="g scan"></i><i class="g noise"></i></div>
 <div class="sweep" id="sweep"></div>
 <div class="wrap ui">
  <section class="panel">
   <div class="lst">
    <div class="lh"><h1 data-ui="title">Kể bên người</h1><input class="srch" id="q" type="text" placeholder="> tìm đoạn..." data-ph="search" autocomplete="off" aria-label="Tìm đoạn" data-al="searchAl"></div>
    <div class="rows" id="rows"></div>
   </div>
   <div class="now">
    <h2 id="ntitle"></h2>
   </div>
  </section>
  <div class="script" id="sbody" aria-label="Script" data-al="scriptBox"></div>
  <div class="dock">
  <section class="bar" id="bar">
   <div class="ctl">
    <button class="ib" id="bprev" type="button" aria-label="Đoạn trước" data-al="prev"><svg viewBox="0 0 24 24"><path d="M6 5h2v14H6zM20 5v14L9 12z"/></svg></button>
    <button class="ib big" id="bplay" type="button" aria-label="Phát / dừng" data-al="play"></button>
    <button class="ib" id="bnext" type="button" aria-label="Đoạn sau" data-al="next"><svg viewBox="0 0 24 24"><path d="M16 5h2v14h-2zM4 5v14l11-7z"/></svg></button>
   </div>
   <div class="seek"><span class="mono" id="tcur">00:00</span><div class="track" id="seek"><i id="fill"></i><b id="knob"></b></div><span class="mono" id="tdur">00:00</span></div>
   <div class="opt"><button class="chip ico" id="bscript" type="button" aria-pressed="false" aria-label="Xem toàn bộ script" data-al="scriptAl" title="Script" data-ti="script"><svg viewBox="0 0 24 24"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg></button><button class="chip ico" id="back" type="button" aria-label="Về danh sách" data-al="listAl" title="Danh sách" data-ti="list"><svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button><button class="chip ico" id="brand" type="button" aria-label="Phát ngẫu nhiên đoạn khác" data-al="randAl" title="Phát ngẫu nhiên" data-ti="rand"><svg viewBox="0 0 24 24"><path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/></svg></button></div>
  </section>
  </div>
 </div>
</main>
<audio id="au" preload="auto" playsinline></audio>`;

  let cancelled = false;
  let cleanupFn: (() => void) | null = null;

  fetch('/ke-ben-nguoi/tracks.json', { cache: 'no-cache' })
    .then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.json() as Promise<{ tracks: BysTrack[] }>;
    })
    .then((d) => {
      if (cancelled) return;
      cleanupFn = startBysInstance(root, d.tracks || [], options);
    })
    .catch((e) => {
      if (cancelled) return;
      const r = root.querySelector('#rows');
      if (r) {
        r.innerHTML =
          '<div class="empty">&gt; không tải được tracks.json.</div>';
      }
      console.error(e);
    });

  return {
    unmount: () => {
      cancelled = true;
      if (cleanupFn) {
        cleanupFn();
        cleanupFn = null;
      }
    },
  };
}

function startBysInstance(
  root: HTMLElement,
  TR: BysTrack[],
  options: MountBysOptions
): () => void {
  const $ = <T extends HTMLElement = HTMLElement>(s: string): T =>
    root.querySelector(s) as T;
  const reduce = window.matchMedia('(prefers-reduced-motion:reduce)').matches;

  const UI: Record<string, Record<string, string>> = {
    vi: {
      title: 'Kể bên người',
      search: '> tìm đoạn...',
      searchAl: 'Tìm đoạn',
      empty: '> không có đoạn nào khớp.',
      prev: 'Đoạn trước',
      play: 'Phát / dừng',
      next: 'Đoạn sau',
      scriptAl: 'Xem toàn bộ script',
      script: 'Script',
      listAl: 'Về danh sách',
      list: 'Danh sách',
      randAl: 'Phát ngẫu nhiên đoạn khác',
      rand: 'Phát ngẫu nhiên',
      scriptBox: 'Script',
    },
    en: {
      title: 'By your side',
      search: '> search tracks...',
      searchAl: 'Search tracks',
      empty: '> no matching track.',
      prev: 'Previous track',
      play: 'Play / pause',
      next: 'Next track',
      scriptAl: 'Show full script',
      script: 'Script',
      listAl: 'Back to track list',
      list: 'Track list',
      randAl: 'Play a random track',
      rand: 'Shuffle',
      scriptBox: 'Script',
    },
  };

  function getLang(): 'vi' | 'en' {
    return (document.documentElement.lang || 'vi').slice(0, 2) === 'en'
      ? 'en'
      : 'vi';
  }

  function U(k: string): string {
    const d = UI[getLang()] || UI.vi;
    return d[k] !== undefined ? d[k] : UI.vi[k] || '';
  }

  function T(v: unknown): string {
    if (v == null) return '';
    if (typeof v === 'string') return v;
    if (typeof v === 'object' && !Array.isArray(v)) {
      const rec = v as Record<string, string>;
      const l = getLang();
      return rec[l] || rec.vi || rec[Object.keys(rec)[0]] || '';
    }
    return '';
  }

  function TArr(v: unknown): string[] {
    if (v == null) return [];
    if (Array.isArray(v)) return v.map(String);
    if (typeof v === 'object') {
      const rec = v as Record<string, string[]>;
      const l = getLang();
      return rec[l] || rec.vi || rec[Object.keys(rec)[0]] || [];
    }
    return [];
  }

  let played: Record<number, number> = {};
  try {
    played = JSON.parse(localStorage.getItem('bys-played') || '{}');
  } catch {
    // ignore
  }

  function fmt(s: number): string {
    const sec = Math.max(0, Math.floor(s));
    return (
      String(Math.floor(sec / 60)).padStart(2, '0') +
      ':' +
      String(sec % 60).padStart(2, '0')
    );
  }

  const rowsEl = $('#rows');
  let rowEls: HTMLButtonElement[] = [];
  const bgImgEl = $<HTMLImageElement>('#bgimg');
  const defaultBgSrc = bgImgEl
    ? bgImgEl.src
    : '/ke-ben-nguoi/assets/byyourside.jpg';

  function applyBgFocus(idx: number) {
    const FOCUS: {
      desk: string;
      tab: string;
      mob: string;
      shiftTab: string;
    }[] = [
      // 0: Galactic Harmony
      { desk: '36% 22%', tab: '0% 22%', mob: '3% 22%', shiftTab: '-16vw' },
      // 1: Spring Letter
      { desk: '52% 35%', tab: '50% 34%', mob: '54% 34%', shiftTab: '0px' },
      // 2: Shining Traces
      { desk: '42% 24%', tab: '0% 24%', mob: '14% 24%', shiftTab: '-8vw' },
      // 3: Shining Light
      { desk: '50% 38%', tab: '32% 38%', mob: '43% 38%', shiftTab: '0px' },
      // 4: Heartfelt Guide
      { desk: '48% 28%', tab: '21% 28%', mob: '35% 26%', shiftTab: '0px' },
      // 5: Heartfelt Code
      { desk: '50% 28%', tab: '28% 28%', mob: '40% 28%', shiftTab: '0px' },
      // 6: Warm Wishes
      { desk: '50% 28%', tab: '30% 28%', mob: '42% 28%', shiftTab: '0px' },
      // 7: Succumb
      { desk: '50% 28%', tab: '30% 28%', mob: '42% 28%', shiftTab: '0px' },
      // 8: Seeker of Light
      { desk: '50% 28%', tab: '30% 28%', mob: '42% 28%', shiftTab: '0px' },
      // 9: Winter's Sun
      { desk: '50% 28%', tab: '30% 28%', mob: '42% 28%', shiftTab: '0px' },
      // 10: Kind Words
      { desk: '50% 28%', tab: '30% 28%', mob: '42% 28%', shiftTab: '0px' },
      // 11: Planned Crush
      { desk: '50% 28%', tab: '30% 28%', mob: '42% 28%', shiftTab: '0px' },
    ];
    const def = {
      desk: '68% 28%',
      tab: '64% 26%',
      mob: '65% 24%',
      shiftTab: '0px',
    };
    const f = idx >= 0 && idx < FOCUS.length ? FOCUS[idx] : def;
    root.style.setProperty('--bg-pos-desk', f.desk);
    root.style.setProperty('--bg-pos-tab', f.tab);
    root.style.setProperty('--bg-pos-mob', f.mob);
    root.style.setProperty('--bg-shift-tab', f.shiftTab);
  }

  if (bgImgEl) {
    document.documentElement.style.setProperty(
      '--img',
      'url("' + defaultBgSrc + '")'
    );
    root.style.setProperty('--img', 'url("' + defaultBgSrc + '")');
    applyBgFocus(-1);
  }

  TR.forEach((t) => {
    const bgUrl = resolveBysAsset(t.bg || t.thumb);
    if (bgUrl) {
      const preloadImg = new Image();
      preloadImg.decoding = 'async';
      preloadImg.src = bgUrl;
    }
  });

  const THUMBS: [number, number, number][] = [
    [27, 22, 100],
    [55, 34, 100],
    [35, 24, 100],
    [53, 38, 100],
    [48, 28, 100],
    [50, 28, 100],
    [50, 28, 100],
    [50, 28, 100],
    [50, 28, 100],
    [50, 28, 100],
    [50, 28, 100],
    [50, 28, 100],
  ];

  let cur = -1;
  let playing = false;
  let sT = 0;
  let last = 0;
  const auto = true;

  function buildRows(q?: string, focusTrack?: number) {
    rowsEl.innerHTML = '';
    rowEls = [];
    const query = (q || '').toLowerCase();
    let want: HTMLButtonElement | null = null;

    TR.forEach((t, i) => {
      if (
        query &&
        (T(t.name) + ' ' + T(t.desc)).toLowerCase().indexOf(query) < 0 &&
        String(i + 1).indexOf(query) < 0
      ) {
        return;
      }
      const b = document.createElement('button');
      const c = THUMBS[i % THUMBS.length];
      const thumbUrl = resolveBysAsset(t.thumb || t.bg);
      const ts = thumbUrl
        ? "--bi:url('" +
          thumbUrl +
          "');--bs:cover;--bp:" +
          c[0] +
          '% ' +
          c[1] +
          '%'
        : '--bs:' + c[2] + '%;--bp:' + c[0] + '% ' + c[1] + '%';
      b.type = 'button';
      b.className = 'row' + (played[i] ? ' done' : '');
      b.innerHTML =
        '<span class="thw" style="' +
        ts +
        '"><span class="th"><i class="c"></i></span></span><span class="tt"><span class="hd"><span class="no">' +
        String(i + 1).padStart(2, '0') +
        '</span><span class="nm"></span></span></span><span class="du">' +
        (t.dur > 0 ? fmt(t.dur) : '') +
        '</span>';
      const nmEl = b.querySelector('.nm');
      if (nmEl) nmEl.textContent = T(t.name);
      if (!(DEMO_TONE || t.src)) {
        b.disabled = true;
        b.classList.add('soon');
      }
      b.addEventListener('click', () => {
        select(i);
      });
      rowsEl.appendChild(b);
      rowEls.push(b);
      if (i === focusTrack) want = b;
    });

    if (!rowEls.length) {
      const e = document.createElement('div');
      e.className = 'empty';
      e.textContent = U('empty');
      rowsEl.appendChild(e);
    }
    rowsEl.scrollTop = want
      ? Math.max(
          0,
          (want as HTMLButtonElement).offsetTop -
            rowsEl.clientHeight / 2 +
            (want as HTMLButtonElement).offsetHeight / 2
        )
      : 0;
  }

  const onRowsKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const k = Math.max(
      0,
      Math.min(
        rowEls.length - 1,
        rowEls.indexOf(document.activeElement as HTMLButtonElement) +
          (e.key === 'ArrowDown' ? 1 : -1)
      )
    );
    if (rowEls[k]) rowEls[k].focus();
  };
  rowsEl.addEventListener('keydown', onRowsKeyDown);

  const qEl = $<HTMLInputElement>('#q');
  const onQInput = function (this: HTMLInputElement) {
    buildRows(this.value);
  };
  qEl.addEventListener('input', onQInput);

  function nextPlayable(idx: number, d: number): number {
    const n = TR.length;
    if (!n) return -1;
    let k = 0;
    let i = ((idx % n) + n) % n;
    while (k++ < n && !DEMO_TONE && !TR[i].src) {
      i = (i + d + n) % n;
    }
    return k > n ? -1 : i;
  }

  function applyUI() {
    root.querySelectorAll<HTMLElement>('[data-ui]').forEach((e) => {
      if (e.dataset.ui) e.textContent = U(e.dataset.ui);
    });
    root.querySelectorAll<HTMLInputElement>('[data-ph]').forEach((e) => {
      if (e.dataset.ph) e.placeholder = U(e.dataset.ph);
    });
    root.querySelectorAll<HTMLElement>('[data-al]').forEach((e) => {
      if (e.dataset.al) e.setAttribute('aria-label', U(e.dataset.al));
    });
    root.querySelectorAll<HTMLElement>('[data-ti]').forEach((e) => {
      if (e.dataset.ti) e.title = U(e.dataset.ti);
    });
  }

  const auEl = $<HTMLAudioElement>('#au');
  let AC: AudioContext | null = null;
  let master: GainNode | null = null;
  let an: AnalyserNode | null = null;
  let FD: Uint8Array<ArrayBuffer> | null = null;
  let TD: Uint8Array<ArrayBuffer> | null = null;
  let fileEl = false;
  let synth: Array<OscillatorNode | AudioBufferSourceNode> | null = null;
  const vol = 1.0;

  function ctx(): AudioContext {
    if (!AC) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      AC = new AudioCtx();
      master = AC.createGain();
      master.gain.value = 0;
      an = AC.createAnalyser();
      an.fftSize = 256;
      an.smoothingTimeConstant = 0.7;
      FD = new Uint8Array(an.frequencyBinCount);
      TD = new Uint8Array(an.fftSize);
      master.connect(an);
      an.connect(AC.destination);
    }
    if (AC.state === 'suspended') AC.resume();
    return AC;
  }

  function synthStart(i: number) {
    const c = ctx();
    if (!master) return;
    const base = [110, 98, 123.5, 87.3][i % 4];
    const g = c.createGain();
    const lfo = c.createOscillator();
    const lg = c.createGain();
    const o1 = c.createOscillator();
    const o2 = c.createOscillator();
    o1.type = 'sine';
    o1.frequency.value = base;
    o2.type = 'triangle';
    o2.frequency.value = base * 1.5 + 0.6;
    lfo.frequency.value = 0.11 + (i % 5) * 0.012;
    lg.gain.value = 0.3;
    g.gain.value = 0.5;
    lfo.connect(lg);
    lg.connect(g.gain);
    o1.connect(g);
    o2.connect(g);
    g.connect(master);
    const buf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = buf.getChannelData(0);
    let lp = 0;
    for (let k = 0; k < d.length; k++) {
      lp = lp * 0.97 + (Math.random() * 2 - 1) * 0.03;
      d[k] = lp * 7;
    }
    const ns = c.createBufferSource();
    const bp = c.createBiquadFilter();
    const ng = c.createGain();
    const l2 = c.createOscillator();
    const l2g = c.createGain();
    ns.buffer = buf;
    ns.loop = true;
    bp.type = 'bandpass';
    bp.frequency.value = 900;
    bp.Q.value = 0.6;
    ng.gain.value = 0.45;
    l2.frequency.value = 0.2;
    l2g.gain.value = 0.35;
    l2.connect(l2g);
    l2g.connect(ng.gain);
    ns.connect(bp);
    bp.connect(ng);
    ng.connect(master);
    const all = [o1, o2, lfo, ns, l2];
    all.forEach((n) => n.start());
    synth = all;
  }

  function synthStop() {
    if (synth) {
      synth.forEach((n) => {
        try {
          n.stop();
        } catch {
          // ignore
        }
      });
      synth = null;
    }
  }

  function fade(v: number, s: number) {
    if (!AC || !master) return;
    const t = AC.currentTime;
    master.gain.cancelScheduledValues(t);
    master.gain.setValueAtTime(master.gain.value, t);
    master.gain.linearRampToValueAtTime(v, t + s);
  }

  function curTime(): number {
    return fileEl ? auEl.currentTime : sT;
  }

  function curDur(): number {
    return fileEl && isFinite(auEl.duration) && auEl.duration > 0
      ? auEl.duration
      : TR[cur] && TR[cur].dur > 0
      ? TR[cur].dur
      : 40;
  }

  const IC = {
    play: '<svg viewBox="0 0 24 24"><path d="M7 4v16l13-8z"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>',
  };

  const tcurEl = $('#tcur');
  const tdurEl = $('#tdur');
  const fillEl = $('#fill');
  const knobEl = $('#knob');
  const pulseEl = $('#pulse');
  const stageEl = $('#stage');
  const sweepEl = $('#sweep');
  const ntitleEl = $('#ntitle');
  const bplayEl = $('#bplay');
  const sbody = $('#sbody');

  let amp = 0;
  let rafId = 0;
  let isRafRunning = false;
  let lastFormattedSec = -1;
  let lastPercent = -1;
  let isScrubbing = false;

  function ensureRaf() {
    if (!isRafRunning) {
      isRafRunning = true;
      last = performance.now();
      rafId = requestAnimationFrame(frame);
    }
  }

  function setPlaying(p: boolean) {
    playing = p;
    bplayEl.innerHTML = p ? IC.pause : IC.play;
    if (p) {
      last = performance.now();
      if (fileEl) {
        auEl.muted = false;
        auEl.volume = 1.0;
        const pr = auEl.play();
        if (pr !== undefined) {
          pr.catch((e) => {
            console.warn('Audio play error:', e);
          });
        }
      } else {
        fade(vol * 0.7, 0.8);
      }
      ensureRaf();
    } else {
      if (fileEl) auEl.pause();
      fade(0, 0.3);
    }
  }

  function buildScript() {
    sbody.innerHTML = '';
    if (cur < 0 || !TR[cur]) return;
    const descText = T(TR[cur].desc);
    if (descText) {
      const d = document.createElement('div');
      d.className = 'desc-lead';
      d.textContent = descText;
      sbody.appendChild(d);
    }
    TArr(TR[cur].script).forEach((t) => {
      const p = document.createElement('p');
      p.textContent = t;
      sbody.appendChild(p);
    });
    sbody.scrollTop = 0;
  }

  function setBarH() {
    const uiEl = root.querySelector<HTMLElement>('.ui');
    const barEl = $('#bar');
    if (uiEl && barEl) {
      uiEl.style.setProperty('--barh', barEl.offsetHeight + 'px');
    }
  }

  function stopAll() {
    synthStop();
    if (fileEl) {
      auEl.pause();
    }
    playing = false;
    fade(0, 0.2);
    if (!isScrubbing) {
      cancelAnimationFrame(rafId);
      isRafRunning = false;
    }
  }

  function select(idx: number) {
    let i = idx;
    if (i < 0) i = TR.length - 1;
    if (i >= TR.length) i = 0;
    i = nextPlayable(i, cur < 0 || i >= cur ? 1 : -1);
    if (i < 0) return;
    stopAll();
    cur = i;
    fileEl = false;
    sT = 0;
    lastFormattedSec = -1;
    lastPercent = -1;

    const tBg = resolveBysAsset(TR[i].bg || TR[i].thumb) || defaultBgSrc;
    if (bgImgEl && tBg && bgImgEl.src !== tBg) bgImgEl.src = tBg;
    if (tBg) {
      document.documentElement.style.setProperty('--img', 'url("' + tBg + '")');
      root.style.setProperty('--img', 'url("' + tBg + '")');
    }
    applyBgFocus(i);

    stageEl.classList.add('play');
    sweepEl.classList.remove('go');
    void sweepEl.offsetWidth;
    sweepEl.classList.add('go');
    ntitleEl.textContent = T(TR[i].name);
    buildScript();
    setBarH();
    tdurEl.textContent = fmt(curDur());

    const srcUrl = resolveBysAsset(TR[i].src);
    if (srcUrl) {
      fileEl = true;
      synthStop();
      auEl.src = srcUrl;
      auEl.muted = false;
      auEl.volume = 1.0;
    } else {
      fileEl = false;
      auEl.pause();
      synthStart(i);
    }
    setPlaying(true);
  }

  function back() {
    stopAll();
    const lc = cur;
    cur = -1;
    if (bgImgEl && defaultBgSrc && bgImgEl.src !== defaultBgSrc) {
      bgImgEl.src = defaultBgSrc;
    }
    if (defaultBgSrc) {
      document.documentElement.style.setProperty(
        '--img',
        'url("' + defaultBgSrc + '")'
      );
      root.style.setProperty('--img', 'url("' + defaultBgSrc + '")');
    }
    applyBgFocus(-1);
    stageEl.classList.remove('play');
    buildRows(qEl.value, lc);
  }

  function markPlayed() {
    if (cur >= 0 && !played[cur]) {
      played[cur] = 1;
      try {
        localStorage.setItem('bys-played', JSON.stringify(played));
      } catch {
        // ignore
      }
    }
  }

  function onEnd() {
    markPlayed();
    if (auto) select(cur + 1);
    else setPlaying(false);
  }

  const onAudioEnded = () => onEnd();
  const onAudioError = () => {
    console.warn('Không tải được file âm thanh:', auEl.src);
    setPlaying(false);
  };
  const onLoadedMetadata = () => {
    if (cur >= 0) {
      tdurEl.textContent = fmt(curDur());
    }
  };
  auEl.addEventListener('ended', onAudioEnded);
  auEl.addEventListener('error', onAudioError);
  auEl.addEventListener('loadedmetadata', onLoadedMetadata);

  function frame(now: number) {
    if (cur >= 0) {
      const d = curDur();
      if (playing && !fileEl) {
        sT += (now - last) / 1000;
        if (sT >= d) {
          sT = d;
          onEnd();
        }
      }
      last = now;
      if (cur >= 0) {
        if (!isScrubbing) {
          const t = curTime();
          const dNow = curDur();
          const sec = Math.floor(t);
          if (sec !== lastFormattedSec) {
            lastFormattedSec = sec;
            tcurEl.textContent = fmt(t);
          }
          const p = dNow ? Math.min(1, t / dNow) : 0;
          if (Math.abs(p - lastPercent) > 0.0008) {
            lastPercent = p;
            const pct = (p * 100).toFixed(2) + '%';
            fillEl.style.width = pct;
            knobEl.style.left = pct;
          }
        }
        if (curTime() > 8) markPlayed();
        if (AC && an && FD && TD && playing && !fileEl) {
          an.getByteFrequencyData(FD);
          an.getByteTimeDomainData(TD);
          let sum = 0;
          for (let v = 0; v < TD.length; v++) {
            const x = (TD[v] - 128) / 128;
            sum += x * x;
          }
          amp = Math.min(1, Math.sqrt(sum / TD.length) * 5);
        } else if (fileEl && playing) {
          amp = 0.25 + 0.1 * Math.sin(now / 500);
        } else {
          amp *= 0.88;
        }
        pulseEl.style.opacity = String(
          reduce ? 0 : (0.18 + amp * 0.6) * (playing ? 1 : 0)
        );
      }
    }
    if (playing || isScrubbing || amp > 0.01) {
      rafId = requestAnimationFrame(frame);
    } else {
      isRafRunning = false;
    }
  }

  function showScript(o: boolean) {
    stageEl.classList.toggle('noscript', !o);
    const bscriptEl = $('#bscript');
    bscriptEl.classList.toggle('on', o);
    bscriptEl.setAttribute('aria-pressed', String(o));
  }

  $('#bscript').addEventListener('click', () => {
    showScript(stageEl.classList.contains('noscript'));
  });
  window.addEventListener('resize', setBarH);
  showScript(true);
  setBarH();

  bplayEl.innerHTML = IC.play;
  bplayEl.addEventListener('click', () => {
    if (cur < 0) return;
    if (!playing && !fileEl && sT >= curDur()) sT = 0;
    setPlaying(!playing);
  });
  $('#bprev').addEventListener('click', () => {
    if (curTime() > 4) seekTo(0);
    else select(cur - 1);
  });
  $('#bnext').addEventListener('click', () => {
    select(cur + 1);
  });
  $('#back').addEventListener('click', back);
  $('#brand').addEventListener('click', () => {
    const pl = TR.map((_, i) => i).filter(
      (i) => i !== cur && (DEMO_TONE || TR[i].src)
    );
    if (pl.length) select(pl[Math.floor(Math.random() * pl.length)]);
  });

  const seekEl = $('#seek');
  function seekTo(t: number) {
    if (cur < 0) return;
    const dur = curDur();
    const cl = Math.max(0, Math.min(dur, t));
    if (fileEl) {
      try {
        auEl.currentTime = cl;
      } catch {
        // ignore
      }
      auEl.muted = false;
      auEl.volume = 1.0;
      if (playing && auEl.paused) {
        auEl.play().catch(() => {});
      }
    } else {
      sT = cl;
    }
    const p = dur > 0 ? cl / dur : 0;
    const pct = (p * 100).toFixed(2) + '%';
    fillEl.style.width = pct;
    knobEl.style.left = pct;
    tcurEl.textContent = fmt(cl);
    lastPercent = p;
    lastFormattedSec = Math.floor(cl);
  }

  function getTimeFromPointer(e: PointerEvent): number {
    const r = seekEl.getBoundingClientRect();
    if (!r.width) return 0;
    const fr = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    return fr * curDur();
  }

  function updateScrubVisual(t: number) {
    const dur = curDur();
    const cl = Math.max(0, Math.min(dur, t));
    const p = dur > 0 ? cl / dur : 0;
    const pct = (p * 100).toFixed(2) + '%';
    fillEl.style.width = pct;
    knobEl.style.left = pct;
    tcurEl.textContent = fmt(cl);
    lastPercent = p;
    lastFormattedSec = Math.floor(cl);
  }

  seekEl.addEventListener('pointerdown', (e: PointerEvent) => {
    if (cur < 0) return;
    isScrubbing = true;
    seekEl.classList.add('scrubbing');
    try {
      seekEl.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    const t = getTimeFromPointer(e);
    updateScrubVisual(t);
    seekTo(t);
    ensureRaf();
  });

  let lastScrubSeek = 0;
  seekEl.addEventListener('pointermove', (e: PointerEvent) => {
    if (!isScrubbing) return;
    const t = getTimeFromPointer(e);
    updateScrubVisual(t);
    const now = performance.now();
    if (fileEl) {
      if (now - lastScrubSeek > 75) {
        lastScrubSeek = now;
        try {
          auEl.currentTime = t;
        } catch {
          // ignore
        }
      }
    } else {
      sT = t;
    }
  });

  function endScrub(e: PointerEvent) {
    if (!isScrubbing) return;
    isScrubbing = false;
    seekEl.classList.remove('scrubbing');
    try {
      seekEl.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    const t = getTimeFromPointer(e);
    seekTo(t);
  }

  seekEl.addEventListener('pointerup', endScrub);
  seekEl.addEventListener('pointercancel', endScrub);

  const onWindowKeyDown = (e: KeyboardEvent) => {
    const target = e.target as HTMLElement | null;
    if (target && target.tagName === 'INPUT' && (target as HTMLInputElement).type !== 'range') {
      return;
    }
    if (cur < 0) {
      if (e.key === 'Escape' && options.onExit) {
        options.onExit();
      }
      return;
    }
    if (e.key === ' ') {
      e.preventDefault();
      bplayEl.click();
    } else if (e.key === 'ArrowRight') {
      seekTo(curTime() + 5);
    } else if (e.key === 'ArrowLeft') {
      seekTo(curTime() - 5);
    } else if (e.key === 'Escape') {
      back();
    }
  };
  window.addEventListener('keydown', onWindowKeyDown);

  const onLangChange = () => {
    applyUI();
    buildRows(qEl.value, cur);
    if (cur >= 0 && TR[cur]) {
      ntitleEl.textContent = T(TR[cur].name);
      buildScript();
    }
  };
  document.addEventListener('langchange', onLangChange);

  applyUI();
  buildRows();

  return () => {
    stopAll();
    window.removeEventListener('resize', setBarH);
    window.removeEventListener('keydown', onWindowKeyDown);
    document.removeEventListener('langchange', onLangChange);
    auEl.removeEventListener('ended', onAudioEnded);
    auEl.removeEventListener('error', onAudioError);
    auEl.removeEventListener('loadedmetadata', onLoadedMetadata);
    if (AC) {
      AC.close().catch(() => {});
      AC = null;
    }
  };
}
