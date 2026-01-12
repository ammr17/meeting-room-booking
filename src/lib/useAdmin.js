import { useEffect, useState } from 'react';
import { supabase } from './supabase';

export function useAdmin() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAdmin = async () => {
      const { data, error } = await supabase
        .from('admins')
        .select('id')
        .single();

      setIsAdmin(!error);
      setLoading(false);
    };

    checkAdmin();
  }, []);

  return { isAdmin, loading };
}
