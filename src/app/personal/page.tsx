import { promises as fs } from "fs";
import path from "path";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface PersonalArticle {
  slug: string;
  title: string;
  eyebrow?: string;
  date: string;
  excerpt: string;
  coverImage?: string;
  xUrl?: string;
}

interface PersonalData {
  personal: {
    title: string;
    content: string;
  };
  articles: PersonalArticle[];
}

async function getPersonalData(): Promise<PersonalData> {
  const filePath = path.join(process.cwd(), "src/data/personal.json");
  const fileContents = await fs.readFile(filePath, "utf8");
  return JSON.parse(fileContents);
}

export default async function PersonalPage() {
  const data = await getPersonalData();

  return (
    <div className="py-10 md:py-14">
      <header className="pb-8 border-b border-[var(--border)]">
        <h1 className="font-serif text-4xl font-medium tracking-[-0.02em] text-[var(--ink)]">
          Personal
        </h1>
        <p className="mt-3 text-[0.98rem] text-[var(--ink-body)] leading-relaxed max-w-2xl">
          {data.personal.content}
        </p>
      </header>

      <div className="pt-10 grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-12">
        {data.articles.map((article, index) => (
          <article key={article.slug} className="flex flex-col">
            <Link
              href={`/personal/${article.slug}`}
              className="group flex flex-col flex-1"
            >
              {article.coverImage && (
                <div className="relative w-full aspect-[5/2] rounded-xl overflow-hidden bg-[var(--surface-subtle)] ring-1 ring-black/[0.06] mb-4">
                  <Image
                    src={article.coverImage}
                    alt={article.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 480px"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    priority={index < 2}
                  />
                </div>
              )}

              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--ink-muted)] mb-1.5">
                {article.date}
              </p>

              <h2 className="font-serif text-2xl font-medium text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors leading-snug">
                {article.title}
              </h2>

              <p className="mt-2 text-[0.93rem] leading-[1.7] text-[var(--ink-body)] flex-1">
                {article.excerpt}
              </p>

              <span className="mt-3.5 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--accent)]">
                <span>Read</span>
                <ArrowRight
                  size={14}
                  className="transition-transform group-hover:translate-x-0.5"
                />
              </span>
            </Link>
          </article>
        ))}
      </div>
    </div>
  );
}
