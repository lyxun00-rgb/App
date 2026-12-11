import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL = 'https://vvcmdcnnbzcibxkrauzd.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_h-jMuubmKwiMrz3rtdFO-Q_bW7WCuXV';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
});
