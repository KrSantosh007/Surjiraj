# SurziRaj Marriage Lounge — Firebase + Netlify Live Deployment Guide

Ab aapka project **Firebase Firestore + Firebase Auth** se directly connected hai (`projectId: local-iridium-m1w5c`), isliye **Netlify par data permanently save rahega** (koi temporary `/tmp` server issue nahi hoga).

---

## Step 1: Firebase Console Setup (2 minutes)
Open: https://console.firebase.google.com/project/local-iridium-m1w5c

1. **Email/Password Login enable karein (Optional — Google Login already ON hai):**
   - Left menu → **Authentication → Sign-in method**
   - **Email/Password** par click karein → **Enable** ON karein → **Save**.
2. **Firebase Storage enable karein (Photo uploads ke liye):**
   - Left menu → **Build → Storage → Get Started**
   - Default rules accept karke create karein. *(Agar Storage skip karte hain to HTTPS Image URL paste karke bhi sab kuch chalega.)*
3. **Database Rules status check karein:**
   - Firestore Security Rules already deploy ho chuki hain (`firestore.rules`).
   - Database ID: `ai-studio-remixsurzirajmar-81bce43a-a37d-43c4-9b3a-e39a3ad84f04`.
   - **Note:** Broadly share karne se pehle `firestore.rules` ko Firebase Console me zaroor review kar lein.

---

## Step 2: Project ko GitHub par Push karein
1. AI Studio me **GitHub sync / Export** option se ya local `git push` se is project ko apne GitHub repository me push karein.
2. Confirm karein ki repo me yeh files maujood hain: `package.json`, `netlify.toml`, `firebase-applet-config.json`, `public/branding/surjiraj_logo_transparent.png`, aur `public/_redirects`.

---

## Step 3: Netlify par Site Deploy karein
1. https://app.netlify.com par login karein.
2. Click **Add new site → Import an existing project → GitHub**.
3. Apna SurziRaj repository select karein.
4. Netlify `netlify.toml` se settings automatically utha lega:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
5. Click **Deploy site**.
6. Deploy complete hone par aapko apna live URL milega (e.g. `https://surziraj-lawn.netlify.app`).

---

## Step 4: Live Netlify Domain ko Firebase Auth me Allowlist karein (VERY IMPORTANT!)
Bina is step ke Google Login / Password Reset live domain par `auth/unauthorized-domain` error dega.

1. Firebase Console → **Authentication → Settings → Authorized domains** me jayein.
2. Click **Add domain**.
3. Apna Netlify domain add karein (sirf domain, bina `https://` ke — jaise `surziraj-lawn.netlify.app` ya aapka custom domain).
4. **Save / Add** par click karein.

---

## Step 5: First-Time Admin Login & Initial Data Seed
1. Live site par `/admin` open karein (jaise `https://surziraj-lawn.netlify.app/admin`).
2. **Sign in with Google (Admin)** par click karein aur `coffeetree.in@gmail.com` se login karein.
3. Overview screen par **"Seed Initial Firestore Data"** button dikhega — us par ek baar click karein.
4. Aapke saare Venues, Services, Events, Gallery photos, Catering Vendors, aur Site Settings / Logo **permanently Firebase Firestore** me save ho jayenge!
