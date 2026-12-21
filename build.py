"""Builds public/index.html (the Firebase website) from the main app file src/index.html.
Run again after changing the app:  python build.py"""
import pathlib, re

here = pathlib.Path(__file__).parent
s = (here / "src" / "index.html").read_text(encoding="utf-8")


def rep(old, new, count=1):
    global s
    assert s.count(old) == count, (s.count(old), old[:70])
    s = s.replace(old, new)


# drop the claude.ai-only search tag and the claude.ai form-state helper script
s = re.sub(r'<meta name="claude:search"[^>]*>\r?\n', "", s, count=1)
s = re.sub(r'<script type="module">const h=self\.claude\?\.hot.*?</script>\r?\n', "", s, count=1, flags=re.S)

# install-as-app tags + Firebase adapter (must load before the app script)
rep("<title>BangaloreFix</title>",
    '<title>BangaloreFix</title>\n'
    '<meta name="description" content="Report and track civic issues in Bengaluru: potholes, garbage, streetlights, water leaks.">\n'
    '<meta name="theme-color" content="#00463c">\n'
    '<link rel="manifest" href="manifest.webmanifest">\n'
    '<link rel="icon" href="icons/icon-192.png">\n'
    '<link rel="apple-touch-icon" href="icons/icon-192.png">\n'
    '<meta name="apple-mobile-web-app-capable" content="yes">\n'
    '<meta name="mobile-web-app-capable" content="yes">\n'
    '<script src="firebase-config.js"></script>\n'
    '<script src="firebase-shim.js"></script>')

# Google sign-in box + install button on the login page
rep('<h2>Welcome</h2><p class="note" style="margin:0">Choose how you want to sign in.</p>',
    '<h2>Welcome</h2><p class="note" style="margin:0">Choose how you want to sign in.</p>'
    '<div class="acct" id="gBox" style="margin:14px 0 0;flex-wrap:wrap" hidden></div>'
    '<button type="button" class="btn soft" id="installBtn" style="margin-top:10px" hidden>Install BangaloreFix on this phone</button>')
rep("Admin access is tied to your claude.ai account: the app owner, plus people the owner adds as Editors from Share. There is no separate admin password that could leak.",
    "Admin access is tied to your Google account. Only emails the owner adds to the admins list in Firebase can open the console. There is no separate admin password that could leak.")
rep('"claude.ai account"', '"Google account"')
rep("Not an admin of BangaloreFix. Ask the owner to add you as an Editor.",
    "Not an admin. Sign in with Google above, then ask the owner to add your email to the admins list.")

# videos come from Firebase Storage URLs instead of /_blob/
rep('const vidUrl=v=>v&&/^[A-Za-z0-9_-]+$/.test(v.id||"")?"/_blob/"+v.id:"";',
    'const vidUrl=v=>v&&typeof v.url==="string"&&/^https:\\/\\/firebasestorage\\.googleapis\\.com\\//.test(v.url)?v.url:"";')
rep("rVid={id:r.id,type:r.contentType||f.type,size:r.sizeBytes||f.size}",
    "rVid={id:r.id,url:r.url,type:r.contentType||f.type,size:r.sizeBytes||f.size}")
rep("Video upload isn't available for your account here. Please add a photo instead.",
    "Video upload isn't switched on for this site yet. Please add a photo instead.")

rep(">No password needed. Your name appears on reports you file, unless you choose anonymous.<",
    ">Sign in with your email (or Google), then type the name to show on your reports. You can still report anonymously.<")

# wording and links
rep('"Live claude.ai cloud database"', '"Live Firebase Firestore database"')
rep('const APP_URL="https://claude.ai/artifact/6tabrQ99BSuGzRnRHV62dt"', 'const APP_URL=location.origin')
rep("Live: everyone with this link sees the same reports.", "Live: everyone in BangaloreFix sees the same reports.")

# Google login + service worker, after the app script
rep("</body>", '<script src="google-login.js"></script>\n</body>')

(here / "public" / "index.html").write_text(s, encoding="utf-8")
print("built public/index.html", len(s), "bytes")
