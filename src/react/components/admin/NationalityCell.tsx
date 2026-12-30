import { type CountryCode, countryName } from '../../../utils/countries';
import { CountryFlag } from '../ui/CountryFlag';

type NationalityCellProps = {
  code: CountryCode | null;
};

// The admin area is Italian, so the country name is too
export function NationalityCell({ code }: NationalityCellProps) {
  if (!code) return <span className="text-subtle-foreground">—</span>;

  return (
    <span className="flex items-center gap-2 text-sm text-muted-foreground">
      <CountryFlag code={code} />
      {countryName(code, 'it')}
    </span>
  );
}
