'use client';

import Image from 'next/image';
import { motion, useReducedMotion } from 'framer-motion';
import { StoreLinkButton } from '@/components/store-buttons';

const SITE_URL = 'https://mdnotes.veryveryhotdog.com';

const FEATURES = [
  '마크다운 그대로, 메모 앱 서식으로',
  '/ 명령으로 손은 키보드 위에',
  '검색·백링크·템플릿까지 메뉴 막대에서',
];

/**
 * S7 APP 04 — mdNotes. Mac 의 Apple 메모에 마크다운 단축키와 / 명령을 더하는 메뉴 막대 앱.
 * 스토어 앱이 아니라 소개 사이트로 보낸다.
 */
export function AppMdnotesSection() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section id="app-mdnotes" className="relative w-full px-4 sm:px-6 lg:px-8 py-24 sm:py-32">
      <motion.div
        className="max-w-5xl mx-auto flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-12"
        initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
      >
        <div className="w-full lg:w-1/2 flex justify-center">
          <Image
            src="/images/mdnotes/icon.png"
            alt="mdNotes 아이콘"
            width={512}
            height={512}
            className="w-40 h-40 lg:w-72 lg:h-72 object-contain drop-shadow-xl"
          />
        </div>

        <div className="w-full lg:w-1/2 flex flex-col items-center lg:items-start text-center lg:text-left gap-3 lg:gap-6">
          <p className="flex items-center gap-3 lg:gap-4 font-holtwood tracking-wide text-xl sm:text-2xl lg:text-4xl">
            <Image src="/images/mdnotes/icon.png" alt="" width={56} height={56} className="w-10 h-10 lg:w-14 lg:h-14 object-contain" />
            04 <span className="font-paper7">/ mdNotes</span>
          </p>
          <h3 className="font-paper8 text-2xl sm:text-3xl md:text-4xl lg:text-5xl lg:leading-tight">
            Apple 메모에 <br className="hidden lg:inline" />날개를.
          </h3>
          <ul className="flex flex-col gap-1 lg:gap-3">
            {FEATURES.map((feature) => (
              <li key={feature} className="font-paper6 text-lg sm:text-2xl lg:text-3xl">· {feature}</li>
            ))}
          </ul>
          <StoreLinkButton href={SITE_URL} icon="/images/apple.png" iconAlt="mac" label="Mac 다운로드" />
        </div>
      </motion.div>
    </section>
  );
}
