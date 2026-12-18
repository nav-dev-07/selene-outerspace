import type {MouseEvent} from 'react';
import {missions} from '../content';
import {useReveals} from '../hooks/useReveals';
import {scrollToHash} from '../lib/scroll';

const toReserve = (e: MouseEvent<HTMLAnchorElement>, name: string) => {
  e.preventDefault();
  const radio = document.querySelector<HTMLInputElement>(`#reserve input[name="mission"][value="${name}"]`);
  // A real click, so React's change handling (and the boarding pass) sees it.
  radio?.click();
  scrollToHash('#reserve');
};

/**
 * Three mission classes as photo cards: a scene from the trip on top, fading
 * into the card, then its length, highlights and a way onto the list.
 */
export function Missions() {
  const ref = useReveals<HTMLElement>();
  return (
    <section ref={ref} id="missions" aria-labelledby="missions-title" className="relative bg-void px-4 py-24 sm:px-6 md:px-[3vw] md:py-32">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between" data-reveal>
        <div>
          <p className="font-mono text-[0.8125rem] tracking-[0.2em] text-earth uppercase md:text-[0.9375rem]">{missions.eyebrow}</p>
          <h2 id="missions-title" className="mt-2 font-display text-[clamp(2.125rem,4.6vw,4.5rem)] leading-[1.08] text-sunlit">
            {missions.heading}
          </h2>
        </div>
        <p className="font-mono text-[0.6875rem] tracking-[0.16em] text-regolith/55 uppercase md:mb-3 md:text-[0.75rem]">{missions.note}</p>
      </div>

      <ol className="mt-12 grid gap-5 md:mt-14 lg:grid-cols-3 lg:items-center lg:gap-6">
        {missions.items.map((m, i) => (
          <li
            key={m.name}
            data-reveal
            style={{transitionDelay: `${i * 110}ms`}}
            className={`group relative flex flex-col overflow-hidden rounded-[16px] bg-void-2/80 ring-1 transition-[translate,box-shadow] duration-500 hover:-translate-y-1.5 ${
              m.featured
                ? 'ring-[1.5px] ring-earth/80 shadow-[0_0_0_1px_rgb(111_182_255/0.15),0_30px_90px_-30px_rgb(111_182_255/0.45)]'
                : 'ring-white/12 hover:ring-white/25'
            }`}
          >
            {/* The scene. */}
            <div className={`relative overflow-hidden ${m.featured ? 'h-[clamp(15rem,24vw,21.5rem)]' : 'h-[clamp(14rem,21vw,19rem)]'}`}>
              <img
                src={m.image}
                alt=""
                width={1200}
                height={600}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 size-full object-cover transition-transform duration-[1.6s] ease-out group-hover:scale-[1.04]"
              />
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-transparent from-45% to-void-2" />
              {m.featured && (
                <span className="absolute top-5 left-5 rounded-[4px] bg-earth px-3 py-1.5 font-mono text-[0.6875rem] tracking-[0.2em] text-void uppercase md:top-6 md:left-7 md:text-[0.75rem]">
                  Most requested
                </span>
              )}
              <h3 className="absolute bottom-3 left-6 font-display text-[clamp(1.625rem,2.5vw,2.5rem)] tracking-[0.06em] text-white uppercase [text-shadow:0_2px_24px_rgb(0_0_0/0.6)] md:left-8">
                {m.name}
              </h3>
            </div>

            <div className={`flex flex-1 flex-col px-6 pt-5 pb-8 md:px-8 ${m.featured ? 'md:pb-12' : 'md:pb-10'}`}>
              <p className="flex items-baseline gap-4">
                <span className="font-display text-[clamp(3rem,4.4vw,4.5rem)] leading-none text-sunlit">{m.days}</span>
                <span className="font-mono text-[0.8125rem] tracking-[0.2em] text-regolith/80 uppercase md:text-[0.9375rem]">days</span>
              </p>
              <ul className="mt-6 space-y-3 border-t border-white/12 pt-6">
                {m.lines.map((l) => (
                  <li key={l} className="flex items-center gap-4 text-[1rem] text-regolith/90 md:text-[1.0625rem]">
                    <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-earth" />
                    {l}
                  </li>
                ))}
              </ul>
              <a
                href="#reserve"
                onClick={(e) => toReserve(e, m.name)}
                className={`mt-9 rounded-[6px] px-5 py-4 text-center font-mono text-[0.8125rem] tracking-[0.22em] uppercase transition-colors md:text-[0.875rem] ${
                  m.featured ? 'bg-earth text-void hover:bg-[#8fc6ff]' : 'text-sunlit ring-1 ring-white/35 hover:bg-white hover:text-void'
                }`}
              >
                {m.cta}
              </a>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
