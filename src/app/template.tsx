import type { ReactNode } from "react";

// Templates remount when the top-level route changes, which replays the fade.
export default function Template({ children }: { children: ReactNode }) {
  return <div className="animate-page-fade">{children}</div>;
}
