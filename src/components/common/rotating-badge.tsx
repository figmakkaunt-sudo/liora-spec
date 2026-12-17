import { cn } from '@/lib/utils';
import { STORE } from '@/shared/constants/store';

type RotatingBadgeProps = {
  /** id пути для textPath; задать свой, если на странице больше одного бейджа */
  id?: string;
  className?: string;
};

const BADGE_TEXT = `${STORE.name.toLowerCase()} ${String(STORE.foundedYear)} · jewelry · `;
// длина окружности r=36: 2π·36 ≈ 226 — текст растягивается ровно на круг
const CIRCLE_LENGTH = 226;

/** Круглый бейдж «liora 2019 · jewelry ·», медленно вращается; при reduced motion — стоит. */
export function RotatingBadge({ id = 'rotating-badge-path', className }: RotatingBadgeProps) {
  return (
    <div
      role="img"
      aria-label={`${STORE.name}, с ${String(STORE.foundedYear)} года`}
      className={cn('size-28 lg:size-32', className)}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        className="size-full animate-spin-slow fill-text motion-reduce:animate-none"
      >
        <defs>
          <path id={id} d="M50,50 m-36,0 a36,36 0 1,1 72,0 a36,36 0 1,1 -72,0" />
        </defs>
        <text fontSize={13} className="font-body font-light">
          <textPath href={`#${id}`} textLength={CIRCLE_LENGTH} lengthAdjust="spacing">
            {BADGE_TEXT}
          </textPath>
        </text>
      </svg>
    </div>
  );
}
