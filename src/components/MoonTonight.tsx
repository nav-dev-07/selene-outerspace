import {useEffect, useRef, useState, type PointerEvent} from 'react';
import {tonight} from '../content';
import {useReveals} from '../hooks/useReveals';

/**
 * The real Moon for any date, seen through a telescope eyepiece: its phase,
 * the landing site under the reticle, whether the Sun is up there, and how
 * the Earth looks from the base. Uses the mean synodic month, which is good
 * to about half a day.
 */

const SYNODIC = 29.530588853;
const DAY = 86_400_000;
/** A known new Moon: 2000-01-06 18:14 UTC. */
const NEW_MOON = Date.UTC(2000, 0, 6, 18, 14);
/** Base Tranquillity, selenographic. */
const BASE = {lat: 0.67, lon: 23.47};
const RAD = Math.PI / 180;
const RANGE = 15;

// The Sun stands over longitude 180° at new Moon and moves west 360° a month,
// so a site at longitude L sees sunrise when the sub-solar point is at L + 90°.
const SUNRISE_AGE = ((180 - (BASE.lon + 90)) / 360) * SYNODIC;
const SUNSET_AGE = ((180 - (BASE.lon - 90)) / 360) * SYNODIC;

const PHASES: [number, string][] = [
  [0.034, 'New Moon'],
  [0.216, 'Waxing crescent'],
  [0.284, 'First quarter'],
  [0.466, 'Waxing gibbous'],
  [0.534, 'Full Moon'],
  [0.716, 'Waning gibbous'],
  [0.784, 'Last quarter'],
  [0.966, 'Waning crescent'],
  [1.01, 'New Moon'],
];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** The sunlit part of a disk at phase angle `theta` (0 = new, π = full), lit from the right while waxing. */
function litPath(theta: number, cx: number, cy: number, r: number) {
  const c = Math.cos(theta);
  const rx = Math.abs(c) * r;
  const waxing = theta < Math.PI;
  const crescent = c > 0;
  const limb = waxing ? 1 : 0;
  const term = waxing ? (crescent ? 0 : 1) : crescent ? 1 : 0;
  return `M${cx} ${cy - r} A${r} ${r} 0 0 ${limb} ${cx} ${cy + r} A${rx} ${r} 0 0 ${term} ${cx} ${cy - r}Z`;
}

