import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Award,
  Bookmark,
  Calendar,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  LogOut,
  Mail,
  Save,
  Shield,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { useHumanMap } from '../context/HumanMapContext';
import { supabase } from '../lib/supabase';
import {
  mapSupabaseAuthError,
  validateFullName,
  validateNewPassword,
} from '../lib/authValidation';
import { PasswordStrengthMeter } from '../components/auth/PasswordStrengthMeter';

export const AccountPage: React.FC = () => {
  const {
    accountProfile,
    authProvider,
    bookmarks,
    habitsChecked,
    academyCompleted,
    quizScores,
    updateAccountProfile,
    updateAccountPassword,
    signOutUser,
    accentColor,
  } = useHumanMap();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(accountProfile?.fullName || '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileNotice, setProfileNotice] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordNotice, setPasswordNotice] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  useEffect(() => {
    if (accountProfile?.fullName) {
      setFullName(accountProfile.fullName);
    }
  }, [accountProfile?.fullName]);

  if (!accountProfile) {
    return null;
  }

  const completedHabitsCount = Object.values(habitsChecked).filter(Boolean).length;
  const completedAcademyCount = Object.values(academyCompleted).filter(Boolean).length;
  const completedQuizzesCount = Object.keys(quizScores).length;

  const formattedCreatedAt = accountProfile.createdAt
    ? new Date(accountProfile.createdAt).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : 'Active Account';

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingProfile) return;
    setProfileNotice(null);
    setProfileError(null);

    const err = validateFullName(fullName);
    if (err) {
      setProfileError(err);
      return;
    }

    setSavingProfile(true);
    const res = await updateAccountProfile(fullName);
    setSavingProfile(false);

    if (!res.ok) {
      setProfileError(res.error || 'Unable to update profile details.');
      return;
    }
    setProfileNotice('Profile information updated successfully.');
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingPassword || authProvider !== 'supabase' || !supabase) return;
    setPasswordNotice(null);
    setPasswordError(null);

    if (!currentPassword) {
      setPasswordError('Enter your current password to confirm this security change.');
      return;
    }

    const passErr = validateNewPassword(newPassword);
    if (passErr) {
      setPasswordError(passErr);
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    if (newPassword === currentPassword) {
      setPasswordError('Your new password must be different from your current password.');
      return;
    }

    setSavingPassword(true);
    try {
      const { error: verifyErr } = await supabase.auth.signInWithPassword({
        email: accountProfile.email,
        password: currentPassword,
      });
      if (verifyErr) {
        setSavingPassword(false);
        setPasswordError(
          verifyErr.message.toLowerCase().includes('invalid login credentials')
            ? 'Current password is incorrect.'
            : mapSupabaseAuthError(verifyErr, 'update'),
        );
        return;
      }

      const res = await updateAccountPassword(newPassword);
      setSavingPassword(false);

      if (!res.ok) {
        setPasswordError(res.error || 'Could not update password.');
        return;
      }

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordNotice('Your password has been updated.');
    } catch (err) {
      setSavingPassword(false);
      setPasswordError(mapSupabaseAuthError(err, 'update'));
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
    navigate('/login', { replace: true });
  };

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8 max-w-5xl mx-auto space-y-8 hm-animate-in">
      {/* Header Summary */}
      <div className="bv-glass rounded-[1.75rem] border border-[#FF1744]/30 p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-display font-bold text-lg shrink-0 shadow-[0_0_20px_rgba(255,23,68,0.45)]"
            style={{ background: `linear-gradient(135deg, ${accentColor}, #FF2D95)` }}
          >
            {(accountProfile.fullName || accountProfile.email || 'U').charAt(0).toUpperCase()}
          </div>
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-2xl font-bold text-[#07152F] dark:text-white">
                {accountProfile.fullName}
              </h1>
              {accountProfile.emailVerified && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-[11px] font-medium text-emerald-600 dark:text-emerald-300">
                  <ShieldCheck className="w-3 h-3" />
                  Verified Email
                </span>
              )}
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-white/75 dark:bg-[#14040c]/85 border border-[#FF1744]/25 text-[11px] font-mono uppercase text-slate-600 dark:text-rose-100/85">
                {accountProfile.role}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-rose-200/75">
              <span className="inline-flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-[#FF1744]" />
                {accountProfile.email}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#FF1744]" />
                Joined {formattedCreatedAt}
              </span>
              <span>
                Method: {accountProfile.provider === 'supabase' ? 'Email & Password' : 'Google Account'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          {accountProfile.role === 'admin' && (
            <Link
              to="/admin"
              className="bv-btn-secondary min-h-[42px] px-4 py-2 rounded-full font-semibold inline-flex items-center gap-1.5 text-[#E50936] dark:text-[#FF85A1]"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Admin Studio</span>
            </Link>
          )}
          <button
            type="button"
            onClick={handleSignOut}
            className="min-h-[42px] px-4 py-2 rounded-full border border-[#FF1744]/40 bg-[#FF1744]/10 text-[#E50936] dark:text-rose-300 font-semibold inline-flex items-center gap-1.5 hover:bg-[#FF1744]/20 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Synced Learning Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Bookmarked Organs', value: bookmarks.length, icon: Bookmark },
          { label: 'Healthy Habits Checked', value: completedHabitsCount, icon: CheckCircle2 },
          { label: 'Academy Modules Done', value: completedAcademyCount, icon: Award },
          { label: 'Quiz Assessments', value: completedQuizzesCount, icon: ShieldCheck },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="bv-glass rounded-2xl border border-[#FF1744]/25 p-4 flex items-center justify-between gap-2"
            >
              <div>
                <p className="text-[11px] text-slate-500 dark:text-rose-200/75">{stat.label}</p>
                <p className="font-mono-tabular text-2xl font-bold text-[#07152F] dark:text-white mt-0.5">
                  {stat.value}
                </p>
              </div>
              <Icon className="w-5 h-5 text-[#FF1744] opacity-90 shrink-0" />
            </div>
          );
        })}
      </div>

      {/* Edit Profile & Change Password */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={handleSaveProfile}
          className="bv-glass rounded-[1.5rem] border border-[#FF1744]/25 p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <UserIcon className="w-4 h-4 text-[#FF1744]" />
            <h2 className="font-display text-lg font-bold text-[#07152F] dark:text-white">
              Edit Profile Details
            </h2>
          </div>

          {profileNotice && (
            <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{profileNotice}</span>
            </div>
          )}

          {profileError && (
            <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300">
              {profileError}
            </div>
          )}

          <div className="space-y-3 text-xs">
            <label className="block space-y-1.5">
              <span className="font-medium text-slate-700 dark:text-slate-300">Full Name</span>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="hm-input px-3.5 py-2.5"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="font-medium text-slate-700 dark:text-slate-300">Email Address</span>
              <input
                type="email"
                disabled
                value={accountProfile.email}
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 text-sm text-slate-500 dark:text-slate-400 cursor-not-allowed"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="bv-btn-primary min-h-[44px] px-5 py-2.5 rounded-full text-xs font-semibold inline-flex items-center gap-2 disabled:opacity-60"
          >
            {savingProfile ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save Profile</span>
              </>
            )}
          </button>
        </form>

        <div className="bv-glass rounded-[1.5rem] border border-[#FF1744]/25 p-6 space-y-4">
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[#FF1744]" />
            <h2 className="font-display text-lg font-bold text-[#07152F] dark:text-white">
              Security &amp; Password
            </h2>
          </div>

          {authProvider !== 'supabase' ? (
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Your session is authenticated through your Google Account. Password and recovery controls are managed directly through Google security settings.
            </p>
          ) : (
            <form onSubmit={handleChangePassword} className="space-y-3 text-xs" noValidate>
              {passwordNotice && (
                <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{passwordNotice}</span>
                </div>
              )}

              {passwordError && (
                <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300">
                  {passwordError}
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="account-current-password" className="block font-medium text-slate-700 dark:text-slate-300">
                  Current Password
                </label>
                <div className="relative">
                  <input
                    id="account-current-password"
                    type={showCurrent ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Verify current password"
                    className="hm-input pl-3.5 pr-12 py-2.5"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrent((v) => !v)}
                    className="w-10 h-10 flex items-center justify-center rounded-lg absolute right-1 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                    aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
                  >
                    {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="space-y-1.5">
                  <label htmlFor="account-new-password" className="block font-medium text-slate-700 dark:text-slate-300">
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      id="account-new-password"
                      type={showNew ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter new password"
                      className="hm-input pl-3.5 pr-12 py-2.5"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNew((v) => !v)}
                      className="w-10 h-10 flex items-center justify-center rounded-lg absolute right-1 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                      aria-label={showNew ? 'Hide new password' : 'Show new password'}
                    >
                      {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                {newPassword && <PasswordStrengthMeter password={newPassword} />}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="account-confirm-password" className="block font-medium text-slate-700 dark:text-slate-300">
                  Confirm New Password
                </label>
                <div className="relative">
                  <input
                    id="account-confirm-password"
                    type={showConfirm ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                    className="hm-input pl-3.5 pr-12 py-2.5"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((v) => !v)}
                    className="w-10 h-10 flex items-center justify-center rounded-lg absolute right-1 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                    aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                  >
                    {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={savingPassword}
                className="bv-btn-secondary min-h-[44px] px-5 py-2.5 rounded-full font-semibold inline-flex items-center gap-2 disabled:opacity-60"
              >
                {savingPassword ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Updating...</span>
                  </>
                ) : (
                  <>
                    <KeyRound className="w-4 h-4 text-[#FF1744]" />
                    <span>Change Password</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
