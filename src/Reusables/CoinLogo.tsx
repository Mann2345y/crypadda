interface CoinLogoProps {
  url?: string | null;
  large?: boolean;
}

// Decorative: the coin's name is always written next to it.
const CoinLogo = ({ url, large = false }: CoinLogoProps) => (
  <span
    aria-hidden
    className={`shrink-0 bg-contain bg-center bg-no-repeat ${
      large ? "size-12" : "size-7"
    }`}
    style={url ? { backgroundImage: `url("${url}")` } : undefined}
  />
);

export default CoinLogo;
