import {
  Combobox,
  ComboboxButton,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
  Field,
  Label,
} from '@headlessui/react';
import { CheckIcon, ChevronUpDownIcon } from '@heroicons/react/24/outline';
import { useI18n } from '../../i18n/react';
import { type CountryCode, countryName } from '../../utils/countries';
import { useCountrySearch } from '../hooks/useCountrySearch';
import { CountryFlag } from './ui/CountryFlag';
import { cn } from './ui/cn';
import { FIELD_CLASSES, LABEL_CLASSES } from './ui/Input';

type NationalityComboboxProps = {
  value: CountryCode | null;
  onChange: (code: CountryCode) => void;
  label?: string;
  disabled?: boolean;
  invalid?: boolean;
  autoFocus?: boolean;
};

export function NationalityCombobox({
  value,
  onChange,
  label,
  disabled = false,
  invalid = false,
  autoFocus = false,
}: NationalityComboboxProps) {
  const { t, lang } = useI18n();
  const { query, setQuery, resetQuery, options } = useCountrySearch(lang);
  // The flag belongs to the picked country, so it hides while a search is typed
  const showSelectedFlag = value !== null && query === '';

  function handleChange(code: CountryCode | null) {
    if (code) onChange(code);
  }

  function displayValue(code: CountryCode | null) {
    return code ? countryName(code, lang) : '';
  }

  return (
    <Field disabled={disabled}>
      {label && <Label className={LABEL_CLASSES}>{label}</Label>}
      <Combobox
        value={value}
        onChange={handleChange}
        onClose={resetQuery}
        disabled={disabled}
        immediate
      >
        <div className="relative">
          {showSelectedFlag && (
            <CountryFlag
              code={value}
              className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2"
            />
          )}
          <ComboboxInput
            className={cn(
              FIELD_CLASSES,
              'min-h-11 pr-12',
              showSelectedFlag && 'pl-11'
            )}
            displayValue={displayValue}
            onChange={event => setQuery(event.target.value)}
            placeholder={t('nationality.placeholder')}
            autoComplete="off"
            autoFocus={autoFocus}
            aria-invalid={invalid}
            aria-required
          />
          <ComboboxButton className="absolute inset-y-0 right-0 flex min-w-11 items-center justify-center text-muted-foreground transition-colors cursor-pointer hover:text-foreground">
            <ChevronUpDownIcon aria-hidden="true" className="size-4" />
          </ComboboxButton>
        </div>

        {/* Anchored in a portal so a modal's scroll area never clips it */}
        <ComboboxOptions
          anchor={{ to: 'bottom start', gap: 8 }}
          transition
          className="z-50 max-h-72 w-(--input-width) overflow-y-auto rounded-xl border border-border-strong bg-popover p-1 shadow-2xl transition duration-100 ease-out focus:outline-none data-closed:scale-95 data-closed:opacity-0"
        >
          {options.length === 0 ? (
            <p className="px-3 py-3 font-light text-sm text-muted-foreground">
              {t('nationality.no-results')}
            </p>
          ) : (
            options.map(option => (
              <ComboboxOption
                key={option.code}
                value={option.code}
                className="group flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm text-foreground/85 transition-colors cursor-pointer data-focus:bg-surface-hover data-focus:text-foreground data-selected:text-foreground"
              >
                <CountryFlag code={option.code} />
                <span className="flex-1 truncate">{option.name}</span>
                <CheckIcon
                  aria-hidden="true"
                  className="invisible size-4 text-foreground group-data-selected:visible"
                />
              </ComboboxOption>
            ))
          )}
        </ComboboxOptions>
      </Combobox>
    </Field>
  );
}
