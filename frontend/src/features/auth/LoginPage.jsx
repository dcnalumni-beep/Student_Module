import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import {
  Lock,
  Mail,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Eye,
  EyeOff,
  GraduationCap,
  Award,
  BookOpen,
  CheckCircle2,
  Cpu,
  Building2,
  Users,
  ChevronRight,
  Shield,
  Clock,
  Layers,
  Zap,
  Bot,
  Activity,
  Check
} from 'lucide-react';
import { useAuth, MOCK_ROLES } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { Badge } from '../../components/ui/Badge';
import { cn } from '../../utils/cn';

export function LoginPage() {
  const navigate = useNavigate();
  const { login, switchRolePreview, isAuthenticated } = useAuth();
  const { notify } = useNotification();

  // If already authenticated, redirect smoothly to the main dashboard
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

  // Streamlined 4 primary personas with generous room and no truncation
  const rolePresets = [
    {
      key: 'SUPER_ADMIN',
      title: 'Admin',
      fullName: 'Super Administrator',
      badge: 'Full Access',
      icon: Shield,
      identifier: 'admin',
      password: 'Admin@12345',
      desc: 'Institutional administration, role management & audit logs.',
      color: 'from-blue-600 to-indigo-600',
      accentColor: 'text-blue-400',
      glow: 'shadow-blue-500/20'
    },
    {
      key: 'PRINCIPAL',
      title: 'Principal',
      fullName: 'Dr. Arthur Pendelton',
      badge: 'Executive',
      icon: Award,
      identifier: 'principal',
      password: 'Principal@12345',
      desc: 'College-wide governance, condonation approval & policy audit.',
      color: 'from-indigo-600 to-purple-600',
      accentColor: 'text-indigo-400',
      glow: 'shadow-indigo-500/20'
    },
    {
      key: 'FACULTY',
      title: 'Faculty',
      fullName: 'Prof. Alan Turing',
      badge: 'Academic',
      icon: BookOpen,
      identifier: 'prof_alan',
      password: 'Faculty@12345',
      desc: 'Attendance roll-call, internal exam marks & student advisory.',
      color: 'from-teal-600 to-emerald-600',
      accentColor: 'text-teal-400',
      glow: 'shadow-teal-500/20'
    },
    {
      key: 'STUDENT',
      title: 'Student',
      fullName: 'Aditya Sharma (24CSE101)',
      badge: 'Scholar',
      icon: GraduationCap,
      identifier: 'student1',
      password: 'Student@12345',
      desc: '360° academic dossier, semester scorecard & Sara AI Co-Pilot.',
      color: 'from-cyan-600 to-blue-600',
      accentColor: 'text-cyan-400',
      glow: 'shadow-cyan-500/20'
    }
  ];

  const currentRole = rolePresets.find((r) => r.key === activeRoleKey) || rolePresets[0];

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
      notify.success(`Welcome to PSG Polytechnic College ERP! Authenticated successfully.`);
      navigate('/', { replace: true });
    } catch (err) {
      const msg = err.response?.data?.error?.message || err.message || 'Invalid institutional credentials.';
      setErrorMessage(msg);
      notify.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleInstantQuickLogin = (roleKey) => {
    switchRolePreview(roleKey);
    notify.success(`Instant session authenticated as ${roleKey}. Welcome to PSG PTC!`);
    navigate('/', { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between relative overflow-x-hidden font-sans select-none">
      
      {/* Dynamic Animated Ambient Glow Spheres */}
      <div className="absolute -top-32 -left-32 w-[650px] h-[650px] bg-blue-600/15 rounded-full blur-[140px] pointer-events-none animate-pulse-glow-blue" />
      <div className="absolute top-1/3 -right-32 w-[600px] h-[600px] bg-indigo-600/15 rounded-full blur-[150px] pointer-events-none animate-float-delayed" />
      <div className="absolute -bottom-32 left-1/4 w-[550px] h-[550px] bg-teal-500/10 rounded-full blur-[130px] pointer-events-none" />

      {/* Subtle Engineering Grid Motif */}
      <div
        className="absolute inset-0 opacity-[0.035] pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, #3b82f6 1px, transparent 0)`,
          backgroundSize: '36px 36px'
        }}
      />

      {/* ===================================================================== */}
      {/* 1. TOP INSTITUTIONAL HERITAGE NAVBAR                                  */}
      {/* ===================================================================== */}
      <header className="relative z-20 w-full px-6 sm:px-10 py-4 border-b border-white/10 bg-slate-950/60 backdrop-blur-2xl">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          
          {/* Logo & College Details */}
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white p-1 border-2 border-blue-900/40 shadow-glow-brand shrink-0 flex items-center justify-center overflow-hidden hover:scale-105 transition-transform duration-300">
              <img
                src="/psg-ptc-logo.png"
                alt="PSG PTC Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-black tracking-tight text-white uppercase font-sans">
                  PSG Polytechnic College
                </h1>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-blue-500/20 text-blue-300 border border-blue-400/30">
                  Autonomous
                </span>
              </div>
              <p className="text-xs text-slate-400 flex items-center gap-2 font-medium">
                <span className="text-slate-300 font-semibold">Estd. 1939</span>
                <span>&bull;</span>
                <span className="italic text-blue-300">"Knowledge and Service"</span>
                <span>&bull;</span>
                <span className="hidden sm:inline">Peelamedu, Coimbatore</span>
              </p>
            </div>
          </div>

          {/* Academic Session & Portal Pill */}
          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/80 border border-slate-800 text-xs font-mono text-slate-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Academic Year 2026–2027</span>
            </div>
            <span className="text-[11px] font-mono text-slate-500 hidden sm:inline">
              DOTE &bull; AICTE
            </span>
          </div>

        </div>
      </header>

      {/* ===================================================================== */}
      {/* 2. MAIN SPACIOUS PANORAMIC CONTENT                                    */}
      {/* ===================================================================== */}
      <main className="relative z-10 flex-1 flex items-center justify-center p-4 sm:p-8 lg:p-12">
        <div className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          
          {/* ----------------------------------------------------------------- */}
          {/* LEFT COLUMN: Dynamic Animated Showcase & Live Preview             */}
          {/* ----------------------------------------------------------------- */}
          <div className="lg:col-span-7 space-y-7 text-center lg:text-left">
            
            {/* Accreditation Badges */}
            <div className="inline-flex flex-wrap items-center justify-center lg:justify-start gap-2.5">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-500/15 text-blue-300 border border-blue-500/30 flex items-center gap-1.5 shadow-xs">
                <Award className="w-3.5 h-3.5 text-blue-400" />
                Govt. Aided Autonomous Institution
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 flex items-center gap-1.5 shadow-xs">
                <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />
                NBA Accredited Programs
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-teal-500/15 text-teal-300 border border-teal-500/30 flex items-center gap-1.5 shadow-xs">
                <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
                85+ Years Engineering Heritage
              </span>
            </div>

            {/* Hero Main Heading */}
            <div className="space-y-3.5">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white leading-[1.15]">
                Empowering Minds Through{' '}
                <span className="bg-gradient-to-r from-blue-400 via-teal-300 to-indigo-300 bg-clip-text text-transparent">
                  Knowledge & Service
                </span>
              </h2>
              <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
                Welcome to the unified <strong>Autonomous Campus ERP & AI Intelligence Portal</strong> of{' '}
                <strong>PSG Polytechnic College, Coimbatore</strong>. Streamlined demographic management, 
                predictive student risk intelligence, and statutory academic grading.
              </p>
            </div>

            {/* ANIMATIVE WIDGET 1: Floating AI Co-Pilot Live Card */}
            <div className="p-5 rounded-3xl bg-slate-900/70 border border-blue-500/20 backdrop-blur-2xl shadow-xl shadow-blue-950/40 relative overflow-hidden text-left animate-float-slow hidden sm:block">
              {/* Shimmer sweep effect */}
              <div className="absolute inset-0 pointer-events-none overflow-hidden">
                <div className="w-1/2 h-full bg-gradient-to-r from-transparent via-blue-500/10 to-transparent animate-shine-sweep" />
              </div>

              <div className="flex items-start gap-4 relative z-10">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-teal-500 to-emerald-600 text-white flex items-center justify-center shrink-0 shadow-glow-teal">
                  <Bot className="w-6 h-6 animate-pulse" />
                </div>
                <div className="space-y-2 flex-1">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-teal-300">
                        Sara AI Academic Co-Pilot
                      </h4>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                        Live RAG Engine
                      </span>
                    </div>
                    <span className="text-[11px] font-mono text-slate-400">Ollama & Scikit-Learn</span>
                  </div>

                  <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800 text-xs text-slate-200 space-y-1">
                    <p className="font-medium text-slate-300">
                      💬 <strong className="text-white">Scholar Query:</strong> "Am I eligible for Semester 5 Exams & what is my condonation status?"
                    </p>
                    <p className="text-emerald-400 font-medium">
                      🤖 <strong className="text-teal-300">Sara:</strong> "Aditya Sharma (24CSE101): ✅ Statutory Safe with 86.5% attendance (exceeds 75% threshold, 0 shortage). Cumulative CGPA: 8.84 / 10.0 (Dept Rank #3)."
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono text-slate-400">
                    <span className="px-2 py-0.5 rounded-md bg-slate-800/80 text-slate-300">§ 4.2 Condonation</span>
                    <span className="px-2 py-0.5 rounded-md bg-slate-800/80 text-slate-300">Anna Univ 10-Pt GPA</span>
                    <span className="px-2 py-0.5 rounded-md bg-slate-800/80 text-slate-300">Risk Classifier 97.58%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Campus Key Metrics Grid with Hover Effects */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 pt-1">
              <div className="p-4 rounded-2xl bg-slate-900/50 border border-slate-800 hover:border-blue-500/40 transition-all duration-300 hover:-translate-y-1 group">
                <div className="text-2xl font-black text-white font-mono group-hover:text-blue-400 transition-colors">1939</div>
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">Founded</div>
                <div className="text-[10px] text-slate-500 mt-1">85+ Yrs Excellence</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900/50 border border-slate-800 hover:border-teal-500/40 transition-all duration-300 hover:-translate-y-1 group">
                <div className="text-2xl font-black text-teal-400 font-mono group-hover:text-teal-300 transition-colors">3,200+</div>
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">Scholars</div>
                <div className="text-[10px] text-slate-500 mt-1">Multi-Discipline</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900/50 border border-slate-800 hover:border-indigo-500/40 transition-all duration-300 hover:-translate-y-1 group">
                <div className="text-2xl font-black text-indigo-400 font-mono group-hover:text-indigo-300 transition-colors">9</div>
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">Departments</div>
                <div className="text-[10px] text-slate-500 mt-1">NBA Accredited</div>
              </div>
              <div className="p-4 rounded-2xl bg-slate-900/50 border border-slate-800 hover:border-emerald-500/40 transition-all duration-300 hover:-translate-y-1 group">
                <div className="text-2xl font-black text-emerald-400 font-mono group-hover:text-emerald-300 transition-colors">98.4%</div>
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">Placement</div>
                <div className="text-[10px] text-slate-500 mt-1">Top Engineering Firms</div>
              </div>
            </div>

          </div>

          {/* ----------------------------------------------------------------- */}
          {/* RIGHT COLUMN: Clean, Spacious & Uncongested Login Card           */}
          {/* ----------------------------------------------------------------- */}
          <div className="lg:col-span-5 w-full max-w-[480px] mx-auto">
            <div className="relative rounded-3xl bg-slate-900/85 border border-slate-700/80 p-7 sm:p-9 backdrop-blur-2xl shadow-2xl space-y-6">
              
              {/* Card Header with Glowing PSG PTC Crest */}
              <div className="text-center space-y-2.5">
                <div className="relative inline-flex items-center justify-center">
                  <div className="w-16 h-16 rounded-2xl bg-white p-1.5 border-2 border-blue-900/40 shadow-glow-brand flex items-center justify-center animate-pulse-glow-blue">
                    <img
                      src="/psg-ptc-logo.png"
                      alt="PSG PTC Logo"
                      className="w-full h-full object-contain"
                    />
                  </div>
                </div>

                <div>
                  <h3 className="text-2xl font-black text-white tracking-tight font-sans">
                    Sign In to Campus ERP
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Select your role for 1-click access or enter institutional credentials.
                  </p>
                </div>
              </div>

              {/* UNCONGESTED 4-ROLE SELECTOR BAR */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">
                  <span>Evaluation Role:</span>
                  <span className="text-blue-400 font-semibold lowercase">1-click switch</span>
                </div>

                <div className="grid grid-cols-4 gap-2 p-1.5 rounded-2xl bg-slate-950/80 border border-slate-800">
                  {rolePresets.map((preset) => {
                    const Icon = preset.icon;
                    const isActive = activeRoleKey === preset.key;
                    return (
                      <button
                        key={preset.key}
                        type="button"
                        onClick={() => handleSelectRolePreset(preset)}
                        className={cn(
                          'flex flex-col items-center justify-center py-2.5 px-2 rounded-xl text-center transition-all duration-200 cursor-pointer',
                          isActive
                            ? 'bg-blue-600 text-white font-bold shadow-lg shadow-blue-600/30 scale-[1.02]'
                            : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
                        )}
                        title={preset.fullName}
                      >
                        <Icon className="w-4 h-4 mb-1" />
                        <span className="text-xs font-bold truncate max-w-full">{preset.title}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active Role Highlight & 1-Click Instant Launch Shortcut */}
              <div className="p-3 rounded-2xl bg-blue-950/40 border border-blue-500/25 flex items-center justify-between gap-3 text-xs">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-white truncate">{currentRole.fullName}</span>
                    <span className="px-1.5 py-0.2 rounded-full text-[10px] font-extrabold bg-blue-500/20 text-blue-300 shrink-0">
                      {currentRole.badge}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 truncate mt-0.5">
                    {currentRole.desc}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleInstantQuickLogin(currentRole.key)}
                  className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-sm flex items-center gap-1 shrink-0 cursor-pointer"
                  title="Directly launch dashboard without clicking submit"
                >
                  <Zap className="w-3.5 h-3.5 text-amber-300" />
                  <span>Instant</span>
                </button>
              </div>

              {/* Error Alert Box */}
              {errorMessage && (
                <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-semibold animate-slide-down flex items-start gap-2">
                  <span className="text-rose-400 font-bold">Error:</span>
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Clean, Spacious Form Inputs */}
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Identifier Input */}
                <div className="space-y-1.5 text-left">
                  <label className="text-xs font-bold text-slate-300 block">
                    Institutional ID or Email
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="e.g. admin or rollno@psgptc.ac.in"
                      required
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-700 bg-slate-950/70 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all font-mono"
                    />
                  </div>
                </div>

                {/* Password Input */}
                <div className="space-y-1.5 text-left">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-300 block">
                      Security Password
                    </label>
                    <span className="text-xs text-blue-400 hover:text-blue-300 cursor-pointer">
                      Forgot?
                    </span>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      required
                      className="w-full pl-10 pr-10 py-3 rounded-xl border border-slate-700 bg-slate-950/70 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors p-1"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Remember Me Checkbox */}
                <div className="flex items-center justify-between pt-0.5">
                  <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-400 hover:text-slate-300">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-700 bg-slate-900 text-blue-600 focus:ring-blue-500 focus:ring-offset-0"
                    />
                    <span>Remember terminal session</span>
                  </label>
                  <span className="text-xs text-slate-500">256-Bit SSL</span>
                </div>

                {/* Submit Action Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full mt-3 py-3.5 px-4 rounded-xl text-sm font-black text-white bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 hover:from-blue-500 hover:via-indigo-500 hover:to-blue-600 transition-all duration-300 shadow-xl shadow-blue-600/30 hover:shadow-blue-600/50 flex items-center justify-center gap-2.5 group cursor-pointer disabled:opacity-60 relative overflow-hidden"
                >
                  {/* Subtle shine sweep on button */}
                  <div className="absolute inset-0 pointer-events-none overflow-hidden">
                    <div className="w-1/2 h-full bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shine-sweep" />
                  </div>

                  {isLoading ? (
                    <span className="inline-flex items-center gap-2 relative z-10">
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Authenticating Session...
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-2 relative z-10">
                      <span>Enter Autonomous ERP</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
                    </span>
                  )}
                </button>
              </form>

              {/* Bottom Security Assurance */}
              <div className="pt-2 text-center text-[11px] text-slate-500 font-mono">
                <span>Role-Based Access &bull; ISO 9001:2015 &bull; Bcrypt Encrypted</span>
              </div>

            </div>
          </div>

        </div>
      </main>

      {/* ===================================================================== */}
      {/* 3. INSTITUTIONAL FOOTER                                               */}
      {/* ===================================================================== */}
      <footer className="relative z-20 w-full py-4 px-6 sm:px-10 border-t border-white/10 bg-slate-950/80 backdrop-blur-xl text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>
            &copy; {new Date().getFullYear()} <strong>PSG Polytechnic College (Autonomous)</strong>. All Rights Reserved.
          </p>
          <div className="flex items-center gap-5 font-mono text-[11px] text-slate-400">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              256-Bit SSL Encrypted
            </span>
            <span className="flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-blue-400" />
              Sara AI Co-Pilot
            </span>
            <span className="hidden sm:inline">DOTE Affiliated</span>
          </div>
        </div>
      </footer>

    </div>
  );
}

export default LoginPage;
