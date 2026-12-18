import type {MouseEvent} from 'react';
import {about} from '../content';
import {useReveals} from '../hooks/useReveals';
import {scrollToHash} from '../lib/scroll';

const go = (e: MouseEvent<HTMLAnchorElement>) => {
  e.preventDefault();
  scrollToHash(e.currentTarget.getAttribute('href')!);
};

/**
 * Straight after the Earthrise: what this page is, in plain words. A crescent
 * Moon hangs off the top-right; the facts run in one strip beneath, then the
 * links to the interactive parts further down.
 */
export function About() {
  const ref = useReveals<HTMLElement>();
  return (
    <section ref={ref} id="about" aria-labelledby="about-title" className="relative overflow-hidden bg-void px-4 pt-24 pb-20 sm:px-6 md:px-[5vw] md:pt-28 md:pb-28">
      {/* The crescent, cropped by the top edge. Screen-blended so its black sky
          drops out; a fade over the top edge hides the crop line. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <img
          src="/media/about/moon.webp"
          alt=""
          width={1024}
          height={1024}
          loading="lazy"
          decoding="async"
          className="absolute top-[-62vw] left-[22vw] w-[118vw] max-w-none opacity-45 mix-blend-screen select-none sm:top-[-44vw] sm:left-[34vw] sm:w-[90vw] lg:top-[-29vw] lg:left-[36vw] lg:w-[62vw] lg:opacity-100"
        />
        <div className="absolute inset-x-0 top-0 h-[14%] bg-gradient-to-b from-void to-transparent" />
      </div>

      <div className="relative max-w-[48rem] lg:max-w-[58%]" data-reveal>
        <p className="font-mono text-[0.75rem] tracking-[0.16em] text-earth uppercase md:text-[0.8125rem]">{about.eyebrow}</p>
        <h2 id="about-title" className="mt-4 font-display text-[clamp(2.125rem,4.3vw,5rem)] leading-[1.06] tracking-[0.01em] text-white">
          {about.heading}
        </h2>
        <p className="mt-7 max-w-[40rem] text-lead text-regolith/85">{about.lead}</p>
      </div>

      <dl className="relative mt-14 grid grid-cols-2 rounded-[10px] ring-1 ring-white/15 md:mt-16 md:grid-cols-4" data-reveal style={{transitionDelay: '100ms'}}>
        {about.facts.map((f, i) => (
          <div
            key={f.label}
            className={`relative px-5 py-5 md:px-[3%] md:py-6 ${i >= 2 ? 'border-t border-white/12 md:border-t-0' : ''} ${
              i % 2 === 1 ? 'before:absolute before:inset-y-4 before:left-0 before:w-px before:bg-white/15' : i === 2 ? 'md:before:absolute md:before:inset-y-4 md:before:left-0 md:before:w-px md:before:bg-white/15' : ''
            }`}
          >
            <dt className="font-mono text-[0.75rem] tracking-[0.16em] text-earth uppercase md:text-[0.8125rem]">{f.label}</dt>
            <dd className="mt-2 font-display text-[clamp(0.9375rem,1.65vw,1.5rem)] leading-snug text-sunlit">{f.value}</dd>
          </div>
        ))}
      </dl>

      <nav aria-label={about.tourLabel} className="relative mt-12 md:mt-14" data-reveal style={{transitionDelay: '160ms'}}>
        <p className="font-mono text-[0.75rem] tracking-[0.16em] text-earth uppercase md:text-[0.8125rem]">{about.tourLabel}</p>
        <ol className="mt-5 grid gap-3 sm:grid-cols-2 md:gap-4 lg:grid-cols-4">
          {about.tour.map((t, i) => (
            <li key={t.href}>
              <a
                href={t.href}
                onClick={go}
                className="group flex items-center gap-5 rounded-[10px] px-6 py-5 ring-1 ring-white/15 transition-[background-color,box-shadow] hover:bg-white/[0.03] hover:ring-earth/60 md:py-6"
              >
                <span className="font-mono text-[1rem] text-earth">0{i + 1}</span>
                <span className="flex-1 font-display text-[clamp(0.9375rem,1.25vw,1.125rem)] text-sunlit">{t.title}</span>
                <span aria-hidden="true" className="text-[1.125rem] text-regolith/80 transition-[color,translate] group-hover:translate-x-1 group-hover:text-earth">
                  →
                </span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </section>
  );
}
