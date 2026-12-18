'use client';

import {useEffect} from 'react';
import {About} from './components/About';
import {Footer, Header} from './components/Chrome';
import {Cursor} from './components/Cursor';
import {Earthrise} from './components/Earthrise';
import {Faq} from './components/Faq';
import {Gravity} from './components/Gravity';
import {MissionLog} from './components/MissionLog';
import {Missions} from './components/Missions';
import {MoonTonight} from './components/MoonTonight';
import {Reserve} from './components/Reserve';
import {ScrollBar} from './components/ScrollBar';
import {Trajectory} from './components/Trajectory';
import {useReducedMotion} from './hooks/useReducedMotion';
import {startScroll} from './lib/scroll';

export default function App() {
  const reduced = useReducedMotion();
  // The pinned stages depend on scroll position; always start at the top.
  useEffect(() => {
    const previous = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    return () => { history.scrollRestoration = previous; };
  }, []);
  useEffect(() => startScroll(reduced), [reduced]);

  return (
    <>
      <Header />
      <main>
        <Earthrise />
        <About />
        <MissionLog />
        <Trajectory />
        <Gravity />
        <Missions />
        <MoonTonight />
        <Faq />
        <Reserve />
      </main>
      <Footer />
      <ScrollBar />
      <Cursor />
    </>
  );
}
