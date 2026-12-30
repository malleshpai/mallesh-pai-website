import { promises as fs } from "fs";
import path from "path";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import type { ReactNode } from "react";

interface InlineLink {
  text: string;
  href: string;
}

interface OrderedListItem {
  text: string;
  links?: InlineLink[];
}

type ArticleBlock =
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string; links?: InlineLink[] }
  | { type: "quote"; text: string }
  | { type: "list"; items: string[] }
  | { type: "ordered_list"; items: OrderedListItem[] }
  | { type: "code"; text: string }
  | { type: "math"; text: string }
  | { type: "image"; src: string; caption?: string }
  | { type: "stage"; text: string }
  | { type: "dialogue"; speaker: string; text: string };

interface PersonalArticle {
  slug: string;
  title: string;
  eyebrow?: string;
  date: string;
  excerpt: string;
  coverImage?: string;
  xUrl?: string;
  format?: "essay" | "play";
  blocks: ArticleBlock[];
}

interface PersonalData {
  articles: PersonalArticle[];
}

async function getPersonalData(): Promise<PersonalData> {
  const filePath = path.join(process.cwd(), "src/data/personal.json");
  const fileContents = await fs.readFile(filePath, "utf8");
  return JSON.parse(fileContents);
}

export async function generateStaticParams() {
  const data = await getPersonalData();
  return data.articles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getPersonalData();
  const article = data.articles.find((a) => a.slug === slug);
  if (!article) return {};

  return {
    title: `${article.title} — Mallesh M. Pai`,
    description: article.excerpt,
    openGraph: {
      title: article.title,
      description: article.excerpt,
      ...(article.coverImage
        ? { images: [{ url: article.coverImage, alt: article.title }] }
        : {}),
    },
  };
}

function renderLinkedText(text: string, links?: InlineLink[]): ReactNode {
  if (!links || links.length === 0) return text;

  const nodes: ReactNode[] = [];
  let cursor = 0;

  for (let i = 0; i < links.length; i++) {
    const link = links[i];
    const idx = text.indexOf(link.text, cursor);
    if (idx === -1) continue;

    if (idx > cursor) {
      nodes.push(text.slice(cursor, idx));
    }

    const isInternal = link.href.startsWith("/");
    if (isInternal) {
      nodes.push(
        <Link key={`${i}-${idx}`} href={link.href} className="prose-link">
          {link.text}
        </Link>
      );
    } else {
      nodes.push(
        <a
          key={`${i}-${idx}`}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          className="prose-link"
        >
          {link.text}
        </a>
      );
    }
    cursor = idx + link.text.length;
  }

  if (cursor < text.length) {
    nodes.push(text.slice(cursor));
  }

  return nodes.length > 0 ? nodes : text;
}

