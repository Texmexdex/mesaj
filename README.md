# 🇭🇹 Mesaj — English Text Message Translator for Haitian Creole

A free, mobile-friendly Progressive Web App (PWA) that helps Haitian Creole speakers understand English text messages — including SMS shorthand like `lol`, `brb`, `np`, `wtf`, and 150+ more.

**Live demo:** `https://YOUR-USERNAME.github.io/mesaj`

---

## What it does

1. **Expands SMS shorthand** — detects abbreviations and replaces them with plain English (highlighted so you can see what changed)
2. **Translates to Haitian Creole** — sends the expanded text to the Helsinki-NLP translation model on Hugging Face
3. **Works as a phone app** — installable on Android (and iOS) home screen via PWA, no app store needed
4. **Shorthand reference** — searchable table of 150+ abbreviations built into the app

---

## Deploy to GitHub Pages (free)

### Step 1 — Fork or upload this repo

1. Go to [github.com](https://github.com) and create a new repository named `mesaj` (or any name you like)
2. Upload all the files from this folder to the repo

### Step 2 — Generate icons

1. Open `generate-icons.html` in your browser
2. Right-click the 192×192 canvas → **Save image as** → save to `icons/icon-192.png`
3. Right-click the 512×512 canvas → **Save image as** → save to `icons/icon-512.png`
4. Upload the `icons/` folder to your repo

### Step 3 — Enable GitHub Pages

1. In your repo, go to **Settings → Pages**
2. Under **Source**, select **Deploy from a branch**
3. Choose **main** branch, **/ (root)** folder
4. Click **Save**
5. Your app will be live at `https://YOUR-USERNAME.github.io/REPO-NAME` in ~1 minute

### Step 4 — Update the manifest (optional)

Edit `manifest.json` and change `"start_url": "/"` to match your GitHub Pages path if your repo is not at the root, e.g. `"/mesaj/"`.

---

## Install on Android (share with Chrislande)

1. Open the GitHub Pages URL in **Chrome** on Android
2. Tap the **⋮ menu** → **Add to Home screen**
3. Tap **Add** — it will appear on the home screen like a regular app

---

## How to use

1. Copy a text message
2. Paste it into the text box
3. Tap **Translate**
4. See the shorthand expanded (highlighted in red) and the full Haitian Creole translation
5. Tap **Kopye** to copy the translation

> **Tip:** Press **Ctrl+Enter** (or **Cmd+Enter** on Mac) to translate quickly.

---

## Translation model

Uses the [MyMemory Translation API](https://mymemory.translated.net) — **completely free, no API key required, works instantly from the browser**.

- No cold starts — translations are fast
- Free tier: 5,000 characters/day (more than enough for text messages)
- Requires internet connection for translation (shorthand lookup works offline)
- Language pair: `en|ht` (English → Haitian Creole)

---

## Tech stack

| Layer | Technology |
|-------|-----------|
| Frontend | Vanilla HTML, CSS, JavaScript |
| Hosting | GitHub Pages (free static hosting) |
| Translation | MyMemory API (free, no key, browser-native) |
| Shorthand | Client-side JS lookup table (150+ entries) |
| Offline | Service Worker + Cache API |
| Mobile | PWA with Web App Manifest |

---

## File structure

```
mesaj/
├── index.html          # App shell
├── style.css           # Dark theme, mobile-first styles
├── app.js              # UI logic
├── shorthand.js        # SMS shorthand lookup table + expander
├── translate.js        # Hugging Face API client
├── manifest.json       # PWA manifest
├── sw.js               # Service worker (offline caching)
├── generate-icons.html # Helper to generate PWA icons
├── icons/
│   ├── icon-192.png    # PWA icon (generate with generate-icons.html)
│   └── icon-512.png    # PWA icon (generate with generate-icons.html)
└── README.md
```

---

Made with ❤️ for Chrislande
