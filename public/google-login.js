/* Google sign-in on the login page, plus install-as-app support. Runs after the app script. */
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

  function paint() {
    const u = A.state.user;
    box.innerHTML = u
      ? `<span class="av">${esc((u.displayName || u.email || "?").slice(0, 1).toUpperCase())}</span><span style="flex:1"><b style="display:block">${esc(u.displayName || "Google user")}</b><span class="note">${esc(u.email || "")}</span></span><button type="button" class="btn ghost sm" id="gOut" style="width:auto;min-height:40px;font-size:14px">Switch</button>`
      : `<span style="flex:1 1 200px"><b style="display:block">Sign in first</b><span class="note">Use your Google account. It keeps your reports on every phone and stops fake reports.</span></span><button type="button" class="btn" id="gIn" style="width:auto;min-height:44px;font-size:15px">Continue with Google</button>`;
    if ($("gIn")) $("gIn").onclick = async () => { $("lgErr").textContent = ""; try { await A.signIn(); } catch (e) { $("lgErr").textContent = "Google sign-in failed: " + (e.code || e.message || "error"); } };
    if ($("gOut")) $("gOut").onclick = () => A.signOut();
    if (u && !$("lgName").value) $("lgName").value = u.displayName || "";
  }
  box.innerHTML = '<span class="note">Connecting…</span>';
  A.ready.then(paint, () => { box.innerHTML = '<span class="no">Could not load sign-in. Check your internet and reload.</span>'; });

  /* citizens must be signed in before continuing */
  $("pCit").addEventListener("submit", (e) => {
    if (!A.state.user) { e.preventDefault(); e.stopImmediatePropagation(); $("lgErr").textContent = "Please tap Continue with Google first."; }
  }, true);
  /* Log out also signs out of Google */
  ["logout", "logout2"].forEach((id) => $(id) && $(id).addEventListener("click", () => A.signOut()));
})();
