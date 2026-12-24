'use client';

import Image from 'next/image';
import { useRef } from 'react';
import { StoreButtons } from '@/components/store-buttons';
import { clamp, isNarrow, segment, useScene } from '@/components/use-scene';

const FRAME_COUNT = 128;
const BACKGROUND = '#070d0a';
/** 카메라가 비스듬히 봐도 오른쪽 끝이 보이지 않도록 캔버스를 화면보다 넓게 잡는다. */
const CANVAS_RATIO = 1.35;
/** 문구가 떠 있는 스크롤 구간. */
const FEATURES = [
  { text: '물·비료 준 날을 캘린더로 한눈에', from: 0.06, to: 0.4 },
  { text: '날짜별 사진으로 남기는 성장 기록', from: 0.33, to: 0.68 },
  { text: '식물 이야기를 나누는 커뮤니티', from: 0.6, to: 0.97 },
];

/** 프레임 파일을 받아 두고, 메모리를 아끼려고 지금 보이는 프레임 근처만 펼쳐 둔다. */
function createFilm(small: boolean) {
  const keep = small ? 7 : 11;
  const files: (Blob | undefined)[] = Array(FRAME_COUNT);
  const bitmaps: (ImageBitmap | undefined)[] = Array(FRAME_COUNT);
  const decoding = new Set<number>();
  const abort = new AbortController();
  let started = false;

  // 네 장에 한 장꼴로 먼저 받고 나머지로 사이를 채운다.
  const queue = [0, 2, 1, 3].flatMap((offset) =>
    Array.from({ length: FRAME_COUNT / 4 }, (_, i) => i * 4 + offset)
  );
  const download = async () => {
    for (let i = queue.shift(); i !== undefined; i = queue.shift()) {
      try {
        const name = String(i).padStart(3, '0');
        const response = await fetch(`/images/modooleaf/film/${small ? 'm' : 'h'}/${name}.webp`, { signal: abort.signal });
        if (response.ok) files[i] = await response.blob();
      } catch {
        if (abort.signal.aborted) return;
        // 한 장을 못 받아도 가까운 프레임으로 이어진다.
      }
    }
  };

  const film = {
    version: 0,
    start() {
      if (started) return;
      started = true;
      for (let i = 0; i < 6; i++) void download();
    },
    prepare(center: number, direction: number) {
      bitmaps.forEach((bitmap, i) => {
        if (!bitmap || Math.abs(i - center) <= keep + 3) return;
        bitmap.close();
        bitmaps[i] = undefined;
        film.version++;
      });
      for (let d = 0; d <= keep; d++) {
        for (const i of [center + d * direction, center - d * direction]) {
          const file = files[i];
          if (decoding.size >= 4) return;
          if (!file || bitmaps[i] || decoding.has(i)) continue;
          decoding.add(i);
          createImageBitmap(file)
            .then((bitmap) => {
              if (abort.signal.aborted) return bitmap.close();
              bitmaps[i] = bitmap;
              film.version++;
            })
            .catch(() => {
              files[i] = undefined;
            })
            .finally(() => decoding.delete(i));
        }
      }
    },
    at: (i: number) => bitmaps[i],
    nearest(i: number) {
      for (let d = 0; d < FRAME_COUNT; d++) {
        const bitmap = bitmaps[i - d] ?? bitmaps[i + d];
        if (bitmap) return bitmap;
      }
    },
    destroy() {
      abort.abort();
      bitmaps.forEach((bitmap) => bitmap?.close());
      bitmaps.fill(undefined);
    },
  };
  return film;
}

