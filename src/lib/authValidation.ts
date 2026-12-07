export interface PasswordRequirementCheck {
  minLength: boolean;
  hasUppercase: boolean;
  hasLowercase: boolean;
  hasNumber: boolean;
  hasSpecial: boolean;
}

export interface PasswordStrengthResult {
  checks: PasswordRequirementCheck;
  meetsRequiredRules: boolean;
  score: number; // 0..4
  label: 'Too weak' | 'Weak' | 'Fair' | 'Good' | 'Strong';
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeEmailInput(raw: string): string {
  return raw.trim().toLowerCase();
}

export function validateEmailAddress(raw: string): string | null {
  const email = normalizeEmailInput(raw);
  if (!email) return 'Email address is required.';
  if (email.length > 254) return 'Email address is too long.';
  if (!EMAIL_PATTERN.test(email)) return 'Enter a valid email address (e.g., name@example.com).';
  return null;
}

export function validateFullName(raw: string): string | null {
  const name = raw.trim();
  if (!name) return 'Full name is required.';
  if (name.length < 2) return 'Full name must be at least 2 characters.';
  if (name.length > 100) return 'Full name must be 100 characters or fewer.';
  return null;
}

export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  const checks: PasswordRequirementCheck = {
    minLength: password.length >= 8,
    hasUppercase: /[A-Z]/.test(password),
    hasLowercase: /[a-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSpecial: /[^A-Za-z0-9]/.test(password),
  };

  const meetsRequiredRules =
    checks.minLength && checks.hasUppercase && checks.hasLowercase && checks.hasNumber;

  let score = 0;
  if (checks.minLength) score += 1;
  if (checks.hasUppercase && checks.hasLowercase) score += 1;
  if (checks.hasNumber) score += 1;
  if (checks.hasSpecial || password.length >= 12) score += 1;

  const label: PasswordStrengthResult['label'] = !password
    ? 'Too weak'
    : !meetsRequiredRules
      ? score >= 2
        ? 'Weak'
        : 'Too weak'
      : score <= 2
        ? 'Fair'
        : score === 3
          ? 'Good'
          : 'Strong';

  return { checks, meetsRequiredRules, score, label };
}

export function validateNewPassword(password: string): string | null {
  if (!password) return 'Password is required.';
  if (password.length > 128) return 'Password must be 128 characters or fewer.';
  const { checks } = evaluatePasswordStrength(password);
  if (!checks.minLength) return 'Password must be at least 8 characters long.';
  if (!checks.hasUppercase) return 'Password must include at least one uppercase letter.';
  if (!checks.hasLowercase) return 'Password must include at least one lowercase letter.';
  if (!checks.hasNumber) return 'Password must include at least one number.';
  return null;
}

export function buildAuthRedirectUrl(path: '/verify-email' | '/reset-password'): string | undefined {
  if (typeof window === 'undefined') return undefined;
  return `${window.location.origin}${path}`;
}

export function mapSupabaseAuthError(
  err: unknown,
  context: 'login' | 'register' | 'verify' | 'recovery' | 'update' | 'general' = 'general',
): string {
  const msg = String((err as { message?: string } | null)?.message || '').toLowerCase();
  const status = (err as { status?: number } | null)?.status;

  if (msg.includes('failed to fetch') || msg.includes('network') || msg.includes('fetch')) {
    return 'Network connection interrupted while contacting the authentication service. Please check your connection and try again.';
  }

  if (status === 429 || msg.includes('rate limit') || msg.includes('too many requests') || msg.includes('email rate limit')) {
    return 'Too many authentication requests in a short time. Please wait a minute before trying again.';
  }

  if (msg.includes('email not confirmed')) {
    return 'Your email address is not verified yet. Please check your inbox or request a new verification email.';
  }

  if (msg.includes('invalid login credentials')) {
    return 'Incorrect email address or password. Please verify your credentials and try again.';
  }

  if (msg.includes('user already registered') || msg.includes('already been registered')) {
    return 'An account with this email address already exists. Sign in instead or reset your password.';
  }

  if (msg.includes('weak password') || msg.includes('password should be at least')) {
    return 'Password does not meet security requirements (8+ chars, uppercase, lowercase, and a number).';
  }

  if (msg.includes('same_password') || msg.includes('should be different from the old password')) {
    return 'Your new password must be different from your current password.';
  }

  if (msg.includes('expired') || msg.includes('otp_expired')) {
    return context === 'recovery'
      ? 'This password recovery link has expired or already been used. Request a new reset link.'
      : 'This verification link has expired or already been used. Request a fresh verification email.';
  }

  if (msg.includes('invalid') && (msg.includes('token') || msg.includes('otp') || msg.includes('code'))) {
    return context === 'recovery'
      ? 'This password recovery link is invalid. Please request a new password reset email.'
      : 'This verification link is invalid or incomplete. Please request a new verification email.';
  }

  if (msg.includes('session missing') || msg.includes('auth session missing')) {
    return context === 'recovery'
      ? 'Your recovery session is missing or expired. Open the reset link from your email or request a new one.'
      : 'Your session has expired. Please sign in again.';
  }

  if (context === 'login') {
    return 'Unable to sign in right now. Please check your credentials and try again.';
  }
  if (context === 'register') {
    return 'Unable to create your account right now. Please review your details and try again.';
  }
  if (context === 'verify') {
    return 'Unable to confirm email verification right now. Please try again or request a new verification link.';
  }
  if (context === 'recovery') {
    return 'Unable to process password recovery right now. Please request a fresh recovery email.';
  }
  return 'An authentication error occurred. Please try again.';
}
