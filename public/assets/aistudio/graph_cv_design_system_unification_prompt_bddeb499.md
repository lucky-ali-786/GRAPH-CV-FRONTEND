# Graph CV — Locked Design System & Unification Prompt

Locking **Graph CV** onto one signature brand color solves both visual drift and hierarchy immediately: **Editorial Cobalt (`#2563EB` core / `#3B82F6` luminous highlight)**. It matches the glossy beveled primary button style, refracts cleanly through both Dark Obsidian and Light Frosted Glass without looking like generic "AI purple" or neon hacker green, and leaves Emerald (`#10B981`), Amber (`#F59E0B`), and Crimson (`#EF4444`) strictly free for real evaluation statuses and the Hold-to-Delete button.

---

## Locked Design System (Single Source of Truth)

| Role | Dark Glass (`data-theme="dark"`) | Light Glass (`data-theme="light"`) | Usage Rule |
| :--- | :--- | :--- | :--- |
| **Brand Primary (Editorial Cobalt)** | `#3B82F6` (top) → `#2563EB` (base) | `#3B82F6` (top) → `#1D4ED8` (base) | Primary `<GlassButton/>`, Final Judge highlight, active tabs, focus rings, logo pulse, contact map pin |
| **Brand Soft Tint** | `rgba(59, 130, 246, 0.14)` | `rgba(37, 99, 235, 0.09)` | Active nav pills, icon tiles, selected upload dropzones, subtle glass glow |
| **Canvas & Neutral Surfaces** | `#07090D` canvas / `rgba(17, 20, 28, 0.58)` glass | `#F3F5F9` canvas / `rgba(255, 255, 255, 0.68)` glass | One neutral cool-slate family across the entire repo (zero mixing `zinc` and `gray`) |
| **Ink Hierarchy** | `#F8FAFC` primary / `#94A3B8` secondary / `#64748B` muted | `#0F172A` primary / `#475569` secondary / `#94A3B8` muted | Identical contrast across every page, modal, card, and input |
| **Semantic Status Only** | `#10B981` pass · `#F59E0B` gap · `#EF4444` delete/error | `#059669` pass · `#D97706` gap · `#DC2626` delete/error | Never used for branding, primary CTAs, or decorative accents |
| **Typography** | **Geist** (100% of UI) · **Geist Mono** (LaTeX & scores only) | **Geist** (100% of UI) · **Geist Mono** (LaTeX & scores only) | Forced across `html`, `body`, `button`, `input`, `textarea`, `select`, and placeholders |

---

## Google AI Studio Prompt

> Copy everything below this line and paste it directly into Google AI Studio alongside your imported **Graph CV** frontend repository.

---

Perform a complete, repository-wide **Color Consistency & Font Consistency Unification Pass** across my imported **Graph CV** Vite React frontend.

Right now, different pages and components have drifted into inconsistent fonts and mixed accent/neutral colors. Your job is to establish ONE strict **Design Token Single Source of Truth** in `src/index.css` and refactor EVERY file in `src/` so the entire application looks like one cohesive, studio-grade frosted-glass product.

### 1. Hard Constraints (Zero Functional or Backend Regressions)

- **DO NOT** modify any backend API calls, endpoints, HTTP methods, Axios/Fetch clients, `VITE_*` env vars, `FormData` keys, headers, `withCredentials`, auth flows, polling/async job handlers, React Router paths, or state stores.
- **DO NOT** remove or break existing features and custom UI we already built:
  - Animated `GraphCvLogo`
  - `PaperThemeTransition` (Dark/Light paper-sheet reveal)
  - `GlassButton` (glossy beveled buttons)
  - `HoldToDeleteButton` (crimson hold-to-confirm sweep)
  - `AnimatedIcons` (Framer Motion SVG path animations on hover)
  - `GraphCvLoaders` (`PipelineLoader` & `SheetLoader`)
  - Contact Us page (`luckyali7666@gmail.com`), Resume + JD image uploader, 3-Node + Final Judge enhancer, and LaTeX resume builder/exporter.
- Keep plain JavaScript (`.js` / `.jsx`) with ES Modules, Vite, and Tailwind CSS v4. **DO NOT** convert files to TypeScript.
- **ZERO UI metadata** (no version badges, no debug percentages, no raw node IDs, no stack labels like Redis/BullMQ/LangGraph in UI copy, no em-dashes, no `transition-all`).

### 2. Lock One Particular Brand Color: "Editorial Cobalt"

Define ALL colors centrally as CSS custom properties in `src/index.css` under `:root` / `[data-theme="dark"]` and `[data-theme="light"]`, and map them in Tailwind v4 `@theme` so NO component hardcodes rogue hex codes or competing Tailwind color families.

Define these exact tokens in `src/index.css`:

