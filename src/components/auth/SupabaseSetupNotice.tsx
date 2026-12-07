import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { useHumanMap } from '../../context/HumanMapContext';

export const SupabaseSetupNotice: React.FC = () => {
  const { supabaseConfigured, supabaseConfigError } = useHumanMap();

  if (supabaseConfigured) return null;

  return (
    <div className="rounded-xl border border-amber-500/35 bg-amber-500/10 p-3.5 text-xs text-amber-800 dark:text-amber-200 space-y-1">
      <div className="flex items-center gap-2 font-semibold">
        <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
        <span>Email Authentication Setup Required</span>
      </div>
      <p className="text-[11px] leading-relaxed opacity-90">
        {supabaseConfigError || 'Configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment settings to activate live email sign-up, verification, and password recovery.'}
      </p>
    </div>
  );
};
