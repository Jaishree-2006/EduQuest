import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://cashvhjjqnubaipmcxjw.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_r5wFbSIiikQUxelFE8Pt4Q_V7rlsN1y';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Supabase Data Persistence Helpers
export async function saveProfileToSupabase(userEmail: string, profileData: any) {
  try {
    const { data, error } = await supabase
      .from('user_profiles')
      .upsert({ email: userEmail, profile: profileData, updated_at: new Date() }, { onConflict: 'email' });
    if (error) {
      console.warn('Supabase DB notice (using local storage fallback):', error.message);
      window.localStorage.setItem(`profile_${userEmail}`, JSON.stringify(profileData));
    }
    return data;
  } catch (err) {
    console.warn('Supabase DB error, saving locally:', err);
    window.localStorage.setItem(`profile_${userEmail}`, JSON.stringify(profileData));
    return null;
  }
}

export async function saveBookmarkToSupabase(userEmail: string, collegeId: string) {
  try {
    const { data, error } = await supabase
      .from('saved_colleges')
      .insert({ email: userEmail, college_id: collegeId, created_at: new Date() });
    if (error) {
      console.warn('Supabase DB notice:', error.message);
    }
    return data;
  } catch (err) {
    console.warn('Supabase DB error:', err);
    return null;
  }
}
