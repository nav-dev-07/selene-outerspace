import {useEffect, useRef, useState, type PointerEvent} from 'react';
import {clamp} from '../lib/math';
import {onFrame, scrollToHash, scrollToY} from '../lib/scroll';

/**
 * A HUD-style scrollbar in place of the native one (hidden in CSS), shown
 * wherever there is a mouse or trackpad: a thin
 * rail on the right edge with a tick for each section, a thumb you can drag,
 * and a readout of how far down the page you are and which section you're in.
 * Hovering the rail names the sections; clicking a name goes there.
 */

const SECTIONS: [string, string][] = [
  ['top', 'Earthrise'],
  ['about', 'About'],
  ['log', 'Mission log'],
  ['trajectory', 'Trajectory'],
  ['gravity', 'Gravity'],
  ['missions', 'Missions'],
  ['tonight', 'Tonight'],
  ['faq', 'FAQ'],
  ['reserve', 'Reserve'],
];

type Mark = {id: string; label: string; at: number};

export function ScrollBar() {
  const [enabled, setEnabled] = useState(false);
  const [marks, setMarks] = useState<Mark[]>([]);
  const rootRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLDivElement>(null);
  const readoutRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{offset: number} | null>(null);
  const marksRef = useRef<Mark[]>([]);
  marksRef.current = marks;

  useEffect(() => {
    const mq = window.matchMedia('(any-pointer: fine)');
    const sync = () => setEnabled(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Where each section starts, as a fraction of the scrollable distance.
  useEffect(() => {
    if (!enabled) return;
    const html = document.documentElement;
    const measure = () => {
      const max = Math.max(1, html.scrollHeight - window.innerHeight);
      setMarks(
        SECTIONS.flatMap(([id, label]) => {
          const el = document.getElementById(id);
          if (!el) return [];
          return [{id, label, at: clamp((el.getBoundingClientRect().top + window.scrollY) / max)}];
        }),
      );
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    return () => {
      ro.disconnect();
    };
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;
    let lastY = -1;
    let quiet = 0;
    return onFrame((time) => {
      const rail = railRef.current;
      const thumb = thumbRef.current;
      if (!rail || !thumb) return;
      const html = document.documentElement;
      const vh = window.innerHeight;
      const max = Math.max(1, html.scrollHeight - vh);
      const y = window.scrollY;
      const railH = rail.clientHeight;
      const thumbH = Math.max(36, (railH * vh) / html.scrollHeight);
      const p = clamp(y / max);

      rail.style.setProperty('--thumb', `${thumbH}px`);
      thumb.style.height = `${thumbH}px`;
      thumb.style.transform = `translate3d(0, ${p * (railH - thumbH)}px, 0)`;

      if (Math.abs(y - lastY) > 0.5) {
        lastY = y;
        quiet = time;
        const here = [...marksRef.current].reverse().find((m) => m.at <= p + 0.002);
        const readout = readoutRef.current!;
        readout.textContent = `${String(Math.round(p * 100)).padStart(3, '0')}%${here ? ` · ${here.label}` : ''}`;
        readout.style.transform = `translate3d(0, ${p * (railH - thumbH) + thumbH / 2}px, 0) translateY(-50%)`;
        rootRef.current!.dataset.active = 'true';
      } else if (time - quiet > 900 && !drag.current) {
        rootRef.current!.dataset.active = 'false';
      }
    });
  }, [enabled]);

  if (!enabled) return null;

  const geometry = () => {
    const rail = railRef.current!.getBoundingClientRect();
    const thumbH = thumbRef.current!.offsetHeight;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    return {rail, thumbH, max};
  };

  const onThumbDown = (e: PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const thumbTop = thumbRef.current!.getBoundingClientRect().top;
    drag.current = {offset: e.clientY - thumbTop};
    e.currentTarget.setPointerCapture(e.pointerId);
    rootRef.current!.dataset.dragging = 'true';
  };
  const onThumbMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const {rail, thumbH, max} = geometry();
    const p = clamp((e.clientY - rail.top - drag.current.offset) / Math.max(1, rail.height - thumbH));
    scrollToY(p * max, true);
  };
  const onThumbUp = () => {
    drag.current = null;
    rootRef.current!.dataset.dragging = 'false';
  };
  const onRailDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const {rail, thumbH, max} = geometry();
    const p = clamp((e.clientY - rail.top - thumbH / 2) / Math.max(1, rail.height - thumbH));
    scrollToY(p * max);
  };

  return (
    <div ref={rootRef} aria-hidden="true" data-active="false" data-dragging="false" className="group fixed inset-y-0 right-0 z-[60] w-6" data-cursor="link">
      <div ref={railRef} onPointerDown={onRailDown} className="absolute inset-y-3 right-0 w-6 cursor-pointer" style={{['--thumb' as string]: '36px'}}>
        {/* The rail. */}
        <div className="absolute inset-y-0 right-[11px] w-px bg-white/10 transition-colors group-hover:bg-white/20" />

        {/* A tick, and on hover a name, for each section. */}
        {marks.map((m) => (
          <button
            key={m.id}
            type="button"
            tabIndex={-1}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => scrollToHash(m.id === 'top' ? '#top' : `#${m.id}`)}
            className="group/tick absolute right-[7px] flex -translate-y-1/2 items-center gap-2"
            style={{top: `calc(${m.at} * (100% - var(--thumb)) + var(--thumb) / 2)`}}
          >
            <span className="pointer-events-none translate-x-1 rounded-[3px] bg-void/80 px-1.5 py-0.5 font-mono text-[0.625rem] tracking-[0.16em] whitespace-nowrap text-regolith/80 uppercase opacity-0 backdrop-blur transition-[opacity,translate,color] duration-300 group-hover:pointer-events-auto group-hover:translate-x-0 group-hover:opacity-100 group-hover/tick:text-earth">
              {m.label}
            </span>
            <span className="h-px w-[9px] bg-white/35 transition-colors group-hover/tick:bg-earth" />
          </button>
        ))}

        {/* The thumb. */}
        <div
          ref={thumbRef}
          onPointerDown={onThumbDown}
          onPointerMove={onThumbMove}
          onPointerUp={onThumbUp}
          onPointerCancel={onThumbUp}
          className="absolute top-0 right-[6px] w-[11px] cursor-grab touch-none active:cursor-grabbing"
        >
          <div className="mx-auto h-full w-[3px] rounded-full bg-white/45 transition-[width,background-color] duration-300 group-hover:w-[5px] group-hover:bg-white/70 group-data-[dragging=true]:w-[5px] group-data-[dragging=true]:bg-earth" />
        </div>

        {/* Where you are. */}
        <div
          ref={readoutRef}
          className="pointer-events-none absolute top-0 right-6 rounded-[3px] bg-void/75 px-2 py-1 font-mono text-[0.625rem] tracking-[0.16em] whitespace-nowrap text-sunlit uppercase opacity-0 backdrop-blur transition-opacity duration-500 group-data-[active=true]:opacity-100 group-data-[dragging=true]:opacity-100 group-hover:opacity-0!"
        />
      </div>
    </div>
  );
}
