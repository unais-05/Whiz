import { useEffect, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import {
  Check,
  Copy,
  HelpCircle,
  Link2,
  Lock,
  LogOut,
  MessageSquareQuote,
  Moon,
  Plus,
  Shield,
  Sun,
  Trash2,
  Unlock,
} from 'lucide-react';
import { DotGridBackground } from '@/components/ui/dot-grid-background';
import { WorkflowModal } from '@/components/ui/workflow-modal';
import { WhizLogo } from '@/components/ui/whiz-logo';
import { AshSecretReveal } from '@/components/AshSecretReveal';
import { ConfessionWall } from '@/components/ConfessionWall';
import { PostConfessionCard } from '@/components/PostConfessionCard';
import { AdminDashboard } from '@/components/AdminDashboard';
import {
  api,
  type SecretSummary,
  type UnlockedSecret,
  type User,
} from '@/lib/api';

type Tab = 'unlock' | 'create' | 'confess' | 'wall' | 'admin';
type AuthMode = 'login' | 'signup';
type Theme = 'dark' | 'light';

const BURN_PRESETS = [15, 30, 60, 180];

export default function App() {
  const initialKey = new URLSearchParams(window.location.search).get('key') || '';
  const [tab, setTab] = useState<Tab>(initialKey ? 'unlock' : 'confess');
  const [showWorkflow, setShowWorkflow] = useState(false);
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('whiz_theme');
    return saved === 'light' ? 'light' : 'dark';
  });

  const isLight = theme === 'light';
  const toggleTheme = () => {
    const next = isLight ? 'dark' : 'light';
    setTheme(next);
    localStorage.setItem('whiz_theme', next);
  };

  // Auth state
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem('whiz_token')
  );
  const [user, setUser] = useState<User | null>(null);
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Unlock state
  const [lookupInput, setLookupInput] = useState(initialKey);
  const [unlockError, setUnlockError] = useState('');
  const [unlockLoading, setUnlockLoading] = useState(false);
  const [unlocked, setUnlocked] = useState<UnlockedSecret | null>(null);

  // Create secret state
  const [phrase, setPhrase] = useState('');
  const [message, setMessage] = useState('');
  const [burnAfterSeconds, setBurnAfterSeconds] = useState(30);
  const [burnAfterReading, setBurnAfterReading] = useState(false);
  const [createError, setCreateError] = useState('');
  const [createLoading, setCreateLoading] = useState(false);
  const [createdSecret, setCreatedSecret] = useState<SecretSummary | null>(null);
  const [copiedType, setCopiedType] = useState<'key' | 'link' | null>(null);

  // Creator's saved secrets
  const [mySecrets, setMySecrets] = useState<SecretSummary[]>([]);

  useEffect(() => {
    if (!token) {
      setUser(null);
      setMySecrets([]);
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const [meRes, secretsRes] = await Promise.all([
          api.getMe(token),
          api.getMySecrets(token),
        ]);
        if (!cancelled) {
          setUser(meRes.data.user);
          setMySecrets(secretsRes.data.secrets);
        }
      } catch {
        if (!cancelled) {
          localStorage.removeItem('whiz_token');
          setToken(null);
          setUser(null);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [token]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const res =
        authMode === 'signup'
          ? await api.signup(username, email, password)
          : await api.login(email, password);
      localStorage.setItem('whiz_token', res.token);
      setToken(res.token);
      setUser(res.data.user);
      setPassword('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('whiz_token');
    setToken(null);
    setUser(null);
    setMySecrets([]);
    setCreatedSecret(null);
  };

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setUnlockError('');
    setUnlockLoading(true);
    try {
      const res = await api.unlockSecret(lookupInput);
      setUnlocked(res.data);
    } catch (err) {
      setUnlockError(err instanceof Error ? err.message : 'Could not unlock');
    } finally {
      setUnlockLoading(false);
    }
  };

  const handleCreateSecret = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setCreateError('');
    setCreateLoading(true);
    try {
      const res = await api.createSecret(token, {
        phrase,
        message,
        burnAfterReading,
        burnAfterSeconds,
      });
      setCreatedSecret(res.data.secret);
      setPhrase('');
      setMessage('');
      const listRes = await api.getMySecrets(token);
      setMySecrets(listRes.data.secrets);
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : 'Could not create');
    } finally {
      setCreateLoading(false);
    }
  };

  const handleDeleteSecret = async (id: string) => {
    if (!token) return;
    try {
      await api.deleteSecret(token, id);
      setMySecrets((prev) => prev.filter((s) => (s._id || s.id) !== id));
    } catch {
      // Ignore transient errors
    }
  };

  const copyText = async (text: string, type: 'key' | 'link' = 'key') => {
    await navigator.clipboard.writeText(text);
    setCopiedType(type);
    window.setTimeout(() => setCopiedType(null), 1800);
  };

  const shareUrlFor = (key: string) =>
    `${window.location.origin}/?key=${encodeURIComponent(key)}`;

  return (
    <div
      className={`relative min-h-screen w-full overflow-x-hidden transition-colors duration-200 ${
        isLight
          ? 'bg-[#F7F6F2] text-[#141413]'
          : 'bg-[#141413] text-[#F4F2EC]'
      }`}
    >
      {/* Clean animated dot-matrix background */}
      <DotGridBackground theme={theme} />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-6xl flex-col px-4 py-5 sm:px-10 sm:py-7">
        {/* Masthead */}
        <header
          className={`flex items-center justify-between border-b pb-4 sm:pb-5 ${
            isLight ? 'border-[#E2DFD6]' : 'border-[#292824]'
          }`}
        >
          <button
            type="button"
            onClick={() => setTab('confess')}
            className="flex items-center gap-2 text-left transition opacity-95 hover:opacity-100 sm:gap-2.5"
          >
            <WhizLogo className="size-6 sm:size-7" />
            <span
              className={`font-display text-xl font-extrabold tracking-tight sm:text-2xl ${
                isLight ? 'text-[#141413]' : 'text-[#F4F2EC]'
              }`}
            >
              whiz
            </span>
          </button>

          <div className="flex items-center gap-1.5 text-xs sm:gap-2.5">
            <button
              type="button"
              onClick={() => setTab(tab === 'wall' ? 'unlock' : 'wall')}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-2 transition sm:px-3 sm:py-1.5 ${
                tab === 'wall'
                  ? 'border-[#FF4D00] bg-[#FF4D00] text-white'
                  : isLight
                    ? 'border-[#DFDDD4] bg-white text-[#141413] hover:border-[#FF4D00]'
                    : 'border-[#2D2C28] bg-[#1B1A18] text-[#F4F2EC] hover:border-[#FF4D00]'
              }`}
            >
              <MessageSquareQuote
                className={`h-3.5 w-3.5 ${
                  tab === 'wall' ? 'text-white' : 'text-[#FF4D00]'
                }`}
              />
              <span className="hidden sm:inline">View Confessions</span>
            </button>

            {user?.role === 'admin' && (
              <button
                type="button"
                onClick={() =>
                  setTab(tab === 'admin' ? 'unlock' : 'admin')
                }
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-2 transition sm:px-3 sm:py-1.5 ${
                  tab === 'admin'
                    ? 'border-[#FF4D00] bg-[#FF4D00] text-white'
                    : isLight
                      ? 'border-[#DFDDD4] bg-white text-[#141413] hover:border-[#FF4D00]'
                      : 'border-[#2D2C28] bg-[#1B1A18] text-[#F4F2EC] hover:border-[#FF4D00]'
                }`}
              >
                <Shield className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Admin</span>
              </button>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              title={isLight ? 'Switch to dark mode' : 'Switch to white mode'}
              className={`rounded-lg border p-2 transition sm:p-1.5 ${
                isLight
                  ? 'border-[#DFDDD4] bg-white text-[#5C5A54] hover:text-[#141413]'
                  : 'border-[#2D2C28] bg-[#1B1A18] text-[#C6C3BA] hover:text-white'
              }`}
            >
              {isLight ? (
                <Moon className="h-3.5 w-3.5" />
              ) : (
                <Sun className="h-3.5 w-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowWorkflow(true)}
              aria-label="How it works"
              className={`inline-flex items-center gap-1.5 rounded-lg border p-2 transition sm:px-3 sm:py-1.5 ${
                isLight
                  ? 'border-[#DFDDD4] bg-white text-[#5C5A54] hover:text-[#141413]'
                  : 'border-[#2D2C28] bg-[#1B1A18] text-[#C6C3BA] hover:border-[#44423C] hover:text-white'
              }`}
            >
              <HelpCircle className="h-3.5 w-3.5 text-[#FF4D00]" />
              <span className="hidden sm:inline">How it works</span>
            </button>

            {user ? (
              <div
                className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 ${
                  isLight
                    ? 'border-[#DFDDD4] bg-white'
                    : 'border-[#2D2C28] bg-[#1B1A18]'
                }`}
              >
                <span className="font-mono-code text-[11px]">
                  @{user.username}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Log out"
                  className="text-[#8E8B83] transition hover:text-[#FF4D00]"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setTab('create')}
                className="rounded-lg bg-[#FF4D00] px-3.5 py-1.5 font-medium text-white transition hover:bg-[#E04400]"
              >
                Sign in
              </button>
            )}
          </div>
        </header>

        {/* Admin Dashboard View */}
        {tab === 'admin' && user?.role === 'admin' && token ? (
          <main className="py-8">
            <AdminDashboard
              token={token}
              isLight={isLight}
              onBack={() => setTab('confess')}
            />
          </main>
        ) : tab === 'wall' ? (
          <main className="py-6 pb-20 sm:py-8">
            <ConfessionWall
              token={token}
              user={user}
              isLight={isLight}
              onRequireLogin={() => setTab('create')}
              onPostNew={() => setTab('confess')}
              onBack={() => setTab('confess')}
            />
          </main>
        ) : (
          <>
            {/* Two-column hardware/editorial workspace */}
            <main className="grid items-center gap-5 pt-5 pb-16 lg:my-auto lg:grid-cols-[1.05fr_1.1fr] lg:gap-16 lg:py-8">
              {/* Left: Dynamic Hero context + tactile mode switch */}
              <div className="min-w-0 space-y-4 sm:space-y-8">
                <AnimatePresence mode="wait">
                  {tab === 'confess' && (
                    <motion.div
                      key="hero-confess"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.18 }}
                      className="space-y-3 sm:space-y-4"
                    >
                      <h1
                        className={`font-display text-4xl leading-[1.03] font-extrabold tracking-tight sm:text-5xl lg:text-[3.75rem] ${
                          isLight ? 'text-[#141413]' : 'text-[#F4F2EC]'
                        }`}
                      >
                        Say what you feel.
                        <br />
                        <span className="font-hand text-5xl font-bold text-[#FF4D00] sm:text-6xl lg:text-[4.5rem]">
                          100% anonymous.
                        </span>
                      </h1>
                      <p
                        className={`hidden max-w-md text-sm leading-relaxed sm:block sm:text-[15px] ${
                          isLight ? 'text-[#5C5A54]' : 'text-[#A8A59E]'
                        }`}
                      >
                        Drop a confession onto the public wall with optional
                        branch, year, or gender hints. No account needed, no
                        names attached.
                      </p>
                    </motion.div>
                  )}

                  {tab === 'unlock' && (
                    <motion.div
                      key="hero-unlock"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.18 }}
                      className="space-y-3 sm:space-y-4"
                    >
                      <h1
                        className={`font-display text-4xl leading-[1.03] font-extrabold tracking-tight sm:text-5xl lg:text-[3.75rem] ${
                          isLight ? 'text-[#141413]' : 'text-[#F4F2EC]'
                        }`}
                      >
                        Got a secret key?
                        <br />
                        <span className="font-hand text-5xl font-bold text-[#FF4D00] sm:text-6xl lg:text-[4.5rem]">
                          Read before it burns.
                        </span>
                      </h1>
                      <p
                        className={`max-w-md text-sm leading-relaxed sm:text-[15px] ${
                          isLight ? 'text-[#5C5A54]' : 'text-[#A8A59E]'
                        }`}
                      >
                        Paste the{' '}
                        <code
                          className={`font-mono-code rounded px-1.5 py-0.5 text-xs ${
                            isLight
                              ? 'bg-[#E6E2D8] text-[#141413]'
                              : 'bg-[#23221F] text-[#F4F2EC]'
                          }`}
                        >
                          phrase--code
                        </code>{' '}
                        shared with you to unlock a private note before it turns
                        to ash.
                      </p>
                    </motion.div>
                  )}

                  {tab === 'create' && (
                    <motion.div
                      key="hero-create"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.18 }}
                      className="space-y-3 sm:space-y-4"
                    >
                      <h1
                        className={`font-display text-4xl leading-[1.03] font-extrabold tracking-tight sm:text-5xl lg:text-[3.75rem] ${
                          isLight ? 'text-[#141413]' : 'text-[#F4F2EC]'
                        }`}
                      >
                        Seal a private note.
                        <br />
                        <span className="font-hand text-5xl font-bold text-[#FF4D00] sm:text-6xl lg:text-[4.5rem]">
                          Vanish on cue.
                        </span>
                      </h1>
                      <p
                        className={`max-w-md text-sm leading-relaxed sm:text-[15px] ${
                          isLight ? 'text-[#5C5A54]' : 'text-[#A8A59E]'
                        }`}
                      >
                        Encrypt a message behind a unique{' '}
                        <code
                          className={`font-mono-code rounded px-1.5 py-0.5 text-xs ${
                            isLight
                              ? 'bg-[#E6E2D8] text-[#141413]'
                              : 'bg-[#23221F] text-[#F4F2EC]'
                          }`}
                        >
                          phrase--code
                        </code>{' '}
                        and set its burn timer. Share the key without revealing
                        who you are.
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Liquid-glass segmented switcher (Confession primary, Secrets secondary) */}
                <LayoutGroup id="whiz-mode-tabs">
                  <div
                    className={`grid w-full grid-cols-3 items-center rounded-full border p-1 backdrop-blur-md sm:inline-flex sm:w-auto ${
                      isLight
                        ? 'border-black/10 bg-white/60 shadow-[inset_0_1px_1px_rgba(255,255,255,0.8)]'
                        : 'border-white/15 bg-white/[0.06] shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setTab('confess')}
                      className={`relative z-10 inline-flex items-center justify-center gap-1.5 rounded-full px-2 py-2 text-xs font-medium whitespace-nowrap transition-colors duration-200 sm:gap-2 sm:px-4 ${
                        tab === 'confess'
                          ? isLight
                            ? 'text-[#141413]'
                            : 'text-white'
                          : isLight
                            ? 'text-[#6E6B64] hover:text-[#141413]'
                            : 'text-[#A8A59E] hover:text-white'
                      }`}
                    >
                      {tab === 'confess' && (
                        <motion.span
                          layoutId="liquid-pill"
                          transition={{
                            type: 'spring',
                            stiffness: 260,
                            damping: 28,
                            mass: 0.9,
                          }}
                          className={`absolute inset-0 -z-10 rounded-full border backdrop-blur-md ${
                            isLight
                              ? 'border-black/10 bg-white/90 shadow-[0_2px_10px_rgba(0,0,0,0.08)]'
                              : 'border-white/25 bg-white/15 shadow-[0_2px_14px_rgba(255,77,0,0.22),inset_0_1px_1px_rgba(255,255,255,0.35)]'
                          }`}
                        />
                      )}
                      <MessageSquareQuote
                        className={`h-3.5 w-3.5 shrink-0 transition-colors duration-200 ${
                          tab === 'confess' ? 'text-[#FF4D00]' : 'opacity-70'
                        }`}
                      />
                      <span className="sm:hidden">Confess</span>
                      <span className="hidden sm:inline">Post confession</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setTab('unlock')}
                      className={`relative z-10 inline-flex items-center justify-center gap-1.5 rounded-full px-2 py-2 text-xs font-medium whitespace-nowrap transition-colors duration-200 sm:gap-2 sm:px-4 ${
                        tab === 'unlock'
                          ? isLight
                            ? 'text-[#141413]'
                            : 'text-white'
                          : isLight
                            ? 'text-[#6E6B64] hover:text-[#141413]'
                            : 'text-[#A8A59E] hover:text-white'
                      }`}
                    >
                      {tab === 'unlock' && (
                        <motion.span
                          layoutId="liquid-pill"
                          transition={{
                            type: 'spring',
                            stiffness: 260,
                            damping: 28,
                            mass: 0.9,
                          }}
                          className={`absolute inset-0 -z-10 rounded-full border backdrop-blur-md ${
                            isLight
                              ? 'border-black/10 bg-white/90 shadow-[0_2px_10px_rgba(0,0,0,0.08)]'
                              : 'border-white/25 bg-white/15 shadow-[0_2px_14px_rgba(255,77,0,0.22),inset_0_1px_1px_rgba(255,255,255,0.35)]'
                          }`}
                        />
                      )}
                      <Unlock
                        className={`h-3.5 w-3.5 shrink-0 transition-colors duration-200 ${
                          tab === 'unlock' ? 'text-[#FF4D00]' : 'opacity-70'
                        }`}
                      />
                      <span className="sm:hidden">View</span>
                      <span className="hidden sm:inline">View a secret</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setTab('create')}
                      className={`relative z-10 inline-flex items-center justify-center gap-1.5 rounded-full px-2 py-2 text-xs font-medium whitespace-nowrap transition-colors duration-200 sm:gap-2 sm:px-4 ${
                        tab === 'create'
                          ? isLight
                            ? 'text-[#141413]'
                            : 'text-white'
                          : isLight
                            ? 'text-[#6E6B64] hover:text-[#141413]'
                            : 'text-[#A8A59E] hover:text-white'
                      }`}
                    >
                      {tab === 'create' && (
                        <motion.span
                          layoutId="liquid-pill"
                          transition={{
                            type: 'spring',
                            stiffness: 260,
                            damping: 28,
                            mass: 0.9,
                          }}
                          className={`absolute inset-0 -z-10 rounded-full border backdrop-blur-md ${
                            isLight
                              ? 'border-black/10 bg-white/90 shadow-[0_2px_10px_rgba(0,0,0,0.08)]'
                              : 'border-white/25 bg-white/15 shadow-[0_2px_14px_rgba(255,77,0,0.22),inset_0_1px_1px_rgba(255,255,255,0.35)]'
                          }`}
                        />
                      )}
                      <Plus
                        className={`h-3.5 w-3.5 shrink-0 transition-colors duration-200 ${
                          tab === 'create' ? 'text-[#FF4D00]' : 'opacity-70'
                        }`}
                      />
                      <span className="sm:hidden">Create</span>
                      <span className="hidden sm:inline">Create a secret</span>
                    </button>
                  </div>
                </LayoutGroup>
              </div>
          <div className="flex flex-col space-y-5 text-[#141413] lg:min-h-[360px] lg:justify-center">
            <AnimatePresence mode="wait">
              {tab === 'confess' && (
                <motion.div
                  key="panel-confess"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                >
                  <PostConfessionCard
                    isLight={isLight}
                    onViewWall={() => setTab('wall')}
                  />
                </motion.div>
              )}

              {tab === 'unlock' && (
                <motion.div
                  key="panel-unlock"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                >
                  <section
                    className={`rounded-xl border p-6 sm:p-7 ${
                      isLight
                        ? 'border-[#DFDDD4] bg-white shadow-[0_14px_34px_rgba(17,17,17,0.06)]'
                        : 'border-[#34322E] bg-[#F4F2EC] shadow-[0_20px_50px_rgba(0,0,0,0.45)]'
                    }`}
                  >
                {!unlocked ? (
                  <form onSubmit={handleUnlock} className="space-y-5">
                    <div className="flex items-center justify-between border-b border-dashed border-[#D8D4C9] pb-4">
                      <div>
                        <span className="font-mono-code text-[10px] uppercase tracking-widest text-[#8E8B83]">
                          DROP // UNLOCK
                        </span>
                        <h2 className="text-base font-semibold text-[#141413]">
                          Enter secret key
                        </h2>
                      </div>
                      <Unlock className="h-4 w-4 text-[#FF4D00]" />
                    </div>

                    <div>
                      <label className="font-mono-code mb-1.5 block text-[11px] uppercase tracking-wider text-[#6E6B64]">
                        phrase--code
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          value={lookupInput}
                          onChange={(e) => setLookupInput(e.target.value)}
                          placeholder="bluemoon--a9f2c"
                          required
                          className="font-mono-code w-full rounded-lg border border-[#C9C5B9] bg-white px-4 py-3 text-base text-[#141413] outline-none transition placeholder:text-[#A8A499] focus:border-[#FF4D00] sm:pr-20 sm:text-sm"
                        />
                        <kbd className="font-mono-code pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 rounded border border-[#E2DFD6] bg-[#FAF8F4] px-1.5 py-0.5 text-[10px] text-[#8E8B83] sm:inline-block">
                          Enter ↵
                        </kbd>
                      </div>
                    </div>

                    {unlockError && (
                      <p className="text-xs font-medium text-[#FF4D00]">
                        {unlockError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={unlockLoading}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF4D00] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#E04400] disabled:opacity-50"
                    >
                      <Unlock className="h-4 w-4" />
                      {unlockLoading ? 'Decrypting...' : 'Reveal secret'}
                    </button>
                  </form>
                ) : (
                  <AshSecretReveal
                    message={unlocked.message}
                    burnAfterSeconds={unlocked.burnAfterSeconds ?? 30}
                    burnAfterReading={unlocked.burnAfterReading}
                    onComplete={() => {
                      setUnlocked(null);
                      setLookupInput('');
                    }}
                  />
                )}
                  </section>
                </motion.div>
              )}

              {tab === 'create' && !user && (
                <motion.div
                  key="panel-auth"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                >
                  <section
                    className={`rounded-xl border p-6 sm:p-7 ${
                      isLight
                        ? 'border-[#DFDDD4] bg-white shadow-[0_14px_34px_rgba(17,17,17,0.06)]'
                        : 'border-[#34322E] bg-[#F4F2EC] shadow-[0_20px_50px_rgba(0,0,0,0.45)]'
                    }`}
                  >
                <div className="mb-5 flex items-center justify-between border-b border-[#E2DFD6] pb-4">
                  <div>
                    <h2 className="text-base font-semibold text-[#141413]">
                      {authMode === 'login'
                        ? 'Sign in to seal secrets'
                        : 'Create your Whiz account'}
                    </h2>
                    <p className="text-xs text-[#5C5A54]">
                      Your username is never shown to readers.
                    </p>
                  </div>
                  <Lock className="h-4 w-4 text-[#FF4D00]" />
                </div>

                <form onSubmit={handleAuthSubmit} className="space-y-3.5">
                  {authMode === 'signup' && (
                    <input
                      type="text"
                      placeholder="Username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      required
                      className="w-full rounded-xl border border-[#DDD9CE] bg-white px-3.5 py-2.5 text-base outline-none transition focus:border-[#FF4D00] sm:text-sm"
                    />
                  )}
                  <input
                    type="email"
                    placeholder="Email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full rounded-xl border border-[#DDD9CE] bg-white px-3.5 py-2.5 text-base outline-none transition focus:border-[#FF4D00] sm:text-sm"
                  />
                  <input
                    type="password"
                    placeholder="Password (min 6 chars)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full rounded-xl border border-[#DDD9CE] bg-white px-3.5 py-2.5 text-base outline-none transition focus:border-[#FF4D00] sm:text-sm"
                  />

                  {authError && (
                    <p className="text-xs font-medium text-[#FF4D00]">
                      {authError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full rounded-xl bg-[#FF4D00] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#E04400] disabled:opacity-50"
                  >
                    {authLoading
                      ? 'Please wait...'
                      : authMode === 'login'
                        ? 'Sign in'
                        : 'Create account'}
                  </button>
                </form>

                <p className="mt-4 text-center text-xs text-[#5C5A54]">
                  {authMode === 'login'
                    ? 'New to Whiz? '
                    : 'Already have an account? '}
                  <button
                    type="button"
                    onClick={() => {
                      setAuthError('');
                      setAuthMode(authMode === 'login' ? 'signup' : 'login');
                    }}
                    className="font-semibold text-[#141413] underline underline-offset-4"
                  >
                    {authMode === 'login' ? 'Create account' : 'Sign in'}
                  </button>
                </p>
                  </section>
                </motion.div>
              )}

              {tab === 'create' && user && (
                <motion.div
                  key="panel-create"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-5"
                >
                  <section
                    className={`rounded-xl border p-6 sm:p-7 ${
                      isLight
                        ? 'border-[#DFDDD4] bg-white shadow-[0_14px_34px_rgba(17,17,17,0.06)]'
                        : 'border-[#34322E] bg-[#F4F2EC] shadow-[0_20px_50px_rgba(0,0,0,0.45)]'
                    }`}
                  >
                  <div className="mb-5 flex items-center justify-between border-b border-[#E2DFD6] pb-4">
                    <div>
                      <h2 className="text-base font-semibold text-[#141413]">
                        Seal a new secret
                      </h2>
                      <p className="text-xs text-[#5C5A54]">
                        Encrypted before saving.
                      </p>
                    </div>
                    <span className="font-mono-code rounded bg-[#E6E2D8] px-2 py-1 text-[11px] text-[#141413]">
                      {phrase ? `${phrase}--•••••` : 'phrase--•••••'}
                    </span>
                  </div>

                  {createdSecret && (
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#FF4D00]/40 bg-white px-4 py-3">
                      <div>
                        <p className="font-mono-code text-[10px] uppercase tracking-wider text-[#FF4D00]">
                          Ready to share
                        </p>
                        <p className="font-mono-code text-sm font-semibold text-[#141413]">
                          {createdSecret.lookupKey}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => copyText(createdSecret.lookupKey, 'key')}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#141413] px-2.5 py-1.5 text-xs font-medium text-white transition hover:bg-[#2A2926]"
                        >
                          {copiedType === 'key' ? (
                            <>
                              <Check className="h-3.5 w-3.5" /> Key
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" /> Key
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            copyText(shareUrlFor(createdSecret.lookupKey), 'link')
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-[#DFDDD4] bg-[#FAF8F4] px-2.5 py-1.5 text-xs font-medium text-[#141413] transition hover:bg-[#ECEAE2]"
                        >
                          {copiedType === 'link' ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-[#FF4D00]" />{' '}
                              Link
                            </>
                          ) : (
                            <>
                              <Link2 className="h-3.5 w-3.5" /> Link
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}

                  <form onSubmit={handleCreateSecret} className="space-y-4">
                    <div>
                      <label className="font-mono-code mb-1.5 block text-[11px] uppercase tracking-wider text-[#6E6B64]">
                        Secret phrase (no spaces)
                      </label>
                      <input
                        type="text"
                        value={phrase}
                        onChange={(e) =>
                          setPhrase(e.target.value.replace(/\s+/g, ''))
                        }
                        placeholder="bluemoon"
                        required
                        className="font-mono-code w-full rounded-xl border border-[#DDD9CE] bg-white px-3.5 py-2.5 text-base outline-none transition focus:border-[#FF4D00] sm:text-sm"
                      />
                    </div>

                    <div>
                      <label className="font-mono-code mb-1.5 block text-[11px] uppercase tracking-wider text-[#6E6B64]">
                        Secret message
                      </label>
                      <textarea
                        rows={3}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Write what you want to share..."
                        required
                        className="w-full resize-none rounded-xl border border-[#DDD9CE] bg-white px-3.5 py-2.5 text-base outline-none transition focus:border-[#FF4D00] sm:text-sm"
                      />
                    </div>

                    <div className="space-y-2.5 rounded-xl border border-[#E2DFD6] bg-white p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono-code text-[11px] uppercase tracking-wider text-[#5C5A54]">
                          Ash timer
                        </span>
                        <div className="flex items-center gap-1.5">
                          {BURN_PRESETS.map((sec) => (
                            <button
                              key={sec}
                              type="button"
                              onClick={() => setBurnAfterSeconds(sec)}
                              className={`font-mono-code rounded-md px-2 py-1 text-[11px] transition ${
                                burnAfterSeconds === sec
                                  ? 'bg-[#FF4D00] text-white'
                                  : 'border border-[#E2DFD6] bg-[#FAF8F4] text-[#5C5A54] hover:text-[#141413]'
                              }`}
                            >
                              {sec < 60 ? `${sec}s` : `${sec / 60}m`}
                            </button>
                          ))}
                          <input
                            type="number"
                            min={5}
                            max={3600}
                            value={burnAfterSeconds}
                            onChange={(e) =>
                              setBurnAfterSeconds(Number(e.target.value) || 30)
                            }
                            required
                            className="font-mono-code w-16 rounded-md border border-[#E2DFD6] bg-[#FAF8F4] px-2 py-1 text-center text-[11px] outline-none focus:border-[#FF4D00]"
                          />
                        </div>
                      </div>

                      <label className="flex cursor-pointer items-center justify-between border-t border-[#ECEAE2] pt-2.5 text-xs text-[#5C5A54]">
                        <span>Self-destruct from database after 1 view</span>
                        <input
                          type="checkbox"
                          checked={burnAfterReading}
                          onChange={(e) => setBurnAfterReading(e.target.checked)}
                          className="h-3.5 w-3.5 accent-[#FF4D00]"
                        />
                      </label>
                    </div>

                    {createError && (
                      <p className="text-xs font-medium text-[#FF4D00]">
                        {createError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={createLoading}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF4D00] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#E04400] disabled:opacity-50"
                    >
                      <Plus className="h-4 w-4" />
                      {createLoading ? 'Encrypting...' : 'Seal secret'}
                    </button>
                  </form>
                </section>

                {mySecrets.length > 0 && (
                  <section className="rounded-2xl border border-[#2D2C28] bg-[#1B1A18] p-5 text-[#F4F2EC]">
                    <h3 className="font-mono-code mb-3 text-[11px] uppercase tracking-widest text-[#9E9B93]">
                      Your sealed drops ({mySecrets.length})
                    </h3>
                    <ul className="divide-y divide-[#292824]">
                      {mySecrets.map((s) => {
                        const id = s._id || s.id || '';
                        return (
                          <li
                            key={id}
                            className="flex items-center justify-between py-2.5 text-xs"
                          >
                            <div className="space-y-0.5">
                              <p className="font-mono-code font-medium text-[#F4F2EC]">
                                {s.lookupKey}
                              </p>
                              <p className="font-mono-code text-[11px] text-[#8E8B83]">
                                {s.burnAfterSeconds ?? 30}s ash · {s.views} views
                                {s.burnAfterReading ? ' · 1-view' : ''}
                              </p>
                            </div>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => copyText(s.lookupKey, 'key')}
                                className="rounded-md p-1.5 text-[#8E8B83] transition hover:bg-[#292824] hover:text-white"
                                title="Copy key"
                              >
                                <Copy className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  copyText(shareUrlFor(s.lookupKey), 'link')
                                }
                                className="rounded-md p-1.5 text-[#8E8B83] transition hover:bg-[#292824] hover:text-white"
                                title="Copy direct link"
                              >
                                <Link2 className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteSecret(id)}
                                className="rounded-md p-1.5 text-[#8E8B83] transition hover:bg-[#2B1B17] hover:text-[#FF4D00]"
                                title="Delete"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>
          </>
        )}
      </div>

      <WorkflowModal
        open={showWorkflow}
        onClose={() => setShowWorkflow(false)}
        theme={theme}
      />
    </div>
  );
}