```css
:root,
[data-theme="dark"] {
  /* Signature Brand Color — Editorial Cobalt */
  --brand-400: #60A5FA;
  --brand-500: #3B82F6;
  --brand-600: #2563EB;
  --brand-700: #1D4ED8;
  --brand-soft: rgba(59, 130, 246, 0.14);
  --brand-border: rgba(96, 165, 250, 0.34);
  --brand-glow: rgba(37, 99, 235, 0.36);

  /* Primary Glossy Beveled Button */
  --btn-accent-top: #4B8BFF;
  --btn-accent-bottom: #2563EB;
  --btn-accent-border: #1D4ED8;
  --btn-accent-glow: rgba(37, 99, 235, 0.40);

  /* Unified Neutral Cool-Slate Glass Surfaces */
  --bg-canvas: #07090D;
  --bg-glass: rgba(17, 20, 28, 0.58);
  --bg-glass-elevated: rgba(20, 24, 34, 0.74);
  --bg-glass-input: rgba(255, 255, 255, 0.045);
  --border-glass: rgba(255, 255, 255, 0.10);
  --border-glass-hover: rgba(255, 255, 255, 0.18);
  --specular-top: rgba(255, 255, 255, 0.12);

  /* Unified Ink Scale */
  --text-primary: #F8FAFC;
  --text-secondary: #94A3B8;
  --text-muted: #64748B;

  /* Strictly Semantic Status Colors (NEVER used for general branding) */
  --status-success: #10B981;
  --status-success-soft: rgba(16, 185, 129, 0.12);
  --status-warning: #F59E0B;
  --status-warning-soft: rgba(245, 158, 11, 0.12);
  --status-danger: #EF4444;
  --status-danger-soft: rgba(239, 68, 68, 0.12);
}

[data-theme="light"] {
  /* Signature Brand Color — Editorial Cobalt */
  --brand-400: #3B82F6;
  --brand-500: #2563EB;
  --brand-600: #1D4ED8;
  --brand-700: #1E40AF;
  --brand-soft: rgba(37, 99, 235, 0.09);
  --brand-border: rgba(37, 99, 235, 0.28);
  --brand-glow: rgba(37, 99, 235, 0.24);

  /* Primary Glossy Beveled Button */
  --btn-accent-top: #4B8BFF;
  --btn-accent-bottom: #2563EB;
  --btn-accent-border: #1D4ED8;
  --btn-accent-glow: rgba(37, 99, 235, 0.30);

  /* Unified Neutral Cool-Slate Glass Surfaces */
  --bg-canvas: #F3F5F9;
  --bg-glass: rgba(255, 255, 255, 0.68);
  --bg-glass-elevated: rgba(255, 255, 255, 0.82);
  --bg-glass-input: rgba(15, 23, 42, 0.035);
  --border-glass: rgba(15, 23, 42, 0.09);
  --border-glass-hover: rgba(15, 23, 42, 0.18);
  --specular-top: rgba(255, 255, 255, 0.92);

  /* Unified Ink Scale */
  --text-primary: #0F172A;
  --text-secondary: #475569;
  --text-muted: #94A3B8;

  /* Strictly Semantic Status Colors */
  --status-success: #059669;
  --status-success-soft: rgba(5, 150, 105, 0.10);
  --status-warning: #D97706;
  --status-warning-soft: rgba(217, 119, 6, 0.10);
  --status-danger: #DC2626;
  --status-danger-soft: rgba(220, 38, 38, 0.10);
}
```

### 3. Repo-Wide Color Consistency Sweep (Zero Rogue Colors)

Scan EVERY `.jsx`, `.js`, and `.css` file in `src/` and enforce these exact mappings:

1. **Eliminate ALL off-brand color families:**
   - Remove EVERY occurrence of `purple-*`, `violet-*`, `indigo-*`, `fuchsia-*`, `pink-*`, `cyan-*`, `teal-*`, and decorative `emerald-*` / `green-*` used for branding, buttons, borders, links, or icons.
   - Replace them with our unified Editorial Cobalt tokens (`var(--brand-500)`, `var(--brand-soft)`, `var(--brand-border)`).
2. **Eliminate neutral surface/text clashes:**
   - Stop mixing `zinc-*`, `neutral-*`, `stone-*`, `gray-*`, and hardcoded `#101113` / `#08090A` / `#18181B` across different pages.
   - Route ALL card backgrounds, navbar, footer, modals, dropdowns, inputs, and text colors through `.glass-surface`, `.glass-elevated`, `.glass-input`, and `var(--text-primary)` / `var(--text-secondary)` / `var(--text-muted)` so Dark and Light themes stay 100% uniform everywhere.
