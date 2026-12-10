import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, Flag, Heart, Plus, RotateCcw, Search, X } from 'lucide-react';
import { api, type Confession, type User } from '@/lib/api';

type ConfessionWallProps = {
  token: string | null;
  user: User | null;
  isLight: boolean;
  onRequireLogin: () => void;
  onPostNew: () => void;
  onBack: () => void;
};

const REPORT_REASONS = [
  'Harassment or bullying',
  'Hate speech',
  'Personal info / Doxxing',
  'Spam or scam',
  'Other',
];

const BRANCH_FILTERS = ['All', 'CSA', 'CSB', 'CSC', 'CU', 'EEE', 'ECA', 'ECB', 'EB', 'ME'];
const YEAR_FILTERS = ['All', '1st Year', '2nd Year', '3rd Year', '4th Year'];

// Creamy white cards with subtle border color shifts (grey -> orange -> charcoal) every 10 posts
function getCardTheme(index: number, isLight: boolean) {
  const bucket = Math.floor(index / 10) % 3;

  if (isLight) {
    const borderClass =
      bucket === 0
        ? 'border-[#D6D2C7]'
        : bucket === 1
          ? 'border-[#FF4D00]/55'
          : 'border-[#141413]/35';

    return {
      card: `border-[1.5px] ${borderClass} bg-white text-[#141413] shadow-[0_6px_18px_rgba(17,17,17,0.04)]`,
      from: 'text-[#141413]',
      to: 'text-[#FF4D00]',
      quote: 'text-[#262522]',
      hint: 'bg-[#F4F2EC] text-[#5C5A54]',
      meta: 'border-[#ECEAE2] text-[#78756E]',
      reportBtn: 'text-[#78756E] hover:bg-black/5 hover:text-[#FF4D00]',
    };
  }

  // Dark mode: Creamy off-white cards with shifting border shades
  const borderClass =
    bucket === 0
      ? 'border-[#C9C4B8]'
      : bucket === 1
        ? 'border-[#FF4D00]/65'
        : 'border-[#6E6B64]';

  return {
    card: `border-[1.5px] ${borderClass} bg-[#F4F2EC] text-[#141413] shadow-[0_12px_28px_rgba(0,0,0,0.28)]`,
    from: 'text-[#141413]',
    to: 'text-[#FF4D00]',
    quote: 'text-[#22211E]',
    hint: 'bg-[#E6E2D8] text-[#45433E]',
    meta: 'border-[#E2DFD6] text-[#6E6B64]',
    reportBtn: 'text-[#6E6B64] hover:bg-black/5 hover:text-[#FF4D00]',
  };
}

export function ConfessionWall({
  token,
  user,
  isLight,
  onRequireLogin,
  onPostNew,
  onBack,
}: ConfessionWallProps) {
  const [confessions, setConfessions] = useState<Confession[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  // Liked confessions tracked in localStorage
  const [likedIds, setLikedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('whiz_liked_confessions');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  // Search, branch & year filter
  const [query, setQuery] = useState('');
  const [branchFilter, setBranchFilter] = useState('All');
  const [yearFilter, setYearFilter] = useState('All');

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
    if (yearFilter !== 'All' && item.hintYear !== yearFilter) {
      return false;
    }
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      return (
        item.text.toLowerCase().includes(q) ||
        (item.from || '').toLowerCase().includes(q) ||
        (item.to || '').toLowerCase().includes(q) ||
        (item.hintBranch || '').toLowerCase().includes(q) ||
        (item.hintYear || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleLike = async (id: string) => {
    if (likedIds.includes(id)) return;
    const nextLiked = [...likedIds, id];
    setLikedIds(nextLiked);
    localStorage.setItem('whiz_liked_confessions', JSON.stringify(nextLiked));

    // Optimistic update
    setConfessions((prev) =>
      prev.map((c) => (c._id === id ? { ...c, likes: (c.likes || 0) + 1 } : c))
    );

    try {
      const res = await api.likeConfession(id);
      setConfessions((prev) =>
        prev.map((c) => (c._id === id ? { ...c, likes: res.data.likes } : c))
      );
    } catch {
      // Keep optimistic count or ignore transient errors
    }
  };

  const resetFilters = () => {
    setQuery('');
    setBranchFilter('All');
    setYearFilter('All');
  };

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

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-xs font-medium transition ${
              isLight
                ? 'border-[#DFDDD4] bg-white text-[#5C5A54] hover:text-[#141413]'
                : 'border-[#2D2C28] bg-[#1B1A18] text-[#C6C3BA] hover:text-white'
            }`}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </button>
          <button
            type="button"
            onClick={onPostNew}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF4D00] px-4 py-2.5 text-xs font-medium text-white transition hover:bg-[#E04400]"
          >
            <Plus className="h-3.5 w-3.5" />
            Post a confession
          </button>
        </div>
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

        <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:overflow-visible sm:pb-0">
          {BRANCH_FILTERS.map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => setBranchFilter(b)}
              className={`font-mono-code shrink-0 rounded-lg px-2.5 py-1 text-[11px] transition ${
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

      {/* Year Filter Row */}
      <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:overflow-visible sm:pb-0">
        <span className="font-mono-code mr-1 shrink-0 text-[10px] uppercase tracking-wider text-[#8E8B83]">
          Year:
        </span>
        {YEAR_FILTERS.map((y) => (
          <button
            key={y}
            type="button"
            onClick={() => setYearFilter(y)}
            className={`font-mono-code shrink-0 rounded-lg px-2.5 py-1 text-[11px] transition ${
              yearFilter === y
                ? 'bg-[#141413] text-white dark:bg-[#F4F2EC] dark:text-[#141413]'
                : isLight
                  ? 'border border-[#DFDDD4] bg-white text-[#5C5A54] hover:text-[#141413]'
                  : 'border border-[#2D2C28] bg-[#1B1A18] text-[#A8A59E] hover:text-white'
            }`}
          >
            {y}
          </button>
        ))}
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
        <div className="space-y-3 py-12 text-center">
          <p className="text-xs text-[#8E8B83]">
            No confessions match that filter yet.
          </p>
          {(query || branchFilter !== 'All' || yearFilter !== 'All') && (
            <button
              type="button"
              onClick={resetFilters}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                isLight
                  ? 'border-[#DFDDD4] bg-white text-[#141413] hover:bg-[#FAF8F4]'
                  : 'border-[#2D2C28] bg-[#1B1A18] text-[#F4F2EC] hover:border-[#FF4D00]'
              }`}
            >
              <RotateCcw className="h-3 w-3" />
              Reset filters
            </button>
          )}
        </div>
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
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleLike(item._id)}
                      className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 transition ${
                        likedIds.includes(item._id)
                          ? 'text-[#FF4D00]'
                          : theme.reportBtn
                      }`}
                      title="Relatable"
                    >
                      <Heart
                        className={`h-3 w-3 ${
                          likedIds.includes(item._id) ? 'fill-[#FF4D00]' : ''
                        }`}
                      />
                      <span className="font-mono-code">{item.likes || 0}</span>
                    </button>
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
