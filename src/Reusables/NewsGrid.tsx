import type { Article } from "@/constants/api";
import { timeAgo } from "@/lib/format";
import { ExternalIcon } from "./Icons";

// Publishers without a picture for a story get the same stand-in every time.
const hasOwnPicture = (url?: string | null) =>
  Boolean(url) && !url?.includes("default");

// Many summaries open with this section title from the original article.
const summary = (body: string) =>
  body.replace(/^\s*key takeaways\s*:?\s*/i, "").trim();

const backgroundImage = (url?: string | null) =>
  url ? { backgroundImage: `url("${url}")` } : undefined;

interface NewsGridProps {
  news: Article[];
  /** Headline level, one below the heading that introduces the list. */
  headline: "h2" | "h3";
}

const NewsGrid = ({ news, headline: Headline }: NewsGridProps) => {
  if (news.length === 0) {
    return (
      <p className="py-20 text-center font-semibold">
        No news found for this coin.
      </p>
    );
  }

  return (
    <ul className="mt-4 grid grid-cols-1 gap-x-10 md:grid-cols-2 xl:grid-cols-3">
      {news.map((item) => (
        <li key={item.id} className="border-t border-line">
          <a
            href={item.url}
            target="_blank"
            rel="noreferrer"
            className="flex h-full justify-between gap-4 py-5 transition-colors duration-200 hover:text-brand"
          >
            <div className="flex min-w-0 grow flex-col">
              <Headline className="line-clamp-3 text-base font-semibold">
                {item.title}
              </Headline>
              {summary(item.body) && (
                <p className="mt-2 hidden text-sm md:line-clamp-2">
                  {summary(item.body)}
                </p>
              )}
              <p className="mt-auto flex items-center gap-2 pt-3 text-sm font-medium">
                <span
                  className="size-5 shrink-0 bg-contain bg-center bg-no-repeat"
                  style={backgroundImage(item.source_info?.img)}
                />
                <span className="truncate">{item.source_info?.name}</span>
                <span className="shrink-0">{timeAgo(item.published_on)}</span>
                <ExternalIcon size={12} aria-hidden className="shrink-0" />
                <span className="sr-only">(opens in a new tab)</span>
              </p>
            </div>
            {hasOwnPicture(item.imageurl) && (
              <div
                className="size-20 shrink-0 rounded-[5px] bg-cover bg-center bg-no-repeat"
                style={backgroundImage(item.imageurl)}
              />
            )}
          </a>
        </li>
      ))}
    </ul>
  );
};

export default NewsGrid;
