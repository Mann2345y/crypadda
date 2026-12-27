import Link from "next/link";

interface SectionHeaderProps {
  title: string;
  href: string;
  linkLabel: string;
}

const SectionHeader = ({ title, href, linkLabel }: SectionHeaderProps) => {
  return (
    <div className="flex w-full items-center justify-between gap-6">
      <h2 className="text-[1.5em] md:text-[2em]">{title}</h2>
      <Link
        href={href}
        className="flex h-12 shrink-0 items-center justify-center border-2 border-brand px-6 font-semibold transition-all duration-250 ease-in hover:bg-brand hover:text-[rgb(230,230,230)]"
      >
        {linkLabel}
      </Link>
    </div>
  );
};

export default SectionHeader;
