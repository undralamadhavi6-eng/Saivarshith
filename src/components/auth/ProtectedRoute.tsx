import React, { useEffect, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { CheckCircle2, Loader2, LogOut, MailCheck, RefreshCw, ShieldAlert } from 'lucide-react';
import { useHumanMap } from '../../context/HumanMapContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireVerifiedEmail?: boolean;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requireVerifiedEmail = true,
}) => {
  const {
    authLoading,
    isAuthenticated,
    isEmailVerified,
    accountProfile,
    resendVerificationEmail,
    refreshAuthSession,
    signOutUser,
  } = useHumanMap();
  const location = useLocation();

  const [checkingStatus, setCheckingStatus] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [cooldown]);

  if (authLoading) {
    return (
      <div className="px-4 py-20 max-w-md mx-auto">
        <div className="bv-glass rounded-3xl p-8 text-center space-y-3">
          <Loader2 className="w-7 h-7 animate-spin text-[#FF1744] mx-auto" />
          <p className="font-display text-base font-semibold text-white">
            Verifying session...
          </p>
          <p className="text-xs text-[#C8AECB]">
            Restoring your secure authentication state.
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    const destination = `${location.pathname}${location.search}${location.hash}`;
    return <Navigate to="/login" state={{ from: destination }} replace />;
  }

  if (requireVerifiedEmail && !isEmailVerified) {
    const targetEmail = accountProfile?.email || '';

    const handleResend = async () => {
      if (!targetEmail || cooldown > 0 || resending) return;
      setResending(true);
      setNotice(null);
      setErrorMsg(null);
      const result = await resendVerificationEmail(targetEmail);
      setResending(false);
      if (result.ok) {
        setCooldown(60);
        setNotice(`Verification link sent to ${targetEmail}.`);
      } else {
        setErrorMsg(result.error || 'Could not resend verification email.');
      }
    };

    const handleCheckStatus = async () => {
      if (checkingStatus) return;
      setCheckingStatus(true);
      setNotice(null);
      setErrorMsg(null);
      const res = await refreshAuthSession();
      setCheckingStatus(false);
      if (res.verified) {
        setNotice('Email verified. Loading your account...');
      } else {
        setErrorMsg(res.error || 'Your email address is still pending verification.');
      }
    };

    return (
      <div className="px-4 py-14 max-w-lg mx-auto">
        <div className="bv-glass rounded-3xl border border-amber-500/35 p-7 space-y-5 shadow-xl">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/15 text-amber-400 shrink-0">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-white">
                Email Verification Required
              </h1>
              <p className="text-xs text-[#C8AECB] mt-1 leading-relaxed">
                Verify your email address{' '}
                {targetEmail ? <strong className="text-white">{targetEmail}</strong> : ''}{' '}
                before accessing protected account features.
              </p>
            </div>
          </div>

          {notice && (
            <div className="px-3.5 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{notice}</span>
            </div>
          )}

          {errorMsg && (
            <div className="px-3.5 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
              {errorMsg}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <button
              type="button"
              onClick={handleCheckStatus}
              disabled={checkingStatus}
              className="bv-btn-primary px-4 py-2 rounded-xl font-semibold inline-flex items-center gap-1.5 disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${checkingStatus ? 'animate-spin' : ''}`} />
              <span>{checkingStatus ? 'Checking...' : 'Check Verification Status'}</span>
            </button>

            <button
              type="button"
              onClick={handleResend}
              disabled={!targetEmail || cooldown > 0 || resending}
              className="bv-btn-secondary px-4 py-2 rounded-xl text-white font-medium inline-flex items-center gap-1.5 disabled:opacity-60"
            >
              <MailCheck className="w-3.5 h-3.5" />
              <span>
                {resending
                  ? 'Sending...'
                  : cooldown > 0
                    ? `Resend in ${cooldown}s`
                    : 'Resend Verification Email'}
              </span>
            </button>

            <Link
              to="/verify-email"
              className="px-3.5 py-2 rounded-xl border border-[#FF1744]/25 text-[#C8AECB] hover:text-[#FF85A1] transition-colors"
            >
              Open Verification Page
            </Link>

            <button
              type="button"
              onClick={signOutUser}
              className="px-3.5 py-2 rounded-xl text-rose-300 hover:bg-rose-500/15 inline-flex items-center gap-1.5 ml-auto"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
