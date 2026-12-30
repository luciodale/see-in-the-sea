import { GlobeAltIcon } from '@heroicons/react/24/outline';
import { useI18n } from '../../i18n/react';
import { type CountryCode, countryName } from '../../utils/countries';
import { CountryFlag } from './ui/CountryFlag';

type NationalityMenuLabelProps = {
  nationality: CountryCode | null;
};

/**
 * Content of the profile menu entry: the current nationality with a
 * "change" hint, or an invite to add one. The menu owns the button.
 */
export function NationalityMenuLabel({
  nationality,
}: NationalityMenuLabelProps) {
  const { t, lang } = useI18n();

  if (!nationality) {
    return (
      <>
        <GlobeAltIcon aria-hidden="true" className="size-4 shrink-0" />
        <span className="flex-1 truncate">{t('nationality.menu.add')}</span>
      </>
    );
  }

  return (
    <>
      <CountryFlag code={nationality} />
      <span className="flex-1 truncate">{countryName(nationality, lang)}</span>
      <span className="text-tiny text-subtle-foreground">
        {t('nationality.menu.change')}
      </span>
    </>
  );
}
