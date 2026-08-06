'use client';

import React from 'react';
import { AuthProvider } from '@/lib/auth-context';
import { ProtectedRoute } from '@/components/auth/protected-route';
import { SupabaseGuard } from '@/components/auth/supabase-guard';

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <SupabaseGuard>
      <AuthProvider>
        <ProtectedRoute>{children}</ProtectedRoute>
      </AuthProvider>
    </SupabaseGuard>
  );
}
