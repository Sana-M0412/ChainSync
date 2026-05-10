import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured =
  !!supabaseUrl &&
  !!supabaseAnonKey &&
  supabaseUrl !== 'https://placeholder.supabase.co';

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : {
      auth: {
        signInWithPassword: async () => ({
          data: {
            user: {
              id: 'mock-user',
              email: 'admin@test.com',
            },
          },
          error: null,
        }),

        signUp: async () => ({
          data: {
            user: {
              id: 'mock-user',
              email: 'admin@test.com',
            },
          },
          error: null,
        }),

        signOut: async () => ({
          error: null,
        }),

        getSession: async () => ({
          data: {
            session: null,
          },
          error: null,
        }),

        onAuthStateChange: () => ({
          data: {
            subscription: {
              unsubscribe: () => {},
            },
          },
        }),
      },
    };