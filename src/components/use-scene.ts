'use client';

import { RefObject, useEffect, useRef } from 'react';

export const clamp = (x: number, min = 0, max = 1) => Math.min(max, Math.max(min, x));
/** 진행도 p가 a~b 구간의 어디쯤인지 0~1로 바꾼다. */
export const segment = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
export const easeOut = (x: number) => 1 - (1 - x) ** 3;

/** 하단 버튼 등 좁은 화면 배치를 쓰는 기준. scenes.css의 900px과 맞춘다. */
export const isNarrow = () => window.innerWidth <= 900;

export type SceneContext = { still: boolean };
export type Scene = { frame: (progress: number) => void; destroy?: () => void };

/**
 * 고정(sticky) 섹션의 스크롤 진행도(0~1)를 화면에 보이는 동안 매 프레임 넘겨준다.
 * 모션 줄이기 설정이면 완성된 장면(진행도 1)만 그린다.
 */
export function useScene<T extends HTMLElement>(
  ref: RefObject<T | null>,
  setup: (section: T, context: SceneContext) => Scene
) {
  const setupRef = useRef(setup);

  useEffect(() => {
    const section = ref.current;
    if (!section) return;

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scene = setupRef.current(section, { still });
    let raf = 0;

    const loop = () => {
      const rect = section.getBoundingClientRect();
      scene.frame(still ? 1 : clamp(-rect.top / Math.max(1, rect.height - window.innerHeight)));
      raf = requestAnimationFrame(loop);
    };
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry.isIntersecting) raf = requestAnimationFrame(loop);
    });
    observer.observe(section);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      scene.destroy?.();
    };
  }, [ref]);
}
