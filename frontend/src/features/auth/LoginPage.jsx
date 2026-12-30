import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import {
  Lock,
  Mail,
  ArrowRight,
  ShieldCheck,
  Eye,
  EyeOff,
  GraduationCap,
  Award,
  BookOpen,
  Shield,
  CheckCircle2,
  Wifi,
  Network,
  Cpu,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { Button } from '../../components/ui/Button';
import { cn } from '../../utils/cn';

const DEMO_ROLE_PRESETS = [
  { key: 'ADMIN', title: 'Admin', fullName: 'Department Administrator', scope: 'Records & System Setup', icon: Shield },
  { key: 'HOD', title: 'HOD', fullName: 'Dr. Kavitha Raman (Demo)', scope: 'DCN Oversight (Yr 1–3)', icon: Award },
  { key: 'TUTOR', title: 'Tutor', fullName: 'Ms. Meenakshi P (DCN-2A)', scope: 'Assigned Class Only', icon: CheckCircle2 },
  { key: 'FACULTY', title: 'Faculty', fullName: 'Ms. Divya Bharathi (Demo)', scope: 'Department Faculty View', icon: BookOpen },
  { key: 'STUDENT', title: 'Student', fullName: 'Surya Prakash K (DEMO)', scope: 'Own Profile & Project', icon: GraduationCap },
];

function NetworkTopologyArt() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 640 520"
      className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.22] select-none"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <pattern id="dcn-grid" width="44" height="44" patternUnits="userSpaceOnUse">
          <path d="M 44 0 L 0 0 0 44" fill="none" stroke="#3B82F6" strokeWidth="0.4" opacity="0.28" />
        </pattern>
        <linearGradient id="link-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#2DD4BF" stopOpacity="0.35" />
        </linearGradient>
      </defs>
      <rect width="640" height="520" fill="url(#dcn-grid)" />

      {/* Topology links */}
      <g fill="none" stroke="url(#link-grad)" strokeWidth="1.2">
        <path d="M 90 120 L 240 170 L 410 110 L 560 190" strokeDasharray="5 5" />
        <path d="M 240 170 L 310 310 L 480 350 L 560 190" />
        <path d="M 90 120 L 150 320 L 310 310" strokeDasharray="4 6" />
        <path d="M 310 310 L 260 440 L 480 350" />
        <path d="M 410 110 L 480 350" strokeDasharray="3 5" opacity="0.65" />
      </g>

      {/* Topology nodes */}
      {[
        [90, 120, 5, '#60A5FA'],
        [240, 170, 7, '#3B82F6'],
        [410, 110, 5, '#2DD4BF'],
        [560, 190, 6, '#60A5FA'],
        [150, 320, 5, '#2DD4BF'],
        [310, 310, 8, '#3B82F6'],
        [480, 350, 6, '#60A5FA'],
        [260, 440, 4.5, '#2DD4BF'],
      ].map(([cx, cy, r, fill], idx) => (
        <g key={idx}>
          <circle cx={cx} cy={cy} r={r * 2.3} fill="none" stroke={fill} strokeWidth="0.8" opacity="0.35" />
          <circle cx={cx} cy={cy} r={r} fill={fill} />
        </g>
      ))}
    </svg>
  );
}