/** 말려 있던 몬스테라 알보 새잎이 스크롤에 따라 펴진다. */
export function AppModooleafSection() {
  const ref = useRef<HTMLElement>(null);

  useScene(ref, (section, { still }) => {
    const pin = section.querySelector<HTMLElement>('.pin')!;
    const canvas = section.querySelector('canvas')!;
    const context = canvas.getContext('2d')!;
    const day = section.querySelector<HTMLElement>('.day')!;
    const features = [...section.querySelectorAll<HTMLElement>('.feature')];
    const small = Math.min(window.screen.width, window.innerWidth) <= 600;
    const film = createFilm(small);

    let width = 0;
    let height = 0;
    let ratio = 1;
    let current = -1;
    let drawn = '';

    const resize = () => {
      if (pin.clientWidth === width && Math.abs(pin.clientHeight - height) <= 1) return;
      width = pin.clientWidth;
      height = pin.clientHeight;
      ratio = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = width * CANVAS_RATIO * ratio;
      canvas.height = height * ratio;
      canvas.style.width = `${width * CANVAS_RATIO}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      drawn = '';
    };
    resize();
    window.addEventListener('resize', resize);

    const loader = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        film.start();
        loader.disconnect();
      },
      { rootMargin: '150% 0px' }
    );
    loader.observe(section);

    const draw = (narrow: boolean) => {
      const index = Math.floor(current);
      const blend = current - index;
      const frame = film.nearest(index);
      const key = `${current.toFixed(2)}/${film.version}/${narrow}`;
      if (!frame || key === drawn) return;
      drawn = key;

      // 주인공 잎을 가로 2/3 지점에 두고 오른쪽은 화면 밖으로 흘린다.
      const w = Math.min(
        narrow ? Math.max(width * 1.8, height * 0.46) : Math.max(width * 0.92, height * 1.5),
        ((small ? 1280 : 2048) / ratio) * 1.28
      );
      const h = (w * 9) / 16;
      const x = width * (narrow ? 0.6 : 0.68) - w * 0.485;
      const y = height * (narrow ? 0.44 : 0.6) - h / 2;

      context.imageSmoothingQuality = 'high';
      context.globalCompositeOperation = 'source-over';
      context.globalAlpha = 1;
      context.fillStyle = '#000';
      context.fillRect(0, 0, width * CANVAS_RATIO, height);
      context.globalAlpha = 0.6 + 0.4 * segment(current / (FRAME_COUNT - 1), 0, 0.12);
      context.drawImage(frame, x, y, w, h);
      const next = film.at(Math.min(FRAME_COUNT - 1, index + 1));
      if (next && next !== frame && blend > 0.02) {
        context.globalAlpha = blend;
        context.drawImage(next, x, y, w, h);
      }

      // 가장자리를 녹이고, 영상의 검정을 배경색에 맞춘다.
      context.globalAlpha = 1;
      for (const [x0, y0, x1, y1] of [
        [x, 0, x + 0.16 * w, 0],
        [x + w, 0, x + 0.91 * w, 0],
        [0, y, 0, y + 0.05 * h],
        [0, y + h, 0, y + 0.84 * h],
      ]) {
        const gradient = context.createLinearGradient(x0, y0, x1, y1);
        gradient.addColorStop(0, '#000');
        gradient.addColorStop(0.04, '#000');
        gradient.addColorStop(1, '#0000');
        context.fillStyle = gradient;
        context.fillRect(x - 1, y - 1, w + 2, h + 2);
      }
      context.globalCompositeOperation = 'lighten';
      context.fillStyle = BACKGROUND;
      context.fillRect(0, 0, width * CANVAS_RATIO, height);
    };

    return {
      frame(p) {
        const narrow = isNarrow();
        const target = Math.round(segment(p, 0.03, 0.9) * (FRAME_COUNT - 1));
        const direction = target >= current ? 1 : -1;
        current = current < 0 || still ? target : current + (target - current) * 0.14;
        if (Math.abs(target - current) < 0.06) current = target;
        film.prepare(Math.round(current), direction);
        draw(narrow);

        // 카메라: 왼쪽에서 비스듬히 새순을 보다가, 잎이 펴지면 돌아 나온다.
        const t = current / (FRAME_COUNT - 1);
        const e = t * t * (3 - 2 * t);
        const tilt = narrow ? 0.7 : 1;
        canvas.style.transformOrigin = `${width * (narrow ? 0.6 : 0.68)}px ${height * (narrow ? 0.44 : 0.6)}px`;
        canvas.style.transform = `perspective(${narrow ? 900 : 1500}px) translate3d(${width * (-0.05 + 0.05 * e)}px,${height * (0.03 - 0.03 * e)}px,0) rotateY(${(30 - 14 * e) * tilt}deg) rotateZ(${(-5 + 3.5 * e) * tilt}deg) scale(${1.14 - 0.12 * e})`;

        features.forEach((feature, i) => {
          if (still) {
            feature.style.opacity = '1';
            feature.style.transform = `translate(${width * 0.055}px,${height * (narrow ? 0.6 + i * 0.095 : 0.42 + i * 0.18)}px)`;
            return;
          }
          const u = (p - FEATURES[i].from) / (FEATURES[i].to - FEATURES[i].from);
          const y = height * (narrow ? 0.83 - u * 0.1 : 1.02 - u * 1.05);
          const fade = narrow
            ? Math.min(u, 1 - u) / 0.16
            : Math.min((height - y) / (height * 0.16), (y - height * 0.3) / (height * 0.12));
          feature.style.transform = `translate(${width * (narrow ? 0.055 : 0.05)}px,${y}px)`;
          feature.style.opacity = String(u < 0 || u > 1 ? 0 : clamp(fade));
        });
        day.textContent = `${1 + Math.round(t * 29)}일째`;
      },
      destroy() {
        window.removeEventListener('resize', resize);
        loader.disconnect();
        film.destroy();
      },
    };
  });

  return (
    <section ref={ref} id="app-modooleaf" className="scene scene-modooleaf">
      <div className="pin">
        <canvas role="img" aria-label="말려 있던 몬스테라 새잎이 스크롤에 따라 펼쳐지는 영상" />
        <div className="scene-head">
          <p className="scene-name">
            <Image src="/images/modooleaf/logo.webp" alt="" width={40} height={40} />
            조이풀
          </p>
          <h2>우리 집 식물의 모든 날.</h2>
          <p className="day">1일째</p>
        </div>
        {FEATURES.map((feature) => (
          <p key={feature.text} className="feature">
            {feature.text}
          </p>
        ))}
        <StoreButtons
          app="조이풀"
          appStoreUrl="https://apps.apple.com/app/id6829677416"
          playStoreUrl="https://play.google.com/store/apps/details?id=com.hotdog.modooleaf"
        />
      </div>
    </section>
  );
}
