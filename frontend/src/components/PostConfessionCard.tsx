import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  ChevronDown,
  Loader2,
  MessageSquareQuote,
  RotateCcw,
  Send,
} from 'lucide-react';
import { api } from '@/lib/api';

type PostConfessionCardProps = {
  isLight: boolean;
  onViewWall: () => void;
};

const BRANCHES = ['CSA', 'CSB', 'CSC', 'CU', 'EEE', 'ECA', 'ECB', 'EB', 'ME'];
const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year'];
const GENDERS = ['Male', 'Female', 'Other'];

export function PostConfessionCard({
  isLight,
  onViewWall,
}: PostConfessionCardProps) {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [showHints, setShowHints] = useState(false);
  const [hintBranch, setHintBranch] = useState('');
  const [hintYear, setHintYear] = useState('');
  const [hintGender, setHintGender] = useState('');
  const [text, setText] = useState('');
  const [status, setStatus] = useState<'idle' | 'posting' | 'posted'>('idle');
  const [error, setError] = useState('');

  const selectedHintsCount = [hintBranch, hintYear, hintGender].filter(
    Boolean
  ).length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setStatus('posting');
    try {
      await api.createConfession({
        from: from.trim() || 'Anonymous',
        to: to.trim(),
        hintBranch,
        hintYear,
        hintGender,
        text,
      });
      setFrom('');
      setTo('');
      setHintBranch('');
      setHintYear('');
      setHintGender('');
      setText('');
      setStatus('posted');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not post confession'
      );
      setStatus('idle');
    }
  };

  return (
    <section
      className={`rounded-xl border p-4.5 sm:p-7 ${
        isLight
          ? 'border-[#DFDDD4] bg-white shadow-[0_14px_34px_rgba(17,17,17,0.06)]'
          : 'border-[#34322E] bg-[#F4F2EC] shadow-[0_20px_50px_rgba(0,0,0,0.45)]'
      }`}
    >
      <AnimatePresence mode="wait">
        {status === 'posted' ? (
          <motion.div
            key="confession-posted"
            initial={{ opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -6 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center py-6 text-center"
          >
            <motion.div
              initial={{ scale: 0.4, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 20 }}
              className="mb-3 flex size-12 items-center justify-center rounded-full bg-[#FF4D00] text-white shadow-[0_6px_20px_rgba(255,77,0,0.3)]"
            >
              <Check className="h-6 w-6 stroke-[2.5]" />
            </motion.div>

            <h3 className="font-hand text-5xl font-bold text-[#FF4D00]">
              Posted to the wall!
            </h3>
            <p className="mt-1.5 max-w-xs text-xs text-[#5C5A54]">
              Your confession is now live anonymously. Nobody knows it came from
              you.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setStatus('idle')}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDD9CE] bg-white px-4 py-2.5 text-xs font-medium text-[#141413] transition hover:bg-[#FAF8F4]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Post another
              </button>
              <button
                type="button"
                onClick={onViewWall}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF4D00] px-4 py-2.5 text-xs font-medium text-white transition hover:bg-[#E04400]"
              >
                <MessageSquareQuote className="h-3.5 w-3.5" />
                View Confessions
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.form
            key="confession-form"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            onSubmit={handleSubmit}
            className="space-y-3.5"
          >
            <div className="flex items-center justify-between border-b border-dashed border-[#D8D4C9] pb-3.5">
              <div>
                <span className="font-mono-code text-[10px] uppercase tracking-widest text-[#8E8B83]">
                  DROP // CONFESS
                </span>
                <h2 className="text-base font-semibold text-[#141413]">
                  Post anonymously
                </h2>
              </div>
              <span className="font-mono-code text-[11px] text-[#8E8B83]">
                {text.length}/500
              </span>
            </div>

            {/* From & To */}
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="font-mono-code mb-1 block text-[10px] uppercase tracking-wider text-[#6E6B64]">
                  From
                </label>
                <input
                  type="text"
                  maxLength={60}
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                  placeholder="Anonymous"
                  className="w-full rounded-xl border border-[#DDD9CE] bg-white px-3 py-2 text-base text-[#141413] outline-none transition placeholder:text-[#A8A499]/55 focus:border-[#FF4D00] sm:text-sm"
                />
              </div>

              <div>
                <label className="font-mono-code mb-1 block text-[10px] uppercase tracking-wider text-[#6E6B64]">
                  To
                </label>
                <input
                  type="text"
                  maxLength={60}
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  placeholder="Optional"
                  className="w-full rounded-xl border border-[#DDD9CE] bg-white px-3 py-2 text-base text-[#141413] outline-none transition placeholder:text-[#A8A499] focus:border-[#FF4D00] sm:text-sm"
                />
              </div>
            </div>

            {/* Collapsible Optional Hints (keeps card compact on mobile) */}
            <div className="rounded-xl border border-[#E2DFD6] bg-white/75">
              <button
                type="button"
                onClick={() => setShowHints((prev) => !prev)}
                className="flex w-full items-center justify-between px-3 py-2.5 text-left"
              >
                <span className="text-xs font-bold text-[#141413]">
                  Any hints about you?
                  {selectedHintsCount > 0 && (
                    <span className="font-mono-code ml-2 rounded bg-[#FF4D00]/15 px-1.5 py-0.5 text-[10px] font-medium text-[#FF4D00]">
                      {selectedHintsCount} selected
                    </span>
                  )}
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-[#6E6B64] transition-transform duration-200 ${
                    showHints ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <AnimatePresence initial={false}>
                {showHints && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.18 }}
                    className="overflow-hidden"
                  >
                    <div className="grid grid-cols-3 gap-1.5 border-t border-[#ECEAE2] p-2.5 sm:gap-2">
                      <select
                        value={hintBranch}
                        onChange={(e) => setHintBranch(e.target.value)}
                        className="w-full rounded-lg border border-[#DDD9CE] bg-white px-2 py-2 text-xs text-[#141413] outline-none focus:border-[#FF4D00]"
                      >
                        <option value="">Branch</option>
                        {BRANCHES.map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </select>

                      <select
                        value={hintYear}
                        onChange={(e) => setHintYear(e.target.value)}
                        className="w-full rounded-lg border border-[#DDD9CE] bg-white px-2 py-2 text-xs text-[#141413] outline-none focus:border-[#FF4D00]"
                      >
                        <option value="">Year</option>
                        {YEARS.map((y) => (
                          <option key={y} value={y}>
                            {y}
                          </option>
                        ))}
                      </select>

                      <select
                        value={hintGender}
                        onChange={(e) => setHintGender(e.target.value)}
                        className="w-full rounded-lg border border-[#DDD9CE] bg-white px-2 py-2 text-xs text-[#141413] outline-none focus:border-[#FF4D00]"
                      >
                        <option value="">Gender</option>
                        {GENDERS.map((g) => (
                          <option key={g} value={g}>
                            {g}
                          </option>
                        ))}
                      </select>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div>
              <textarea
                rows={3}
                maxLength={500}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Say what you’ve been holding back... no account needed."
                required
                className="w-full resize-none rounded-xl border border-[#DDD9CE] bg-white px-3.5 py-2.5 text-base text-[#141413] outline-none transition placeholder:text-[#A8A499] focus:border-[#FF4D00] sm:text-sm"
              />
            </div>

            {error && (
              <p className="text-xs font-medium text-[#FF4D00]">{error}</p>
            )}

            <button
              type="submit"
              disabled={status === 'posting'}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF4D00] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#E04400] disabled:opacity-75"
            >
              {status === 'posting' ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Posting...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Post confession
                </>
              )}
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </section>
  );
}
