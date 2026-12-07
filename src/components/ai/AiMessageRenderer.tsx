import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Copy, ExternalLink } from 'lucide-react';

interface AiMessageRendererProps {
  text: string;
  onNavigate?: () => void;
  activeSpeechParagraphIdx?: number | null;
}

function isSafeExternalUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function prettifyMathText(expr: string): string {
  return expr
    .replace(/\\times/g, '×')
    .replace(/\\cdot/g, '·')
    .replace(/\\div/g, '÷')
    .replace(/\\pm/g, '±')
    .replace(/\\approx/g, '≈')
    .replace(/\\neq/g, '≠')
    .replace(/\\leq/g, '≤')
    .replace(/\\geq/g, '≥')
    .replace(/\\rightarrow|\\to/g, '→')
    .replace(/\\leftarrow/g, '←')
    .replace(/\\leftrightarrow/g, '↔')
    .replace(/\\alpha/g, 'α')
    .replace(/\\beta/g, 'β')
    .replace(/\\gamma/g, 'γ')
    .replace(/\\delta/g, 'δ')
    .replace(/\\Delta/g, 'Δ')
    .replace(/\\mu/g, 'μ')
    .replace(/\\pi/g, 'π')
    .replace(/\\sigma/g, 'σ')
    .replace(/\\omega/g, 'ω')
    .replace(/\\Omega/g, 'Ω')
    .replace(/\\infty/g, '∞')
    .replace(/\\text\{([^}]*)\}/g, '$1')
    .replace(/\\mathrm\{([^}]*)\}/g, '$1')
    .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '($1) / ($2)');
}

function renderMathInline(expr: string, keyPrefix: string): React.ReactNode {
  const clean = prettifyMathText(expr.trim());
  const parts: React.ReactNode[] = [];
  const tokenRegex = /(\^\{[^}]+\}|\^[A-Za-z0-9+-]+|_\{[^}]+\}|_[A-Za-z0-9+-]+)/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let idx = 0;
  while ((match = tokenRegex.exec(clean)) !== null) {
    if (match.index > last) {
      parts.push(clean.slice(last, match.index));
    }
    const token = match[0];
    const isSup = token.startsWith('^');
    const inner = token.slice(1).replace(/^\{|\}$/g, '');
    parts.push(
      isSup ? (
        <sup key={`${keyPrefix}-sup-${idx++}`} className="text-[0.75em] leading-none">
          {inner}
        </sup>
      ) : (
        <sub key={`${keyPrefix}-sub-${idx++}`} className="text-[0.75em] leading-none">
          {inner}
        </sub>
      ),
    );
    last = match.index + token.length;
  }
  if (last < clean.length) {
    parts.push(clean.slice(last));
  }
  return (
    <span className="inline-flex items-baseline gap-0.5 px-1.5 py-0.5 mx-0.5 rounded bg-[#FF1744]/15 border border-[#FF1744]/30 font-mono text-[0.9em] text-[#FF85A1]">
      {parts}
    </span>
  );
}

