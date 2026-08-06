'use client';

import React from 'react';
import { isSupabaseConfigured } from '@/lib/supabase/client';
import { AlertTriangle, Database, Terminal, CheckCircle2 } from 'lucide-react';

export const SupabaseGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const isConfigured = isSupabaseConfigured();

  if (!isConfigured) {
    return (
      <div className="min-h-screen bg-[#0b0f19] text-slate-100 flex items-center justify-center p-4 font-sans">
        <div className="erp-card max-w-lg w-full rounded-2xl p-6 sm:p-8 border border-rose-500/30 space-y-6 bg-slate-900/90 shadow-2xl">
          
          <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/30 shrink-0">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white font-mono uppercase">
                SUPABASE CONFIGURATION REQUIRED
              </h2>
              <p className="text-xs text-slate-400">
                Local reactive store has been disabled. Direct Supabase connection is mandatory.
              </p>
            </div>
          </div>

          <div className="space-y-3 text-xs text-slate-300">
            <p>
              Please set your <code className="text-indigo-400 font-mono">NEXT_PUBLIC_SUPABASE_URL</code> and <code className="text-indigo-400 font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> environment variables in your <code className="text-emerald-400 font-mono">.env.local</code> file or platform deployment settings.
            </p>

            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2 font-mono text-[11px]">
              <div className="flex items-center gap-2 text-slate-400">
                <Terminal className="h-3.5 w-3.5 text-slate-500" />
                <span>Example .env.local File:</span>
              </div>
              <pre className="text-emerald-400 overflow-x-auto leading-relaxed">
{`NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key`}
              </pre>
            </div>
          </div>

          <div className="pt-2 text-[11px] text-slate-500 font-mono text-center">
            Pragalbh Overseas ERP • Compulsory Cloud Database Sync
          </div>

        </div>
      </div>
    );
  }

  return <>{children}</>;
};
