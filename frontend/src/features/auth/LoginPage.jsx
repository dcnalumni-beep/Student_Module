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
  Building2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { Button } from '../../components/ui/Button';
import { cn } from '../../utils/cn';

const ROLE_PRESETS = [
  {
    key: 'SUPER_ADMIN',
    title: 'Admin',
    fullName: 'System Administrator',
    scope: 'Full System Access',
    icon: Shield,
    identifier: 'admin',
    password: 'Admin@12345',
  },
  {
    key: 'PRINCIPAL',
    title: 'Principal',
    fullName: 'College Principal',
    scope: 'Executive Governance',
    icon: Award,
    identifier: 'principal',
    password: 'Principal@12345',
  },
  {
    key: 'FACULTY',
    title: 'Faculty',
    fullName: 'Prof. Alan Turing',
    scope: 'Academic Operations',
    icon: BookOpen,
    identifier: 'prof_alan',
    password: 'Faculty@12345',
  },
  {
    key: 'STUDENT',
    title: 'Student',
    fullName: 'Aditya Sharma (24CSE101)',
    scope: 'Scholar Portal',
    icon: GraduationCap,
    identifier: 'student1',
    password: 'Student@12345',
  },
];

export function LoginPage() {
  const navigate = useNavigate();
  const { login, switchRolePreview, isAuthenticated } = useAuth();
  const { notify } = useNotification();

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const [identifier, setIdentifier] = useState('admin');
  const [password, setPassword] = useState('Admin@12345');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [activeRoleKey, setActiveRoleKey] = useState('SUPER_ADMIN');

  const currentRole = ROLE_PRESETS.find((r) => r.key === activeRoleKey) || ROLE_PRESETS[0];

  const handleSelectRolePreset = (preset) => {
    setActiveRoleKey(preset.key);
    setIdentifier(preset.identifier);
    setPassword(preset.password);
    setErrorMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setIsLoading(true);

    try {
      await login(identifier, password);
      notify.success('Signed in to PSG PTC Campus ERP.');
      navigate('/', { replace: true });
    } catch (err) {
      const msg = err.response?.data?.error?.message || err.message || 'Invalid institutional credentials.';
      setErrorMessage(msg);
      notify.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoQuickEnter = (roleKey) => {
    switchRolePreview(roleKey);
    notify.success(`Signed in with evaluation persona: ${roleKey}`);
    navigate('/', { replace: true });
  };

  return (
    <>
      {/* Top Institutional Bar */}
      <header className="w-full px-6 py-4 bg-[#0F172A] dark:bg-[#090E1A] border-b border-slate-800">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-lg bg-white p-1 border border-slate-700 shrink-0 flex items-center justify-center">
              <img
                src="/psg-ptc-logo.png"
                alt="PSG Polytechnic College"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-base sm:text-lg font-semibold text-white tracking-tight">
                  PSG Polytechnic College
                </span>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-blue-600/20 text-blue-200 border border-blue-400/30">
                  Autonomous
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-300">
                Peelamedu, Coimbatore &bull; Estd. 1939 &bull; Knowledge and Service
              </p>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700 text-xs sm:text-sm text-slate-200 font-medium">
            <span>Academic Year 2026–2027</span>
            <span className="text-slate-500">&bull;</span>
            <span className="text-slate-300">Odd Semester</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-8 bg-[#F8FAFC] dark:bg-navy-950">
        <div className="w-full max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Institutional Summary */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-2.5">
              <p className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                Academic &amp; Administrative ERP
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white leading-snug">
                Student Module &amp; Academic Management Portal
              </h1>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
                Centralized college ERP platform for student records, faculty administration, attendance compliance, autonomous examinations, and institutional reporting.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex items-start gap-3.5 p-4 rounded-xl bg-blue-50/50 dark:bg-blue-950/25 border border-blue-200/80 dark:border-blue-800/50 border-l-4 border-l-blue-600">
                <div className="w-10 h-10 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#0F172A] dark:text-slate-100">
                    9 Engineering Departments
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                    Unified tracking across Regular (3-year) and Lateral Entry (2-year) student cohorts.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 p-4 rounded-xl bg-teal-50/50 dark:bg-teal-950/25 border border-teal-200/80 dark:border-teal-800/50 border-l-4 border-l-teal-600">
                <div className="w-10 h-10 rounded-lg bg-teal-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#0F172A] dark:text-slate-100">
                    Statutory Compliance &amp; Examinations
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                    Enforces UGC 75% attendance thresholds, medical condonation audits, and 10-point CBCS grading.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5 p-4 rounded-xl bg-slate-100/85 dark:bg-slate-800/60 border border-slate-300/80 dark:border-slate-700 border-l-4 border-l-[#0F172A] dark:border-l-blue-500">
                <div className="w-10 h-10 rounded-lg bg-[#0F172A] dark:bg-slate-700 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#0F172A] dark:text-slate-100">
                    Role-Based Access Control
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                    Dedicated views for Administrators, Principals, HODs, Faculty, Accountants, Librarians, and Students.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Sign-In Card */}
          <div className="lg:col-span-6 w-full max-w-md mx-auto">
            <div className="rounded-xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-card-soft">
              <div className="px-6 py-5 bg-[#0F172A] dark:bg-[#090E1A] border-b border-slate-800 flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-lg bg-white p-1 border border-slate-700 shrink-0 flex items-center justify-center">
                  <img
                    src="/psg-ptc-logo.png"
                    alt="PSG PTC Logo"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-white tracking-tight">
                    Sign in to your account
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-300">
                    PSG PTC Institutional Credentials
                  </p>
                </div>
              </div>

              <div className="p-6 sm:p-7 space-y-5">
              {/* Evaluation Role Presets */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                  <span className="font-semibold text-[#0F172A] dark:text-slate-200">
                    Evaluation Role Preset
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDemoQuickEnter(currentRole.key)}
                    className="text-xs sm:text-sm font-medium text-blue-700 dark:text-blue-400 hover:underline"
                  >
                    Quick Sign In ({currentRole.title}) &rarr;
                  </button>
                </div>

                <div className="grid grid-cols-4 gap-1.5 p-1 rounded-lg bg-[#F8FAFC] dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                  {ROLE_PRESETS.map((preset) => {
                    const Icon = preset.icon;
                    const isActive = activeRoleKey === preset.key;
                    return (
                      <button
                        key={preset.key}
                        type="button"
                        onClick={() => handleSelectRolePreset(preset)}
                        className={cn(
                          'flex flex-col items-center justify-center py-2.5 px-1.5 rounded-md text-xs font-medium transition-colors',
                          isActive
                            ? 'bg-[#0F172A] dark:bg-blue-600 text-white shadow-xs'
                            : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-900 hover:text-[#0F172A] dark:hover:text-white'
                        )}
                      >
                        <Icon className="w-4 h-4 mb-1" />
                        <span className="text-xs">{preset.title}</span>
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Selected: <strong className="text-[#0F172A] dark:text-slate-200">{currentRole.fullName}</strong> ({currentRole.scope})
                </p>
              </div>

              {errorMessage && (
                <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs sm:text-sm font-medium">
                  {errorMessage}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="login-identifier" className="block text-sm font-medium text-[#0F172A] dark:text-slate-200">
                    Institutional ID or Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="login-identifier"
                      type="text"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="admin or user@institution.edu"
                      required
                      className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F8FAFC] focus:bg-white dark:bg-slate-950 dark:focus:bg-slate-950 text-sm text-[#0F172A] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 font-mono transition-colors"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="login-password" className="block text-sm font-medium text-[#0F172A] dark:text-slate-200">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password"
                      required
                      className="w-full pl-9 pr-9 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-[#F8FAFC] focus:bg-white dark:bg-slate-950 dark:focus:bg-slate-950 text-sm text-[#0F172A] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 font-mono transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-1"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-0.5">
                  <label className="flex items-center gap-2 cursor-pointer text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 dark:border-slate-700 text-[#0F172A] focus:ring-blue-600"
                    />
                    <span>Keep session active</span>
                  </label>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">Bcrypt Protected</span>
                </div>

                <Button
                  type="submit"
                  variant="navy"
                  size="lg"
                  className="w-full bg-[#0F172A] hover:bg-[#1E293B] text-white dark:bg-blue-600 dark:hover:bg-blue-700 dark:text-white"
                  isLoading={isLoading}
                  rightIcon={ArrowRight}
                >
                  Sign In
                </Button>
              </form>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full py-3.5 px-6 bg-[#0F172A] dark:bg-[#090E1A] border-t border-slate-800 text-xs sm:text-sm text-slate-300">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>&copy; {new Date().getFullYear()} PSG Polytechnic College (Autonomous), Coimbatore.</span>
          <span className="font-mono text-xs text-slate-400">DOTE &amp; AICTE Compliant ERP</span>
        </div>
      </footer>
    </>
  );
}

export default LoginPage;
