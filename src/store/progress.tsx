import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Session } from '@supabase/supabase-js';
import { supabase, supabaseConfigured } from '../lib/supabase';

export type Word = { id: string; word: string; meaning: string; language: string; createdAt: string };
type State = { world: string; language: string; voice: string; lessons: number; minutes: number; done: boolean; words: Word[]; writing: string; ready: boolean };
type API = State & {
  setWorld: (language: string, world: string, voice: string) => void;
  completeLesson: () => void; addWord: (word: string, meaning: string) => void;
  saveWriting: (v: string) => void; addMinutes: (n: number) => void; reset: () => void;
  session: Session | null; authBusy: boolean; syncBusy: boolean; authError: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, displayName: string) => Promise<boolean>;
  signOut: () => Promise<void>; syncNow: () => Promise<void>;
};
const initial: State = { world: 'The English Forest', language: 'English', voice: 'en-US', lessons: 0, minutes: 0, done: false, words: [], writing: '', ready: false };
const KEY = 'lingua-progress-v1';
const Ctx = createContext<API | null>(null);

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [s, setS] = useState(initial);
  const [session, setSession] = useState<Session | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [syncBusy, setSyncBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(KEY).then(v => {
      if (v) { try { setS({ ...initial, ...JSON.parse(v), ready: true }); } catch { setS({ ...initial, ready: true }); } }
      else setS({ ...initial, ready: true });
    }).catch(() => setS({ ...initial, ready: true }));
  }, []);
  useEffect(() => {
    if (s.ready) { const { ready, ...data } = s; AsyncStorage.setItem(KEY, JSON.stringify(data)).catch(() => {}); }
  }, [s]);
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => listener.subscription.unsubscribe();
  }, []);

  async function loadCloud(userId: string) {
    if (!supabase) return;
    const [profile, progress, words, notes] = await Promise.all([
      supabase.from('profiles').select('active_language,active_world').eq('id', userId).maybeSingle(),
      supabase.from('user_progress').select('lessons_completed,practice_minutes,completed_stations').eq('user_id', userId).maybeSingle(),
      supabase.from('vocabulary').select('id,word,meaning,language,created_at').eq('user_id', userId).order('created_at', { ascending: false }),
      supabase.from('writing_notes').select('content').eq('user_id', userId).maybeSingle(),
    ]);
    for (const result of [profile, progress, words, notes]) if (result.error) throw result.error;
    setS(local => ({ ...local,
      language: profile.data?.active_language ?? local.language,
      world: profile.data?.active_world ?? local.world,
      lessons: progress.data?.lessons_completed ?? local.lessons,
      minutes: progress.data?.practice_minutes ?? local.minutes,
      done: (progress.data?.completed_stations?.length ?? 0) > 0 || local.done,
      words: words.data?.map(w => ({ id: w.id, word: w.word, meaning: w.meaning, language: w.language, createdAt: w.created_at })) ?? local.words,
      writing: notes.data?.content ?? local.writing,
    }));
  }

  async function syncNow() {
    if (!supabase || !session?.user) throw new Error('Conecta Supabase e accede a tu cuenta antes de sincronizar.');
    setSyncBusy(true);
    try {
      const userId = session.user.id;
      const { error: profileError } = await supabase.from('profiles').upsert({ id: userId, active_language: s.language, active_world: s.world, updated_at: new Date().toISOString() });
      if (profileError) throw profileError;
      const { error: progressError } = await supabase.from('user_progress').upsert({ user_id: userId, lessons_completed: s.lessons, practice_minutes: s.minutes, completed_stations: s.done ? ['english-garden-01'] : [], updated_at: new Date().toISOString() });
      if (progressError) throw progressError;
            const syncWords = s.words.filter(w => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(w.id));
      if (syncWords.length) {
        const { error } = await supabase.from('vocabulary').upsert(syncWords.map(w => ({ id:w.id, user_id: userId, word: w.word, meaning: w.meaning, language: w.language })), {onConflict:'id'});
        if (error) throw error;
      }
      const { error: noteError } = await supabase.from('writing_notes').upsert({ user_id: userId, content: s.writing, language: s.language }, { onConflict: 'user_id' });
      if (noteError) throw noteError;
    } finally { setSyncBusy(false); }
  }

  useEffect(() => {
    if (session?.user && s.ready) loadCloud(session.user.id).catch(e => setAuthError(e.message ?? 'No se pudo cargar la información de la nube.'));
  }, [session?.user?.id, s.ready]);

  const api = useMemo<API>(() => ({ ...s,
    setWorld: (language, world, voice) => setS(x => ({ ...x, language, world, voice })),
    completeLesson: () => setS(x => x.done ? x : ({ ...x, done: true, lessons: x.lessons + 1, minutes: x.minutes + 5 })),
    addWord: (word, meaning) => setS(x => ({ ...x, words: [{ id: globalThis.crypto?.randomUUID?.() ?? 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const v=Math.floor(Math.random()*16);return (c==='x'?v:(v&3|8)).toString(16);}), word, meaning, language: x.language, createdAt: new Date().toISOString() }, ...x.words] })),
    saveWriting: writing => setS(x => ({ ...x, writing, minutes: x.minutes + 1 })),
    addMinutes: n => setS(x => ({ ...x, minutes: x.minutes + n })),
    reset: () => setS({ ...initial, ready: true }),
    session, authBusy, syncBusy, authError,
    signIn: async (email, password) => {
      if (!supabase) throw new Error('Supabase todavía no está configurado.');
      setAuthBusy(true); setAuthError(null);
      try { const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password }); if (error) throw error; }
      catch (e: any) { setAuthError(e.message); throw e; } finally { setAuthBusy(false); }
    },
    signUp: async (email, password, displayName) => {
      if (!supabase) throw new Error('Supabase todavía no está configurado.');
      setAuthBusy(true); setAuthError(null);
      try {
        const { data, error } = await supabase.auth.signUp({ email: email.trim(), password, options: { data: { display_name: displayName.trim() } } });
        if (error) throw error;
        if (data.user && data.session) {
          const { error: profileError } = await supabase.from('profiles').upsert({ id: data.user.id, display_name: displayName.trim(), active_language: s.language, active_world: s.world });
          if (profileError) throw profileError;
          return true;
        }
        return false;
      } catch (e: any) { setAuthError(e.message); throw e; } finally { setAuthBusy(false); }
    },
    signOut: async () => { if (!supabase) return; const { error } = await supabase.auth.signOut(); if (error) throw error; setSession(null); },
    syncNow,
  }), [s, session, authBusy, syncBusy, authError]);
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}
export function useProgress() { const v = useContext(Ctx); if (!v) throw new Error('useProgress must be inside ProgressProvider'); return v; }
