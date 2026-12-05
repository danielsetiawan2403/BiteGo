import { create } from 'zustand';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import type { UserProfile } from '../types/database';

interface AuthState {
  session: Session | null;
  profile: UserProfile | null;
  initialized: boolean;
  loading: boolean;
  initialize: () => Promise<void>;
  refreshProfile: (userId?: string) => Promise<UserProfile | null>;
  signIn: (email: string, password: string) => Promise<{ error?: string; profile?: UserProfile | null }>;
  signUpCustomer: (payload: {
    nama: string;
    email: string;
    noHp: string;
    password: string;
  }) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  session: null,
  profile: null,
  initialized: false,
  loading: false,

  initialize: async () => {
    try {
      const { data } = await supabase.auth.getSession();
      const session = data.session;
      set({ session });

      if (session?.user?.id) {
        await get().refreshProfile(session.user.id);
      }

      supabase.auth.onAuthStateChange(async (_event, nextSession) => {
        set({ session: nextSession });
        if (nextSession?.user?.id) {
          await get().refreshProfile(nextSession.user.id);
        } else {
          set({ profile: null });
        }
      });
    } finally {
      set({ initialized: true });
    }
  },

  refreshProfile: async (userId?: string) => {
    const id = userId || get().session?.user?.id;
    if (!id) {
      set({ profile: null });
      return null;
    }

    const { data, error } = await supabase
      .from('users')
      .select('user_id, nama, email, role, no_hp, created_at')
      .eq('user_id', id)
      .single();

    if (!error && data) {
      const profile = data as UserProfile;
      set({ profile });
      return profile;
    }
    return get().profile;
  },

  signIn: async (email, password) => {
    set({ loading: true });
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

      if (error) {
        return { error: error.message === 'Invalid login credentials' ? 'Email atau kata sandi salah.' : error.message };
      }

      set({ session: data.session });
      const profile = await get().refreshProfile(data.user?.id);
      return { profile };
    } catch (err: any) {
      return { error: err?.message || 'Gagal terhubung ke server.' };
    } finally {
      set({ loading: false });
    }
  },

  signUpCustomer: async ({ nama, email, noHp, password }) => {
    set({ loading: true });
    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          data: {
            nama: nama.trim(),
            no_hp: noHp.trim(),
          },
        },
      });

      if (error) {
        return { error: error.message };
      }

      if (data.session) {
        set({ session: data.session });
        await get().refreshProfile(data.user?.id);
        return {};
      }

      return {
        error:
          'Akun berhasil dibuat! Jika konfirmasi email masih aktif di Supabase, silakan cek email atau matikan opsi Confirm Email di dashboard Supabase.',
      };
    } catch (err: any) {
      return { error: err?.message || 'Gagal mendaftar akun.' };
    } finally {
      set({ loading: false });
    }
  },

  signOut: async () => {
    set({ loading: true });
    try {
      await supabase.auth.signOut();
      set({ session: null, profile: null });
    } finally {
      set({ loading: false });
    }
  },
}));
