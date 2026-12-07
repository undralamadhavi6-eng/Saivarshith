import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, KeyRound, Loader2, Mail } from 'lucide-react';
import { useHumanMap } from '../context/HumanMapContext';
import { normalizeEmailInput, validateEmailAddress } from '../lib/authValidation';
import { SupabaseSetupNotice } from '../components/auth/SupabaseSetupNotice';

export const ForgotPasswordPage: React.FC = () => {
  const { supabaseConfigured, requestPasswordReset } = useHumanMap();

  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [sentEmail, setSentEmail] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [cooldown]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || cooldown > 0) return;
    setErrorMsg(null);

    const emailErr = validateEmailAddress(email);
    if (emailErr) {
      setErrorMsg(emailErr);
      return;
    }

    const cleanEmail = normalizeEmailInput(email);
    setSubmitting(true);
    const res = await requestPasswordReset(cleanEmail);
    setSubmitting(false);

    if (!res.ok) {
      setErrorMsg(res.error || 'Could not send password reset email.');
      return;
    }

    setSentEmail(cleanEmail);
    setCooldown(60);
  };

  return (
    <div className="px-4 py-10 lg:py-16 max-w-md mx-auto hm-animate-in">
      <div className="bv-glass rounded-[1.75rem] p-6 sm:p-8 space-y-6">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bv-glass border border-[#FF1744]/35 text-[#FF1744] shrink-0">
            <KeyRound className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h1 className="font-display text-2xl font-bold text-[#07152F] dark:text-white">
              Reset Your <span className="bv-title-gradient">Password</span>
            </h1>
            <p className="text-xs text-slate-600 dark:text-rose-100/80 leading-relaxed">
              Enter your registered email address and we will send a secure link to choose a new password.
            </p>
          </div>
        </div>

        <SupabaseSetupNotice />

        {sentEmail && (
          <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3.5 text-xs text-emerald-700 dark:text-emerald-300 space-y-1">
            <div className="flex items-center gap-2 font-semibold">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Recovery Instructions Sent</span>
            </div>
            <p className="text-[11px] leading-relaxed">
              If an account exists for <strong>{sentEmail}</strong>, a password reset link has been sent. Open the link in your email to continue.
            </p>
          </div>
        )}

        {errorMsg && (
          <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs" noValidate>
          <label className="block space-y-1.5">
            <span className="font-medium text-slate-700 dark:text-slate-300">Email Address</span>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="hm-input pl-10 pr-3.5 py-2.5"
              />
            </div>
          </label>

          <button
            type="submit"
            disabled={!supabaseConfigured || submitting || cooldown > 0}
            className="bv-btn-primary w-full min-h-[46px] py-2.5 px-5 rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Sending Reset Link...</span>
              </>
            ) : cooldown > 0 ? (
              <span className="font-mono-tabular">Resend Available in {cooldown}s</span>
            ) : (
              <span>Send Reset Link</span>
            )}
          </button>
        </form>

        <div className="pt-2 border-t border-[#FF1744]/20 text-center text-xs">
          <Link
            to="/login"
            className="min-h-[38px] inline-flex items-center gap-1.5 text-slate-600 dark:text-rose-100/80 hover:text-[#FF1744] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Sign In</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
