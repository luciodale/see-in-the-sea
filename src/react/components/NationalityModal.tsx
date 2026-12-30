import { createPortal } from 'react-dom';
import { useI18n } from '../../i18n/react';
import { useNationality } from '../hooks/useNationality';
import type { NationalityModalMode } from '../hooks/useNationalityModal';
import { BaseModal } from './BaseModal';
import { NationalityCombobox } from './NationalityCombobox';
import { Button } from './ui/Button';

type NationalityModalProps = {
  mode: NationalityModalMode;
  firstName: string | null;
  onClose: () => void;
  onSaved: () => void;
};

/**
 * Mount only while open: unmounting drops an unsaved pick. Portalled to the
 * body because the navbar that owns it ignores pointer events and has its
 * own stacking context.
 */
export function NationalityModal({
  mode,
  firstName,
  onClose,
  onSaved,
}: NationalityModalProps) {
  const { t } = useI18n();
  const { selected, isDirty, status, chooseNationality, saveNationality } =
    useNationality();

  const isSaving = status === 'saving';
  const title = firstName
    ? t('nationality.modal.title').replace('{name}', firstName)
    : t('nationality.modal.title-no-name');

  async function handleSave() {
    if (await saveNationality()) onSaved();
  }

  return createPortal(
    <BaseModal isOpen onClose={onClose} title={title} maxWidth="md">
      <div className="flex flex-col gap-6">
        <p className="font-light text-sm text-muted-foreground leading-paragraph">
          {t('nationality.modal.body')}
        </p>
        <div className="flex flex-col gap-2">
          <NationalityCombobox
            label={t('nationality.label')}
            value={selected}
            onChange={chooseNationality}
            disabled={isSaving}
          />
          {status === 'error' && (
            <p className="font-light text-sm text-destructive leading-paragraph">
              {t('nationality.save-failed')}
            </p>
          )}
        </div>
        <div className="flex justify-end gap-3">
          <Button
            variant="ghost"
            onClick={onClose}
            disabled={isSaving}
            className="min-h-11"
          >
            {mode === 'prompt'
              ? t('nationality.modal.later')
              : t('action.cancel')}
          </Button>
          <Button
            variant="primary"
            onClick={handleSave}
            disabled={!isDirty}
            loading={isSaving}
            className="min-h-11"
          >
            {t('nationality.save')}
          </Button>
        </div>
      </div>
    </BaseModal>,
    document.body
  );
}
