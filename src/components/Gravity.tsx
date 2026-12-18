import {useEffect, useRef, useState} from 'react';
import {gravity} from '../content';
import {useReducedMotion} from '../hooks/useReducedMotion';
import {useReveals} from '../hooks/useReveals';
import {onFrame} from '../lib/scroll';

/**
 * Two worlds, split down the middle: an Earth meadow on the left, the lunar
 * surface on the right. The same jump plays out on both at real speed, with
 * the controls in a glass panel straddling the two.
 */

type World = 'earth' | 'moon';
const G: Record<World, number> = {earth: 9.81, moon: 1.62};
const LB_PER_KG = 2.20462;

// Chart drawing: metres → SVG units.
const SCALE = 64;
const BASE = 330;
const AXIS_X = 56;
const RIGHT = 340;
const FIG_X = 205;
const RULER = [0, 1, 2, 3, 4, 5];

const WORLDS: {id: World; label: string; g: string; image: string}[] = [
  {id: 'earth', label: 'Earth', g: '1 G', image: '/media/gravity/earth.webp'},
  {id: 'moon', label: 'Moon', g: '0.17 G', image: '/media/gravity/moon.webp'},
];

function Person() {
  return (
    <g stroke="#f2e6c9" strokeLinecap="round" strokeLinejoin="round" fill="none">
      <circle cx={FIG_X} cy={BASE - 76} r="11" fill="#f2e6c9" stroke="none" />
      <path d={`M${FIG_X} ${BASE - 63} V${BASE - 34}`} strokeWidth="7" />
      <path d={`M${FIG_X - 20} ${BASE - 58} L${FIG_X} ${BASE - 51} L${FIG_X + 20} ${BASE - 58}`} strokeWidth="6" />
      <path d={`M${FIG_X - 10} ${BASE} L${FIG_X} ${BASE - 34} L${FIG_X + 10} ${BASE}`} strokeWidth="6" />
    </g>
  );
}

