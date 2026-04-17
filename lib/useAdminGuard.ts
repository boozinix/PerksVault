import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import { supabase } from '@/lib/supabase';

/**
 * Protects admin screens. Redirects non-admins to tabs.
 * Set EXPO_PUBLIC_ADMIN_EMAIL in .env.local to restrict access.
 * Returns true when the check passes and the screen should render.
 */
export function useAdminGuard(): boolean {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        router.replace('/(auth)/login' as any);
        return;
      }

      const adminEmail = process.env.EXPO_PUBLIC_ADMIN_EMAIL ?? '';
      const userEmail = session.user.email ?? '';

      // If EXPO_PUBLIC_ADMIN_EMAIL is set, enforce it
      if (adminEmail && userEmail !== adminEmail) {
        router.replace('/(tabs)' as any);
        return;
      }

      setReady(true);
    });
  }, []);

  return ready;
}
