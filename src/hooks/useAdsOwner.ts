import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { isAdsOwner } from '../../supabase/functions/_shared/adsDashboard';
export function useAdsOwner() {
  const client = useQueryClient();
  const query = useQuery({ queryKey: ['ads-owner'], queryFn: async () => {
    const { data: { user } } = await supabase.auth.getUser();
    return { signedIn: !!user, owner: isAdsOwner(user?.id), id: user?.id ?? null };
  }, staleTime: 0, retry: false });
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      client.removeQueries({ queryKey: ['ads-report'] });
      client.setQueryData(['ads-owner'], { signedIn: false, owner: false, id: null });
      void client.invalidateQueries({ queryKey: ['ads-owner'] });
    });
    return () => subscription.unsubscribe();
  }, [client]);
  return query;
}
