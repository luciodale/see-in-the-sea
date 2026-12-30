import { useMemo, useState } from 'react';
import type { Language } from '../../i18n/translations';
import { searchCountries } from '../../utils/countries';

export function useCountrySearch(lang: Language) {
  const [query, setQuery] = useState('');
  const options = useMemo(() => searchCountries(query, lang), [query, lang]);

  function resetQuery() {
    setQuery('');
  }

  return { query, setQuery, resetQuery, options };
}
