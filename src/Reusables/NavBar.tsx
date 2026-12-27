"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { HomeIcon, CoinIcon, NewsIcon } from "./Icons";

const LINKS = [
  { href: "/", label: "Home", Icon: HomeIcon },
  { href: "/crypto", label: "Coins", Icon: CoinIcon },
  { href: "/news", label: "News", Icon: NewsIcon },
];

const NavBar = () => {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main"
      className="sticky top-0 z-[5] flex h-16 w-full justify-between bg-white px-[5%] md:h-[100px]"
    >
      <Link href="/" className="flex h-full items-center">
        <Image
          src="/logo.svg"
          alt="CrypAdda home"
          width={70}
          height={70}
          className="size-10 md:size-[70px]"
        />
        <span className="ml-[25px] hidden font-logo text-[2em] font-semibold md:block">
          CrypAdda
        </span>
      </Link>
      <div className="flex h-full items-center">
        {LINKS.map(({ href, label, Icon }) => {
          // A coin's own page still belongs to Coins.
          const active =
            pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`ml-6 flex w-fit flex-col items-center border-b-2 pb-1 transition-colors duration-250 ease-in hover:text-brand md:ml-[60px] ${
                active ? "border-brand text-brand" : "border-transparent"
              }`}
            >
              <Icon aria-hidden className="size-6 md:size-7" />
              <span className="mt-0.5 text-[0.8em] md:mt-[5px] font-semibold">
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default NavBar;
