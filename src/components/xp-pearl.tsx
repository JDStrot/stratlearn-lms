import type { XpRank } from "@/lib/xp-ranks";

/** A shiny pearl in a rank's colors. With no rank: an empty shell outline (not earned yet). */
export function XpPearl({ rank, size = 56, className = "" }: { rank: XpRank | null; size?: number; className?: string }) {
  if (!rank) {
    return (
      <svg viewBox="0 0 64 64" width={size} height={size} className={className} aria-hidden="true">
        <circle cx="32" cy="32" r="24" fill="none" stroke="currentColor" strokeOpacity=".35" strokeWidth="3" strokeDasharray="5 6" />
      </svg>
    );
  }
  const id = `xpp${rank.rank}`;
  const [light, mid, deep] = rank.colors;
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className={className} aria-hidden="true">
      <defs>
        <radialGradient id={id} cx="38%" cy="34%" r="70%">
          <stop offset="0" stopColor={light} />
          <stop offset=".55" stopColor={mid} />
          <stop offset="1" stopColor={deep} />
        </radialGradient>
        {rank.rank === 4 && (
          <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FF9FD2" stopOpacity=".55" />
            <stop offset=".5" stopColor="#8FD8FF" stopOpacity=".45" />
            <stop offset="1" stopColor="#B9F2C9" stopOpacity=".5" />
          </linearGradient>
        )}
      </defs>
      {rank.rank === 5 && <circle cx="32" cy="32" r="30" fill={mid} opacity=".35" />}
      <circle cx="32" cy="32" r="24" fill={`url(#${id})`} />
      {rank.rank === 4 && <circle cx="32" cy="32" r="24" fill={`url(#${id}s)`} />}
      <ellipse cx="24" cy="22" rx="7" ry="4.5" fill="#fff" opacity=".85" transform="rotate(-30 24 22)" />
      <circle cx="40" cy="44" r="2.2" fill="#fff" opacity=".5" />
    </svg>
  );
}
