import { memo } from "react";
import ReactMarkdown, { Components } from "react-markdown";
import remarkGfm from "remark-gfm";

const components: Components = {
  h1: ({ children }) => <h1 className="font-display font-bold text-2xl mt-6 mb-2 tracking-tight">{children}</h1>,
  h2: ({ children }) => (
    <h2 className="font-display font-bold text-xl mt-5 mb-2 tracking-tight">{children}</h2>
  ),
  h3: ({ children }) => (
    <h3 className="font-display font-bold text-lg mt-5 mb-2 tracking-tight">{children}</h3>
  ),
  p: ({ children }) => (
    <p className="mt-4 text-slate-700 leading-relaxed first:mt-0">{children}</p>
  ),
  a: ({ children, href }) => (
    <a href={href} target="_blank" rel="noopener noreferrer" className="text-accent underline underline-offset-2 font-semibold">
      {children}
    </a>
  ),
  ul: ({ children }) => <ul className="mt-3 list-disc pl-5 space-y-1.5 text-slate-700">{children}</ul>,
  ol: ({ children }) => <ol className="mt-3 list-decimal pl-5 space-y-1.5 text-slate-700">{children}</ol>,
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
  blockquote: ({ children }) => (
    <blockquote className="mt-4 border-l-4 border-accent/30 bg-accent-soft/40 rounded-r-xl px-4 py-3 text-slate-600 italic">
      {children}
    </blockquote>
  ),
  code: ({ className, children }) => {
    const isBlock = /language-[\w-]+/.test(className ?? "") || String(children).includes("\n");
    if (isBlock) {
      return (
        <pre className="mt-4 bg-slate-900 text-slate-100 rounded-xl p-4 overflow-x-auto text-sm leading-relaxed first:mt-0">
          <code className={className}>{children}</code>
        </pre>
      );
    }
    return (
      <code className="bg-slate-100 text-accent px-1.5 py-0.5 rounded-md text-[0.85em] font-semibold">
        {children}
      </code>
    );
  },
  pre: ({ children }) => <>{children}</>,
  hr: () => <hr className="my-6 border-slate-200" />,
  table: ({ children }) => (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full text-sm border-collapse">{children}</table>
    </div>
  ),
  th: ({ children }) => (
    <th className="border border-slate-200 bg-slate-50 px-3 py-2 text-left font-bold">{children}</th>
  ),
  td: ({ children }) => <td className="border border-slate-200 px-3 py-2">{children}</td>,
};

function MarkdownBody({ markdown }: { markdown: string }) {
  return (
    <div className="text-[15px]">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {markdown}
      </ReactMarkdown>
    </div>
  );
}

export default memo(MarkdownBody);