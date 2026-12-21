/* BangaloreFix ↔ Firebase adapter.
   The app was written against a small service API: use("db"), use("user"), use("assets").
   This file provides the same API on top of Firebase Auth, Firestore and (optionally) Storage,
   so the app code stays the same. Without a config it does nothing and the app runs offline. */
(function () {
  const cfg = window.FIREBASE_CONFIG;
  if (!cfg || !cfg.apiKey || /PASTE/.test(cfg.apiKey)) { window.fbAuth = { configured: false }; return; }

  const V = "10.12.2", B = "https://www.gstatic.com/firebasejs/" + V + "/";
  const st = { user: null, isAdmin: false };
  let resolveReady, rejectReady;
  const ready = new Promise((r, j) => { resolveReady = r; rejectReady = j; });
  ready.catch(() => {});

  window.fbAuth = {
    configured: true, state: st, ready,
    async signIn() {
      const m = await ready, p = new m.au.GoogleAuthProvider();
      p.setCustomParameters({ prompt: "select_account" });
      try { await m.au.signInWithPopup(m.auth, p); }
      catch (e) {
        if (/popup-blocked|operation-not-supported/.test(e.code || "")) await m.au.signInWithRedirect(m.auth, p);
        else if (!/popup-closed|cancelled-popup/.test(e.code || "")) throw e;
      }
    },
    async signOut() { const m = await ready; await m.au.signOut(m.auth); },
    /* email + password */
    async emailIn(email, pw) { const m = await ready; await m.au.signInWithEmailAndPassword(m.auth, email, pw); },
    async emailUp(email, pw, name) { const m = await ready; const c = await m.au.createUserWithEmailAndPassword(m.auth, email, pw); if (name) { try { await m.au.updateProfile(c.user, { displayName: name }); } catch (e) {} } },
    async emailReset(email) { const m = await ready; await m.au.sendPasswordResetEmail(m.auth, email); }
  };

  /* Defined at once, so the app knows a cloud backend exists; each call waits for Firebase. */
  window.claude = { use: async (name) => { try { const m = await ready; return m.svc[name] ?? null; } catch (e) { return null; } } };

  const setMe = (uid) => { try { const v = JSON.stringify(uid); if (localStorage.getItem("cf-me") !== v) { localStorage.setItem("cf-me", v); return true; } } catch (e) {} return false; };

  (async () => {
    const [app, au, fs, stg] = await Promise.all(
      ["firebase-app.js", "firebase-auth.js", "firebase-firestore.js", "firebase-storage.js"].map((f) => import(B + f)));
    const a = app.initializeApp(cfg), auth = au.getAuth(a), db = fs.getFirestore(a);
    let storage = null;
    if (window.ENABLE_VIDEO && cfg.storageBucket) { try { storage = stg.getStorage(a); } catch (e) {} }

    await new Promise((done) => {
      let first = true;
      au.onAuthStateChanged(auth, async (u) => {
        st.user = u; st.isAdmin = false;
        if (u) {
          try { const d = await fs.getDoc(fs.doc(db, "admins", (u.email || "").toLowerCase())); st.isAdmin = d.exists(); } catch (e) {}
          /* A citizen's reports belong to their Google account (uid), so "My reports" works on every phone. */
          if (setMe(u.uid)) { location.reload(); return; }
        }
        if (first) { first = false; done(); } else location.reload();
      });
    });

    const clean = (o) => JSON.parse(JSON.stringify(o)); /* Firestore rejects undefined values */
    const dbApi = {
      collection: (n) => ({ onSnapshot: (cb, err) => fs.onSnapshot(fs.collection(db, n), cb, err) }),
      doc: (p) => ({ set: (o) => fs.setDoc(fs.doc(db, p), clean(o)), delete: () => fs.deleteDoc(fs.doc(db, p)) })
    };
    const userApi = st.user ? {
      isOwner: async () => st.isAdmin,
      canEdit: async () => false,
      me: async () => ({ name: st.user.displayName || st.user.email || "Admin" })
    } : null;
    const assetsApi = storage && st.user ? {
      upload: async (f) => {
        const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
        const r = stg.ref(storage, "videos/" + st.user.uid + "/" + id);
        await stg.uploadBytes(r, f, { contentType: f.type });
        return { id, url: await stg.getDownloadURL(r), contentType: f.type, sizeBytes: f.size };
      }
    } : null;

    resolveReady({ au, auth, svc: { db: dbApi, user: userApi, assets: assetsApi, tts: null } });
  })().catch((e) => { console.error("Firebase failed to load", e); rejectReady(e); });
})();