function renderInlineMarkdown(
  line: string,
  keyPrefix: string,
  onNavigate?: () => void,
): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const pattern =
    /(\[([^\]]+)\]\(([^)]+)\)|`([^`]+)`|\$([^$\n]+)\$|\*\*([^*]+)\*\*|\*([^*]+)\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let tokenIdx = 0;

  while ((match = pattern.exec(line)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(line.slice(lastIndex, match.index));
    }

    const k = `${keyPrefix}-${tokenIdx++}`;
    if (match[2] && match[3]) {
      const label = match[2];
      const href = match[3].trim();
      if (href.startsWith('/') && !href.startsWith('//')) {
        nodes.push(
          <Link
            key={k}
            to={href}
            onClick={onNavigate}
            className="text-[#FF85A1] hover:text-white underline decoration-[#FF1744]/60 underline-offset-2 font-medium transition-colors"
          >
            {label}
          </Link>,
        );
      } else if (isSafeExternalUrl(href)) {
        nodes.push(
          <a
            key={k}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-0.5 text-[#FF85A1] hover:text-white underline decoration-[#FF1744]/60 underline-offset-2 font-medium"
          >
            <span>{label}</span>
            <ExternalLink className="w-3 h-3 inline shrink-0" />
          </a>,
        );
      } else {
        nodes.push(label);
      }
    } else if (match[4]) {
      nodes.push(
        <code
          key={k}
          className="px-1.5 py-0.5 mx-0.5 rounded bg-slate-800/90 border border-slate-700/70 font-mono text-[0.88em] text-emerald-300"
        >
          {match[4]}
        </code>,
      );
    } else if (match[5]) {
      nodes.push(<React.Fragment key={k}>{renderMathInline(match[5], k)}</React.Fragment>);
    } else if (match[6]) {
      nodes.push(
        <strong key={k} className="font-semibold text-white">
          {match[6]}
        </strong>,
      );
    } else if (match[7]) {
      nodes.push(
        <em key={k} className="italic text-slate-200">
          {match[7]}
        </em>,
      );
    }

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < line.length) {
    nodes.push(line.slice(lastIndex));
  }

  return nodes;
}

function highlightCodeLine(line: string, lineKey: string): React.ReactNode {
  const tokens: React.ReactNode[] = [];
  const tokenRegex =
    /(\/\/.*$|#.*$|"(?:\\.|[^"])*"|'(?:\\.|[^'])*'|\b(?:const|let|var|function|return|import|from|export|if|else|for|while|async|await|type|interface|class|true|false|null|undefined|def|SELECT|FROM|WHERE)\b|\b\d+(?:\.\d+)?\b)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let idx = 0;
  while ((m = tokenRegex.exec(line)) !== null) {
    if (m.index > last) tokens.push(line.slice(last, m.index));
    const tok = m[0];
    let cls = 'text-slate-100';
    if (tok.startsWith('//') || tok.startsWith('#')) cls = 'text-slate-500 italic';
    else if (tok.startsWith('"') || tok.startsWith("'")) cls = 'text-amber-300';
    else if (/^\d/.test(tok)) cls = 'text-violet-300';
    else cls = 'text-[#FF85A1] font-medium';
    tokens.push(
      <span key={`${lineKey}-${idx++}`} className={cls}>
        {tok}
      </span>,
    );
    last = m.index + tok.length;
  }
  if (last < line.length) tokens.push(line.slice(last));
  return tokens.length > 0 ? tokens : ' ';
}

const CodeBlock: React.FC<{ language: string; code: string }> = ({ language, code }) => {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be restricted
    }
  };
  return (
    <div className="my-2.5 rounded-xl overflow-hidden border border-slate-700/80 bg-[#04070f]">
      <div className="flex items-center justify-between px-3 py-1.5 bg-slate-900/90 border-b border-slate-800 text-[10px] uppercase tracking-wider text-slate-400">
        <span className="font-mono">{language || 'code'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
        >
          {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="p-3 overflow-x-auto text-[11.5px] leading-relaxed font-mono text-slate-100">
        <code>
          {code.split('\n').map((ln, idx) => (
            <div key={idx}>{highlightCodeLine(ln, `c-${idx}`)}</div>
          ))}
        </code>
      </pre>
    </div>
  );
};

export function stripMarkdownForSpeech(markdown: string): string[] {
  const withoutCode = markdown.replace(/```[\s\S]*?```/g, ' Code snippet omitted. ');
  return withoutCode
    .split(/\n{2,}/)
    .map((block) =>
      block
        .replace(/^#{1,6}\s+/gm, '')
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/[*_`~>|]/g, ' ')
        .replace(/\$\$?([^$]+)\$\$?/g, '$1')
        .replace(/\s+/g, ' ')
        .trim(),
    )
    .filter((b) => b.length > 0);
}

