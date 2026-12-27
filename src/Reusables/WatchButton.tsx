"use client";

import { useWatchlist } from "@/lib/watchlist";
import { StarFilledIcon, StarIcon } from "./Icons";

const WatchButton = ({ id, name }: { id: string; name: string }) => {
  const watched = useWatchlist((state) => state.ids.includes(id));
  const toggle = useWatchlist((state) => state.toggle);
  const Icon = watched ? StarFilledIcon : StarIcon;

  return (
    <button
      type="button"
      aria-pressed={watched}
      aria-label={`Watch ${name}`}
      title={watched ? "Remove from watchlist" : "Add to watchlist"}
      onClick={() => toggle(id)}
      className="flex size-11 items-center justify-center text-brand"
    >
      <Icon size={18} aria-hidden />
    </button>
  );
};

export default WatchButton;