export function LoginPage() {
  const navigate = useNavigate();
  const { login, switchRolePreview, isAuthenticated, isDemoMode, isLoading: authChecking } = useAuth();
  const { notify } = useNotification();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [activeRoleKey, setActiveRoleKey] = useState('ADMIN');

  if (authChecking) return null;
  if (isAuthenticated) return <Navigate to="/" replace />;

  const currentRole = DEMO_ROLE_PRESETS.find((r) => r.key === activeRoleKey) || DEMO_ROLE_PRESETS[0];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setIsLoading(true);

    try {
      const result = await login(identifier, password);
      if (!result?.success) {
        const msg = result?.error || 'Invalid institutional credentials.';
        setErrorMessage(msg);
        notify.error(msg);
        return;
      }
      notify.success('Signed in to DCN Department Portal.');
      navigate('/', { replace: true });
    } catch (err) {
      const msg = err?.response?.data?.error?.message || err?.message || 'Invalid institutional credentials.';
      setErrorMessage(msg);
      notify.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoQuickEnter = (roleKey) => {
    if (!isDemoMode) return;
    const ok = switchRolePreview(roleKey);
    if (ok) {
      notify.success(`Entered local demo preview: ${roleKey} (no backend API access)`);
      navigate('/', { replace: true });
    }
  };

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12">
      {/* LEFT — Deep Navy Institutional Panel with Network Topology Signature */}
      <section className="relative lg:col-span-7 overflow-hidden bg-[#0B1528] text-white flex flex-col justify-between p-7 sm:p-10 lg:p-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full bg-blue-600/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 right-0 w-[380px] h-[380px] rounded-full bg-teal-500/15 blur-3xl"
        />
        <NetworkTopologyArt />

        {/* Brand Header */}
        <div className="relative z-10 flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-white p-1.5 shadow-lg shadow-black/25 ring-1 ring-white/20 shrink-0 flex items-center justify-center">
            <img
              src="/psg-ptc-logo.png"
              alt="PSG Polytechnic College"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-lg sm:text-xl font-bold tracking-tight text-white">
                PSG Polytechnic College
              </span>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-blue-500/20 text-blue-200 border border-blue-400/30">
                Autonomous
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
              Peelamedu, Coimbatore &bull; Estd. 1939 &bull; &ldquo;Knowledge and Service&rdquo;
            </p>
          </div>
        </div>

        {/* Center Thesis */}
        <div className="relative z-10 my-10 lg:my-0 max-w-xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.06] border border-white/15 text-[11px] font-semibold uppercase tracking-[0.16em] text-teal-300">
            <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
            Department of Computer Networking (DCN)
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-[-0.03em] leading-[1.12] text-white">
            Student records, labs &amp; department workspace.
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-lg">
            One structured portal for First, Second &amp; Third Year cohorts — centralizing student dossiers, tutors, timetables, placements, industry visits, and project tracking.
          </p>

          {/* Compact 3-Lab Strip */}
          <div className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { icon: Wifi, title: 'Wireless Network', sub: 'Dedicated Lab' },
              { icon: Network, title: 'Computer Networking', sub: 'Dedicated Lab' },
              { icon: Cpu, title: 'IoT Lab', sub: 'Dedicated Lab' },
            ].map(({ icon: Icon, title, sub }) => (
              <div
                key={title}
                className="flex items-center gap-3 px-3.5 py-3 rounded-xl bg-white/[0.05] border border-white/10 backdrop-blur-xs"
              >
                <div className="w-9 h-9 rounded-lg bg-blue-500/15 border border-blue-400/25 text-blue-300 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-white truncate">{title}</div>
                  <div className="text-[11px] text-slate-400">{sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Metadata Row */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pt-6 border-t border-white/10 text-xs text-slate-400">
          <span className="font-medium text-slate-300">
            5-Role Access: Admin &bull; HOD &bull; Tutor &bull; Faculty &bull; Student
          </span>
          <span className="font-mono text-[11px] text-slate-400">
            DOTE &amp; AICTE Compliant
          </span>
        </div>
      </section>

      {/* RIGHT — Crisp Porcelain Sign-In Stage */}
      <section className="lg:col-span-5 bg-[#F8FAFC] dark:bg-slate-950 flex flex-col justify-between p-6 sm:p-10 lg:p-12">
        {/* Top Academic Year Pill */}
        <div className="flex items-center justify-end">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs text-xs font-medium text-slate-600 dark:text-slate-300">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>AY 2026–2027 &bull; Odd Sem</span>
          </div>
        </div>

        {/* Sign-In Form Container */}
        <div className="w-full max-w-[390px] mx-auto my-8 lg:my-0 space-y-6">
          <div className="space-y-1.5">
            <h2 className="text-2xl font-bold tracking-[-0.02em] text-[#0B1528] dark:text-white">
              Sign in
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Enter your registered institutional email and password.
            </p>
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-[0_14px_40px_-20px_rgba(11,21,40,0.18)] p-6 sm:p-7 space-y-5">
            {/* Evaluation Role Presets (Strictly DEV + VITE_ENABLE_DEMO_MODE=true ONLY) */}
            {isDemoMode && (
              <div className="space-y-2.5 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#0B1528] dark:text-slate-200">
                    Local Demo Preview
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDemoQuickEnter(currentRole.key)}
                    className="font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    Enter {currentRole.title} &rarr;
                  </button>
                </div>

                <div className="grid grid-cols-5 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
                  {DEMO_ROLE_PRESETS.map((preset) => {
                    const Icon = preset.icon;
                    const isActive = activeRoleKey === preset.key;
                    return (
                      <button
                        key={preset.key}
                        type="button"
                        onClick={() => setActiveRoleKey(preset.key)}
                        className={cn(
                          'flex flex-col items-center justify-center py-2 px-1 rounded-md text-[11px] font-medium transition-all',
                          isActive
                            ? 'bg-[#0B1528] dark:bg-blue-600 text-white shadow-xs'
                            : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-900'
                        )}
                      >
                        <Icon className="w-3.5 h-3.5 mb-1" />
                        <span>{preset.title}</span>
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {currentRole.fullName} &bull; {currentRole.scope}
                </p>
              </div>
            )}

            {errorMessage && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs sm:text-sm font-medium"
              >
                <Shield className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="login-identifier" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Institutional Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="login-identifier"
                    type="email"
                    autoComplete="username"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="admin@institution.edu"
                    required
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50/70 focus:bg-white dark:bg-slate-950 text-sm text-[#0B1528] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-blue-600/12 focus:border-blue-600 transition-all"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="login-password" className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50/70 focus:bg-white dark:bg-slate-950 text-sm text-[#0B1528] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-blue-600/12 focus:border-blue-600 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-0.5">
                <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-600 dark:text-slate-400 select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 dark:border-slate-700 text-blue-600 focus:ring-blue-600"
                  />
                  <span>Keep session active</span>
                </label>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-teal-700 dark:text-teal-400">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Bcrypt &bull; Encrypted
                </span>
              </div>

              <Button
                type="submit"
                variant="navy"
                size="lg"
                className="w-full rounded-xl bg-[#0B1528] hover:bg-[#17284A] text-white dark:bg-blue-600 dark:hover:bg-blue-700 shadow-sm hover:shadow-md transition-all"
                isLoading={isLoading}
                rightIcon={ArrowRight}
              >
                Sign In
              </Button>
            </form>
          </div>

          <p className="text-center text-xs text-slate-400 dark:text-slate-500">
            Forgot credentials? Contact your DCN Department Administrator.
          </p>
        </div>

        {/* Footer */}
        <footer className="text-center lg:text-left text-xs text-slate-400 dark:text-slate-500">
          &copy; {new Date().getFullYear()} PSG Polytechnic College (Autonomous), Coimbatore.
        </footer>
      </section>
    </div>
  );
}

export default LoginPage;
