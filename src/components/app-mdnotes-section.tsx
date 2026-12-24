'use client';

import Image from 'next/image';
import { FormEvent, ReactNode, useEffect, useRef, useState } from 'react';
import { segment, useScene } from '@/components/use-scene';

const SITE_URL = 'https://mdnotes.veryveryhotdog.com';
const SCRIPT = [
  '# Apple 메모앱에 날개를.',
  '## 메모앱을 마크다운 서식 그대로',
  '### 검색, 백링크, 템플릿 다양한 기능을 모두',
  '[] 이 모든 게 무료',
];
const TOTAL = SCRIPT.join('').length;
const CHIPS = [
  { syntax: '#', label: '제목 1' },
  { syntax: '##', label: '제목 2' },
  { syntax: '###', label: '제목 3' },
  { syntax: '[]', label: '할 일' },
  { syntax: '-', label: '목록' },
];
const PREFIX = /^(#{1,3} |\[.?\] |[-*] )/;

const bold = (text: string): ReactNode[] =>
  text.split(/\*\*(.+?)\*\*/).map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part));

/** 앱과 같은 규칙으로 한 줄을 그린다: 제목은 ### 까지, 체크리스트는 []. */
function Line({ text, className = '', onToggle }: { text: string; className?: string; onToggle?: (checked: boolean) => void }) {
  const todo = text.match(/^\[( ?|x)\] (.*)/i);
  if (todo) {
    return (
      <label className={className}>
        <input type="checkbox" checked={todo[1].toLowerCase() === 'x'} readOnly={!onToggle} onChange={(e) => onToggle?.(e.target.checked)} />
        <span>{todo[2]}</span>
      </label>
    );
  }
  const heading = text.match(/^(#{1,3}) (.*)/);
  if (heading) {
    const Tag = (['h3', 'h4', 'h5'] as const)[heading[1].length - 1];
    return <Tag className={className}>{bold(heading[2])}</Tag>;
  }
  const item = text.match(/^[-*] (.*)/);
  return <p className={item ? `item ${className}` : className}>{bold(item ? item[1] : text)}</p>;
}

/** 스크롤하면 마크다운이 써지면서 서식으로 바뀌고, 직접 써볼 수도 있다. */
export function AppMdnotesSection() {
  const ref = useRef<HTMLElement>(null);
  const noteRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [typed, setTyped] = useState(0);
  const [done, setDone] = useState(false);
  const [lines, setLines] = useState<string[]>([]);
  const [draft, setDraft] = useState('');

  useScene(ref, () => {
    let wasDone = false;
    return {
      frame(p) {
        setTyped(Math.round(segment(p, 0.04, 0.78) * TOTAL));
        // 경계를 지날 때만 바꿔서, 직접 누른 체크 상태를 덮어쓰지 않는다.
        if (p >= 0.86 !== wasDone) {
          wasDone = !wasDone;
          setDone(wasDone);
        }
      },
    };
  });

  const finished = typed === TOTAL;

  useEffect(() => {
    if (finished && (lines.length || draft) && noteRef.current) {
      noteRef.current.scrollTop = noteRef.current.scrollHeight;
    }
  }, [finished, lines.length, draft]);

  /** 아직 써지는 중에 입력을 시작하면, 다 써진 위치로 옮긴다. */
  function skipToEnd() {
    const section = ref.current;
    if (finished || !section) return;
    const top = section.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (section.offsetHeight - window.innerHeight) * 0.92, behavior: 'instant' });
  }

  function insertSyntax(syntax: string) {
    setDraft((value) => `${syntax} ${value.replace(PREFIX, '')}`);
    inputRef.current?.focus({ preventScroll: true });
    skipToEnd();
  }

  function addLine(event: FormEvent) {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setLines((value) => [...value, text]);
    setDraft('');
    skipToEnd();
  }

  let start = 0;
  const script = SCRIPT.map((line, i) => {
    const count = typed - start;
    start += line.length;
    if (count <= 0) return null;
    if (count < line.length) {
      return (
        <p key={`${i}-raw`} className="raw">
          {line.slice(0, count)}
        </p>
      );
    }
    return <Line key={i} className="pop" text={done ? line.replace('[]', '[x]') : line} onToggle={setDone} />;
  });

  return (
    <section ref={ref} id="app-mdnotes" className="scene scene-mdnotes">
      <div className="pin">
        <h2 className="scene-name">
          <Image src="/images/mdnotes/logo.webp" alt="" width={40} height={40} />
          mdNotes
        </h2>
        <div className="window">
          <div className="titlebar">
            <b>메모</b>
            <span>스크롤하면 써집니다</span>
          </div>
          <div ref={noteRef} className="note">
            {script}
            {finished &&
              lines.map((line, i) => (
                <Line
                  key={`mine-${i}`}
                  text={line}
                  onToggle={(checked) =>
                    setLines((value) => value.map((v, j) => (j === i ? v.replace(/^\[.?\]/, checked ? '[x]' : '[]') : v)))
                  }
                />
              ))}
            {finished && draft.trim() && <Line className="draft" text={draft} />}
          </div>
          <div className="chips" role="group" aria-label="서식 넣기">
            {CHIPS.map(({ syntax, label }) => (
              <button key={syntax} type="button" aria-label={label} onClick={() => insertSyntax(syntax)}>
                <b>{syntax}</b>
                <span> {label}</span>
              </button>
            ))}
          </div>
          <form onSubmit={addLine}>
            <input
              ref={inputRef}
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                skipToEnd();
              }}
              aria-label="마크다운 직접 입력"
              autoComplete="off"
              placeholder="[] 여기에 직접 써보세요"
            />
            <button>추가</button>
          </form>
        </div>
        <div className="scene-links">
          <a href={SITE_URL} target="_blank" rel="noopener noreferrer" aria-label="mdNotes 사이트 바로가기">
            사이트 바로가기
          </a>
        </div>
      </div>
    </section>
  );
}