function formatDate(ms: number) {
  const d = new Date(ms);
  return `${WEEKDAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

const inDays = (n: number) => {
  const v = Math.round(n);
  return v <= 0 ? 'within a day' : `in ${v} day${v === 1 ? '' : 's'}`;
};

function useWide() {
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const sync = () => setWide(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);
  return wide;
}

// ---------------------------------------------------------------------------
// The eyepiece, in stage units. The wide stage leaves room for callouts.

const C = {x: 600, y: 300};
const R_OUT = 292;
const R_IN = 264;
const MOON_R = 226;
const STAGE_WIDE = '0 0 1200 620';
const STAGE_NARROW = `${C.x - R_OUT - 6} ${C.y - R_OUT - 6} ${2 * R_OUT + 12} ${2 * R_OUT + 12}`;
const ring = (deg: number, r = R_OUT) => ({x: C.x + r * Math.cos(deg * RAD), y: C.y + r * Math.sin(deg * RAD)});

const BLUE = '#6fb6ff';
const CREAM = '#f2e6c9';
const MONO = 'IBM Plex Mono, monospace';

type Readout = {date: string; phase: string; lit: string; baseLine: string; baseNext: string};

function Eyepiece({theta, wide, r}: {theta: number; wide: boolean; r: Readout}) {
  const base = {
    x: C.x + MOON_R * Math.cos(BASE.lat * RAD) * Math.sin(BASE.lon * RAD),
    y: C.y - MOON_R * Math.sin(BASE.lat * RAD),
  };
  const moon = {x: C.x - MOON_R, y: C.y - MOON_R, width: MOON_R * 2, height: MOON_R * 2};
  const ticks = Array.from({length: 25}, (_, i) => (i - 12) * 20).filter((d) => d !== 0);

  const callout = (points: [number, number][], dot: {x: number; y: number}) => (
    <>
      <polyline points={points.map((p) => p.join(',')).join(' ')} fill="none" stroke={BLUE} strokeWidth="1.5" />
      <circle cx={dot.x} cy={dot.y} r="4" fill={BLUE} />
    </>
  );
  const dDate = ring(-148);
  const dPhase = ring(168);
  const dLit = ring(12);
  const dBase = ring(40);

  return (
    <svg viewBox={wide ? STAGE_WIDE : STAGE_NARROW} className="h-auto w-full" role="img" aria-label={`The Moon through a telescope on ${r.date}: ${r.phase}, ${r.lit}. Base Tranquillity is marked.`}>
      <defs>
        <radialGradient id="ep-view" cx="50%" cy="45%" r="55%">
          <stop offset="0" stopColor="#0d121b" />
          <stop offset="1" stopColor="#020306" />
        </radialGradient>
        <radialGradient id="ep-vignette" cx="50%" cy="50%" r="50%">
          <stop offset="0.78" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.85" />
        </radialGradient>
        <linearGradient id="ep-ring" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3a404b" />
          <stop offset="0.45" stopColor="#151920" />
          <stop offset="1" stopColor="#2b3039" />
        </linearGradient>
        <clipPath id="ep-clip">
          <circle cx={C.x} cy={C.y} r={R_IN} />
        </clipPath>
        <clipPath id="ep-moon">
          <circle cx={C.x} cy={C.y} r={MOON_R} />
        </clipPath>
        <filter id="ep-soft" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
        <mask id="ep-lit">
          <path d={litPath(theta, C.x, C.y, MOON_R + 2)} fill="#fff" filter="url(#ep-soft)" />
        </mask>
      </defs>

      {/* Field of view. */}
      <circle cx={C.x} cy={C.y} r={R_IN} fill="url(#ep-view)" />
      <g clipPath="url(#ep-clip)">
        <g clipPath="url(#ep-moon)">
          {/* Earthshine on the night side, then the sunlit part. */}
          <image href="/media/tonight/moon-full.webp" {...moon} opacity="0.07" preserveAspectRatio="xMidYMid slice" />
          <image href="/media/tonight/moon-full.webp" {...moon} mask="url(#ep-lit)" preserveAspectRatio="xMidYMid slice" />
        </g>

        {/* Reticle. */}
        <g stroke={BLUE} strokeOpacity="0.8" strokeWidth="1.5">
          <line x1={C.x - R_IN} x2={C.x + R_IN} y1={C.y} y2={C.y} />
          <line x1={C.x} x2={C.x} y1={C.y - R_IN} y2={C.y + R_IN} />
          {ticks.map((d) => (
            <g key={d}>
              <line x1={C.x + d} x2={C.x + d} y1={C.y - (d % 40 === 0 ? 10 : 5)} y2={C.y + (d % 40 === 0 ? 10 : 5)} />
              <line y1={C.y + d} y2={C.y + d} x1={C.x - (d % 40 === 0 ? 10 : 5)} x2={C.x + (d % 40 === 0 ? 10 : 5)} />
            </g>
          ))}
        </g>

        {/* The landing site. */}
        <circle cx={base.x} cy={base.y} r="9" fill="none" stroke={BLUE} strokeWidth="2.5" />
        <line x1={base.x + 7} y1={base.y - 7} x2={base.x + 52} y2={base.y - 66} stroke={BLUE} strokeWidth="1.5" />
        <text x={base.x + 50} y={base.y - 74} fontFamily={MONO} fontSize="20" fontWeight="500" letterSpacing="1.5" fill={BLUE} stroke="#05070c" strokeWidth="4" paintOrder="stroke">
          BASE
        </text>

        <circle cx={C.x} cy={C.y} r={R_IN} fill="url(#ep-vignette)" />
      </g>

      {/* The eyepiece barrel: ring, knurling, screws. */}
      <circle cx={C.x} cy={C.y} r={(R_OUT + R_IN) / 2} fill="none" stroke="url(#ep-ring)" strokeWidth={R_OUT - R_IN} />
      <circle cx={C.x} cy={C.y} r={R_OUT - 3} fill="none" stroke="#000" strokeOpacity="0.55" strokeWidth="5" strokeDasharray="1.4 3" />
      <circle cx={C.x} cy={C.y} r={R_IN} fill="none" stroke="#fff" strokeOpacity="0.28" strokeWidth="1.5" />
      <circle cx={C.x} cy={C.y} r={R_OUT} fill="none" stroke="#fff" strokeOpacity="0.12" strokeWidth="1" />
      {[45, 135, 225, 315].map((deg) => {
        const p = ring(deg, (R_OUT + R_IN) / 2);
        return (
          <g key={deg}>
            <circle cx={p.x} cy={p.y} r="6.5" fill="#0e1117" stroke="#fff" strokeOpacity="0.25" />
            <line x1={p.x - 3.5} x2={p.x + 3.5} y1={p.y} y2={p.y} stroke="#fff" strokeOpacity="0.35" strokeWidth="1.2" transform={`rotate(${deg} ${p.x} ${p.y})`} />
          </g>
        );
      })}

      {/* Callouts, when there's room for them. */}
      {wide && (
        <g fontFamily={MONO} fontSize="17" letterSpacing="2" fill={CREAM}>
          <text x="104" y="92">{r.date}</text>
          {callout(
            [
              [100, 108],
              [300, 108],
              [dDate.x, dDate.y],
            ],
            dDate,
          )}

          <text x="14" y="300">
            <tspan>PHASE</tspan>
            <tspan dx="14">{r.phase}</tspan>
          </text>
          {callout(
            [
              [10, 316],
              [262, 316],
              [dPhase.x, dPhase.y],
            ],
            dPhase,
          )}

          <text x="1150" y="300" textAnchor="end">
            {r.lit}
          </text>
          {callout(
            [
              [dLit.x, dLit.y],
              [952, 316],
              [1160, 316],
            ],
            dLit,
          )}

          <text x="1190" y="436" textAnchor="end">
            {r.baseLine}
          </text>
          <text x="1190" y="480" textAnchor="end" fill={BLUE}>
            {r.baseNext}
          </text>
          {callout(
            [
              [dBase.x, dBase.y],
              [872, 452],
              [1196, 452],
            ],
            dBase,
          )}
        </g>
      )}
    </svg>
  );
}

/** A full Earth from the hero's Earth layer, cut to its phase as seen from the base. */
function EarthDisk({theta}: {theta: number}) {
  // Where the Earth sits inside the 2688×1520 hero layer (measured from its alpha).
  const LAYER = {cx: 0.657, cy: 0.498, d: 0.401};
  const r = 50;
  const w = (r * 2) / LAYER.d;
  const h = w * (1520 / 2688);
  return (
    <svg viewBox="0 0 120 120" className="size-20 shrink-0 md:size-24" aria-hidden="true">
      <defs>
        <clipPath id="earth-disk">
          <circle cx="60" cy="60" r={r} />
        </clipPath>
        <filter id="earth-soft">
          <feGaussianBlur stdDeviation="1.2" />
        </filter>
        <mask id="earth-lit">
          <path d={litPath(theta, 60, 60, r + 1)} fill="#fff" filter="url(#earth-soft)" />
        </mask>
      </defs>
      <g clipPath="url(#earth-disk)">
        <image href="/layers/m/earth.webp" x={60 - LAYER.cx * w} y={60 - LAYER.cy * h} width={w} height={h} preserveAspectRatio="none" opacity="0.12" />
        <image href="/layers/m/earth.webp" x={60 - LAYER.cx * w} y={60 - LAYER.cy * h} width={w} height={h} preserveAspectRatio="none" mask="url(#earth-lit)" />
      </g>
    </svg>
  );
}

// ---------------------------------------------------------------------------
// The day dial: a shallow arc from −15 to +15 days.

const DIAL = {w: 760, left: 40, right: 720, top: 46, r: 1500};
const dialX = (offset: number) => DIAL.left + ((offset + RANGE) / (2 * RANGE)) * (DIAL.right - DIAL.left);
const dialY = (x: number) => {
  const mid = (DIAL.left + DIAL.right) / 2;
  return DIAL.top + (DIAL.r - Math.sqrt(DIAL.r * DIAL.r - (x - mid) ** 2));
};

function Dial({offset, onChange, wide}: {offset: number; onChange: (v: number) => void; wide: boolean}) {
  // On small screens the dial shrinks a lot, so its type is drawn bigger.
  const fs = wide ? 17 : 28;
  const svgRef = useRef<SVGSVGElement>(null);
  const dragging = useRef(false);

  const fromPointer = (e: PointerEvent<SVGSVGElement>) => {
    const rect = svgRef.current!.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * DIAL.w;
    const v = Math.round(((x - DIAL.left) / (DIAL.right - DIAL.left)) * 2 * RANGE - RANGE);
    onChange(Math.max(-RANGE, Math.min(RANGE, v)));
  };

  const hx = dialX(offset);
  const hy = dialY(hx);
  const arc = Array.from({length: 61}, (_, i) => {
    const x = DIAL.left + (i / 60) * (DIAL.right - DIAL.left);
    return `${x.toFixed(1)},${dialY(x).toFixed(1)}`;
  }).join(' ');
  const label = offset === 0 ? 'TONIGHT' : `${offset > 0 ? '+' : '−'}${Math.abs(offset)} DAY${Math.abs(offset) === 1 ? '' : 'S'}`;

  return (
    <div className="relative min-w-0 flex-1">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${DIAL.w} ${wide ? 120 : 130}`}
        className="h-auto w-full cursor-pointer touch-none select-none"
        data-cursor="drag"
        aria-hidden="true"
        onPointerDown={(e) => {
          dragging.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          fromPointer(e);
        }}
        onPointerMove={(e) => dragging.current && fromPointer(e)}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
      >
        <polyline points={arc} fill="none" stroke={BLUE} strokeWidth="2" />
        {Array.from({length: 2 * RANGE + 1}, (_, i) => {
          const v = i - RANGE;
          const x = dialX(v);
          const y = dialY(x);
          const major = v % 3 === 0;
          return (
            <g key={v}>
              <line x1={x} x2={x} y1={y - (major ? 12 : 7)} y2={y} stroke="#fff" strokeOpacity={major ? 0.75 : 0.4} strokeWidth="1.5" />
              {major && (
                <text x={x} y={y + (wide ? 28 : 38)} textAnchor="middle" fontFamily={MONO} fontSize={fs} fill={CREAM}>
                  {v > 0 ? `+${v}` : v < 0 ? `−${-v}` : '0'}
                </text>
              )}
            </g>
          );
        })}
        <text x={hx} y={hy - 24} textAnchor="middle" fontFamily={MONO} fontSize={wide ? 18 : 28} letterSpacing="2" fill={BLUE}>
          {label}
        </text>
        <circle cx={hx} cy={hy} r="11" fill={BLUE} />
        <circle cx={hx} cy={hy} r="18" fill={BLUE} opacity="0.18" />
      </svg>
      {/* The keyboard and screen-reader control for the same value. */}
      <input
        type="range"
        min={-RANGE}
        max={RANGE}
        step={1}
        value={offset}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label="Days from tonight"
        aria-valuetext={label.toLowerCase()}
        className="peer absolute inset-0 size-full cursor-pointer opacity-0"
        style={{pointerEvents: 'none'}}
      />
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[6px] ring-earth peer-focus-visible:ring-1" />
    </div>
  );
}

