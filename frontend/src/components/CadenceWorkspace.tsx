"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import type { User } from "@supabase/supabase-js";
import {
  Column,
  INITIAL_COLUMNS,
} from "@/lib/kanban";
import {
  getSupabaseClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import { KanbanBoard } from "./KanbanBoard";

export function CadenceWorkspace() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [columns, setColumns] = useState<Column[] | null>(null);
  const [boardLoading, setBoardLoading] = useState(false);
  const [isSigningUp, setIsSigningUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const saveQueue = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setAuthLoading(false);
      return;
    }

    const supabase = getSupabaseClient();
    let active = true;

    supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (!active) return;
      if (sessionError) {
        setError(sessionError.message);
      } else {
        setUser(data.session?.user ?? null);
      }
      setAuthLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setColumns(null);
      setError("");
      setNotice("");
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!user) {
      setColumns(null);
      setBoardLoading(false);
      return;
    }

    const userId = user.id;
    let active = true;
    setBoardLoading(true);
    setError("");
    const supabase = getSupabaseClient();

    async function loadBoard() {
      const { data, error: loadError } = await supabase
        .from("boards")
        .select("columns")
        .eq("user_id", userId)
        .maybeSingle();

      if (!active) return;
      if (loadError) {
        setError(`Could not load your board: ${loadError.message}`);
        setBoardLoading(false);
        return;
      }

      if (data) {
        setColumns(data.columns as Column[]);
        setBoardLoading(false);
        return;
      }

      const { error: createError } = await supabase.from("boards").insert({
        user_id: userId,
        columns: INITIAL_COLUMNS,
      });

      if (!active) return;
      if (createError) {
        setError(`Could not create your board: ${createError.message}`);
        setBoardLoading(false);
        return;
      }

      setColumns(INITIAL_COLUMNS);
      setBoardLoading(false);
    }

    void loadBoard();

    return () => {
      active = false;
    };
  }, [user]);

  useEffect(() => {
    if (!user || !columns || boardLoading) return;

    const userId = user.id;
    const timer = window.setTimeout(() => {
      saveQueue.current = saveQueue.current
        .then(async () => {
          const { error: saveError } = await getSupabaseClient()
            .from("boards")
            .update({ columns })
            .eq("user_id", userId);

          if (saveError) {
            setError(`Could not save your board: ${saveError.message}`);
          } else {
            setError("");
          }
        })
        .catch((saveError: unknown) => {
          setError(
            `Could not save your board: ${
              saveError instanceof Error ? saveError.message : "Unknown error"
            }`
          );
        });
    }, 350);

    return () => window.clearTimeout(timer);
  }, [user, columns, boardLoading]);

  async function handleAuthSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    const supabase = getSupabaseClient();

    const { data, error: authError } = isSigningUp
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password });

    if (authError) {
      setError(authError.message);
      return;
    }

    if (isSigningUp && !data.session) {
      setNotice("Check your email to confirm your account, then sign in.");
    }
  }

  async function handleSignOut() {
    const { error: signOutError } = await getSupabaseClient().auth.signOut();
    if (signOutError) setError(`Could not sign out: ${signOutError.message}`);
  }

  if (!isSupabaseConfigured()) {
    return (
      <main className="mx-auto max-w-xl px-6 py-20">
        <h1 className="text-xl font-bold text-slate-900 dark:text-white">
          Supabase configuration required
        </h1>
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
          Set NEXT_PUBLIC_SUPABASE_URL and
          NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in frontend/.env.local, then
          restart the development server.
        </p>
      </main>
    );
  }

  if (authLoading) {
    return <p className="p-8 text-sm text-slate-600">Connecting to Supabase…</p>;
  }

  if (!user) {
    return (
      <main className="mx-auto max-w-md px-6 py-20">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-[#101729]">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            {isSigningUp ? "Create your account" : "Sign in to Cadence"}
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Your board is private to your account.
          </p>
          <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Email
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-[#161F33] dark:text-white"
              />
            </label>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Password
              <input
                type="password"
                required
                minLength={6}
                autoComplete={isSigningUp ? "new-password" : "current-password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-[#161F33] dark:text-white"
              />
            </label>
            <button
              type="submit"
              className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              {isSigningUp ? "Create account" : "Sign in"}
            </button>
          </form>
          <button
            type="button"
            onClick={() => {
              setIsSigningUp((value) => !value);
              setError("");
              setNotice("");
            }}
            className="mt-4 text-sm font-medium text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
          >
            {isSigningUp
              ? "Already have an account? Sign in"
              : "Need an account? Sign up"}
          </button>
          {notice && (
            <p role="status" className="mt-4 text-sm text-emerald-700">
              {notice}
            </p>
          )}
          {error && (
            <p role="alert" className="mt-4 text-sm text-rose-600">
              {error}
            </p>
          )}
        </div>
      </main>
    );
  }

  return (
    <>
      <div className="mx-auto flex max-w-[1600px] items-center justify-end gap-3 px-4 pt-4 sm:px-6 lg:px-8">
        <span className="truncate text-sm text-slate-600 dark:text-slate-400">
          {user.email}
        </span>
        <button
          type="button"
          onClick={handleSignOut}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#161F33] dark:text-slate-300"
        >
          Sign out
        </button>
      </div>
      {error && (
        <p role="alert" className="mx-auto mt-3 max-w-[1600px] px-6 text-sm text-rose-600">
          {error}
        </p>
      )}
      {boardLoading || !columns ? (
        <p className="p-8 text-sm text-slate-600 dark:text-slate-400">
          Loading your board…
        </p>
      ) : (
        <KanbanBoard columns={columns} onColumnsChange={setColumns} />
      )}
    </>
  );
}