export default async function PersonalArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getPersonalData();
  const article = data.articles.find((a) => a.slug === slug);

  if (!article) {
    notFound();
  }

  const isPlay = article.format === "play";

  return (
    <div className="py-10 md:py-14 max-w-2xl mx-auto">
      <div className="flex items-center justify-between gap-4 mb-8">
        <Link
          href="/personal"
          className="inline-flex items-center gap-1.5 text-sm text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors"
        >
          <ArrowLeft size={14} />
          <span>Personal</span>
        </Link>

        {article.xUrl && (
          <a
            href={article.xUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--accent)] transition-colors"
          >
            <span>Originally on X</span>
            <ArrowUpRight size={13} />
          </a>
        )}
      </div>

      <header className="pb-6 mb-8 border-b border-[var(--border)]">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-[var(--ink-muted)] mb-3">
          {article.eyebrow ? `${article.eyebrow} · ${article.date}` : article.date}
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-medium tracking-[-0.02em] text-[var(--ink)] leading-tight">
          {article.title}
        </h1>
      </header>

      {article.coverImage && (
        <div className="relative w-full aspect-[5/2] rounded-xl overflow-hidden bg-[var(--surface-subtle)] ring-1 ring-black/[0.06] mb-10">
          <Image
            src={article.coverImage}
            alt={article.title}
            fill
            sizes="(max-width: 768px) 100vw, 672px"
            className="object-cover"
            priority
          />
        </div>
      )}

      <article
        className={
          isPlay
            ? "font-serif text-[1.08rem] leading-[1.85] text-[#2b2a27] space-y-3.5"
            : "font-serif text-[1.12rem] leading-[1.9] text-[#2b2a27] space-y-6"
        }
      >
        {article.blocks.map((block, index) => {
          switch (block.type) {
            case "heading":
              return (
                <h2
                  key={index}
                  className="font-serif text-xl sm:text-2xl font-medium tracking-[-0.015em] text-[var(--ink)] pt-4"
                >
                  {block.text}
                </h2>
              );

            case "quote":
              return (
                <blockquote
                  key={index}
                  className="border-l-2 border-[var(--accent)]/40 pl-5 italic text-[var(--ink-body)] my-6"
                >
                  {block.text}
                </blockquote>
              );

            case "list":
              return (
                <ul
                  key={index}
                  className="list-disc pl-6 space-y-2 marker:text-[var(--ink-muted)]"
                >
                  {block.items.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              );

            case "ordered_list":
              return (
                <ol
                  key={index}
                  className="list-decimal pl-6 space-y-2.5 marker:text-[var(--ink-muted)]"
                >
                  {block.items.map((item, i) => (
                    <li key={i}>{renderLinkedText(item.text, item.links)}</li>
                  ))}
                </ol>
              );

            case "code":
              return (
                <pre
                  key={index}
                  className="font-mono text-sm bg-[var(--surface-subtle)] border border-[var(--border)] rounded-lg px-4 py-3 overflow-x-auto text-[var(--ink)]"
                >
                  <code>{block.text}</code>
                </pre>
              );

            case "math":
              return (
                <p
                  key={index}
                  className="text-center font-serif italic text-[1.15rem] text-[var(--ink)] py-2"
                >
                  {block.text}
                </p>
              );

            case "image":
              return (
                <figure
                  key={index}
                  className="my-8 bg-white border border-[var(--border)] rounded-xl p-4 sm:p-5"
                >
                  <div className="relative w-full aspect-[3/2] overflow-hidden rounded-lg">
                    <Image
                      src={block.src}
                      alt={block.caption ?? article.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 640px"
                      className="object-contain"
                    />
                  </div>
                  {block.caption && (
                    <figcaption className="mt-3 text-center font-sans text-xs text-[var(--ink-muted)]">
                      {block.caption}
                    </figcaption>
                  )}
                </figure>
              );

            case "stage":
              return (
                <p
                  key={index}
                  className="italic text-[var(--ink-muted)] py-2 text-[1rem]"
                >
                  {block.text}
                </p>
              );

            case "dialogue":
              return (
                <p key={index}>
                  <span className="font-sans text-xs font-semibold tracking-[0.12em] uppercase text-[var(--ink)] mr-2.5">
                    {block.speaker}:
                  </span>
                  <span>{block.text}</span>
                </p>
              );

            case "paragraph":
              return (
                <p key={index}>{renderLinkedText(block.text, block.links)}</p>
              );
          }
        })}
      </article>

      <div className="mt-14 pt-8 border-t border-[var(--border)] flex items-center justify-between gap-4">
        <Link
          href="/personal"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--ink-muted)] hover:text-[var(--accent)] transition-colors"
        >
          <ArrowLeft size={14} />
          <span>Back to Personal</span>
        </Link>

        {article.xUrl && (
          <a
            href={article.xUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-sm text-[var(--ink-muted)] hover:text-[var(--accent)] transition-colors"
          >
            <span>View on X</span>
            <ArrowUpRight size={14} />
          </a>
        )}
      </div>
    </div>
  );
}