export function Gravity() {
  const ref = useReveals<HTMLElement>();
  const reduced = useReducedMotion();
  const [kg, setKg] = useState(70);
  const [unit, setUnit] = useState<'kg' | 'lb'>('kg');
  const [cm, setCm] = useState(45);
  const [airborne, setAirborne] = useState(false);

  const figRefs = useRef<Partial<Record<World, SVGGElement>>>({});
  const airRefs = useRef<Partial<Record<World, HTMLSpanElement>>>({});
  const stopRef = useRef<() => void>(() => {});
  useEffect(() => () => stopRef.current(), []);

  const factor = unit === 'kg' ? 1 : LB_PER_KG;
  const h = cm / 100;
  const v0 = Math.sqrt(2 * G.earth * h); // same legs, same take-off speed on both worlds
  const peak: Record<World, number> = {earth: h, moon: (v0 * v0) / (2 * G.moon)};
  const airtime = (w: World) => (2 * v0) / G[w];
  const moonWeight = kg * factor * (G.moon / G.earth);
  const fmt = (v: number) => Math.round(v).toLocaleString('en-US');

  const setAir = (w: World, seconds: number) => {
    const el = airRefs.current[w];
    if (el) el.textContent = seconds.toFixed(2);
  };
  const place = (w: World, metres: number) => figRefs.current[w]?.setAttribute('transform', `translate(0 ${-metres * SCALE})`);

  // At rest, the airtime readouts show what a jump would take.
  useEffect(() => {
    if (airborne) return;
    (['earth', 'moon'] as World[]).forEach((w) => setAir(w, airtime(w)));
  }, [cm, airborne]);

  const jump = () => {
    stopRef.current();
    setAirborne(true);
    const worlds: World[] = ['earth', 'moon'];

    if (reduced) {
      // No motion: show both peaks for a moment, then land.
      worlds.forEach((w) => place(w, peak[w]));
      const id = window.setTimeout(() => {
        worlds.forEach((w) => place(w, 0));
        setAirborne(false);
      }, 1800);
      stopRef.current = () => window.clearTimeout(id);
      return;
    }

    const start = performance.now();
    const stop = onFrame((time) => {
      const t = Math.max(0, (time - start) / 1000);
      let landed = true;
      for (const w of worlds) {
        const T = airtime(w);
        const tt = Math.min(t, T);
        if (t < T) landed = false;
        place(w, v0 * tt - (G[w] * tt * tt) / 2);
        setAir(w, tt);
      }
      if (landed) {
        stop();
        setAirborne(false);
      }
    });
    stopRef.current = () => {
      stop();
      setAirborne(false);
    };
  };

  const chart = (w: World) => {
    const y = BASE - peak[w] * SCALE;
    return (
      <svg viewBox={`0 -90 ${RIGHT + 10} 440`} overflow="visible" className="mt-[-12%] h-auto w-full" aria-hidden="true">
        <g fontFamily="IBM Plex Mono, monospace" fontSize="20" fill="rgb(255 255 255 / 0.85)">
          {RULER.map((m) => (
            <g key={m}>
              <line x1={AXIS_X - 12} x2={AXIS_X} y1={BASE - m * SCALE} y2={BASE - m * SCALE} stroke="rgb(255 255 255 / 0.85)" strokeWidth="1.5" />
              <text x={AXIS_X - 18} y={BASE - m * SCALE + 7} textAnchor="end">
                {m}m
              </text>
            </g>
          ))}
        </g>
        <line x1={AXIS_X} x2={AXIS_X} y1={BASE} y2={BASE - 5 * SCALE} stroke="rgb(255 255 255 / 0.85)" strokeWidth="1.5" />
        <line x1={AXIS_X} x2={RIGHT} y1={BASE} y2={BASE} stroke="rgb(255 255 255 / 0.85)" strokeWidth="1.5" />
        {/* How high your feet get. */}
        <line x1={AXIS_X + 10} x2={RIGHT} y1={y} y2={y} stroke="#6fb6ff" strokeWidth="2.5" strokeDasharray="9 7" />
        <text x={RIGHT} y={y - 14} textAnchor="end" fontFamily="IBM Plex Mono, monospace" fontSize="24" fill="#6fb6ff">
          {peak[w].toFixed(2)} m
        </text>
        <g
          ref={(el) => {
            if (el) figRefs.current[w] = el;
          }}
        >
          <Person />
        </g>
      </svg>
    );
  };

  const unitBtn = (u: 'kg' | 'lb') => (
    <button
      type="button"
      onClick={() => setUnit(u)}
      aria-pressed={unit === u}
      className={`px-3 py-1 font-mono text-label uppercase transition-colors ${unit === u ? 'bg-white text-void' : 'text-white/80 hover:text-white'}`}
    >
      {u}
    </button>
  );

  const slider = 'h-1 w-full cursor-pointer accent-earth';
  const label = 'font-mono text-[0.6875rem] tracking-[0.2em] text-white/85 uppercase md:text-[0.75rem]';

  return (
    <section ref={ref} id="gravity" aria-labelledby="gravity-title" className="relative overflow-hidden bg-void">
      {/* The two worlds. */}
      <div aria-hidden="true" className="absolute inset-0 grid grid-cols-2">
        {WORLDS.map((w) => (
          <div key={w.id} className="relative overflow-hidden">
            <img src={w.image} alt="" width={1024} height={1536} loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover object-bottom select-none" />
            <div className={`absolute inset-0 ${w.id === 'earth' ? 'bg-[linear-gradient(to_bottom,rgb(5_7_12/0.25),transparent_35%,transparent_62%,rgb(5_7_12/0.55))]' : 'bg-[linear-gradient(to_bottom,transparent_62%,rgb(5_7_12/0.35))]'}`} />
          </div>
        ))}
      </div>
      {/* Blend into the sections above and below. */}
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-void to-transparent" />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-void to-transparent" />

      <div className="relative pt-24 pb-14 md:pt-28 md:pb-20">
        <h2 id="gravity-title" className="px-4 text-center font-display text-[clamp(1.5rem,4.2vw,4rem)] leading-[1.1] text-white [text-shadow:0_2px_30px_rgb(0_0_0/0.5)]" data-reveal>
          {gravity.heading}
        </h2>
        <p className="sr-only">{gravity.body}</p>

        <div className="mt-10 grid grid-cols-2 md:mt-14">
          {WORLDS.map((w) => (
            <figure key={w.id} className="px-4 sm:px-6 md:px-[6vw]">
              <figcaption className="flex items-center gap-3 font-mono text-[0.6875rem] tracking-[0.3em] text-white uppercase md:gap-6 md:text-[0.9375rem]">
                <span>{w.label}</span>
                <span aria-hidden="true" className="h-px flex-1 bg-white/40" />
                <span>{w.g}</span>
              </figcaption>
              <div className="mx-auto mt-6 max-w-[24rem] md:mt-8">
                {chart(w.id)}
                <p className="mt-3 pl-[16%] font-mono text-[0.6875rem] tracking-[0.2em] text-white uppercase md:text-[0.875rem]">
                  Airtime{' '}
                  <span
                    ref={(el) => {
                      if (el) airRefs.current[w.id] = el;
                    }}
                    className="tabular-nums"
                  >
                    0.00
                  </span>{' '}
                  s
                </p>
              </div>
            </figure>
          ))}
        </div>

        {/* Glass control panel across the horizon. */}
        <div className="mx-4 mt-12 sm:mx-6 md:mt-16" data-reveal>
          <div className="mx-auto flex max-w-[68rem] flex-col gap-7 rounded-[18px] bg-[rgb(28_32_42/0.5)] px-5 py-6 shadow-[0_30px_80px_-30px_rgb(0_0_0/0.8)] ring-1 ring-white/20 backdrop-blur-xl md:px-10 md:py-8 lg:flex-row lg:items-center lg:gap-0">
            <div className="space-y-5 lg:flex-1 lg:pr-10">
              <div>
                <div className="flex items-center justify-between gap-4">
                  <label htmlFor="g-weight" className={label}>
                    Your weight on Earth
                  </label>
                  <div role="group" aria-label="Units" className="flex overflow-hidden rounded-[4px] ring-1 ring-white/30">
                    {unitBtn('kg')}
                    {unitBtn('lb')}
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-5">
                  <input
                    id="g-weight"
                    type="range"
                    min={30}
                    max={150}
                    step={1}
                    value={kg}
                    onChange={(e) => setKg(Number(e.target.value))}
                    aria-valuetext={`${fmt(kg * factor)} ${unit}`}
                    className={slider}
                  />
                  <span className="w-24 shrink-0 text-right font-display text-[1.375rem] text-white tabular-nums">
                    {fmt(kg * factor)} <span className="font-mono text-label text-white/70">{unit}</span>
                  </span>
                </div>
              </div>
              <div>
                <label htmlFor="g-jump" className={label}>
                  Your best standing jump
                </label>
                <div className="mt-3 flex items-center gap-5">
                  <input
                    id="g-jump"
                    type="range"
                    min={20}
                    max={80}
                    step={1}
                    value={cm}
                    onChange={(e) => setCm(Number(e.target.value))}
                    aria-valuetext={`${cm} centimetres`}
                    className={slider}
                  />
                  <span className="w-24 shrink-0 text-right font-display text-[1.375rem] text-white tabular-nums">
                    {cm} <span className="font-mono text-label text-white/70">cm</span>
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-white/15 pt-6 lg:border-t-0 lg:pt-0">
              <dl className="contents" aria-live="polite">
                <div className="lg:border-l lg:border-white/15 lg:px-10">
                  <dt className={label}>You’d weigh</dt>
                  <dd className="mt-3 font-display text-[2.25rem] leading-none text-white tabular-nums md:text-[2.75rem]">
                    {fmt(moonWeight)} <span className="font-mono text-[0.875rem] text-white/70">{unit}</span>
                  </dd>
                </div>
                <div className="lg:border-l lg:border-white/15 lg:px-10">
                  <dt className={label}>You’d jump</dt>
                  <dd className="mt-3 font-display text-[2.25rem] leading-none text-earth tabular-nums md:text-[2.75rem]">
                    {peak.moon.toFixed(1)} <span className="font-mono text-[0.875rem] text-white/70">m</span>
                  </dd>
                </div>
              </dl>
              <div className="lg:border-l lg:border-white/15 lg:pl-10">
                <button
                  type="button"
                  onClick={jump}
                  aria-label={airborne ? 'Jump again' : 'Jump'}
                  className="grid size-20 place-items-center rounded-full bg-earth font-mono text-[0.8125rem] tracking-[0.2em] text-void uppercase shadow-[0_0_40px_-6px_rgb(111_182_255/0.7)] transition-[background-color,scale] hover:scale-105 hover:bg-[#8fc6ff] active:scale-95 md:size-28 md:text-[0.9375rem]"
                >
                  Jump
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
