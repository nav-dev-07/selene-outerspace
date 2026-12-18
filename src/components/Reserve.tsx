import {useEffect, useState, type FormEvent} from 'react';
import {brand, missions, reserve} from '../content';
import {useReveals} from '../hooks/useReveals';

type Status = 'idle' | 'invalid' | 'sent';
type Draft = {name: string; mission: string};

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
/** A UTC date as "20 JUL 2031" — no locale, so server and browser agree. */
const stamp = (ms: number) => {
  const d = new Date(ms);
  return `${String(d.getUTCDate()).padStart(2, '0')} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
};

/** A small stable hash, so a name always gets the same seat and barcode. */
function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** A live preview of the pass, filled in as the form is typed. Clearly not a ticket. */
function BoardingPass({draft, sent}: {draft: Draft; sent: boolean}) {
  const mission = missions.items.find((m) => m.name === draft.mission) ?? missions.items[0];
  const name = draft.name.trim();
  const h = hash(`${name.toLowerCase()}|${mission.name}`);
  const launch = new Date(reserve.window).getTime();
  const seat = `${(h % 8) + 1}${'ABCD'[(h >>> 3) & 3]}`;
  const bars = Array.from({length: 44}, (_, i) => 1 + ((h >>> (i % 29)) & 3));
  const to = mission.name === 'Orbiter' ? 'Lunar orbit' : 'Base Tranquillity';

  const cell = (label: string, value: string, accent = false, wide = false) => (
    <div className={`min-w-0 ${wide ? 'max-sm:col-span-2' : ''}`}>
      <p className="font-mono text-label text-regolith/50 uppercase">{label}</p>
      <p className={`mt-2 font-display text-[1rem] tracking-[0.06em] uppercase md:text-[1.125rem] ${accent ? 'text-earth' : 'text-white'}`}>{value}</p>
    </div>
  );
  const total = bars.reduce((a, b) => a + b, 0);

  return (
    <figure aria-label="Boarding pass preview" className="relative w-full overflow-hidden rounded-[14px] bg-void-2 shadow-[0_40px_120px_-40px_rgb(111_182_255/0.35)] ring-1 ring-white/15">
      <div className="flex items-center justify-between gap-4 bg-white/[0.04] px-6 py-4 md:px-10 md:py-5">
        <span className="flex items-center gap-3 font-display text-[0.9375rem] tracking-[0.36em] text-white md:text-[1.125rem]">{brand.wordmark}</span>
        <span className="font-mono text-label text-regolith/60 uppercase">Boarding pass · Preview</span>
      </div>

      <div className="grid md:grid-cols-[1fr_auto]">
        <div className="min-w-0 space-y-8 px-6 py-8 md:px-10 md:py-10">
          <div>
            <p className="font-mono text-label text-regolith/50 uppercase">Passenger</p>
            <p className={`mt-2 truncate font-display text-[1.5rem] tracking-[0.08em] uppercase md:text-[2.25rem] ${name ? 'text-white' : 'text-regolith/30'}`}>{name || 'Your name here'}</p>
          </div>
          <div className="flex items-center gap-4 font-display text-[1.5rem] tracking-[0.1em] text-white md:gap-8 md:text-[3rem]">
            EARTH
            <span aria-hidden="true" className="relative h-px flex-1 bg-[linear-gradient(to_right,rgb(255_255_255/0.25)_50%,transparent_0)] bg-[length:10px_1px]">
              <span className="absolute top-1/2 left-1/2 size-2.5 -translate-1/2 rounded-full bg-earth shadow-[0_0_16px_4px_rgb(111_182_255/0.6)]" />
            </span>
            MOON
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-6 border-t border-white/10 pt-7 sm:grid-cols-3 lg:flex lg:justify-between lg:gap-8">
            {cell('Mission', mission.name, true)}
            {cell('Launch', stamp(launch))}
            {cell('Return', stamp(launch + mission.days * 86_400_000))}
            {cell('To', to, false, true)}
            {cell('Days', String(mission.days))}
            {cell('Pad', '39A')}
          </div>
        </div>

        {/* Tear-off stub, with the punched notches where it would tear. */}
        <div className="relative flex flex-col justify-between gap-6 border-dashed border-white/20 px-6 py-8 max-md:border-t md:w-[16rem] md:border-l md:px-8 md:py-10">
          <span aria-hidden="true" className="absolute size-6 rounded-full bg-void ring-1 ring-white/15 max-md:top-0 max-md:-left-3 max-md:-translate-y-1/2 md:-top-3 md:left-0 md:-translate-x-1/2" />
          <span aria-hidden="true" className="absolute size-6 rounded-full bg-void ring-1 ring-white/15 max-md:top-0 max-md:-right-3 max-md:-translate-y-1/2 md:-bottom-3 md:left-0 md:-translate-x-1/2" />
          <div className="flex items-end justify-between gap-6 md:block">
            <div>
              <p className="font-mono text-label text-regolith/50 uppercase">Seat</p>
              <p className="mt-2 font-display text-[2.5rem] leading-none text-white md:text-[3.5rem]">{seat}</p>
            </div>
            <div className="md:mt-6">
              <p className="font-mono text-label text-regolith/50 uppercase">Boarding</p>
              <p className="mt-2 font-display text-[1rem] tracking-[0.06em] text-white">T−3 HRS</p>
            </div>
          </div>
          <svg viewBox={`0 0 ${total} 40`} preserveAspectRatio="none" className="h-14 w-full" aria-hidden="true">
            {bars.map((w, i) => (i % 2 === 0 ? <rect key={i} x={bars.slice(0, i).reduce((a, b) => a + b, 0)} y="0" width={w} height="40" fill="#c9ccd3" /> : null))}
          </svg>
        </div>
      </div>

      <p className="border-t border-white/10 px-6 py-3.5 text-center font-mono text-label text-regolith/40 uppercase md:px-10">Concept only · Not a ticket · Not valid for travel</p>
      {sent && (
        <span className="pointer-events-none absolute top-1/2 left-1/2 -translate-1/2 -rotate-12 rounded-[6px] bg-void/60 px-5 py-2.5 font-display text-[1.25rem] tracking-[0.2em] whitespace-nowrap text-sunlit uppercase ring-2 ring-sunlit/70 backdrop-blur-sm animate-[leg-in_0.5s_ease-out] md:text-[1.75rem]">
          On the manifest
        </span>
      )}
    </figure>
  );
}

function useCountdown(target: string) {
  // Server HTML and the first client render must agree before the clock starts.
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const ms = now === null ? 0 : Math.max(0, new Date(target).getTime() - now);
  const s = Math.floor(ms / 1000);
  return {d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60};
}

/**
 * Waitlist. Ticking launch-window countdown on one side, the manifest form on
 * the other; the form hands a drafted message to the visitor's mail app.
 */
export function Reserve() {
  const ref = useReveals<HTMLElement>();
  const t = useCountdown(reserve.window);
  const [status, setStatus] = useState<Status>('idle');
  const [draft, setDraft] = useState<Draft>({name: '', mission: 'Lander'});

  // Reads the (uncontrolled) form so outside writes — the mission cards tick
  // a mission directly — show up on the pass too.
  const onChange = (e: FormEvent<HTMLFormElement>) => {
    const data = new FormData(e.currentTarget);
    setDraft({name: String(data.get('name') ?? ''), mission: String(data.get('mission') ?? 'Lander')});
    setStatus('idle');
  };

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      setStatus('invalid');
      form.reportValidity();
      return;
    }
    const data = new FormData(form);
    const subject = encodeURIComponent(`Manifest: ${String(data.get('mission'))}`);
    const body = encodeURIComponent(`Name: ${String(data.get('name'))}\nEmail: ${String(data.get('email'))}\nMission: ${String(data.get('mission'))}`);
    window.location.href = `mailto:${brand.email}?subject=${subject}&body=${body}`;
    setStatus('sent');
    setDraft({name: String(data.get('name')), mission: String(data.get('mission'))});
  };

  const field =
    'w-full rounded-[10px] bg-white/[0.05] px-5 py-4 text-body text-white ring-1 ring-white/25 outline-none transition-shadow placeholder:text-regolith/55 focus:ring-earth user-invalid:ring-red-400/70';
  const fieldLabel = 'mb-2.5 block font-mono text-[0.75rem] tracking-[0.2em] text-white uppercase md:text-[0.8125rem]';
  const units: [string, number][] = [
    ['Days', t.d],
    ['Hrs', t.h],
    ['Min', t.m],
    ['Sec', t.s],
  ];

  return (
    <section ref={ref} id="reserve" aria-labelledby="reserve-title" className="relative overflow-hidden bg-void pb-28 md:pb-40">
      {/* The launch pad at dusk, under everything above the boarding pass. */}
      <div className="relative">
        <div aria-hidden="true" className="absolute inset-0">
          <img
            src="/media/reserve/launchpad.webp"
            alt=""
            width={1672}
            height={941}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 size-full object-cover object-[22%_60%] select-none"
          />
          {/* Keep the words readable, and melt into the page above and below. */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgb(5_7_12/0.55),rgb(5_7_12/0.15)_45%,transparent_70%)] max-md:bg-[rgb(5_7_12/0.45)]" />
          <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-void to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-void to-transparent" />
        </div>

        <div className="relative grid gap-12 px-4 pt-32 pb-24 sm:px-6 md:px-[4vw] md:pt-44 md:pb-36 lg:grid-cols-[1fr_minmax(0,42rem)] lg:items-center lg:gap-14">
          <div data-reveal>
            <p className="font-mono text-[0.8125rem] tracking-[0.2em] text-earth uppercase md:text-[0.9375rem]">{reserve.eyebrow}</p>
            <h2 id="reserve-title" className="mt-4 font-display text-[clamp(2.125rem,4.2vw,4.75rem)] leading-[1.04] text-sunlit [text-shadow:0_2px_30px_rgb(0_0_0/0.45)]">
              {reserve.heading}
            </h2>
            <p className="mt-6 max-w-[34rem] text-lead text-white/90 [text-shadow:0_1px_16px_rgb(0_0_0/0.6)]">{reserve.body}</p>

            <div className="mt-12">
              <p className="font-mono text-[0.75rem] tracking-[0.2em] text-white uppercase md:text-[0.8125rem]">{reserve.windowLabel}</p>
              <div className="mt-4 grid max-w-[38rem] grid-cols-[1.5fr_repeat(3,minmax(0,1fr))] gap-2 md:gap-3" role="timer" aria-label={`${t.d} days, ${t.h} hours, ${t.m} minutes until the next launch window`}>
                {units.map(([label, v]) => (
                  <div key={label} className="brackets min-w-0 px-1 py-4 text-center text-white/70 sm:px-2 lg:px-3">
                    <span className="block font-display text-[1.375rem] text-sunlit tabular-nums sm:text-[1.75rem] lg:text-[clamp(1.5rem,2.5vw,2.75rem)]">{String(v).padStart(2, '0')}</span>
                    <span className="mt-1.5 block font-mono text-[0.6875rem] tracking-[0.2em] text-white uppercase md:text-[0.8125rem]">{label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <form
            noValidate
            onSubmit={onSubmit}
            onChange={onChange}
            aria-describedby="reserve-status"
            className="space-y-6 rounded-[18px] bg-[rgb(22_28_42/0.5)] p-6 shadow-[0_40px_100px_-40px_rgb(0_0_0/0.9)] ring-1 ring-white/20 backdrop-blur-xl md:p-10"
            data-reveal
            style={{transitionDelay: '120ms'}}
          >
            <label className="block">
              <span className={fieldLabel}>Name</span>
              <input name="name" required autoComplete="name" placeholder="As it should appear on the manifest" className={field} />
            </label>
            <label className="block">
              <span className={fieldLabel}>Email</span>
              <input name="email" type="email" required autoComplete="email" placeholder="you@earth.com" className={field} />
            </label>
            <fieldset>
              <legend className={fieldLabel}>Mission</legend>
              <div className="grid gap-3 sm:grid-cols-3">
                {missions.items.map((m) => (
                  <label key={m.name} className="relative">
                    <input type="radio" name="mission" value={m.name} defaultChecked={m.name === 'Lander'} className="peer sr-only" />
                    <span className="block cursor-pointer rounded-[10px] px-3 py-3.5 text-center text-[0.9375rem] whitespace-nowrap text-white ring-1 ring-white/30 transition-colors peer-checked:bg-earth peer-checked:text-void peer-checked:ring-earth peer-focus-visible:outline-[1.5px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-earth hover:ring-white/60">
                      {m.name} · {m.days} days
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <button
              type="submit"
              className="w-full rounded-[10px] bg-earth px-5 py-4.5 font-mono text-[0.8125rem] tracking-[0.2em] text-void uppercase md:tracking-[0.3em] shadow-[0_10px_40px_-10px_rgb(111_182_255/0.7)] transition-colors hover:bg-[#8fc6ff] md:text-[1rem]"
            >
              Add me to the manifest
            </button>
            <p id="reserve-status" role="status" className="-mt-2 min-h-[1.25rem] text-[0.8125rem] text-white/80">
              {status === 'invalid' && 'Name and a valid email, please — the manifest is strict.'}
              {status === 'sent' && `Your mail app should be open with your request drafted. If not: ${brand.email}.`}
            </p>
          </form>
        </div>
      </div>

      <div className="relative mt-4 px-4 sm:px-6 md:px-[6vw]" data-reveal>
        <p className="mb-5 text-center font-mono text-label text-regolith/50 uppercase">Your boarding pass · fills in as you type</p>
        <BoardingPass draft={draft} sent={status === 'sent'} />
      </div>
    </section>
  );
}
