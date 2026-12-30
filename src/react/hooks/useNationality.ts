import { useUser } from '@clerk/clerk-react';
import { useState } from 'react';
import type { CountryCode } from '../../utils/countries';
import {
  NATIONALITY_METADATA_KEY,
  readNationality,
} from '../../utils/nationality';

export type NationalitySaveStatus = 'idle' | 'saving' | 'error';

/**
 * The signed in user's nationality. Picking a country only changes a local
 * draft; Clerk is written once, when the user presses Save.
 */
export function useNationality() {
  const { user, isLoaded } = useUser();
  const [draft, setDraft] = useState<CountryCode | null>(null);
  const [status, setStatus] = useState<NationalitySaveStatus>('idle');

  const saved = readNationality(user?.unsafeMetadata);
  const selected = draft ?? saved;
  const isDirty = draft !== null && draft !== saved;

  function chooseNationality(code: CountryCode) {
    setDraft(code);
    setStatus('idle');
  }

  /** Resolves true once Clerk holds the draft. */
  async function saveNationality() {
    if (!user || draft === null || !isDirty) return false;
    setStatus('saving');
    try {
      // update replaces unsafeMetadata whole, so keep the other keys
      await user.update({
        unsafeMetadata: {
          ...user.unsafeMetadata,
          [NATIONALITY_METADATA_KEY]: draft,
        },
      });
      setDraft(null);
      setStatus('idle');
      return true;
    } catch {
      setStatus('error');
      return false;
    }
  }

  return {
    isLoaded,
    userId: user?.id ?? null,
    firstName: user?.firstName?.trim() || null,
    saved,
    selected,
    isDirty,
    status,
    chooseNationality,
    saveNationality,
  };
}
