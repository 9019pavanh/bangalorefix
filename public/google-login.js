/* Email or Google sign-in on the login page, plus install-as-app support. Runs after the app script. */
(function () {
  const $ = (i) => document.getElementById(i);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* install as app */
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
  let deferred = null;
  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferred = e; const b = $("installBtn"); if (b) b.hidden = false; });
  const ib = $("installBtn");
  if (ib) ib.onclick = async () => { if (!deferred) return; deferred.prompt(); await deferred.userChoice; deferred = null; ib.hidden = true; };

  const A = window.fbAuth, box = $("gBox");
  if (!A || !A.configured || !box) return;
  box.hidden = false;

  const ERR = { "auth/invalid-email": "That email address doesn't look right.", "auth/missing-password": "Please type a password.", "auth/weak-password": "Password must be at least 6 characters.", "auth/email-already-in-use": "This email already has an account. Tap Sign in instead.", "auth/invalid-credential": "Wrong email or password.", "auth/wrong-password": "Wrong email or password.", "auth/user-not-found": "No account with this email. Tap Create account.", "auth/too-many-requests": "Too many tries. Please wait a minute and try again." };
  const say = (e) => { $("lgErr").textContent = ERR[e.code] || ("Sign-in failed: " + (e.code || e.message || "error")); };
  function paint() {
    const u = A.state.user;
    box.style.flexWrap = "wrap";
    box.innerHTML = u
      ? `<span class="av">${esc((u.displayName || u.email || "?").slice(0, 1).toUpperCase())}</span><span style="flex:1"><b style="display:block">${esc(u.displayName || u.email || "Signed in")}</b><span class="note">${esc(u.email || "")}</span></span><button type="button" class="btn ghost sm" id="gOut" style="width:auto;min-height:40px;font-size:14px">Switch</button>`
      : `<div style="flex:1 1 100%"><b style="display:block">Sign in with your email</b><span class="note">New here? Type your email and a password, then tap Create account.</span></div>
         <input id="eMail" type="email" autocomplete="email" placeholder="Email address" style="flex:1 1 100%;min-height:44px;padding:0 12px;border:1px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink)">
         <input id="ePw" type="password" autocomplete="current-password" placeholder="Password (6+ characters)" style="flex:1 1 100%;min-height:44px;padding:0 12px;border:1px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink)">
         <button type="button" class="btn" id="eIn" style="flex:1 1 120px;min-height:44px;font-size:15px">Sign in</button>
         <button type="button" class="btn soft" id="eUp" style="flex:1 1 120px;min-height:44px;font-size:15px">Create account</button>
         <button type="button" class="link" id="eForgot" style="flex:1 1 100%;background:none;border:0;color:var(--acc);text-decoration:underline;cursor:pointer;padding:4px;font-size:14px">Forgot password?</button>
         <div style="flex:1 1 100%;text-align:center" class="note">or</div>
         <button type="button" class="btn ghost" id="gIn" style="flex:1 1 100%;min-height:44px;font-size:15px">Continue with Google</button>`;
    const em = () => ($("eMail")?.value || "").trim(), pw = () => $("ePw")?.value || "";
    if ($("eIn")) $("eIn").onclick = async () => { $("lgErr").textContent = ""; try { await A.emailIn(em(), pw()); } catch (e) { say(e); } };
    if ($("eUp")) $("eUp").onclick = async () => { $("lgErr").textContent = ""; try { await A.emailUp(em(), pw(), $("lgName").value.trim()); } catch (e) { say(e); } };
    if ($("eForgot")) $("eForgot").onclick = async () => { if (!em()) { $("lgErr").textContent = "Type your email first, then tap Forgot password."; return; } try { await A.emailReset(em()); $("lgErr").textContent = "A password reset link was sent to " + em() + "."; } catch (e) { say(e); } };
    if ($("ePw")) $("ePw").onkeydown = (e) => { if (e.key === "Enter") $("eIn").click(); };
    if ($("gIn")) $("gIn").onclick = async () => { $("lgErr").textContent = ""; try { await A.signIn(); } catch (e) { say(e); } };
    if ($("gOut")) $("gOut").onclick = () => A.signOut();
    if (u && !$("lgName").value) $("lgName").value = u.displayName || "";
  }
  box.innerHTML = '<span class="note">Connecting…</span>';
  A.ready.then(paint, () => { box.innerHTML = '<span class="no">Could not load sign-in. Check your internet and reload.</span>'; });

  /* citizens must be signed in before continuing */
  $("pCit").addEventListener("submit", (e) => {
    if (!A.state.user) { e.preventDefault(); e.stopImmediatePropagation(); $("lgErr").textContent = "Please sign in with your email first."; }
  }, true);
  /* Log out also signs out of Google */
  ["logout", "logout2"].forEach((id) => $(id) && $(id).addEventListener("click", () => A.signOut()));
})();
