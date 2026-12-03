import { Fragment, ReactNode } from 'react';

/**
 * Affiche un texte simple saisi dans l'administration :
 *  - ligne vide = nouveau paragraphe
 *  - « ## Titre » = sous-titre
 *  - « - élément » = liste à puces
 *  - **gras** et liens https://… cliquables
 * Aucun HTML n'est interprété (sécuritaire).
 */
function inline(text: string): ReactNode[] {
  const parts: ReactNode[] = [];
  const regex = /(\*\*[^*]+\*\*|https?:\/\/[^\s)]+)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = regex.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    const tok = m[0];
    if (tok.startsWith('**')) {
      parts.push(<strong key={i++} className="font-bold text-[#3C3C3C]">{tok.slice(2, -2)}</strong>);
    } else {
      parts.push(
        <a key={i++} href={tok} target="_blank" rel="noopener noreferrer" className="text-[#9C4614] underline underline-offset-2 break-words">
          {tok.replace(/^https?:\/\//, '')}
        </a>
      );
    }
    last = m.index + tok.length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

export function RichText({ text, className = '' }: { text: string | null; className?: string }) {
  if (!text) return null;
  const blocks = text.replace(/\r\n/g, '\n').split(/\n\s*\n/);
  const out: ReactNode[] = [];

  blocks.forEach((block, bi) => {
    const lines = block.split('\n').filter(l => l.trim() !== '');
    let list: string[] = [];
    let para: string[] = [];

    const flushList = () => {
      if (list.length) {
        out.push(
          <ul key={`ul-${bi}-${out.length}`} className="list-disc pl-6 space-y-1.5 marker:text-[#CF9163]">
            {list.map((li, k) => <li key={k}>{inline(li)}</li>)}
          </ul>
        );
        list = [];
      }
    };
    const flushPara = () => {
      if (para.length) {
        out.push(
          <p key={`p-${bi}-${out.length}`}>
            {para.map((l, k) => (
              <Fragment key={k}>
                {k > 0 && <br />}
                {inline(l)}
              </Fragment>
            ))}
          </p>
        );
        para = [];
      }
    };

    lines.forEach(raw => {
      const line = raw.trim();
      if (line.startsWith('## ') || line.startsWith('# ')) {
        flushList();
        flushPara();
        out.push(
          <h2 key={`h-${bi}-${out.length}`} className="text-xl sm:text-2xl font-extrabold text-[#536A58] pt-4">
            {line.replace(/^#+\s*/, '')}
          </h2>
        );
      } else if (/^[-•*]\s+/.test(line)) {
        flushPara();
        list.push(line.replace(/^[-•*]\s+/, ''));
      } else {
        flushList();
        para.push(line);
      }
    });
    flushList();
    flushPara();
  });

  return <div className={`space-y-4 text-gray-700 leading-relaxed ${className}`}>{out}</div>;
}
