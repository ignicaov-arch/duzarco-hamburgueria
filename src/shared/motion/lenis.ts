import 'lenis/dist/lenis.css';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

export function initAppLenis(): () => void {
  const lenis = new Lenis({
    respectReducedMotion: false,
    lerp: 0.06,
    wheelMultiplier: 1.1,
    overscroll: true,
    smoothWheel: true,
    syncTouch: true,
    syncTouchLerp: 0.075,
    touchMultiplier: 1.5,
    autoRaf: false,
    prevent: (node) => Boolean(
      node.closest('[data-lenis-prevent], .ui-scroll-area')
    )
  });

  if (typeof window !== 'undefined') {
    window.__lenis = lenis;
  }

  lenis.on('scroll', ScrollTrigger.update);

  const onLenisTick = (time: number) => {
    lenis.raf(time * 1000);
  };
  gsap.ticker.add(onLenisTick);
  gsap.ticker.lagSmoothing(0);

  return () => {
    gsap.ticker.remove(onLenisTick);
    lenis.off('scroll', ScrollTrigger.update);
    lenis.destroy();
    if (typeof window !== 'undefined' && window.__lenis === lenis) {
      delete window.__lenis;
    }
  };
}

export function smoothScrollToElement(el: HTMLElement | null, offset = -124): void {
  if (!el) return;
  if (typeof window !== 'undefined' && window.__lenis) {
    window.__lenis.scrollTo(el, { offset });
    return;
  }
  const top = el.getBoundingClientRect().top + window.scrollY + offset;
  window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
}

export function smoothScrollToTop(immediate = true): void {
  if (typeof window !== 'undefined' && window.__lenis) {
    window.__lenis.scrollTo(0, { immediate });
    return;
  }
  window.scrollTo({ top: 0 });
}
