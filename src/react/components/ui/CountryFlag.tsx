import type { CountryCode } from '../../../utils/countries';
import { cn } from './cn';

type CountryFlagProps = {
  code: CountryCode;
  className?: string;
};

/**
 * 3:2 SVG flag served from public/flags (scripts/copy-flags.ts). Decorative:
 * the country name always sits next to it. Lazy, so a long list only loads
 * the flags scrolled into view.
 */
export function CountryFlag({ code, className }: CountryFlagProps) {
  return (
    <img
      src={`/flags/${code}.svg`}
      alt=""
      aria-hidden="true"
      width={3}
      height={2}
      loading="lazy"
      decoding="async"
      className={cn(
        'h-3.5 w-auto shrink-0 rounded-xs ring-1 ring-border',
        className
      )}
    />
  );
}
