const SOURCE = "font-semibold underline underline-offset-4";

const Footer = () => {
  return (
    <footer className="mt-20 flex w-full flex-col justify-between gap-3 bg-brand px-[5%] py-8 text-sm text-white md:flex-row">
      <p className="font-semibold">CrypAdda, &copy; 2022</p>
      <p>
        Prices from{" "}
        <a
          href="https://coinranking.com"
          target="_blank"
          rel="noreferrer"
          className={SOURCE}
        >
          Coinranking
        </a>
        , news from{" "}
        <a
          href="https://www.cryptocompare.com"
          target="_blank"
          rel="noreferrer"
          className={SOURCE}
        >
          CryptoCompare
        </a>
      </p>
    </footer>
  );
};

export default Footer;
