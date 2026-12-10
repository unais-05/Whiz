import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Flag, Plus, Search, X } from 'lucide-react';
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

const BRANCH_FILTERS = ['All', 'CSA', 'CSB', 'CSC', 'CU', 'EEE', 'ECA', 'ECB', 'EB', 'ME'];

// Cycles through 3 subtle, clean card border/surface variations every 10 confessions
function getCardTheme(index: number, isLight: boolean) {
  const bucket = Math.floor(index / 10) % 3;

  if (bucket === 0) {
    // Batch 1 (1-10): Crisp paper card with subtle left accent border
    return {
      card: isLight
        ? 'border-[#DFDDD4] border-l-2 border-l-[#FF4D00]/70 bg-white shadow-[0_6px_20px_rgba(17,17,17,0.04)] text-[#141413]'
        : 'border-[#34322E] border-l-2 border-l-[#FF4D00]/70 bg-[#F4F2EC] text-[#141413]',
      from: 'text-[#141413]',
      to: 'text-[#FF4D00]',
      quote: 'text-[#141413]',
      hint: 'bg-[#E8E4DA] text-[#3F3D38]',
      meta: 'border-black/[0.08] text-[#6E6B64]',
      reportBtn: 'text-[#6E6B64] hover:bg-black/5 hover:text-[#FF4D00]',
    };
  }

  if (bucket === 1) {
    // Batch 2 (11-20): Matte charcoal card with subtle border
    return {
      card:
        'border-[#383631] bg-[#1D1C19] text-[#F4F2EC] shadow-[0_8px_24px_rgba(0,0,0,0.18)]',
      from: 'text-[#F4F2EC]',
      to: 'text-[#FF6B2B]',
      quote: 'text-[#EAE7DF]',
      hint: 'bg-[#2C2A25] text-[#D8D4C8]',
      meta: 'border-white/[0.08] text-[#8E8B83]',
      reportBtn: 'text-[#8E8B83] hover:bg-white/10 hover:text-[#FF6B2B]',
    };
  }

  // Batch 3 (21-30): Subtle warm-tinted border & soft surface (no loud bright fill)
  return {
    card: isLight
      ? 'border-[#FF4D00]/30 bg-[#FDF9F7] shadow-[0_6px_20px_rgba(17,17,17,0.04)] text-[#141413]'
      : 'border-[#FF4D00]/35 bg-[#221E1C] text-[#F4F2EC] shadow-[0_8px_24px_rgba(0,0,0,0.18)]',
    from: isLight ? 'text-[#141413]' : 'text-[#F4F2EC]',
    to: 'text-[#FF4D00]',
    quote: isLight ? 'text-[#141413]' : 'text-[#EAE7DF]',
    hint: isLight
      ? 'bg-[#F5E7E0] text-[#5C3A2B]'
      : 'bg-[#332924] text-[#F2D5C8]',
    meta: isLight
      ? 'border-black/[0.07] text-[#6E6B64]'
      : 'border-white/[0.08] text-[#9E8F88]',
    reportBtn: isLight
      ? 'text-[#6E6B64] hover:bg-black/5 hover:text-[#FF4D00]'
      : 'text-[#9E8F88] hover:bg-white/10 hover:text-[#FF6B2B]',
  };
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

  // Search & branch filter
  const [query, setQuery] = useState('');
  const [branchFilter, setBranchFilter] = useState('All');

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

  const filtered = confessions.filter((item) => {
    if (branchFilter !== 'All' && item.hintBranch !== branchFilter) {
      return false;
    }
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      return (
        item.text.toLowerCase().includes(q) ||
        (item.from || '').toLowerCase().includes(q) ||
        (item.to || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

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
            {filtered.length} confessions · Card style shifts every 10 posts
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

      {/* Search + Branch Filter Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#8E8B83]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search confessions..."
            className={`w-full rounded-xl border py-2 pr-3 pl-9 text-base outline-none transition sm:text-xs ${
              isLight
                ? 'border-[#DFDDD4] bg-white text-[#141413] placeholder:text-[#A8A499] focus:border-[#FF4D00]'
                : 'border-[#2D2C28] bg-[#1B1A18] text-[#F4F2EC] placeholder:text-[#78756E] focus:border-[#FF4D00]'
            }`}
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {BRANCH_FILTERS.map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => setBranchFilter(b)}
              className={`font-mono-code rounded-lg px-2.5 py-1 text-[11px] transition ${
                branchFilter === b
                  ? 'bg-[#FF4D00] text-white'
                  : isLight
                    ? 'border border-[#DFDDD4] bg-white text-[#5C5A54] hover:text-[#141413]'
                    : 'border border-[#2D2C28] bg-[#1B1A18] text-[#A8A59E] hover:text-white'
              }`}
            >
              {b}
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <p className="py-12 text-center text-sm text-[#8E8B83]">
          Loading confessions...
        </p>
      )}

      {loadError && (
        <p className="py-8 text-center text-xs text-[#FF4D00]">{loadError}</p>
      )}

      {!loading && !loadError && filtered.length === 0 && (
        <p className="py-10 text-center text-xs text-[#8E8B83]">
          No confessions match that filter yet.
        </p>
      )}

      {!loading && !loadError && filtered.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item, idx) => {
            const theme = getCardTheme(idx, isLight);
            const hints = [
              item.hintBranch,
              item.hintYear,
              item.hintGender,
            ].filter(Boolean);

            return (
              <motion.article
                key={item._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.25,
                  delay: Math.min(idx * 0.02, 0.3),
                }}
                className={`flex flex-col justify-between rounded-xl border p-5 transition ${theme.card}`}
              >
                <div className="space-y-3">
                  <div className="font-mono-code flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className={`font-semibold ${theme.from}`}>
                      From: {item.from || 'Anonymous'}
                    </span>
                    {item.to && (
                      <span className="opacity-85">
                        →{' '}
                        <span className={`font-semibold ${theme.to}`}>
                          To: {item.to}
                        </span>
                      </span>
                    )}
                  </div>

                  <p className={`text-sm leading-relaxed ${theme.quote}`}>
                    “{item.text}”
                  </p>

                  {hints.length > 0 && (
                    <span
                      className={`font-mono-code inline-block rounded-md px-2 py-0.5 text-[10px] font-medium ${theme.hint}`}
                    >
                      {hints.join(' · ')}
                    </span>
                  )}
                </div>

                <div
                  className={`mt-4 flex items-center justify-between border-t pt-2.5 text-[11px] ${theme.meta}`}
                >
                  <span className="font-mono-code">
                    #{filtered.length - idx} ·{' '}
                    {new Date(item.createdAt).toLocaleDateString()}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleOpenReport(item)}
                    className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 transition ${theme.reportBtn}`}
                    title={user ? 'Report this confession' : 'Sign in to report'}
                  >
                    <Flag className="h-3 w-3" />
                    <span>Report</span>
                  </button>
                </div>
              </motion.article>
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
