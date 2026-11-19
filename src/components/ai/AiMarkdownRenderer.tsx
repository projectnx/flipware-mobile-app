import React, { useState } from "react";
import { Check, Copy } from "lucide-react";

interface AiMarkdownRendererProps {
  content: string;
  className?: string;
}

export const AiMarkdownRenderer: React.FC<AiMarkdownRendererProps> = ({
  content,
  className = "",
}) => {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleCopyCode = async (codeText: string, index: number) => {
    try {
      await navigator.clipboard.writeText(codeText);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch {
      // ignore
    }
  };

  // Parse markdown into blocks
  const parseBlocks = (raw: string) => {
    if (!raw) return [];

    // Split code fences first
    const parts: Array<{ type: "code" | "markdown"; content: string; lang?: string }> = [];
    const fenceRegex = /```([a-zA-Z0-9_\-\.]*)\n([\s\S]*?)```/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = fenceRegex.exec(raw)) !== null) {
      if (match.index > lastIndex) {
        parts.push({
          type: "markdown",
          content: raw.substring(lastIndex, match.index),
        });
      }
      parts.push({
        type: "code",
        lang: match[1]?.trim() || "code",
        content: match[2],
      });
      lastIndex = fenceRegex.lastIndex;
    }

    if (lastIndex < raw.length) {
      parts.push({
        type: "markdown",
        content: raw.substring(lastIndex),
      });
    }

    return parts;
  };

  // Render inline spans (bold, italic, inline code, links)
  const renderInline = (text: string): React.ReactNode => {
    if (!text) return null;

    // Tokens regex: `code`, **bold**, *italic*, [text](url)
    const tokenRegex = /(`[^`]+`|\*\*[^*]+\*\*|__[^_]+__|\*[^*]+\*|_[^_]+_|\[[^\]]+\]\([^)]+\))/g;
    const parts = text.split(tokenRegex);

    return parts.map((part, idx) => {
      if (!part) return null;

      // Inline code
      if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
        return (
          <code
            key={idx}
            className="px-1.5 py-0.5 rounded text-xs font-mono bg-gray-100 dark:bg-gray-800 text-amber-600 dark:text-amber-400 border border-gray-200 dark:border-gray-700 mx-0.5"
          >
            {part.slice(1, -1)}
          </code>
        );
      }

      // Bold (**text** or __text__)
      if (
        (part.startsWith("**") && part.endsWith("**") && part.length >= 4) ||
        (part.startsWith("__") && part.endsWith("__") && part.length >= 4)
      ) {
        return (
          <strong key={idx} className="font-semibold text-gray-900 dark:text-gray-100">
            {renderInline(part.slice(2, -2))}
          </strong>
        );
      }

      // Italic (*text* or _text_)
      if (
        (part.startsWith("*") && part.endsWith("*") && part.length >= 2) ||
        (part.startsWith("_") && part.endsWith("_") && part.length >= 2)
      ) {
        return (
          <em key={idx} className="italic text-gray-800 dark:text-gray-200">
            {renderInline(part.slice(1, -1))}
          </em>
        );
      }

      // Link [text](url)
      const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        return (
          <a
            key={idx}
            href={linkMatch[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 dark:text-blue-400 hover:underline font-medium break-all"
          >
            {linkMatch[1]}
          </a>
        );
      }

      return <span key={idx}>{part}</span>;
    });
  };

  const blocks = parseBlocks(content);

  return (
    <div className={`space-y-3 leading-relaxed text-sm ${className}`}>
      {blocks.map((block, bIdx) => {
        if (block.type === "code") {
          const isCopied = copiedIndex === bIdx;
          return (
            <div
              key={bIdx}
              className="rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 bg-gray-900 text-gray-100 my-2 shadow-sm font-mono text-xs"
            >
              <div className="flex items-center justify-between px-3 py-1.5 bg-gray-800 border-b border-gray-700 text-gray-400">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-300">
                  {block.lang}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyCode(block.content, bIdx)}
                  className="flex items-center gap-1 text-[11px] px-2 py-0.5 rounded hover:bg-gray-700 text-gray-300 hover:text-white transition"
                >
                  {isCopied ? (
                    <>
                      <Check className="w-3 h-3 text-emerald-400" />
                      <span className="text-emerald-400">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="p-3 overflow-x-auto text-xs leading-5">
                <code>{block.content}</code>
              </pre>
            </div>
          );
        }

        // Markdown block: split lines into headers, quotes, lists, paragraphs
        const lines = block.content.split("\n");
        const renderedElements: React.ReactNode[] = [];
        let currentList: { type: "ul" | "ol"; items: string[] } | null = null;

        const flushList = () => {
          if (!currentList) return;
          if (currentList.type === "ul") {
            renderedElements.push(
              <ul key={`list-${renderedElements.length}`} className="list-disc pl-5 space-y-1 text-gray-800 dark:text-gray-200">
                {currentList.items.map((item, i) => (
                  <li key={i}>{renderInline(item)}</li>
                ))}
              </ul>
            );
          } else {
            renderedElements.push(
              <ol key={`list-${renderedElements.length}`} className="list-decimal pl-5 space-y-1 text-gray-800 dark:text-gray-200">
                {currentList.items.map((item, i) => (
                  <li key={i}>{renderInline(item)}</li>
                ))}
              </ol>
            );
          }
          currentList = null;
        };

        lines.forEach((rawLine, lIdx) => {
          const line = rawLine.trimEnd();

          // Empty line
          if (!line.trim()) {
            flushList();
            return;
          }

          // Headers
          if (line.startsWith("### ")) {
            flushList();
            renderedElements.push(
              <h4 key={lIdx} className="text-sm font-bold text-gray-900 dark:text-gray-100 mt-2">
                {renderInline(line.slice(4))}
              </h4>
            );
            return;
          }
          if (line.startsWith("## ")) {
            flushList();
            renderedElements.push(
              <h3 key={lIdx} className="text-base font-bold text-gray-900 dark:text-gray-100 mt-3">
                {renderInline(line.slice(3))}
              </h3>
            );
            return;
          }
          if (line.startsWith("# ")) {
            flushList();
            renderedElements.push(
              <h2 key={lIdx} className="text-lg font-bold text-gray-900 dark:text-gray-100 mt-3">
                {renderInline(line.slice(2))}
              </h2>
            );
            return;
          }

          // Blockquote
          if (line.startsWith("> ")) {
            flushList();
            renderedElements.push(
              <blockquote
                key={lIdx}
                className="border-l-4 border-blue-500 pl-3 py-1 my-1 italic text-gray-700 dark:text-gray-300 bg-blue-50/50 dark:bg-blue-950/30 rounded-r"
              >
                {renderInline(line.slice(2))}
              </blockquote>
            );
            return;
          }

          // Unordered list
          const ulMatch = line.match(/^[\*\-]\s+(.*)$/);
          if (ulMatch) {
            if (currentList && currentList.type === "ul") {
              currentList.items.push(ulMatch[1]);
            } else {
              flushList();
              currentList = { type: "ul", items: [ulMatch[1]] };
            }
            return;
          }

          // Ordered list
          const olMatch = line.match(/^\d+\.\s+(.*)$/);
          if (olMatch) {
            if (currentList && currentList.type === "ol") {
              currentList.items.push(olMatch[1]);
            } else {
              flushList();
              currentList = { type: "ol", items: [olMatch[1]] };
            }
            return;
          }

          // Normal paragraph
          flushList();
          renderedElements.push(
            <p key={lIdx} className="text-gray-800 dark:text-gray-200">
              {renderInline(line)}
            </p>
          );
        });

        flushList();

        return (
          <div key={bIdx} className="space-y-2">
            {renderedElements}
          </div>
        );
      })}
    </div>
  );
};
