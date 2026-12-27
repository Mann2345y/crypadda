interface PaginationProps {
  currentpage: number;
  pageCount: number;
  setCurrentpage: (page: number) => void;
}

const BUTTON = "min-h-11 min-w-11 border-2 px-3 font-semibold";
const OUTLINE = `${BUTTON} border-brand bg-white text-brand disabled:opacity-40`;

const Pagination = ({
  currentpage,
  pageCount,
  setCurrentpage,
}: PaginationProps) => {
  if (pageCount <= 1) return null;

  // First, last, and the pages around the current one.
  const pageNumbers = Array.from({ length: pageCount }, (_, i) => i + 1).filter(
    (item) =>
      item === 1 || item === pageCount || Math.abs(item - currentpage) <= 1
  );

  return (
    <nav
      aria-label="Pages"
      className="mt-10 flex w-full flex-wrap items-center justify-center gap-2"
    >
      <button
        type="button"
        disabled={currentpage === 1}
        onClick={() => setCurrentpage(currentpage - 1)}
        className={OUTLINE}
      >
        Previous
      </button>
      {pageNumbers.map((item, index) => (
        <span key={item} className="flex items-center gap-2">
          {index > 0 && item - pageNumbers[index - 1] > 1 && (
            <span aria-hidden>...</span>
          )}
          <button
            type="button"
            aria-label={`Page ${item}`}
            aria-current={currentpage === item ? "page" : undefined}
            onClick={() => setCurrentpage(item)}
            className={
              currentpage === item
                ? `${BUTTON} border-brand bg-brand text-white`
                : OUTLINE
            }
          >
            {item}
          </button>
        </span>
      ))}
      <button
        type="button"
        disabled={currentpage === pageCount}
        onClick={() => setCurrentpage(currentpage + 1)}
        className={OUTLINE}
      >
        Next
      </button>
    </nav>
  );
};

export default Pagination;
