import {useState} from 'react';
import {faq} from '../content';
import {useReveals} from '../hooks/useReveals';

/** Questions, one open at a time. The first — "is this real?" — starts open. */
export function Faq() {
  const ref = useReveals<HTMLElement>();
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section ref={ref} id="faq" aria-labelledby="faq-title" className="relative bg-void px-4 py-28 sm:px-6 md:px-[6vw] md:py-36">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
        <div data-reveal>
          <p className="font-mono text-label text-earth uppercase">{faq.eyebrow}</p>
          <h2 id="faq-title" className="mt-4 font-display text-display text-white">
            {faq.heading}
          </h2>
        </div>

        <ul className="border-t border-white/10" data-reveal style={{transitionDelay: '120ms'}}>
          {faq.items.map((item, i) => {
            const isOpen = open === i;
            return (
              <li key={item.q} className="border-b border-white/10">
                <h3>
                  <button
                    type="button"
                    id={`faq-q-${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`faq-a-${i}`}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="group flex w-full items-center gap-5 py-6 text-left"
                  >
                    <span className="font-mono text-label text-earth">{String(i + 1).padStart(2, '0')}</span>
                    <span className="flex-1 font-display text-[0.9375rem] tracking-[0.06em] text-white uppercase transition-colors group-hover:text-earth md:text-[1.0625rem]">{item.q}</span>
                    <span
                      aria-hidden="true"
                      className={`relative size-4 shrink-0 text-regolith/70 transition-transform duration-500 before:absolute before:inset-x-0 before:top-1/2 before:h-px before:bg-current after:absolute after:inset-y-0 after:left-1/2 after:w-px after:bg-current after:transition-opacity ${isOpen ? 'rotate-180 after:opacity-0' : ''}`}
                    />
                  </button>
                </h3>
                <div
                  id={`faq-a-${i}`}
                  role="region"
                  aria-labelledby={`faq-q-${i}`}
                  inert={!isOpen}
                  className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.2,0.7,0.1,1)] ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
                >
                  <div className="overflow-hidden">
                    <p className="max-w-[44rem] pb-7 pl-[calc(1.25rem+2ch)] text-body text-regolith/70">{item.a}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
