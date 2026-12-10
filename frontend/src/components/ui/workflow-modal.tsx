import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Flame,
  KeyRound,
  LockOpen,
  MessageSquareQuote,
  UserCheck,
  X,
} from 'lucide-react';
import { WhizLogo } from '@/components/ui/whiz-logo';

type WorkflowModalProps = {
  open: boolean;
  onClose: () => void;
  theme?: 'dark' | 'light';
};

export function WorkflowModal({
  open,
  onClose,
  theme = 'dark',
}: WorkflowModalProps) {
  const isLight = theme === 'light';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[4px]"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className={`relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border p-5 shadow-2xl sm:p-8 ${
              isLight
                ? 'border-[#E2DFD6] bg-[#F7F6F2] text-[#141413]'
                : 'border-[#2D2C29] bg-[#1A1A18] text-[#F4F2EC]'
            }`}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close guide"
              className={`absolute top-5 right-5 rounded-full border p-2 transition ${
                isLight
                  ? 'border-[#DFDDD4] bg-white text-[#5C5A54] hover:text-[#141413]'
                  : 'border-[#32312D] bg-[#242320] text-[#A8A59E] hover:text-white'
              }`}
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-6 pr-10">
              <div className="mb-2 flex items-center gap-2">
                <WhizLogo className="size-5 rounded-md" />
                <p className="font-mono-code text-[11px] uppercase tracking-widest text-[#FF4D00]">
                  How Whiz works
                </p>
              </div>
              <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
                Secrets that burn, confessions that{' '}
                <span className="font-hand text-4xl text-[#FF4D00] sm:text-5xl">
                  stay anonymous.
                </span>
              </h2>
            </div>

            {/* 3-section layout: View Secret | Create Secret | Confessions */}
            <div className="grid gap-5 md:grid-cols-[1fr_1px_1fr_1px_1fr] md:gap-5">
              {/* SECTION 1: VIEW A SECRET */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-display text-base font-bold">
                    View a secret
                  </span>
                  <span
                    className={`font-mono-code rounded px-2 py-0.5 text-[10px] uppercase ${
                      isLight
                        ? 'bg-[#E6E2D8] text-[#141413]'
                        : 'bg-[#272623] text-[#C6C3BA]'
                    }`}
                  >
                    No login
                  </span>
                </div>

                <div className="rounded-xl border border-[#DFDDD4] bg-[#F4F2EC] p-3.5 text-[#141413]">
                  <div className="mb-2.5 flex items-center justify-between rounded-lg border border-[#E2DFD6] bg-white px-2.5 py-1.5">
                    <span className="font-mono-code truncate text-[10px] text-[#5C5A54]">
                      bluemoon--a9f2c
                    </span>
                    <span className="inline-flex items-center gap-1 rounded bg-[#FF4D00] px-1.5 py-0.5 text-[10px] font-medium text-white">
                      <LockOpen className="h-2.5 w-2.5" />
                      Reveal
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#52504A]">
                    Paste the <code className="font-mono-code">phrase--code</code>{' '}
                    shared with you to read the message.
                  </p>
                </div>

                <div className="rounded-xl border border-[#DFDDD4] bg-[#F4F2EC] p-3.5 text-[#141413]">
                  <div className="mb-2 space-y-1 rounded-lg border border-[#E2DFD6] bg-white px-2.5 py-1.5">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="font-mono-code flex items-center gap-1 font-medium text-[#FF4D00]">
                        <Flame className="h-3 w-3" />
                        ASH IN 30S
                      </span>
                    </div>
                    <div className="h-1 w-full overflow-hidden rounded-full bg-[#ECEAE2]">
                      <div className="h-full w-2/3 rounded-full bg-[#FF4D00]" />
                    </div>
                  </div>
                  <p className="text-xs leading-relaxed text-[#52504A]">
                    When the countdown hits zero, the message turns to ash.
                  </p>
                </div>
              </div>

              <div
                aria-hidden="true"
                className={`h-px w-full md:h-auto md:w-px ${
                  isLight ? 'bg-[#DFDDD4]' : 'bg-[#2E2D29]'
                }`}
              />

              {/* SECTION 2: CREATE A SECRET */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-display text-base font-bold">
                    Create a secret
                  </span>
                  <span className="font-mono-code rounded bg-[#FF4D00]/15 px-2 py-0.5 text-[10px] uppercase text-[#FF4D00]">
                    Account
                  </span>
                </div>

                <div className="rounded-xl border border-[#DFDDD4] bg-[#F4F2EC] p-3.5 text-[#141413]">
                  <div className="mb-2.5 flex items-center justify-between rounded-lg border border-[#E2DFD6] bg-white px-2.5 py-1.5">
                    <span className="font-mono-code flex items-center gap-1.5 text-[10px] font-medium">
                      <UserCheck className="h-3 w-3" />
                      @you
                    </span>
                    <span className="text-[10px] text-[#6E6B64]">Private</span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#52504A]">
                    Sign in to write encrypted notes, set ash timers, or delete
                    them anytime.
                  </p>
                </div>

                <div className="rounded-xl border border-[#DFDDD4] bg-[#F4F2EC] p-3.5 text-[#141413]">
                  <div className="mb-2.5 flex items-center gap-1.5 rounded-lg border border-[#E2DFD6] bg-white px-2.5 py-1.5">
                    <KeyRound className="h-3 w-3 text-[#FF4D00]" />
                    <span className="font-mono-code text-[10px]">
                      bluemoon<span className="text-[#FF4D00]">--a9f2c</span>
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#52504A]">
                    Share the key or link—your username is never revealed.
                  </p>
                </div>
              </div>

              <div
                aria-hidden="true"
                className={`h-px w-full md:h-auto md:w-px ${
                  isLight ? 'bg-[#DFDDD4]' : 'bg-[#2E2D29]'
                }`}
              />

              {/* SECTION 3: CONFESSIONS */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-display text-base font-bold">
                    Confessions
                  </span>
                  <span
                    className={`font-mono-code rounded px-2 py-0.5 text-[10px] uppercase ${
                      isLight
                        ? 'bg-[#E6E2D8] text-[#141413]'
                        : 'bg-[#272623] text-[#C6C3BA]'
                    }`}
                  >
                    No login
                  </span>
                </div>

                <div className="rounded-xl border border-[#DFDDD4] bg-[#F4F2EC] p-3.5 text-[#141413]">
                  <div className="mb-2.5 flex items-center justify-between rounded-lg border border-[#E2DFD6] bg-white px-2.5 py-1.5 text-[10px]">
                    <span className="font-mono-code font-medium">
                      From: Anonymous
                    </span>
                    <span className="text-[#FF4D00]">CSA · 2nd Yr</span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#52504A]">
                    Post freely to the public wall with optional branch, year, or
                    gender hints.
                  </p>
                </div>

                <div className="rounded-xl border border-[#DFDDD4] bg-[#F4F2EC] p-3.5 text-[#141413]">
                  <div className="mb-2.5 flex items-center gap-1.5 rounded-lg border border-[#E2DFD6] bg-white px-2.5 py-1.5 text-[10px]">
                    <MessageSquareQuote className="h-3 w-3 text-[#FF4D00]" />
                    <span>View Confessions</span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#52504A]">
                    Browse the wall in the top bar. Sign in if you need to
                    report a post.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-2 rounded-xl bg-[#FF4D00] px-5 py-2.5 text-xs font-medium text-white transition hover:bg-[#E04400]"
              >
                Got it, let&apos;s go
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