// ---------------------------------------------------------------------------

export function MoonTonight() {
  const ref = useReveals<HTMLElement>();
  const wide = useWide();
  // The date is only known in the browser; render a neutral Moon until then.
  const [today, setToday] = useState<number | null>(null);
  const [offset, setOffset] = useState(0);
  useEffect(() => {
    const d = new Date();
    d.setHours(21, 0, 0, 0); // "tonight"
    setToday(d.getTime());
  }, []);

  const when = (today ?? NEW_MOON + (SYNODIC / 3) * DAY) + offset * DAY;
  const age = ((((when - NEW_MOON) / DAY) % SYNODIC) + SYNODIC) % SYNODIC;
  const f = age / SYNODIC;
  const theta = f * 2 * Math.PI;
  const lit = (1 - Math.cos(theta)) / 2;
  const phase = PHASES.find(([edge]) => f < edge)![1];
  const daylight = age >= SUNRISE_AGE && age < SUNSET_AGE;
  const next = daylight ? `Sunset ${inDays(SUNSET_AGE - age)}` : `Sunrise ${inDays((SUNRISE_AGE - age + SYNODIC) % SYNODIC)}`;
  const earthTheta = (theta + Math.PI) % (2 * Math.PI);

  const readout: Readout = {
    date: today === null ? '—' : formatDate(when).toUpperCase(),
    phase,
    lit: `${Math.round(lit * 100)}% LIT`,
    baseLine: `BASE · ${daylight ? 'LUNAR DAY' : 'LUNAR NIGHT'}`,
    baseNext: next.toUpperCase(),
  };

  const step = (n: number) => setOffset((v) => Math.max(-RANGE, Math.min(RANGE, v + n)));
  const btn =
    'shrink-0 rounded-[6px] px-4 py-2.5 font-mono text-label text-sunlit uppercase ring-1 ring-sunlit/50 transition-colors hover:bg-sunlit hover:text-void disabled:pointer-events-none disabled:opacity-35';

  return (
    <section ref={ref} id="tonight" aria-labelledby="tonight-title" className="relative bg-void px-4 py-24 sm:px-6 md:px-[4vw] md:py-32">
      <div className="text-center" data-reveal>
        <p className="font-mono text-[0.75rem] tracking-[0.16em] text-earth uppercase md:text-[0.9375rem]">{tonight.eyebrow}</p>
        <h2 id="tonight-title" className="mt-2 font-display text-[clamp(1.625rem,4.2vw,4rem)] leading-[1.1] text-sunlit">
          {tonight.heading}
        </h2>
      </div>

      <div className="mx-auto mt-8 max-w-[34rem] md:mt-10 lg:max-w-[84rem]" data-reveal style={{transitionDelay: '100ms'}}>
        <Eyepiece theta={theta} wide={wide} r={readout} />
      </div>

      {/* Narrow screens: the callouts become a list. */}
      <dl className="mx-auto mt-6 grid max-w-[34rem] grid-cols-2 gap-px overflow-hidden rounded-[10px] bg-white/10 ring-1 ring-white/10 lg:hidden" aria-live="polite">
        {[
          ['Date', readout.date],
          ['Phase', `${phase} · ${readout.lit.toLowerCase()}`],
          ['At the base', daylight ? 'Lunar day' : 'Lunar night'],
          ['Next', next],
        ].map(([k, v]) => (
          <div key={k} className="bg-void-2 p-4">
            <dt className="font-mono text-label text-earth uppercase">{k}</dt>
            <dd className="mt-1.5 font-mono text-[0.8125rem] text-sunlit">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="mx-auto mt-8 grid max-w-[84rem] items-center gap-6 lg:mt-4 lg:grid-cols-[1fr_minmax(0,44rem)_1fr]" data-reveal style={{transitionDelay: '160ms'}}>
        <div className="flex flex-wrap items-center justify-center gap-3 sm:flex-nowrap md:gap-5 lg:col-start-2">
          <button type="button" className={`${btn} max-sm:order-2`} onClick={() => step(-1)} disabled={offset <= -RANGE}>
            ← Day
          </button>
          <div className="flex min-w-0 flex-1 max-sm:order-1 max-sm:basis-full">
            <Dial offset={offset} onChange={setOffset} wide={wide} />
          </div>
          <button type="button" className={`${btn} max-sm:order-3`} onClick={() => step(1)} disabled={offset >= RANGE}>
            Day →
          </button>
        </div>

        <div className="flex items-center gap-5 justify-self-center rounded-[12px] bg-void-2/60 px-5 py-4 ring-1 ring-white/15 lg:justify-self-end" aria-live="polite">
          <EarthDisk theta={earthTheta} />
          <div className="border-l border-white/15 pl-5 font-mono text-[0.75rem] tracking-[0.16em] whitespace-nowrap text-sunlit uppercase md:text-[0.8125rem]">
            <p>
              The Earth,
              <br />
              from the base ·
            </p>
            <p className="mt-2 text-[0.9375rem] tabular-nums md:text-[1rem]">{Math.round((1 - lit) * 100)}% lit</p>
          </div>
        </div>
      </div>

      <p className="mx-auto mt-10 max-w-[40rem] text-center font-mono text-[0.625rem] tracking-[0.14em] text-regolith/40 uppercase">{tonight.note}</p>
    </section>
  );
}
