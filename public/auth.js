// Supabase login shared by every page.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "./config.js";

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

export async function currentUser() {
  const { data } = await supabase.auth.getSession();
  return data.session?.user || null;
}
export async function accessToken() {
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token || "";
}
export async function myRole() {
  const user = await currentUser();
  if (!user) return null;
  const { data } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  return data?.role || "user";
}

// Renders a small sign-in / sign-up form into `el`. Calls onChange after login/logout.
export function mountAuth(el, onChange) {
  async function render() {
    const user = await currentUser();
    if (user) {
      el.innerHTML = `<div class="authbar"><span>Signed in as <b></b></span><button type="button" class="ghost" id="signout">Sign out</button></div>`;
      el.querySelector("b").textContent = user.email;
      el.querySelector("#signout").onclick = async () => { await supabase.auth.signOut(); render(); onChange?.(); };
      return;
    }
    el.innerHTML = `
      <form class="authform" novalidate>
        <h2>Sign in</h2>
        <button type="button" class="google" id="google">Continue with Google</button>
        <p class="or">or with email</p>
        <label>Email <input type="email" name="email" autocomplete="email" required></label>
        <label>Password <input type="password" name="password" autocomplete="current-password" minlength="8" required></label>
        <div class="row">
          <button type="submit" name="mode" value="in">Sign in</button>
          <button type="submit" name="mode" value="up" class="ghost">Create account</button>
          <button type="button" class="link" id="forgot">Forgot password?</button>
        </div>
        <p class="msg" role="status" aria-live="polite"></p>
      </form>`;
    const f = el.querySelector("form");
    const msg = f.querySelector(".msg");
    f.querySelector("#google").onclick = async () => {
      const { error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.href } });
      if (error) msg.textContent = error.message;
    };
    f.querySelector("#forgot").onclick = async () => {
      const email = f.email.value.trim();
      if (!email) { msg.textContent = "Type your email first."; return; }
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: location.origin + "/agents.html" });
      msg.textContent = error ? error.message : "Check your email for a reset link.";
    };
    f.onsubmit = async (e) => {
      e.preventDefault();
      const mode = e.submitter?.value || "in";
      const email = f.email.value.trim(), password = f.password.value;
      if (!email || password.length < 8) { msg.textContent = "Enter an email and a password of at least 8 characters."; return; }
      msg.textContent = "Working…";
      const { error } = mode === "up"
        ? await supabase.auth.signUp({ email, password, options: { emailRedirectTo: location.href } })
        : await supabase.auth.signInWithPassword({ email, password });
      if (error) { msg.textContent = error.message; return; }
      if (mode === "up") { msg.textContent = "Account created. Check your email to confirm, then sign in."; return; }
      render(); onChange?.();
    };
  }
  supabase.auth.onAuthStateChange((evt) => { if (evt === "SIGNED_IN" || evt === "SIGNED_OUT") { render(); onChange?.(); } });
  render();
}
