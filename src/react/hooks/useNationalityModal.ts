import { useState } from 'react';
import { useNationality } from './useNationality';

// The prompt is shown at most this many times, one browser session apart
const MAX_PROMPTS = 2;
// localStorage: how many times this user dismissed the prompt, for good
const DISMISSALS_KEY_PREFIX = 'nationality-prompt-dismissals:';
// sessionStorage: dismissed during this visit, so the site's full page
// navigations do not bring it straight back
const SNOOZED_KEY_PREFIX = 'nationality-prompt-snoozed:';

function readDismissals(userId: string) {
  try {
    const count = Number(localStorage.getItem(DISMISSALS_KEY_PREFIX + userId));
    return Number.isInteger(count) && count > 0 ? count : 0;
  } catch {
    return 0;
  }
}

function isSnoozed(userId: string) {
  try {
    return sessionStorage.getItem(SNOOZED_KEY_PREFIX + userId) !== null;
  } catch {
    return false;
  }
}

function recordDismissal(userId: string) {
  try {
    localStorage.setItem(
      DISMISSALS_KEY_PREFIX + userId,
      String(readDismissals(userId) + 1)
    );
    sessionStorage.setItem(SNOOZED_KEY_PREFIX + userId, '1');
  } catch {
    // Private mode or full storage: the prompt may come back, nothing breaks
  }
}

export type NationalityModalMode = 'prompt' | 'edit';

/**
 * One nationality modal for the whole site, owned by the navbar:
 * - prompt: opens by itself on any page for a signed in user with no
 *   nationality, until they save one or dismiss it twice (two visits);
 * - edit: opened from the profile menu to set or change it.
 */
export function useNationalityModal() {
  const { isLoaded, userId, firstName, saved } = useNationality();
  const [editing, setEditing] = useState(false);
  const [dismissedNow, setDismissedNow] = useState(false);

  const shouldPrompt =
    isLoaded &&
    userId !== null &&
    saved === null &&
    !dismissedNow &&
    readDismissals(userId) < MAX_PROMPTS &&
    !isSnoozed(userId);

  const mode: NationalityModalMode = editing ? 'edit' : 'prompt';
  const isOpen = editing || shouldPrompt;

  function openEditor() {
    setEditing(true);
  }

  function close() {
    if (editing) {
      setEditing(false);
      return;
    }
    if (userId) recordDismissal(userId);
    setDismissedNow(true);
  }

  // A saved nationality ends the prompt by itself (saved is no longer null)
  function handleSaved() {
    setEditing(false);
  }

  return {
    isOpen,
    mode,
    firstName,
    nationality: saved,
    openEditor,
    close,
    handleSaved,
  };
}
