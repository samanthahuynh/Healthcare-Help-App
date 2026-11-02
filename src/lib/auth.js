// Sign-in with Google through Supabase Auth.
//
// Only the project URL and the *publishable* key are used here. Both are meant
// to be public (they ship in every Supabase web app); what a signed-in user can
// read is enforced by row level security on the server. The service role key
// must never appear in frontend code or in a VITE_* variable.
//
// Signing in only identifies the user and shows their name and photo. The
// notebook, visit prep and health history still live in this browser's
// localStorage (see docs/SUPABASE_PLAN.md for moving them to the database).

import { createClient } from "@supabase/supabase-js";
import { useSyncExternalStore } from "react";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || "https://fkrqlxerrxglyiwtfcnb.supabase.co";
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY || "sb_publishable_DNpWLOb4R5xAYRSM2J552g_c2u5ARlk";
const RETURN_KEY = "carebridge:return-to";

export const authConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);

export const supabase = authConfigured
  ? createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: {
        // PKCE returns "?code=…" instead of "#access_token=…", so it doesn't
        // collide with the app's hash routes.
        flowType: "pkce",
        detectSessionInUrl: true,
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;

let state = { status: authConfigured ? "loading" : "unavailable", user: null, error: null };
const listeners = new Set();
const set = (next) => {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
};

/** Name, photo and email from the Google profile Supabase keeps in user_metadata. */
export function profileOf(user) {
  if (!user) return null;
  const m = user.user_metadata || {};
  const name = m.full_name || m.name || m.preferred_username || user.email || "";
  const initials = name
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
  const avatar = typeof (m.avatar_url || m.picture) === "string" && /^https:\/\//.test(m.avatar_url || m.picture) ? m.avatar_url || m.picture : null;
  return { name, firstName: name.split(" ")[0], initials: initials || "·", avatar, email: user.email || "" };
}

/** Read an OAuth error Supabase put in the URL (e.g. the user cancelled at Google). */
function urlError() {
  const params = new URLSearchParams(window.location.search);
  const hash = new URLSearchParams(window.location.hash.replace(/^#\/?[^?]*\??/, ""));
  return params.get("error_description") || hash.get("error_description") || null;
}

/** Remove "?code=…" / "?error=…" from the address bar and go back to where sign-in started. */
function cleanUrl() {
  const p = new URLSearchParams(window.location.search);
  if (!p.has("code") && !p.has("error")) return;
  let back = "#/home";
  try {
    back = sessionStorage.getItem(RETURN_KEY) || back;
    sessionStorage.removeItem(RETURN_KEY);
  } catch {
    /* ignore */
  }
  window.history.replaceState(null, "", `${window.location.pathname}${back}`);
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}

export async function initAuth() {
  if (!supabase) return;
  const err = urlError();
  supabase.auth.onAuthStateChange((_event, session) => {
    set({ status: session ? "signedIn" : "signedOut", user: session?.user || null });
  });
  try {
    // Also finishes the Google redirect: getSession exchanges "?code=" for a session.
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    set({ status: data.session ? "signedIn" : "signedOut", user: data.session?.user || null, error: err });
  } catch (e) {
    set({ status: "signedOut", user: null, error: err || e.message });
  }
  cleanUrl();
}

export async function signInWithGoogle(returnTo = "#/home") {
  if (!supabase) throw new Error("Sign-in isn't set up for this site yet.");
  try {
    sessionStorage.setItem(RETURN_KEY, returnTo);
  } catch {
    /* ignore */
  }
  set({ error: null });
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${window.location.origin}${window.location.pathname}`,
      queryParams: { prompt: "select_account" },
    },
  });
  if (error) throw error;
}

export async function signOut() {
  if (!supabase) return;
  await supabase.auth.signOut();
  set({ status: "signedOut", user: null });
}

export function useAuth() {
  const s = useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => state,
  );
  return { ...s, profile: profileOf(s.user) };
}
