/**
 * Every word on the page. SELENE is a concept brand — names, dates and
 * missions are illustrative placeholders, and the page says so.
 */

export const brand = {
  name: 'Selene',
  wordmark: 'SELENE',
  email: 'crew@selene.space',
};

export const nav = [
  {label: 'About', href: '#about'},
  {label: 'Log', href: '#log'},
  {label: 'Trajectory', href: '#trajectory'},
  {label: 'Gravity', href: '#gravity'},
  {label: 'Missions', href: '#missions'},
  {label: 'FAQ', href: '#faq'},
];

export const hero = {
  title: 'EARTHRISE',
  kicker: 'Holidays on the Moon · a design concept',
  question: 'What if you could take a holiday on the Moon?',
  answer: 'SELENE imagines one: a three-day flight, a stay on the Sea of Tranquillity, and the Earth hanging in a black sky.',
  site: 'Mare Tranquillitatis · 0.67°N 23.47°E',
};

export const about = {
  eyebrow: 'What is Selene',
  heading: 'Holidays on the Moon, designed before they exist.',
  lead: 'SELENE is a design concept for lunar tourism: what booking, flying to and staying on the Moon could feel like for people who are not astronauts.',
  facts: [
    {label: 'What', value: 'Guided Moon trips'},
    {label: 'How long', value: '6 – 28 days'},
    {label: 'Where', value: 'Sea of Tranquillity'},
    {label: 'Status', value: 'Concept only'},
  ],
  tourLabel: 'Explore the trip',
  tour: [
    {href: '#log', title: 'The trip'},
    {href: '#trajectory', title: 'The flight path'},
    {href: '#gravity', title: 'Lunar gravity'},
    {href: '#tonight', title: 'Tonight’s Moon'},
  ],
};

export const intro = {
  eyebrow: 'Mission log',
  heading: 'The first holiday that leaves the planet.',
  body: 'Four days out, a week on the surface, and one view nobody has ever forgotten. This is the trip, frame by frame.',
};

export const log = [
  {tag: 'T−0', title: 'Launch', body: 'Nine minutes of thunder, then silence and the curve of the Earth.', image: '/media/cards/m1-launch.webp'},
  {tag: 'Day 3', title: 'Lunar orbit', body: 'The far side scrolls past the window. Your hand on the glass.', image: '/media/cards/m2-orbit.webp'},
  {tag: 'Day 4', title: 'Base Tranquillity', body: 'Pressurised domes, a hot meal, and a skylight pointed home.', image: '/media/cards/m3-base.webp'},
  {tag: 'Day 5', title: 'First steps', body: 'Footprints that will outlast every building you have ever seen.', image: '/media/cards/m4-walk.webp'},
];

/** Legs of the Earth → Moon trajectory, in drawing order. */
export const trajectory = {
  eyebrow: 'Trajectory',
  heading: '384,400 km, drawn as you scroll.',
  legs: [
    {day: 'Day 0', title: 'Parking orbit', body: 'Two laps of the Earth while the crew and craft are checked.'},
    {day: 'Day 0', title: 'Trans-lunar injection', body: 'A six-minute burn and you are on your way. No turning back for three days.'},
    {day: 'Day 3', title: 'Lunar orbit insertion', body: 'The engine fires behind the Moon, out of contact with Earth. Then: capture.'},
    {day: 'Day 4', title: 'Descent', body: 'Twelve minutes from orbit to the dust of Tranquillity.'},
  ],
};

export const missions = {
  eyebrow: 'Missions',
  heading: 'Three ways to leave.',
  note: 'Concept missions — durations illustrative.',
  items: [
    {name: 'Orbiter', image: '/media/missions/orbiter.webp', days: 6, lines: ['Two lunar orbits', 'Far-side flyover', 'Earthrise from orbit'], cta: 'Join the Orbiter list'},
    {name: 'Lander', image: '/media/missions/lander.webp', days: 10, lines: ['Four nights at Base Tranquillity', 'Two surface EVAs', 'The Earth, fixed in a black sky'], cta: 'Join the Lander list', featured: true},
    {name: 'Resident', image: '/media/missions/resident.webp', days: 28, lines: ['A full lunar day and night', 'Rover traverse to the highlands', 'Science crew rotation'], cta: 'Join the Resident list'},
  ],
};

export const gravity = {
  heading: 'Jump like you’re at Base Tranquillity.',
  body: 'The Moon pulls with about one-sixth of Earth’s gravity. Set your weight and your best jump, then press Jump to see both at real speed — inside the pressurised dome, no suit.',
};

export const tonight = {
  eyebrow: 'Tonight’s Moon',
  heading: 'Look up. The base is right there.',
  body: 'The Moon as it looks from Earth on any date, with Base Tranquillity marked. Drag through the month to watch sunrise and sunset sweep across the landing site — and see the Earth’s phase from the base, which is always the opposite of the Moon’s.',
  note: 'Phases computed from the average lunar month; accurate to about half a day. Shown as seen from the northern hemisphere.',
};

export const faq = {
  eyebrow: 'Questions',
  heading: 'Before you sign the manifest.',
  items: [
    {q: 'Is SELENE real?', a: 'No. SELENE is a design concept — a website imagining what lunar tourism might look and feel like. There is no company, no spacecraft and nothing for sale. The reserve form only drafts an email; it doesn’t book anything.'},
    {q: 'Do I need to be an astronaut?', a: 'In this concept, no. Travellers do two weeks of training, pass a medical, and learn to move in a suit. Professional crew fly the spacecraft.'},
    {q: 'How long does it take to get there?', a: 'About three days each way — the same as the Apollo missions. The Moon is around 384,400 km away, roughly a thousand times farther than the International Space Station.'},
    {q: 'Does the Earth really rise over the Moon?', a: 'From lunar orbit, yes: every two hours or so, as your spacecraft comes round from the far side. From the surface at Tranquillity it doesn’t rise at all — the Earth hangs almost still in the same patch of sky, slowly cycling through its phases. The opening scene takes some artistic licence.'},
    {q: 'How heavy would I feel?', a: 'About one-sixth of your Earth weight. A 70 kg person would weigh like 12 kg, and could jump around six times higher — try it in the gravity section above.'},
    {q: 'What would a trip like this cost?', a: 'The concept doesn’t set prices. For a sense of scale, real proposals to fly private passengers around the Moon have been priced in the tens of millions of dollars per seat.'},
  ],
};

export const reserve = {
  eyebrow: 'Reserve',
  heading: 'Put your name on the manifest.',
  body: 'No payment, no commitment. We’ll write when the next window opens.',
  /** Illustrative launch window for the countdown (the Apollo 11 anniversary). */
  window: '2031-07-20T20:17:00Z',
  windowLabel: 'Next launch window (concept)',
};
