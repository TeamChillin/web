'use client';

import Image from 'next/image';
import { useRef } from 'react';
import { StoreButtons } from '@/components/store-buttons';
import { clamp, isNarrow, useScene } from '@/components/use-scene';

/** 지도 위 좌표(%). narrow는 좁은 화면에서 쓰는 좌표. */
const MARKERS = [
  { text: '여기 줄 얼마나 길어?', image: 'coffee', left: false, wide: [42, 45], narrow: [43, 42] },
  { text: 'T1 우승 기원', image: 'trophy', left: true, wide: [58, 38], narrow: [56, 36.5] },
  { text: '고양이 발견', image: 'cat', left: false, wide: [40.5, 32], narrow: [43.5, 31] },
  { text: '버스킹 지금 시작', image: 'phone', left: true, wide: [57, 51], narrow: [55.5, 48] },
  { text: '마크 할 사람', image: 'cube', left: false, wide: [51.5, 25], narrow: [55.5, 25] },
  { text: '불꽃놀이 명당은 여기', image: 'rocket', left: false, wide: [45, 55.5], narrow: [43.5, 53.5] },
];

const mod = (n: number, m: number) => ((n % m) + m) % m;
const BLOCKS = Array.from({ length: 11 * 13 }, (_, i) => {
  const x = (i % 13) - 2;
  const y = Math.floor(i / 13) - 2;
  return {
    x: x * 150 + (y % 2 ? 40 : 0),
    y: y * 130,
    width: 128 - mod(y * 7 + x * 13, 3) * 14,
    fill: mod(y + x * 3, 11) === 0 ? '#a9d39a' : '#fff',
  };
});

/** 스크롤하면 기울어진 지도가 움직이고 마커가 하나씩 떨어진다. */
export function AppHereSection() {
  const ref = useRef<HTMLElement>(null);

  useScene(ref, (section) => {
    const pin = section.querySelector<HTMLElement>('.pin')!;
    const plane = section.querySelector<HTMLElement>('.plane')!;
    const anchors = [...section.querySelectorAll<HTMLElement>('.anchor')];
    const markers = [...section.querySelectorAll<HTMLElement>('.marker')];

    return {
      frame(p) {
        const narrow = isNarrow();
        plane.style.transform = `rotateX(${50 - 10 * p}deg) rotateZ(${-8 + 16 * p}deg) scale(${1 + 0.18 * p})`;
        anchors.forEach((anchor, i) => {
          const [left, top] = narrow ? MARKERS[i].narrow : MARKERS[i].wide;
          anchor.style.left = `${left}%`;
          anchor.style.top = `${top}%`;
        });

        // 마커는 지도와 달리 눕지 않도록, 기울어진 지도 위 지점의 화면 좌표만 따라간다.
        const origin = pin.getBoundingClientRect();
        const scale = narrow ? clamp(window.innerWidth / 605, 0.62, 0.95) : 1;
        const points = anchors.map((anchor) => anchor.getBoundingClientRect());
        markers.forEach((marker, i) => {
          const y = points[i].top - origin.top;
          marker.style.transform = `translate(${points[i].left - origin.left}px, ${y}px) scale(${scale})`;
          marker.style.zIndex = String(Math.round(y));
          marker.classList.toggle('on', p >= 0.05 + i * 0.13);
        });
      },
    };
  });

  return (
    <section ref={ref} id="app-here" className="scene scene-here">
      <div className="pin">
        <div className="plane">
          <svg aria-hidden="true" preserveAspectRatio="xMidYMid slice" viewBox="0 0 1200 800">
            <rect width="1200" height="800" fill="#dfe3e0" />
            <g transform="rotate(-14 600 400)">
              {BLOCKS.map((block) => (
                <rect key={`${block.x},${block.y}`} {...block} height="104" rx="8" />
              ))}
              <rect x="-300" y="364" width="1900" height="26" fill="#ffd34d" />
              <rect x="730" y="-300" width="20" height="1500" fill="#ffd34d" />
            </g>
          </svg>
          {MARKERS.map((marker) => (
            <span key={marker.image} className="anchor" />
          ))}
        </div>
        <div>
          {MARKERS.map((marker) => (
            <div key={marker.image} className={marker.left ? 'marker left' : 'marker'}>
              <div className="shadow-dot" />
              <div className="ripple" />
              <div className="drop">
                <Image src={`/images/here/markers/${marker.image}.webp`} loading="eager" alt="" width={240} height={240} />
              </div>
              <div className="bubble">{marker.text}</div>
            </div>
          ))}
        </div>
        <div className="scene-head">
          <p className="scene-name">
            <Image src="/images/here/logo.webp" alt="" width={40} height={40} />
            HERE
          </p>
          <h2>지금, 여기 있는 사람들이랑.</h2>
        </div>
        <StoreButtons
          app="HERE"
          appStoreUrl="https://apps.apple.com/kr/app/here-%ED%9E%88%EC%96%B4-%EC%9E%A5%EC%86%8C%EA%B8%B0%EB%B0%98-%EC%9D%B5%EB%AA%85-%EC%BB%A4%EB%AE%A4%EB%8B%88%ED%8B%B0/id6746250884"
          playStoreUrl="https://play.google.com/store/apps/details?id=com.hotdog.hereClient"
        />
      </div>
    </section>
  );
}
