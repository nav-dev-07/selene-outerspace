import {useEffect, useRef, useState} from 'react';
import {useReducedMotion} from '../hooks/useReducedMotion';
import {onFrame} from '../lib/scroll';

/**
 * The cursor is a spacecraft targeting reticle: four corner brackets around
 * a blue dot, with the pointer's live coordinates beside it.
 *
 *   default  brackets around the dot, "X 0420 · Y 0310"
 *   link     the brackets snap out to frame the link or button, "LOCK · JOIN"
 *   text     an I-beam with small end bars (text fields)
 *   drag     the brackets widen into a measuring ruler, "DRAG · +03 DAYS"
 *            (sliders and the day dial), showing the control's live value
 *   pressed  the brackets pull in and turn blue, and a crosshair flashes
 *
 * The dot is the hotspot. Elements can set `data-cursor-label="…"` to name
 * themselves in the lock readout. Only shown where there's a mouse or
 * trackpad; the native cursor is hidden in CSS for the same devices.
 */

type State = 'default' | 'link' | 'text' | 'drag';
type Box = {x1: number; y1: number; x2: number; y2: number};

const ARM = 8; // corner bracket arm length, px
const HALF = 14; // default bracket box: 28 px
const HALF_DOWN = 9;
const PAD = 9; // gap between a locked target and its frame
const RULER = {w: 150, h: 34};

function stateFor(el: Element | null): State {
  if (!el) return 'default';
  if (el.closest('[data-cursor="drag"], input[type="range"]')) return 'drag';
  if (el.closest('input:not([type="range"]):not([type="radio"]):not([type="checkbox"]), textarea, [contenteditable="true"]')) return 'text';
  const link = el.closest('a, button, label, summary, select, [role="button"], [data-cursor="link"]');
  if (link && !(link as HTMLButtonElement).disabled) return 'link';
  return 'default';
}

const LINK_SELECTOR = 'a, button, label, summary, select, [role="button"], [data-cursor="link"]';

