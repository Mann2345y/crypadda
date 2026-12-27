import { formatChange, toNumber } from "@/lib/format";
import { DownIcon, UpIcon } from "./Icons";

// The sign and arrow carry the meaning, so colour is never the only cue.
const Change = ({ value }: { value: string | number | null | undefined }) => {
  const number = toNumber(value) ?? 0;
  const color =
    number > 0 ? "text-green-700" : number < 0 ? "text-red-700" : undefined;

  return (
    <span className={`inline-flex items-center gap-1 ${color ?? ""}`}>
      {number > 0 && <UpIcon size={12} aria-hidden />}
      {number < 0 && <DownIcon size={12} aria-hidden />}
      {formatChange(value)}
    </span>
  );
};

export default Change;
