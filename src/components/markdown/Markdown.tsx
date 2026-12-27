import type { ReactNode } from "react";
import type { Components } from "react-markdown";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import Image from "@/components/Image";
import { getSafeImageHref, getSafeMarkdownHref } from "@/lib/url";

type Props = { content: string; headingStart?: 2 | 3 };

function heading(level: number) {
  const Heading = `h${Math.min(6, level)}` as "h2" | "h3" | "h4" | "h5" | "h6";
  return ({ children }: { children?: ReactNode }) => <Heading>{children}</Heading>;
}

function components(start: number): Components {
  return {
    a: ({ href, title, children }) => {
      const url = getSafeMarkdownHref(href);
      if (!url) return <>{children}</>;
      const external = /^https?:/i.test(url);
      return (
        <a
          className="ui-link ui-focus-ring"
          title={title}
          href={url}
          target={external ? "_blank" : undefined}
          rel={external ? "noopener noreferrer" : undefined}
        >
          {children}
        </a>
      );
    },
    img: ({ src, alt, title }) => {
      const url = typeof src === "string" ? getSafeImageHref(src) : null;
      return url ? (
        <Image src={url} alt={alt ?? ""} title={title} className="ui-markdown-image" />
      ) : null;
    },
    table: ({ children }) => (
      <div className="ui-markdown-table-wrap">
        <table>{children}</table>
      </div>
    ),
    pre: ({ children }) => <pre className="ui-markdown-pre">{children}</pre>,
    h1: heading(start),
    h2: heading(start + 1),
    h3: heading(start + 2),
    h4: heading(start + 3),
    h5: heading(start + 4),
    h6: heading(start + 5),
  };
}

const renderers = { 2: components(2), 3: components(3) };

export default function Markdown({ content, headingStart = 3 }: Props) {
  return (
    <div className="ui-markdown">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={renderers[headingStart]}>
        {content}
      </ReactMarkdown>
    </div>
  );
}
