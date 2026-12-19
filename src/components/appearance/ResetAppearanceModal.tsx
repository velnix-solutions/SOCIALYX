import { MotionButton, MotionModal } from '../motion/MotionPrimitives';

interface ResetAppearanceModalProps {
  open: boolean;
  onClose: () => void;
  resetting: boolean;
  onConfirm: () => void;
}

export function ResetAppearanceModal({
  open,
  onClose,
  resetting,
  onConfirm,
}: ResetAppearanceModalProps) {
  return (
    <MotionModal
      open={open}
      onClose={onClose}
      labelledBy="reset-appearance-title"
    >
      <h2 id="reset-appearance-title" className="font-title text-title-lg text-deep-navy">
        Reset Appearance Studio Defaults?
      </h2>
      <p className="font-body text-body-sm text-on-surface-secondary">
        This restores Light Mode, SOCIALYX Blue accent, Standard interface density, and Enhanced
        Motion for your account.
      </p>
      <div className="flex items-center justify-end gap-gutter-sm pt-2 border-t border-outline">
        <MotionButton variant="secondary" onClick={onClose}>
          Cancel
        </MotionButton>
        <MotionButton
          variant="primary"
          loading={resetting}
          onClick={onConfirm}
        >
          Reset Defaults
        </MotionButton>
      </div>
    </MotionModal>
  );
}
