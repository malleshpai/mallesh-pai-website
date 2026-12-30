import { promises as fs } from "fs";
import path from "path";
import Link from "next/link";
import { Play, ArrowUpRight, FileText } from "lucide-react";
import ResearchNav, { ResearchSectionItem } from "@/components/ResearchNav";

interface TalkItem {
  title: string;
  venue: string;
  date: string;
  duration?: string;
  url: string;
  description?: string;
  paperTitle?: string;
  paperSlug?: string;
  paperUrl?: string;
  essayTitle?: string;
  essaySlug?: string;
}

interface TalkCategory {
  category: string;
  items: TalkItem[];
}

async function getTalksData(): Promise<TalkCategory[]> {
  const filePath = path.join(process.cwd(), "src/data/talks.json");
  const fileContents = await fs.readFile(filePath, "utf8");
  return JSON.parse(fileContents);
}

function toId(label: string): string {
  return label
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");
}

function toShortLabel(category: string): string {
  if (category === "Conference & Seminar Talks") return "Talks & Seminars";
  if (category === "Panels & Discussions") return "Panels";
  if (category === "Podcasts & Interviews") return "Podcasts";
  return category;
}

function getUnitLabel(category: string, count: number): string {
  const lower = category.toLowerCase();
  if (lower.includes("podcast")) return count === 1 ? "episode" : "episodes";
  if (lower.includes("panel")) return count === 1 ? "panel" : "panels";
  return count === 1 ? "talk" : "talks";
}

function getMediaLabel(url: string): string {
  if (url.includes("spotify.com")) return "Listen on Spotify";
  if (url.includes("podcasts.apple.com")) return "Listen on Apple Podcasts";
  return "Watch on YouTube";
}

export default async function TalksPage() {
  const talksData = await getTalksData();

  const sections: ResearchSectionItem[] = talksData.map((cat) => ({
    id: toId(cat.category),
    label: cat.category,
    shortLabel: toShortLabel(cat.category),
    count: cat.items.length,
  }));

  return (
    <div className="py-10 md:py-14">
      <header className="pb-8 border-b border-[var(--border)]">
        <h1 className="font-serif text-4xl font-medium tracking-[-0.02em] text-[var(--ink)]">
          Talks &amp; Appearances
        </h1>
        <p className="mt-3 text-[0.98rem] text-[var(--ink-body)] leading-relaxed max-w-2xl">
          Selected recorded conference talks, academic seminars, panel
          discussions, and podcast conversations, with links to related papers
          where applicable.
        </p>
      </header>

      <div className="pt-8 lg:grid lg:grid-cols-12 lg:gap-12">
        <ResearchNav sections={sections} />

        <div className="lg:col-span-9 space-y-14">
          {talksData.map((section) => (
            <section
              key={section.category}
              id={toId(section.category)}
              className="scroll-mt-24"
            >
              <div className="flex items-baseline justify-between gap-4 pb-3 border-b border-[var(--ink)]/15 mb-1">
                <h2 className="font-serif text-2xl font-medium tracking-[-0.015em] text-[var(--ink)]">
                  {section.category}
                </h2>
                <span className="text-xs tabular-nums text-[var(--ink-muted)] shrink-0">
                  {section.items.length} {getUnitLabel(section.category, section.items.length)}
                </span>
              </div>

              <div className="divide-y divide-[var(--border)]">
                {section.items.map((item, idx) => (
                  <article key={idx} className="py-5">
                    <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1.5 sm:gap-4">
                      <h3 className="font-serif text-[1.15rem] font-medium leading-[1.35] text-[var(--ink)]">
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group hover:text-[var(--accent)] transition-colors"
                        >
                          <span>{item.title}</span>
                          <ArrowUpRight
                            size={14}
                            className="inline-block ml-1 align-[-0.1em] text-[var(--ink-muted)] opacity-60 group-hover:opacity-100 group-hover:text-[var(--accent)] transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                          />
                        </a>
                      </h3>

                      <span className="shrink-0 text-xs tabular-nums text-[var(--ink-muted)] whitespace-nowrap">
                        {item.date}
                      </span>
                    </div>

                    <p className="mt-1 text-[0.88rem] text-[var(--ink-muted)]">
                      <span className="text-[var(--ink-body)]">{item.venue}</span>
                      {item.duration && (
                        <>
                          <span className="mx-1.5 text-[var(--border)]">&middot;</span>
                          <span>{item.duration}</span>
                        </>
                      )}
                    </p>

                    {item.description && (
                      <p className="mt-2 text-[0.9rem] leading-relaxed text-[var(--ink-body)] max-w-2xl">
                        {item.description}
                      </p>
                    )}

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium text-[var(--ink-body)] hover:text-[var(--accent)] bg-[var(--surface-subtle)] hover:bg-[var(--accent-soft)] transition-colors"
                      >
                        <Play size={11} className="fill-current" />
                        <span>{getMediaLabel(item.url)}</span>
                      </a>

                      {item.paperTitle && item.paperSlug && (
                        <Link
                          href={`/research#${item.paperSlug}`}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--accent)] bg-[var(--surface-subtle)] hover:bg-[var(--accent-soft)] transition-colors max-w-full"
                        >
                          <FileText size={12} className="shrink-0" />
                          <span className="truncate">
                            Paper: {item.paperTitle}
                          </span>
                        </Link>
                      )}

                      {item.essayTitle && item.essaySlug && (
                        <Link
                          href={`/personal/${item.essaySlug}`}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--accent)] bg-[var(--surface-subtle)] hover:bg-[var(--accent-soft)] transition-colors max-w-full"
                        >
                          <FileText size={12} className="shrink-0" />
                          <span className="truncate">
                            Essay: {item.essayTitle}
                          </span>
                        </Link>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
