import React from 'react';
import { Check, Circle } from 'lucide-react';
import { evaluatePasswordStrength } from '../../lib/authValidation';

interface PasswordStrengthMeterProps {
  password: string;
}

export const PasswordStrengthMeter: React.FC<PasswordStrengthMeterProps> = ({ password }) => {
  const { checks, score, label } = evaluatePasswordStrength(password);

  const barColors = [
    'bg-rose-500',
    'bg-amber-500',
    'bg-yellow-400',
    'bg-emerald-500',
  ];
  const activeColor = score > 0 ? barColors[Math.min(score - 1, 3)] : 'bg-slate-300 dark:bg-slate-700';

  const rules = [
    { ok: checks.minLength, text: 'At least 8 characters' },
    { ok: checks.hasUppercase, text: 'One uppercase letter (A-Z)' },
    { ok: checks.hasLowercase, text: 'One lowercase letter (a-z)' },
    { ok: checks.hasNumber, text: 'One number (0-9)' },
    { ok: checks.hasSpecial, text: 'Special character (recommended)' },
  ];

  return (
    <div className="space-y-2 pt-1">
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-slate-500 dark:text-slate-400">Password strength</span>
        <span
          className={`font-semibold ${
            score >= 3
              ? 'text-emerald-600 dark:text-emerald-400'
              : score >= 2
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-rose-600 dark:text-rose-400'
          }`}
        >
          {password ? label : 'Enter password'}
        </span>
      </div>
      <div className="grid grid-cols-4 gap-1.5 h-1.5">
        {[0, 1, 2, 3].map((idx) => (
          <div
            key={idx}
            className={`rounded-full transition-colors ${
              password && idx < score ? activeColor : 'bg-slate-200 dark:bg-slate-800'
            }`}
          />
        ))}
      </div>
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1 pt-1 text-[11px]">
        {rules.map((rule) => (
          <li
            key={rule.text}
            className={`flex items-center gap-1.5 ${
              rule.ok
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {rule.ok ? (
              <Check className="w-3 h-3 shrink-0" />
            ) : (
              <Circle className="w-2.5 h-2.5 shrink-0 opacity-60" />
            )}
            <span>{rule.text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};
