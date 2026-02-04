"use client";
import React from "react";
import ReactMarkdown from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import Coy from "react-syntax-highlighter/dist/cjs/styles/prism/coy";
import { vscDarkPlus } from "react-syntax-highlighter/dist/cjs/styles/prism";
import remarkGfm from "remark-gfm";
import { useEffect, useState } from "react";

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({
  content,
  className = "",
}) => {
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    const checkDarkMode = () => {
      setIsDarkMode(document.documentElement.classList.contains("dark"));
    };

    checkDarkMode();

    const observer = new MutationObserver(checkDarkMode);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, []);

  const customStyle: any = {
    ...Coy,
    'pre[class*="language-"]': {
      ...Coy['pre[class*="language-"]'],
      background: "linear-gradient(135deg, #4800b6, #7a58ff)",
      borderRadius: "12px",
      padding: "16px",
      margin: "12px 0",
      border: "1px solid rgba(186, 185, 255, 0.2)",
    },
    'code[class*="language-"]': {
      ...Coy['code[class*="language-"]'],
      background: "transparent",
      fontSize: "14px",
      lineHeight: "1.5",
    },
  };

  return (
    <div className={`prose prose-sm dark:prose-invert max-w-none ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          code({ node, inline, className, children, ...props }: any) {
            const match = /language-(\w+)/.exec(className || "");
            const language = match ? match[1] : "";

            if (!inline && language) {
              return (
                <div className="relative max-w-full">
                  <div className="absolute top-3 right-3 z-10">
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(String(children));
                      }}
                      className="rounded-lg bg-black/30 p-1.5 text-white/90 transition-colors hover:bg-black/50 hover:text-white"
                      title="Copy code"
                    >
                      <svg
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                        />
                      </svg>
                    </button>
                  </div>
                  <SyntaxHighlighter
                    style={isDarkMode ? vscDarkPlus : customStyle}
                    language={language}
                    PreTag="div"
                    customStyle={
                      isDarkMode
                        ? {
                          background: "#1e1e1e",
                          borderRadius: "12px",
                          padding: "16px",
                          margin: "12px 0",
                          border: "1px solid #333",
                          maxWidth: "100%",
                          overflowX: "auto",
                        }
                        : {
                          background:
                            "linear-gradient(135deg, #f8f9ff, #e6e8ff)",
                          borderRadius: "12px",
                          padding: "16px",
                          margin: "12px 0",
                          border: "1px solid rgba(186, 185, 255, 0.2)",
                          maxWidth: "100%",
                          overflowX: "auto",
                        }
                    }
                    {...props}
                  >
                    {String(children).replace(/\n$/, "")}
                  </SyntaxHighlighter>
                </div>
              );
            }

            return (
              <code
                className={`rounded-md bg-[#bab9ff]/20 px-1.5 py-0.5 font-mono text-sm text-primary-dark dark:bg-primary-dark/20 dark:text-[#bab9ff] ${className}`}
                {...props}
              >
                {children}
              </code>
            );
          },
          h1: ({ children }) => (
            <h1 className="mt-6 mb-4 text-2xl font-bold text-primary-dark dark:text-white">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="mt-5 mb-3 text-xl font-bold text-primary-dark dark:text-white">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="mt-4 mb-2 text-lg font-semibold text-primary-dark dark:text-white">
              {children}
            </h3>
          ),
          p: ({ children }) => (
            <p className="mb-3 leading-relaxed text-primary-dark/90 dark:text-gray-200">
              {children}
            </p>
          ),
          ul: ({ children }) => (
            <ul className="mb-3 ml-4 list-disc space-y-1 text-primary-dark/90 dark:text-gray-200">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="mb-3 ml-4 list-decimal space-y-1 text-primary-dark/90 dark:text-gray-200">
              {children}
            </ol>
          ),
          li: ({ children }) => (
            <li className="text-primary-dark/90 dark:text-gray-200">{children}</li>
          ),
          blockquote: ({ children }) => (
            <blockquote className="my-4 rounded-r-lg border-l-4 border-primary-medium bg-[#bab9ff]/10 p-4 dark:bg-primary-dark/10">
              {children}
            </blockquote>
          ),
          table: ({ children }) => (
            <div className="my-4 overflow-x-auto max-w-full">
              <table className="min-w-full overflow-hidden rounded-lg border border-[#bab9ff]/30 dark:border-white">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-gradient-to-r from-[#bab9ff]/20 to-primary-medium/20">
              {children}
            </thead>
          ),
          th: ({ children }) => (
            <th className="border border-[#bab9ff]/30 px-4 py-2 text-left font-semibold text-primary-dark dark:border-white dark:text-white">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="border border-[#bab9ff]/30 px-4 py-2 text-primary-dark/90 dark:border-white dark:text-gray-200">
              {children}
            </td>
          ),
          a: ({ children, href }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary-medium underline decoration-primary-medium/30 underline-offset-2 transition-colors hover:text-primary-dark hover:decoration-primary-dark/50 dark:text-[#bab9ff] dark:hover:text-white"
            >
              {children}
            </a>
          ),
          strong: ({ children }) => (
            <strong className="font-bold text-primary-dark dark:text-white">
              {children}
            </strong>
          ),
          em: ({ children }) => (
            <em className="text-primary-dark/90 italic dark:text-gray-200">
              {children}
            </em>
          ),
          hr: () => (
            <hr className="my-6 border-t border-[#bab9ff]/30 dark:border-white" />
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};

export default MarkdownRenderer;
