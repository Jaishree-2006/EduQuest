import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://cashvhjjqnubaipmcxjw.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_r5wFbSIiikQUxelFE8Pt4Q_V7rlsN1y';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

