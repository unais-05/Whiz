import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Flag, Plus, X } from 'lucide-react';
import { api, type Confession, type User } from '@/lib/api';

type ConfessionWallProps = {
  token: string | null;
  user: User | null;
  isLight: boolean;
  onRequireLogin: () => void;
  onPostNew: () => void;
};

const REPORT_REASONS = [
  'Harassment or bullying',
  'Hate speech',
  'Personal info / Doxxing',
  'Spam or scam',
  'Other',
];

// Cycles through 3 distinct card background patterns every 10 confessions
function getCardPatternClass(index: number, isLight: boolean): string {
  const bucket = Math.floor(index / 10) % 3;

  if (bucket === 0) {
    // Batch 1 (1-10): Clean solid paper card
    return isLight
      ? 'border-[#DFDDD4] bg-white shadow-[0_6px_20px_rgba(17,17,17,0.04)]'
      : 'border-[#34322E] bg-[#F4F2EC] text-[#141413]';
  }

  if (bucket === 1) {
    // Batch 2 (11-20): Subtle diagonal stripe pattern
    return isLight
      ? 'border-[#D5D1C5] bg-[#FAF8F2] bg-[repeating-linear-gradient(-45deg,transparent,transparent_12px,rgba(20,20,19,0.03)_12px,rgba(20,20,19,0.03)_13px)]'
      : 'border-[#3A3833] bg-[#EAE6DC] text-[#141413] bg-[repeating-linear-gradient(-45deg,transparent,transparent_12px,rgba(20,20,19,0.045)_12px,rgba(20,20,19,0.045)_13px)]';
  }

  // Batch 3 (21-30): Subtle dot-matrix pattern with warm Signal Orange tint
  return isLight
    ? 'border-[#F0C8B8] bg-[#FFF8F5] bg-[radial-gradient(rgba(255,77,0,0.14)_1px,transparent_1px)] [background-size:14px_14px]'
    : 'border-[#FF4D00]/35 bg-[#FBF2EE] text-[#141413] bg-[radial-gradient(rgba(255,77,0,0.16)_1px,transparent_1px)] [background-size:14px_14px]';
}

