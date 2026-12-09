"use client";

import { Children, useEffect, useRef, useState } from "react";

/**
 * Horizontal swipe row on phones (CSS scroll-snap), a plain grid from 640px.
 * Shows position dots while it is a swipe row; they hide themselves once the row stops scrolling sideways.
 */
export function SnapRow({ children, label, className = "" }: { children: React.ReactNode; label: string; className?: string }) {
  const ref = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  const count = Children.count(children);

  useEffect(() => {
    const row = ref.current;
    if (!row) return;
    const onScroll = () => {
      const items = Array.from(row.children) as HTMLElement[];
      const start = row.getBoundingClientRect().left + parseFloat(getComputedStyle(row).paddingLeft || "0");
      let idx = 0;
      let best = Infinity;
      items.forEach((el, i) => {
        const dist = Math.abs(el.getBoundingClientRect().left - start);
        if (dist < best) {
          best = dist;
          idx = i;
        }
      });
      // At the very end, light the last dot even if the last card is narrower than the viewport.
      if (row.scrollLeft + row.clientWidth >= row.scrollWidth - 4) idx = items.length - 1;
      setActive(idx);
    };
    row.addEventListener("scroll", onScroll, { passive: true });
    return () => row.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className={className}>
      <ul ref={ref} className="snap-row" aria-label={label}>
        {Children.map(children, (child, i) => (
          <li key={i} className="flex">
            {child}
          </li>
        ))}
      </ul>
      <div className="snap-dots sm:hidden" aria-hidden="true">
        {Array.from({ length: count }, (_, i) => (
          <span key={i} data-on={i === active} />
        ))}
      </div>
    </div>
  );
}
