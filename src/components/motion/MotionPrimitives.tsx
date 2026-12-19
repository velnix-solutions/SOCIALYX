import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion, type HTMLMotionProps } from 'motion/react';

export const EASE_STANDARD = [0.2, 0, 0, 1] as const;
export const EASE_ENTER = [0, 0, 0.2, 1] as const;
export const EASE_EXIT = [0.4, 0, 1, 1] as const;

export const MOTION_DURATION = {
  button: 0.16,
  icon: 0.18,
  theme: 0.26,
  dropdown: 0.18,
  tooltip: 0.15,
  modal: 0.22,
  drawer: 0.26,
  section: 0.36,
  preview: 0.24,
} as const;

export function useEffectiveReducedMotion(): boolean {
  const prefersReduced = useReducedMotion();
  return Boolean(prefersReduced);
}

interface MotionButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'icon';
  loading?: boolean;
  children?: React.ReactNode;
}

export function MotionButton({
  variant = 'secondary',
  loading = false,
  disabled,
  className = '',
  children,
  type = 'button',
  ...props
}: MotionButtonProps) {
  const reduced = useEffectiveReducedMotion();
  const isDisabled = Boolean(disabled || loading);

  const variantClasses: Record<NonNullable<MotionButtonProps['variant']>, string> = {
    primary:
      'min-h-[40px] px-4 rounded-lg bg-primary hover:bg-primary-hover text-on-primary font-label text-label-sm shadow-xs hover:shadow-sm',
    secondary:
      'min-h-[40px] px-4 rounded-lg border border-outline bg-surface-card text-deep-navy hover:bg-surface-secondary hover:border-primary/40 font-label text-label-sm',
    danger:
      'min-h-[40px] px-4 rounded-lg bg-error text-on-primary hover:opacity-95 font-label text-label-sm shadow-xs',
    ghost:
      'min-h-[40px] px-3 rounded-lg text-on-surface-secondary hover:text-deep-navy hover:bg-surface-secondary font-label text-label-sm',
    icon:
      'w-9 h-9 rounded-lg border border-outline bg-surface-card hover:bg-surface-secondary hover:border-primary/40 text-on-surface-secondary hover:text-deep-navy',
  };

  return (
    <motion.button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      whileHover={
        isDisabled || reduced
          ? undefined
          : variant === 'primary'
            ? { y: -1 }
            : { y: -0.5 }
      }
      whileTap={isDisabled || reduced ? undefined : { scale: 0.985, y: 0 }}
      transition={{ duration: MOTION_DURATION.button, ease: EASE_STANDARD }}
      className={`relative inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-[background-color,border-color,color,box-shadow] duration-[160ms] ease-[cubic-bezier(0.2,0,0,1)] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-card disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${variantClasses[variant]} ${className}`}
      {...props}
    >
      <span
        className={`inline-flex items-center justify-center gap-2 ${loading ? 'opacity-0' : 'opacity-100'} transition-opacity duration-150`}
      >
        {children}
      </span>
      <AnimatePresence>
        {loading && (
          <motion.span
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ duration: 0.15, ease: EASE_STANDARD }}
            className="absolute inset-0 inline-flex items-center justify-center"
            aria-hidden="true"
          >
            <span className="material-symbols-outlined text-title-md animate-spin">
              progress_activity
            </span>
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

interface MotionModalProps {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  children: React.ReactNode;
  maxWidthClass?: string;
}

export function MotionModal({
  open,
  onClose,
  labelledBy,
  children,
  maxWidthClass = 'max-w-md',
}: MotionModalProps) {
  const reduced = useEffectiveReducedMotion();
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    const focusTimer = window.setTimeout(() => {
      const focusable = dialogRef.current?.querySelector<HTMLElement>(
        'input, select, textarea, button:not([disabled])'
      );
      focusable?.focus();
    }, 30);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.clearTimeout(focusTimer);
      prevFocus?.focus?.();
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: MOTION_DURATION.modal, ease: EASE_STANDARD }}
          className="fixed inset-0 z-50 bg-slate-950/60 dark:bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-gutter-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={labelledBy}
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.98, y: 6 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.98, y: 4 }}
            transition={{
              duration: MOTION_DURATION.modal,
              ease: EASE_ENTER,
            }}
            className={`w-full ${maxWidthClass} bg-surface-card border border-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-md shadow-2xl`}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface MotionDrawerProps {
  open: boolean;
  onClose: () => void;
  ariaLabel: string;
  side?: 'left' | 'right';
  widthClass?: string;
  children: React.ReactNode;
}

export function MotionDrawer({
  open,
  onClose,
  ariaLabel,
  side = 'right',
  widthClass = 'w-full max-w-md',
  children,
}: MotionDrawerProps) {
  const reduced = useEffectiveReducedMotion();
  const drawerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    const focusTimer = window.setTimeout(() => {
      const focusable = drawerRef.current?.querySelector<HTMLElement>(
        'button:not([disabled]), input, select, a[href]'
      );
      focusable?.focus();
    }, 30);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.clearTimeout(focusTimer);
      prevFocus?.focus?.();
    };
  }, [open, onClose]);

  const xOffset = side === 'right' ? '100%' : '-100%';

  return (
    <AnimatePresence>
      {open && (
        <div
          className={`fixed inset-0 z-50 flex ${side === 'right' ? 'justify-end' : 'justify-start'}`}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: MOTION_DURATION.drawer, ease: EASE_STANDARD }}
            className="fixed inset-0 bg-slate-950/60 dark:bg-black/75 backdrop-blur-[2px]"
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.aside
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label={ariaLabel}
            initial={reduced ? { opacity: 0 } : { x: xOffset }}
            animate={reduced ? { opacity: 1 } : { x: 0 }}
            exit={reduced ? { opacity: 0 } : { x: xOffset }}
            transition={{
              duration: MOTION_DURATION.drawer,
              ease: EASE_STANDARD,
            }}
            className={`relative z-10 ${widthClass} h-full bg-surface-card border-${side === 'right' ? 'l' : 'r'} border-outline shadow-2xl flex flex-col`}
          >
            {children}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

interface MotionDropdownProps {
  open: boolean;
  className?: string;
  children: React.ReactNode;
}

export function MotionDropdown({ open, className = '', children }: MotionDropdownProps) {
  const reduced = useEffectiveReducedMotion();

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.985 }}
          animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.985 }}
          transition={{ duration: MOTION_DURATION.dropdown, ease: EASE_ENTER }}
          className={className}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface SectionRevealProps {
  id?: string;
  className?: string;
  children: React.ReactNode;
}

export function SectionReveal({ id, className = '', children }: SectionRevealProps) {
  const reduced = useEffectiveReducedMotion();

  return (
    <motion.section
      id={id}
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12 }}
      whileInView={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: MOTION_DURATION.section, ease: EASE_ENTER }}
      className={className}
    >
      {children}
    </motion.section>
  );
}