3. **Sync Every Custom Component to Editorial Cobalt:**
   - **`GraphCvLogo.jsx`:** Sheet perimeter in `currentColor`, Final Judge node and travelling hover pulse stroke in `var(--brand-500)`.
   - **`GlassButton.jsx`:** Primary variant uses `--btn-accent-top` -> `--btn-accent-bottom` (Editorial Cobalt glossy beveled pill); secondary uses unified frosted glass; focus rings use `var(--brand-500)`.
   - **`HoldToDeleteButton.jsx`:** Strictly uses `--status-danger` crimson (the ONLY red button treatment in the app).
   - **`PipelineLoader` & `SheetLoader`:** Scanline beam and Final Judge highlight in `var(--brand-500)`; sheet strokes in `currentColor`.
   - **Ambient Glass Backdrop:** Subtle low-opacity cobalt/slate atmospheric washes (`rgba(37, 99, 235, 0.12)` dark / `rgba(59, 130, 246, 0.10)` light) — zero purple or green background blobs.
   - **Bento Grid & Enhancer Pipeline:** Active segmented tab pills, scanline hover beams, dropzone drag-active borders, and the Final Judge card highlight all use Editorial Cobalt; matched skills/pass scores use `--status-success`; missing skills/warnings use `--status-warning`.
   - **Contact Us Page:** Top mail icon badge, dotted map pulsing pin, active input focus rings, and Send Message `<GlassButton variant="primary"/>` all use Editorial Cobalt.
   - **LaTeX Editor:** Primary Export button, active toolbar states, and focus rings use Editorial Cobalt; keep the code editor pane and rendered resume sheet clean and high-contrast inside frosted glass chrome.

### 4. Strict 100% Font Consistency Lock (Zero Font Drift)

Audit `index.html`, all CSS files, and EVERY component in `src/` to eliminate all font inconsistency:

1. **Single Font Import in `index.html`:**
   - Delete ALL other Google Fonts links (`Inter`, `DM Sans`, `Instrument Sans`, `Plus Jakarta Sans`, `Poppins`, `Roboto`, `Space Grotesk`, `Fira Code`, `JetBrains Mono`, etc.) and any CSS `@import url(...)` font rules.
   - Keep ONLY:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Geist+Mono:wght@400;500&display=swap" rel="stylesheet">
```

2. **Global Base Lock in `src/index.css`:**
   - Configure Tailwind v4 `@theme`:
     - `--font-sans: "Geist", -apple-system, BlinkMacSystemFont, sans-serif;`
     - `--font-mono: "Geist Mono", ui-monospace, SFMono-Regular, monospace;`
   - Force explicit inheritance across all native browser elements (fixing the #1 cause of font inconsistency in forms, buttons, and modals):

```css
html, body, button, input, textarea, select, option {
  font-family: var(--font-sans);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

::placeholder {
  font-family: var(--font-sans);
}

code, pre, .latex-code {
  font-family: var(--font-mono);
}
```

3. **Purge Every Stray Font Class & Inline Style Across `src/`:**
   - Search and remove ALL inline `style={{ fontFamily: ... }}`, `font-serif`, and arbitrary font classes (`font-[...]`).
   - Remove `font-mono` from ANY heading, subtitle, badge, navbar item, button, form label, card title, or helper text.
   - Allow `font-mono tabular-nums` ONLY on: (a) LaTeX source code inside the editor/preview snippet, and (b) numeric evaluation scores/percentages.

4. **Standardize One Shared Type Scale Across Every Page:**
   - **Page Hero H1:** `text-4xl sm:text-5xl font-semibold tracking-[-0.03em] leading-[1.08]`
   - **Inner Page H1 (Contact, Enhancer, Auth, Editor):** `text-2xl sm:text-3xl font-semibold tracking-[-0.025em] leading-[1.15]`
   - **Section H2:** `text-xl sm:text-2xl font-semibold tracking-[-0.02em] leading-[1.2]`
   - **Card / Tile Title (H3):** `text-base font-medium tracking-[-0.015em] leading-[1.35]`
   - **Body Copy:** `text-[15px] font-normal leading-[1.6]`
   - **Labels & Captions:** `text-sm font-medium` (labels) / `text-xs font-normal` (helper text)
   - **Buttons:** `text-[14px] font-medium tracking-[-0.01em]`

### 5. Mandatory Audit & Verification Report

Execute in this exact order:

1. Audit the repo and list every rogue color class, hardcoded hex, competing font import, and stray `font-mono` / `font-serif` usage you found.
2. Update `index.html` and `src/index.css` first with the single Geist + Geist Mono import and the complete Editorial Cobalt + Frosted Glass CSS variable token system.
3. Sweep and update ALL components and pages (`GraphCvLogo`, `PaperThemeTransition`, `GlassButton`, `HoldToDeleteButton`, `AnimatedIcons`, `GraphCvLoaders`, Navbar, Footer, Landing/Bento, Auth, Resume+JD Upload, Enhancer/Results, LaTeX Editor, Contact).
4. Run final checks:
   - Search `src/` to confirm ZERO `purple-`, `violet-`, `indigo-`, `pink-`, `cyan-`, `teal-`, `font-serif`, inline `fontFamily`, or `transition-all` remain.
   - Confirm ZERO backend/API files, endpoints, or payloads were touched.
   - Run `npm run build` and confirm it passes with zero errors.

---

> **Tip:** If you ever want to shift the entire app to a different signature color later (for example, warm amber or slate-emerald), because every component now points strictly to `--brand-*` and `--btn-accent-*` in `src/index.css`, you will only have to swap those 8 lines in one file.