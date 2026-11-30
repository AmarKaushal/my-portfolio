# Amar Kaushal — Personal Portfolio

> **Executive obsidian slate + refined cobalt blue editorial aesthetic.**  
> Built from scratch with semantic HTML5, modern CSS3, and vanilla JavaScript.  
> Zero paid templates · Zero copied boilerplate.

---

## 🗂 File Structure

```
amar-portfolio/
├── index.html        ← Semantic HTML5 sections (Hero, Marquee, About, Skills, Projects, Contributions, Beyond Code, Contact)
├── style.css         ← Executive slate/cobalt system, letter-drop hero, scroll progress, parallax & glass navbar
├── script.js         ← Hero letter drop-and-land, studio cursor, scroll-reactive canvas, card spotlight/tilt, Copy Email
├── README.md         ← Project docs & deployment instructions
└── assets/
    └── avatar.png    ← Transparent cutout portrait used in the Hero section
```

---

## 🖼 Avatar Image

`index.html` renders `assets/avatar.png` directly in the Hero section as a borderless cutout over a soft studio cobalt radial aura with a bottom gradient fade (`mask-image`). To swap the image, replace `assets/avatar.png` with another transparent-background PNG.

---

## 📧 Updating Your Email

There are **two places** to swap your real email:

| File | Location | Placeholder |
|------|----------|-------------|
| `index.html` | `<button ... id="copyEmailBtn" data-email="...">` in the Contact section | `amarkaushal@example.com` |
| `script.js`  | `const CONTACT_EMAIL = '...'` at the top of the file | `amarkaushal@example.com` |

Replace both with your actual email before deploying.

---

## 🔗 Updating Profile Links

Search for `https://www.linkedin.com`, `https://leetcode.com`, and `https://www.geeksforgeeks.org` in `index.html` and replace them with your direct profile URLs.

---

## 🚀 Deploy to Vercel (Recommended — Free)

### Method A — Vercel CLI

```bash
# 1. Install Vercel CLI globally (once)
npm install -g vercel

# 2. Navigate into your project folder
cd /path/to/amar-portfolio

# 3. Deploy (choose "Other" / no framework)
vercel

# 4. Production deployment
vercel --prod
```

### Method B — Vercel Dashboard

1. Push your project to a **GitHub repository**.
2. Go to [vercel.com](https://vercel.com) → **New Project** → Import your repo.
3. Framework preset: **Other** (static HTML site).
4. Click **Deploy**.

---

## 🎨 Customising the Design

Design tokens live in **`:root`** inside `style.css`:

```css
:root {
  --bg:            #090b10;
  --accent:        #60a5fa;
  --accent-mid:    #3b82f6;
  --accent-low:    #1d4ed8;
  --font-display:  'Syne', sans-serif;
  --font-body:     'Plus Jakarta Sans', sans-serif;
  --font-mono:     'JetBrains Mono', monospace;
}
```

---

## 🧰 CDN Libraries Used

| Library | Purpose |
|---------|---------|
| [Remix Icon](https://remixicon.com) (4.3.0) | UI & social icons (`ri-*`) |
| [Google Fonts — Syne](https://fonts.google.com/specimen/Syne) | Display & hero typography |
| [Google Fonts — Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) | Body & UI typography |
| [Google Fonts — JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono) | Eyebrows, badges & code accents |

No npm install, no build step, and no bundler required.

---

## 🧪 Local Preview

```bash
cd amar-portfolio
python3 -m http.server 3800
# Open http://localhost:3800
```

> **Note:** Serving over `localhost` or HTTPS ensures `navigator.clipboard` works smoothly for the **Copy Email** button.

---

© 2026 Amar Kaushal • Built from scratch in Pune.