export const AiMessageRenderer: React.FC<AiMessageRendererProps> = ({
  text,
  onNavigate,
  activeSpeechParagraphIdx = null,
}) => {
  const blocks: React.ReactNode[] = [];
  const lines = text.replace(/\r\n/g, '\n').split('\n');

  let i = 0;
  let speechParagraphCounter = 0;

  while (i < lines.length) {
    const line = lines[i];

    // 1. Fenced code block
    const fenceMatch = line.trim().match(/^```([A-Za-z0-9_-]*)$/);
    if (fenceMatch) {
      const lang = fenceMatch[1] || 'text';
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing fence
      blocks.push(<CodeBlock key={`blk-${blocks.length}`} language={lang} code={codeLines.join('\n')} />);
      continue;
    }

    // 2. Display math block $$...$$
    if (line.trim().startsWith('$$')) {
      const mathLines: string[] = [];
      const sameLineClose = line.trim().length > 4 && line.trim().endsWith('$$');
      if (sameLineClose) {
        mathLines.push(line.trim().slice(2, -2));
        i++;
      } else {
        const firstRest = line.trim().slice(2);
        if (firstRest) mathLines.push(firstRest);
        i++;
        while (i < lines.length && !lines[i].trim().endsWith('$$')) {
          mathLines.push(lines[i]);
          i++;
        }
        if (i < lines.length) {
          const lastRest = lines[i].trim().slice(0, -2);
          if (lastRest) mathLines.push(lastRest);
          i++;
        }
      }
      blocks.push(
        <div
          key={`math-${blocks.length}`}
          className="my-2 px-3.5 py-2.5 rounded-xl bg-[#260615]/60 border border-[#FF1744]/30 text-center overflow-x-auto"
        >
          {renderMathInline(mathLines.join(' '), `m-${blocks.length}`)}
        </div>,
      );
      continue;
    }

    // 3. Markdown Table
    if (
      line.includes('|') &&
      i + 1 < lines.length &&
      /^\s*\|?[\s:-]+\|[\s|:-]*$/.test(lines[i + 1].trim())
    ) {
      const parseCells = (row: string) =>
        row
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => c.trim());

      const headers = parseCells(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].includes('|') && lines[i].trim() !== '') {
        rows.push(parseCells(lines[i]));
        i++;
      }
      blocks.push(
        <div
          key={`tbl-${blocks.length}`}
          className="my-2.5 overflow-x-auto rounded-xl border border-[#FF1744]/25 bg-[#11030b]/80"
        >
          <table className="w-full text-left border-collapse text-[11.5px]">
            <thead>
              <tr className="bg-[#1c0512] border-b border-[#FF1744]/25 text-[#FF85A1]">
                {headers.map((h, hIdx) => (
                  <th key={hIdx} className="px-3 py-2 font-semibold whitespace-nowrap">
                    {renderInlineMarkdown(h, `th-${blocks.length}-${hIdx}`, onNavigate)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {rows.map((r, rIdx) => (
                <tr key={rIdx} className="hover:bg-slate-900/40">
                  {headers.map((_, cIdx) => (
                    <td key={cIdx} className="px-3 py-2 text-slate-200 align-top">
                      {renderInlineMarkdown(r[cIdx] || '', `td-${blocks.length}-${rIdx}-${cIdx}`, onNavigate)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }

    // 4. Blank line
    if (!line.trim()) {
      i++;
      continue;
    }

    // 5. Headings
    const headingMatch = line.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const content = headingMatch[2];
      const headingCls =
        level === 1
          ? 'text-sm font-display font-bold text-white mt-2 mb-1'
          : level === 2
            ? 'text-[13px] font-display font-semibold text-[#FF85A1] mt-2 mb-1'
            : 'text-xs font-semibold text-slate-100 mt-1.5 mb-0.5';
      const pIdx = speechParagraphCounter++;
      blocks.push(
        <h4
          key={`h-${blocks.length}`}
          className={`${headingCls} ${
            activeSpeechParagraphIdx === pIdx ? 'bg-[#FF1744]/15 rounded px-1.5 py-0.5 ring-1 ring-[#FF1744]/40' : ''
          }`}
        >
          {renderInlineMarkdown(content, `hd-${blocks.length}`, onNavigate)}
        </h4>,
      );
      i++;
      continue;
    }

    // 6. Blockquote
    if (line.trim().startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      const pIdx = speechParagraphCounter++;
      blocks.push(
        <blockquote
          key={`qt-${blocks.length}`}
          className={`my-2 pl-3 border-l-2 border-[#FF1744]/75 text-slate-300 italic text-xs leading-relaxed ${
            activeSpeechParagraphIdx === pIdx ? 'bg-[#FF1744]/10 rounded-r py-1 pr-2' : ''
          }`}
        >
          {renderInlineMarkdown(quoteLines.join(' '), `qt-${blocks.length}`, onNavigate)}
        </blockquote>,
      );
      continue;
    }

    // 7. Unordered list
    if (/^\s*[-*•]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*•]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*•]\s+/, ''));
        i++;
      }
      const pIdx = speechParagraphCounter++;
      blocks.push(
        <ul
          key={`ul-${blocks.length}`}
          className={`my-1.5 space-y-1 pl-4 list-disc marker:text-[#FF1744] text-xs leading-relaxed ${
            activeSpeechParagraphIdx === pIdx ? 'bg-[#FF1744]/10 rounded px-2 py-1 ring-1 ring-[#FF1744]/30' : ''
          }`}
        >
          {items.map((item, idx) => (
            <li key={idx} className="text-slate-200">
              {renderInlineMarkdown(item, `uli-${blocks.length}-${idx}`, onNavigate)}
            </li>
          ))}
        </ul>,
      );
      continue;
    }

    // 8. Ordered list
    if (/^\s*\d+[.)]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+[.)]\s+/, ''));
        i++;
      }
      const pIdx = speechParagraphCounter++;
      blocks.push(
        <ol
          key={`ol-${blocks.length}`}
          className={`my-1.5 space-y-1 pl-4 list-decimal marker:text-[#FF85A1] marker:font-semibold text-xs leading-relaxed ${
            activeSpeechParagraphIdx === pIdx ? 'bg-[#FF1744]/10 rounded px-2 py-1 ring-1 ring-[#FF1744]/30' : ''
          }`}
        >
          {items.map((item, idx) => (
            <li key={idx} className="text-slate-200">
              {renderInlineMarkdown(item, `oli-${blocks.length}-${idx}`, onNavigate)}
            </li>
          ))}
        </ol>,
      );
      continue;
    }

    // 9. Horizontal rule
    if (/^\s*([-*_])\1{2,}\s*$/.test(line)) {
      blocks.push(<hr key={`hr-${blocks.length}`} className="my-2.5 border-[#FF1744]/15" />);
      i++;
      continue;
    }

    // 10. Regular paragraph (collect consecutive normal lines)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].trim().startsWith('$$') &&
      !lines[i].trim().startsWith('>') &&
      !/^(#{1,4})\s+/.test(lines[i]) &&
      !/^\s*[-*•]\s+/.test(lines[i]) &&
      !/^\s*\d+[.)]\s+/.test(lines[i])
    ) {
      paraLines.push(lines[i]);
      i++;
    }
    const pIdx = speechParagraphCounter++;
    blocks.push(
      <p
        key={`p-${blocks.length}`}
        className={`text-xs leading-relaxed text-slate-200 my-1 ${
          activeSpeechParagraphIdx === pIdx ? 'bg-[#FF1744]/15 rounded px-1.5 py-0.5 ring-1 ring-[#FF1744]/40' : ''
        }`}
      >
        {renderInlineMarkdown(paraLines.join(' '), `par-${blocks.length}`, onNavigate)}
      </p>,
    );
  }

  return <div className="space-y-1 break-words">{blocks}</div>;
};
