'use client';

import Image from 'next/image';
import { useRef } from 'react';
import { StoreButtons } from '@/components/store-buttons';
import { easeOut, segment, useScene } from '@/components/use-scene';

const DONUT_COUNT = 16;

/** 껍데기 조각을 튀긴다. */
function throwShards(stage: HTMLElement, count: number) {
  for (let i = 0; i < count; i++) {
    const shard = document.createElement('i');
    const size = 10 + Math.random() * 24;
    const angle = Math.random() * Math.PI * 2;
    const distance = 100 + Math.random() * 180;
    const x = Math.cos(angle) * distance;
    const y = Math.sin(angle) * distance - 60;
    shard.style.cssText = `width:${size}px;height:${size * 0.7}px;clip-path:polygon(0 30%,55% 0,100% 45%,70% 100%,15% 85%)`;
    stage.append(shard);
    shard.animate(
      [
        { transform: 'none' },
        { transform: `translate(${x}px,${y}px) rotate(200deg)`, offset: 0.35, easing: 'ease-in' },
        { transform: `translate(${x * 1.5}px,${window.innerHeight * 0.8}px) rotate(620deg)` },
      ],
      { duration: 950, easing: 'ease-out' }
    ).onfinish = () => shard.remove();
  }
}

/** 마카다미아가 떨어져 두드려지고, 깨지면서 도넛이 쏟아진다. */
export function AppButakhaeSection() {
  const ref = useRef<HTMLElement>(null);

  useScene(ref, (section, { still }) => {
    const get = (selector: string) => section.querySelector<HTMLElement>(selector)!;
    const stage = get('.stage');
    const ground = get('.ground');
    const kernel = get('.kernel');
    const whole = get('.whole');
    const top = get('.half-top');
    const bottom = get('.half-bottom');
    const donuts = [...section.querySelectorAll<HTMLElement>('.donut')];
    let cracked = false;

    const tap = () => {
      if (still) return;
      throwShards(stage, 4);
      stage.animate(
        [
          { transform: 'none' },
          { transform: 'scale(1.1,.88)' },
          { transform: 'rotate(-4deg)' },
          { transform: 'rotate(3deg)' },
          { transform: 'none' },
        ],
        320
      );
    };
    stage.addEventListener('click', tap);

    return {
      frame(p) {
        const height = window.innerHeight;
        const width = stage.offsetWidth;
        const fall = segment(p, 0.02, 0.16) ** 2;
        const bounce = Math.sin(segment(p, 0.16, 0.24) * Math.PI) * height * 0.07;
        const squash = Math.sin(segment(p, 0.145, 0.18) * Math.PI) * 0.16;
        const knock = segment(p, 0.26, 0.46);
        const wobble = knock > 0 && knock < 1 ? Math.sin(knock * Math.PI * 10) * (4 + 8 * knock) : 0;
        const open = easeOut(segment(p, 0.5, 0.72));

        const nowCracked = p >= 0.42;
        if (nowCracked !== cracked) {
          cracked = nowCracked;
          if (cracked && !still) throwShards(stage, 9);
        }

        const base = `translateY(${(fall - 1) * height - bounce}px) rotate(${wobble}deg) scale(${1 + squash},${1 - squash})`;
        whole.style.transform = base;
        whole.style.opacity = cracked ? '0' : '1';
        top.style.opacity = bottom.style.opacity = cracked ? '1' : '0';
        top.style.transform = `${base} translate(${-width * 0.62 * open}px,${-width * 0.34 * open + width * 0.5 * open * open}px) rotate(${-58 * open}deg)`;
        bottom.style.transform = `${base} translate(${width * 0.6 * open}px,${width * 0.24 * open}px) rotate(${46 * open}deg)`;
        kernel.style.opacity = open > 0 ? '1' : '0';
        kernel.style.transform = `scale(${0.72 + 0.22 * open})`;
        ground.style.transform = `scale(${0.3 + 0.7 * fall})`;
        ground.style.opacity = String(fall);

        donuts.forEach((donut, i) => {
          const q = segment(p, 0.56 + (i % 4) * 0.015, 0.9 + (i % 5) * 0.02);
          const angle = (-Math.PI * (i + 0.5)) / DONUT_COUNT;
          const reach = 0.5 + ((i * 7) % 5) * 0.13;
          const spread = Math.min(window.innerWidth * 0.56, width * 1.7);
          const x = Math.cos(angle) * spread * easeOut(q) * reach * 1.25;
          const y = Math.sin(angle) * height * 0.62 * easeOut(q) * reach + height * 0.42 * q * q;
          donut.style.opacity = q > 0 ? '1' : '0';
          donut.style.transform = `translate(${x}px,${y}px) rotate(${q * (i % 2 ? 300 : -260)}deg) scale(${0.5 + (0.6 * ((i * 3) % 4)) / 4})`;
        });
      },
      destroy: () => stage.removeEventListener('click', tap),
    };
  });

  return (
    <section ref={ref} id="app-butakhae" className="scene scene-butakhae">
      <div className="pin">
        <div className="scene-head">
          <p className="scene-name">
            <Image src="/images/butakhae/paw.webp" alt="" width={40} height={40} />
            부탁해
          </p>
          <h2>깨면, 쏟아진다.</h2>
        </div>
        <button type="button" className="stage" aria-label="마카다미아 두드리기">
          <span className="ground" />
          <span>
            {Array.from({ length: DONUT_COUNT }, (_, i) => (
              <Image key={i} className="donut" src="/images/butakhae/coin.webp" loading="eager" alt="" width={200} height={200} />
            ))}
          </span>
          <Image className="kernel" src="/images/butakhae/clear.webp" loading="eager" alt="" width={600} height={600} />
          <Image className="whole" src="/images/butakhae/full.webp" loading="eager" alt="" width={600} height={600} />
          <Image className="half-top" src="/images/butakhae/broken.webp" loading="eager" alt="" width={600} height={600} />
          <Image className="half-bottom" src="/images/butakhae/broken.webp" loading="eager" alt="" width={600} height={600} />
        </button>
        <StoreButtons
          app="부탁해"
          appStoreUrl="https://apps.apple.com/kr/app/%EB%B6%80%ED%83%81%ED%95%B4-%EC%95%B1%ED%85%8C%ED%81%AC-%EC%9E%AC%ED%83%9D-%EC%95%84%EB%A5%B4%EB%B0%94%EC%9D%B4%ED%8A%B8/id6756806604"
          playStoreUrl="https://play.google.com/store/apps/details?id=com.hotdog.butakhae"
        />
      </div>
    </section>
  );
}
