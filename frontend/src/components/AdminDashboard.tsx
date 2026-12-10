import { useEffect, useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Flag, KeyRound, Shield, Users } from 'lucide-react';
import { api, type AdminOverview } from '@/lib/api';

type AdminDashboardProps = {
  token: string;
  isLight: boolean;
  onBack: () => void;
};

type AdminTab = 'reports' | 'users' | 'secrets';

export function AdminDashboard({ token, isLight, onBack }: AdminDashboardProps) {
  const [data, setData] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<AdminTab>('reports');
  const [togglingId, setTogglingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await api.getAdminOverview(token);
        if (!cancelled) setData(res.data);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : 'Failed to load admin data'
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token]);

  const handleToggleHide = async (id: string) => {
    setTogglingId(id);
    try {
      const res = await api.toggleHideConfession(token, id);
      setData((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          reportedConfessions: prev.reportedConfessions.map((c) =>
            c._id === id ? { ...c, isHidden: res.data.isHidden } : c
          ),
        };
      });
    } catch {
      // Keep current state on transient failure
    } finally {
      setTogglingId(null);
    }
  };

  if (loading) {
    return (
      <p className="py-12 text-center text-sm text-[#8E8B83]">
        Loading admin dashboard...
      </p>
    );
  }

  if (error || !data) {
    return (
      <p className="py-12 text-center text-sm text-[#FF4D00]">
        {error || 'Could not load admin overview'}
      </p>
    );
  }

  const { analytics, users, secrets, reportedConfessions } = data;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-[#FF4D00] text-white">
            <Shield className="h-4 w-4" />
          </span>
          <div>
            <h2
              className={`font-display text-xl font-bold ${
                isLight ? 'text-[#141413]' : 'text-[#F4F2EC]'
              }`}
            >
              Admin Dashboard
            </h2>
            <p className="text-xs text-[#8E8B83]">
              Moderation, users, and secret phrase overview
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onBack}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
            isLight
              ? 'border-[#DFDDD4] bg-white text-[#5C5A54] hover:text-[#141413]'
              : 'border-[#2D2C28] bg-[#1B1A18] text-[#C6C3BA] hover:text-white'
          }`}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back
        </button>
      </div>

      {/* Analytics Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'Total Users', value: analytics.totalUsers },
          { label: 'Secret Phrases', value: analytics.totalSecrets },
          { label: 'Confessions', value: analytics.totalConfessions },
          { label: 'Open Reports', value: analytics.openReportsCount, accent: true },
        ].map((stat) => (
          <div
            key={stat.label}
            className={`rounded-xl border p-4 ${
              isLight
                ? 'border-[#DFDDD4] bg-white'
                : 'border-[#2D2C28] bg-[#1B1A18]'
            }`}
          >
            <p className="font-mono-code text-[10px] uppercase tracking-wider text-[#8E8B83]">
              {stat.label}
            </p>
            <p
              className={`font-display mt-1 text-2xl font-bold ${
                stat.accent
                  ? 'text-[#FF4D00]'
                  : isLight
                    ? 'text-[#141413]'
                    : 'text-[#F4F2EC]'
              }`}
            >
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Clean 3-tab bar */}
      <div className="flex flex-wrap gap-2">
        {[
          {
            id: 'reports' as const,
            label: `Reports (${reportedConfessions.length})`,
            icon: Flag,
          },
          {
            id: 'users' as const,
            label: `Users (${users.length})`,
            icon: Users,
          },
          {
            id: 'secrets' as const,
            label: `Secret Phrases (${secrets.length})`,
            icon: KeyRound,
          },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium transition ${
                active
                  ? 'border-[#FF4D00] bg-[#FF4D00] text-white'
                  : isLight
                    ? 'border-[#DFDDD4] bg-white text-[#5C5A54] hover:text-[#141413]'
                    : 'border-[#2D2C28] bg-[#1B1A18] text-[#A8A59E] hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: REPORTED CONFESSIONS */}
      {tab === 'reports' && (
        <div className="space-y-3">
          {reportedConfessions.length === 0 ? (
            <p className="rounded-xl border border-dashed border-[#3A3833] py-10 text-center text-xs text-[#8E8B83]">
              No reported confessions yet.
            </p>
          ) : (
            reportedConfessions.map((c) => (
              <div
                key={c._id}
                className="rounded-xl border border-[#DFDDD4] bg-[#F4F2EC] p-4.5 text-[#141413]"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <span
                      className={`font-mono-code inline-block rounded px-2 py-0.5 text-[10px] uppercase ${
                        c.isHidden
                          ? 'bg-[#141413] text-white'
                          : 'bg-[#FF4D00]/15 text-[#FF4D00]'
                      }`}
                    >
                      {c.isHidden ? 'Hidden from public' : `${c.reports.length} report(s)`}
                    </span>
                    <p className="text-sm font-medium text-[#141413]">
                      “{c.text}”
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={togglingId === c._id}
                    onClick={() => handleToggleHide(c._id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                      c.isHidden
                        ? 'border border-[#DDD9CE] bg-white text-[#141413] hover:bg-[#FAF8F4]'
                        : 'bg-[#141413] text-white hover:bg-[#2A2926]'
                    }`}
                  >
                    {c.isHidden ? (
                      <>
                        <Eye className="h-3.5 w-3.5" /> Unhide
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3.5 w-3.5" /> Hide from public
                      </>
                    )}
                  </button>
                </div>

                {c.reports.length > 0 && (
                  <ul className="mt-3 space-y-2 border-t border-[#E2DFD6] pt-3">
                    {c.reports.map((r) => (
                      <li
                        key={r._id}
                        className="rounded-lg bg-white px-3 py-2 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold text-[#FF4D00]">
                            {r.reason}
                          </span>
                          <span className="font-mono-code text-[11px] text-[#6E6B64]">
                            by @{r.reporter?.username || 'unknown'}
                          </span>
                        </div>
                        <p className="mt-1 text-[#52504A]">{r.message}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 2: ALL USERS */}
      {tab === 'users' && (
        <div className="overflow-hidden rounded-xl border border-[#DFDDD4] bg-[#F4F2EC] text-[#141413]">
          <div className="divide-y divide-[#E2DFD6]">
            {users.map((u) => (
              <div
                key={u._id || u.id}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs"
              >
                <div>
                  <p className="font-mono-code font-semibold">@{u.username}</p>
                  <p className="text-[#5C5A54]">{u.email}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`font-mono-code rounded px-2 py-0.5 text-[10px] uppercase ${
                      u.role === 'admin'
                        ? 'bg-[#FF4D00] text-white'
                        : 'bg-white text-[#5C5A54]'
                    }`}
                  >
                    {u.role || 'user'}
                  </span>
                  {u.createdAt && (
                    <span className="font-mono-code text-[11px] text-[#6E6B64]">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: SECRET PHRASES */}
      {tab === 'secrets' && (
        <div className="overflow-hidden rounded-xl border border-[#DFDDD4] bg-[#F4F2EC] text-[#141413]">
          <div className="divide-y divide-[#E2DFD6]">
            {secrets.map((s) => (
              <div
                key={s._id}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs"
              >
                <div>
                  <p className="font-mono-code font-semibold">{s.lookupKey}</p>
                  <p className="text-[#5C5A54]">
                    Phrase: <span className="font-mono-code">{s.phrase}</span> ·
                    Creator:{' '}
                    <span className="font-mono-code">
                      @{s.creator?.username || 'deleted'}
                    </span>
                  </p>
                </div>
                <div className="font-mono-code text-[11px] text-[#6E6B64]">
                  {s.views} views · {s.burnAfterSeconds}s ash
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