/** A short name for a lock target: its label, else the first word it says. */
function nameOf(el: Element) {
  const given = el.closest('[data-cursor-label]')?.getAttribute('data-cursor-label');
  if (given) return given.toUpperCase();
  const text = el.getAttribute('aria-label') || el.textContent || '';
  const word = text.match(/[A-Za-z0-9’']+/)?.[0] ?? 'TARGET';
  return word.replace(/[’']/g, '').slice(0, 14).toUpperCase();
}

/** The value a draggable control is set to, as its screen-reader text. */
function valueOf(el: Element) {
  const input =
    (el.closest('input[type="range"]') as HTMLInputElement | null) ??
    (el.closest('[data-cursor="drag"]')?.parentElement?.querySelector('input[type="range"]') as HTMLInputElement | null);
  if (!input) return '';
  return (input.getAttribute('aria-valuetext') || input.value).toUpperCase();
}

const pad4 = (n: number) => String(Math.max(0, Math.round(n))).padStart(4, '0');

export function Cursor() {
  const [enabled, setEnabled] = useState(false);
  const reduced = useReducedMotion();

  const rootRef = useRef<HTMLDivElement>(null);
  const cornerRefs = useRef<HTMLSpanElement[]>([]);
  const dotRef = useRef<HTMLSpanElement>(null);
  const beamRef = useRef<HTMLSpanElement>(null);
  const rulerRef = useRef<HTMLSpanElement>(null);
  const crossRef = useRef<HTMLSpanElement>(null);
  const readoutRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const mq = window.matchMedia('(any-pointer: fine)');
    const sync = () => setEnabled(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const root = rootRef.current!;
    const corners = cornerRefs.current;
    const readout = readoutRef.current!;

    const pos = {x: -200, y: -200};
    let state: State = 'default';
    let target: Element | null = null;
    let down = false;
    let seen = false;
    const box: Box = {x1: -200, y1: -200, x2: -200, y2: -200};
    let lastText = '';

    const setData = (key: string, value: string) => {
      if (root.dataset[key] !== value) root.dataset[key] = value;
    };

    const onMove = (ev: PointerEvent) => {
      if (ev.pointerType === 'touch') return;
      pos.x = ev.clientX;
      pos.y = ev.clientY;
      if (!seen) {
        seen = true;
        Object.assign(box, {x1: pos.x - HALF, y1: pos.y - HALF, x2: pos.x + HALF, y2: pos.y + HALF});
      }
      setData('hidden', 'false');
    };
    const onOver = (ev: PointerEvent) => {
      const el = ev.target as Element | null;
      state = stateFor(el);
      target = state === 'link' ? el!.closest(LINK_SELECTOR) : el;
      setData('state', state);
    };
    const onDown = (ev: PointerEvent) => {
      if (ev.pointerType === 'touch') return;
      down = true;
      setData('down', 'true');
    };
    const onUp = () => {
      down = false;
      setData('down', 'false');
    };
    const onLeave = (ev: MouseEvent) => {
      if (!ev.relatedTarget) setData('hidden', 'true');
    };
    const onBlur = () => setData('hidden', 'true');

    window.addEventListener('pointermove', onMove, {passive: true});
    window.addEventListener('pointerover', onOver, {passive: true});
    window.addEventListener('pointerdown', onDown, {passive: true});
    window.addEventListener('pointerup', onUp, {passive: true});
    document.addEventListener('mouseout', onLeave);
    window.addEventListener('blur', onBlur);

    const stop = onFrame(() => {
      // Where the brackets want to be.
      let want: Box;
      let text: string;
      let rx: number; // readout anchor
      let ry: number;
      let centred = false;

      const locked = state === 'link' && target ? target.getBoundingClientRect() : null;
      // Very large targets (the scrollbar, whole cards) aren't framed.
      if (locked && locked.width < 640 && locked.height < 260) {
        const shrink = down ? 3 : 0;
        want = {x1: locked.left - PAD + shrink, y1: locked.top - PAD + shrink, x2: locked.right + PAD - shrink, y2: locked.bottom + PAD - shrink};
        text = `LOCK · ${nameOf(target!)}`;
        rx = (want.x1 + want.x2) / 2;
        ry = want.y2 + 14;
        centred = true;
      } else if (state === 'drag') {
        want = {x1: pos.x - RULER.w / 2, y1: pos.y - RULER.h / 2, x2: pos.x + RULER.w / 2, y2: pos.y + RULER.h / 2};
        const v = target ? valueOf(target) : '';
        text = v ? `DRAG · ${v}` : 'DRAG';
        rx = pos.x;
        ry = want.y2 + 14;
        centred = true;
      } else {
        const h = state === 'text' ? 4 : down ? HALF_DOWN : state === 'link' ? HALF + 6 : HALF;
        want = {x1: pos.x - h, y1: pos.y - h, x2: pos.x + h, y2: pos.y + h};
        text = state === 'link' && target ? `LOCK · ${nameOf(target)}` : `X ${pad4(pos.x)} · Y ${pad4(pos.y)}`;
        rx = pos.x + 18;
        ry = pos.y + 22;
      }

      const k = reduced ? 1 : 0.28;
      box.x1 += (want.x1 - box.x1) * k;
      box.y1 += (want.y1 - box.y1) * k;
      box.x2 += (want.x2 - box.x2) * k;
      box.y2 += (want.y2 - box.y2) * k;

      const at = [
        [box.x1, box.y1],
        [box.x2 - ARM, box.y1],
        [box.x1, box.y2 - ARM],
        [box.x2 - ARM, box.y2 - ARM],
      ];
      corners.forEach((c, i) => (c.style.transform = `translate3d(${at[i][0]}px, ${at[i][1]}px, 0)`));

      const here = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      dotRef.current!.style.transform = here;
      beamRef.current!.style.transform = here;
      crossRef.current!.style.transform = here;
      rulerRef.current!.style.transform = `translate3d(${(box.x1 + box.x2) / 2}px, ${(box.y1 + box.y2) / 2}px, 0)`;

      if (text !== lastText) {
        readout.textContent = text;
        lastText = text;
      }
      readout.style.transform = `translate3d(${rx}px, ${ry}px, 0)${centred ? ' translateX(-50%)' : ''}`;
    });

    return () => {
      stop();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerover', onOver);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseout', onLeave);
      window.removeEventListener('blur', onBlur);
    };
  }, [enabled, reduced]);

  if (!enabled) return null;

  const corner = 'absolute top-0 left-0 size-2 border-white transition-[border-color,opacity] duration-200 will-change-transform group-data-[down=true]:border-earth group-data-[state=text]:opacity-0';
  const sides = ['border-t-[1.5px] border-l-[1.5px]', 'border-t-[1.5px] border-r-[1.5px]', 'border-b-[1.5px] border-l-[1.5px]', 'border-b-[1.5px] border-r-[1.5px]'];

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      data-state="default"
      data-down="false"
      data-hidden="true"
      className="group pointer-events-none fixed inset-0 z-[200] drop-shadow-[0_0_2px_rgb(0_0_0/0.85)] transition-opacity duration-300 data-[hidden=true]:opacity-0"
    >
      {/* The four corner brackets. */}
      {sides.map((s, i) => (
        <span
          key={i}
          ref={(el) => {
            if (el) cornerRefs.current[i] = el;
          }}
          className={`${corner} ${s}`}
        />
      ))}

      {/* The hotspot. */}
      <span ref={dotRef} className="absolute top-0 left-0 will-change-transform">
        <span className="absolute size-[5px] -translate-1/2 rounded-full bg-earth shadow-[0_0_8px_rgb(111_182_255/0.9)] transition-[opacity,scale] duration-200 group-data-[state=drag]:opacity-0 group-data-[state=link]:opacity-0 group-data-[state=text]:opacity-0 group-data-[down=true]:scale-125 group-data-[down=true]:opacity-100" />
      </span>

      {/* Text: an I-beam with end bars. */}
      <span ref={beamRef} className="absolute top-0 left-0 will-change-transform">
        <span className="absolute flex h-[26px] w-[10px] -translate-1/2 flex-col items-center justify-between opacity-0 transition-opacity duration-200 group-data-[state=text]:opacity-100">
          <span className="h-[1.5px] w-full bg-white" />
          <span className="w-[1.5px] flex-1 bg-white" />
          <span className="h-[1.5px] w-full bg-white" />
        </span>
      </span>

      {/* Drag: a measuring ruler inside the widened brackets. */}
      <span ref={rulerRef} className="absolute top-0 left-0 will-change-transform">
        <span className="absolute flex -translate-1/2 items-center gap-2 text-[9px] text-white opacity-0 transition-opacity duration-200 group-data-[state=drag]:opacity-100">
          <span>◂</span>
          <span className="flex h-3 items-center gap-[7px]">
            {Array.from({length: 13}, (_, i) => (
              <span key={i} className={`w-px bg-white/70 ${i % 3 === 0 ? 'h-3' : 'h-2'}`} />
            ))}
          </span>
          <span>▸</span>
        </span>
      </span>

      {/* Pressed: a crosshair flash. */}
      <span ref={crossRef} className="absolute top-0 left-0 will-change-transform">
        <span className="absolute h-px w-16 -translate-1/2 bg-[linear-gradient(to_right,transparent,#6fb6ff,transparent)] opacity-0 transition-opacity duration-500 group-data-[down=true]:opacity-100 group-data-[down=true]:duration-75" />
        <span className="absolute h-16 w-px -translate-1/2 bg-[linear-gradient(to_bottom,transparent,#6fb6ff,transparent)] opacity-0 transition-opacity duration-500 group-data-[down=true]:opacity-100 group-data-[down=true]:duration-75" />
      </span>

      {/* Coordinates, lock target or drag value. */}
      <span
        ref={readoutRef}
        className="absolute top-0 left-0 font-mono text-[10px] tracking-[0.14em] whitespace-nowrap text-white/85 transition-opacity duration-200 will-change-transform group-data-[down=true]:text-earth group-data-[state=text]:opacity-0"
      />
    </div>
  );
}
