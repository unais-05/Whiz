import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Flame,
  KeyRound,
  LockOpen,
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
            className={`relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border p-6 shadow-2xl sm:p-8 ${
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
                  Welcome to Whiz
                </p>
              </div>
              <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
                Share private notes that{' '}
                <span className="font-hand text-4xl text-[#FF4D00] sm:text-5xl">
                  disappear.
                </span>
              </h2>
            </div>

            {/* Two-section layout divided by a crisp vertical bar */}
            <div className="grid gap-6 md:grid-cols-[1fr_1px_1fr] md:gap-7">
              {/* LEFT SECTION: VIEW A SECRET */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-display text-lg font-bold">
                    View a secret
                  </span>
                  <span
                    className={`font-mono-code rounded px-2 py-0.5 text-[10px] uppercase tracking-wider ${
                      isLight
                        ? 'bg-[#E6E2D8] text-[#141413]'
                        : 'bg-[#272623] text-[#C6C3BA]'
                    }`}
                  >
                    No login needed
                  </span>
                </div>

                {/* Card 1 */}
                <div className="rounded-xl border border-[#DFDDD4] bg-[#F4F2EC] p-4 text-[#141413]">
                  <div className="mb-3 flex items-center justify-between rounded-lg border border-[#E2DFD6] bg-white px-3 py-2">
                    <span className="font-mono-code truncate text-[11px] text-[#5C5A54]">
                      bluemoon--a9f2c
                    </span>
                    <span className="inline-flex items-center gap-1 rounded bg-[#FF4D00] px-2 py-0.5 text-[10px] font-medium text-white">
                      <LockOpen className="h-2.5 w-2.5" />
                      Reveal
                    </span>
                  </div>
                  <p className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#FF4D00]">
                    01 · Paste the key
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#52504A]">
                    Enter the <code className="font-mono-code">phrase--code</code>{' '}
                    someone shared with you to unlock their message.
                  </p>
                </div>

                {/* Card 2 */}
                <div className="rounded-xl border border-[#DFDDD4] bg-[#F4F2EC] p-4 text-[#141413]">
                  <div className="mb-3 space-y-1.5 rounded-lg border border-[#E2DFD6] bg-white px-3 py-2">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="font-mono-code flex items-center gap-1 font-medium text-[#FF4D00]">
                        <Flame className="h-3 w-3" />
                        ASH IN 30S
                      </span>
                      <span className="text-[#8E8B83]">auto-vanish</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#ECEAE2]">
                      <div className="h-full w-2/3 rounded-full bg-[#FF4D00]" />
                    </div>
                  </div>
                  <p className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#FF4D00]">
                    02 · Read before it burns
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#52504A]">
                    When the countdown hits zero, the text turns to ash and
                    vanishes.
                  </p>
                </div>
              </div>

              {/* DIVIDER BAR */}
              <div
                aria-hidden="true"
                className={`h-px w-full md:h-auto md:w-px ${
                  isLight ? 'bg-[#DFDDD4]' : 'bg-[#2E2D29]'
                }`}
              />

              {/* RIGHT SECTION: CREATE A SECRET */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-display text-lg font-bold">
                    Create a secret
                  </span>
                  <span className="font-mono-code rounded bg-[#FF4D00]/15 px-2 py-0.5 text-[10px] uppercase tracking-wider text-[#FF4D00]">
                    Account required
                  </span>
                </div>

                {/* Card 1 */}
                <div className="rounded-xl border border-[#DFDDD4] bg-[#F4F2EC] p-4 text-[#141413]">
                  <div className="mb-3 flex items-center justify-between rounded-lg border border-[#E2DFD6] bg-white px-3 py-2">
                    <div className="flex items-center gap-2">
                      <span className="flex size-5 items-center justify-center rounded-full bg-[#141413] text-white">
                        <UserCheck className="h-2.5 w-2.5" />
                      </span>
                      <span className="font-mono-code text-[11px] font-medium text-[#141413]">
                        @you
                      </span>
                    </div>
                    <span className="rounded bg-[#ECEAE2] px-2 py-0.5 text-[10px] text-[#5C5A54]">
                      Free &amp; private
                    </span>
                  </div>
                  <p className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#FF4D00]">
                    01 · Sign in &amp; write
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#52504A]">
                    Create a free account to seal secrets, set the ash timer, or
                    delete them anytime.
                  </p>
                </div>

                {/* Card 2 */}
                <div className="rounded-xl border border-[#DFDDD4] bg-[#F4F2EC] p-4 text-[#141413]">
                  <div className="mb-3 flex items-center justify-between rounded-lg border border-[#E2DFD6] bg-white px-3 py-2">
                    <div className="flex items-center gap-1.5">
                      <KeyRound className="h-3.5 w-3.5 text-[#FF4D00]" />
                      <span className="font-mono-code text-[11px] text-[#141413]">
                        bluemoon<span className="text-[#FF4D00]">--a9f2c</span>
                      </span>
                    </div>
                    <span className="text-[10px] text-[#6E6B64]">Anonymous</span>
                  </div>
                  <p className="font-mono-code text-[10px] font-bold uppercase tracking-wider text-[#FF4D00]">
                    02 · Share the key
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#52504A]">
                    Pick a one-word phrase. Whiz adds a random code so nobody
                    knows who sent it.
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
