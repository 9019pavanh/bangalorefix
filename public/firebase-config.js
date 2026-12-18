/* Paste your Firebase web config here (Firebase console → Project settings → Your apps → Web app → Config).
   This block is not a password: Firebase web config is meant to be in website code. Security comes from firestore.rules. */
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyBW-j2ml52dsHTWQyE56Kj6TExGN4Ow49c",
  authDomain: "bangalorefix.firebaseapp.com",
  projectId: "bangalorefix",
  storageBucket: "bangalorefix.firebasestorage.app",
  messagingSenderId: "44283741029",
  appId: "1:44283741029:web:9bb24b1f0d176cfd59578c"
};

/* Video uploads use Firebase Storage, which needs the pay-as-you-go (Blaze) plan on new projects.
   Leave this false on the free plan: citizens can still attach photos. */
window.ENABLE_VIDEO = false;