export function ConfessionWall({
  token,
  user,
  isLight,
  onRequireLogin,
  onPostNew,
}: ConfessionWallProps) {
  const [confessions, setConfessions] = useState<Confession[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  // Report modal state
  const [reportingItem, setReportingItem] = useState<Confession | null>(null);
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [reportMsg, setReportMsg] = useState('');
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState('');
  const [reportSuccess, setReportSuccess] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await api.getConfessions();
        if (!cancelled) {
          setConfessions(res.data.confessions);
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(
            err instanceof Error ? err.message : 'Could not load confessions'
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleOpenReport = (item: Confession) => {
    if (!token || !user) {
      onRequireLogin();
      return;
    }
    setReportError('');
    setReportSuccess('');
    setReason(REPORT_REASONS[0]);
    setReportMsg('');
    setReportingItem(item);
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !reportingItem) return;
    setReportError('');
    setReportLoading(true);
    try {
      await api.reportConfession(token, reportingItem._id, reason, reportMsg);
      setReportSuccess('Report sent to admin for review.');
      window.setTimeout(() => {
        setReportingItem(null);
        setReportSuccess('');
      }, 1200);
    } catch (err) {
      setReportError(
        err instanceof Error ? err.message : 'Could not submit report'
      );
    } finally {
      setReportLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Wall Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            className={`font-display text-2xl font-bold sm:text-3xl ${
              isLight ? 'text-[#141413]' : 'text-[#F4F2EC]'
            }`}
          >
            Confession wall{' '}
            <span className="font-hand text-3xl font-bold text-[#FF4D00]">
              unfiltered.
            </span>
          </h2>
          <p className="font-mono-code text-[11px] text-[#8E8B83]">
            {confessions.length} confessions · Pattern shifts every 10 posts
          </p>
        </div>

        <button
          type="button"
          onClick={onPostNew}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF4D00] px-4 py-2.5 text-xs font-medium text-white transition hover:bg-[#E04400]"
        >
          <Plus className="h-3.5 w-3.5" />
          Post a confession
        </button>
      </div>

      {loading && (
        <p className="py-12 text-center text-sm text-[#8E8B83]">
          Loading confessions...
        </p>
      )}

      {loadError && (
        <p className="py-8 text-center text-xs text-[#FF4D00]">{loadError}</p>
      )}

      {!loading && !loadError && (
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {confessions.map((item, idx) => {
            const hints = [
              item.hintBranch,
              item.hintYear,
              item.hintGender,
            ].filter(Boolean);

            return (
              <article
                key={item._id}
                className={`flex flex-col justify-between rounded-xl border p-4.5 transition ${getCardPatternClass(
                  idx,
                  isLight
                )}`}
              >
                <div className="space-y-2.5">
                  {/* From / To header */}
                  <div className="font-mono-code flex flex-wrap items-center gap-1.5 text-[11px] text-[#6E6B64]">
                    <span className="font-semibold text-[#141413]">
                      From: {item.from || 'Anonymous'}
                    </span>
                    {item.to && (
                      <span>
                        → <span className="font-medium text-[#FF4D00]">To: {item.to}</span>
                      </span>
                    )}
                  </div>

                  <p className="text-sm leading-relaxed text-[#141413]">
                    “{item.text}”
                  </p>

                  {/* Show hints ONLY if at least one was selected */}
                  {hints.length > 0 && (
                    <p className="font-mono-code text-[11px] font-medium text-[#5C5A54]">
                      Hint: {hints.join(' · ')}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-black/[0.06] pt-2.5 text-[11px] text-[#6E6B64]">
                  <span className="font-mono-code">
                    #{confessions.length - idx} ·{' '}
                    {new Date(item.createdAt).toLocaleDateString()}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleOpenReport(item)}
                    className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[#6E6B64] transition hover:bg-black/5 hover:text-[#FF4D00]"
                    title={user ? 'Report this confession' : 'Sign in to report'}
                  >
                    <Flag className="h-3 w-3" />
                    <span>Report</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Report Modal (Login required) */}
      <AnimatePresence>
        {reportingItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[3px]"
            onClick={() => setReportingItem(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md rounded-2xl border border-[#DFDDD4] bg-[#F4F2EC] p-6 text-[#141413] shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setReportingItem(null)}
                className="absolute top-4 right-4 rounded-full p-1.5 text-[#6E6B64] hover:bg-black/5 hover:text-[#141413]"
              >
                <X className="h-4 w-4" />
              </button>

              <h3 className="font-display text-lg font-bold">
                Report confession
              </h3>
              <p className="mt-1 line-clamp-2 rounded-lg bg-white/80 p-2.5 text-xs text-[#5C5A54]">
                “{reportingItem.text}”
              </p>

              <form onSubmit={handleReportSubmit} className="mt-4 space-y-3.5">
                <div>
                  <label className="font-mono-code mb-1 block text-[11px] uppercase tracking-wider text-[#6E6B64]">
                    Reason
                  </label>
                  <select
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className="w-full rounded-xl border border-[#DDD9CE] bg-white px-3 py-2.5 text-base outline-none focus:border-[#FF4D00] sm:text-sm"
                  >
                    {REPORT_REASONS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-mono-code mb-1 block text-[11px] uppercase tracking-wider text-[#6E6B64]">
                    Message to admin
                  </label>
                  <textarea
                    rows={3}
                    value={reportMsg}
                    onChange={(e) => setReportMsg(e.target.value)}
                    placeholder="Explain why this should be reviewed..."
                    required
                    className="w-full resize-none rounded-xl border border-[#DDD9CE] bg-white px-3.5 py-2.5 text-base outline-none focus:border-[#FF4D00] sm:text-sm"
                  />
                </div>

                {reportError && (
                  <p className="text-xs text-[#FF4D00]">{reportError}</p>
                )}
                {reportSuccess && (
                  <p className="text-xs font-medium text-emerald-700">
                    {reportSuccess}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={reportLoading}
                  className="w-full rounded-xl bg-[#FF4D00] px-4 py-2.5 text-xs font-medium text-white transition hover:bg-[#E04400] disabled:opacity-50"
                >
                  {reportLoading ? 'Sending...' : 'Submit report'}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
