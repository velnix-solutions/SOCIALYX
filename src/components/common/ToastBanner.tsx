import { AnimatePresence, motion } from 'motion/react';

export function ToastBanner({ message }: { message: string | null }) {
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          key={message}
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 12, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.98 }}
          transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
          className="fixed bottom-5 right-5 z-[60] max-w-sm rounded-lg border border-outline bg-[#102A56] text-white px-gutter-md py-gutter-sm shadow-lg flex items-center gap-gutter-sm"
        >
          <span
            className="material-symbols-outlined text-title-md text-secondary-blue"
            aria-hidden="true"
          >
            check_circle
          </span>
          <span className="font-label text-label-md">{message}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
