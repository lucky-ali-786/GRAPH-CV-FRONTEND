# Graph CV — Pixel Generate Button Prompt

Use this prompt in **Google AI Studio** with your imported **Graph CV** frontend repository. It implements an Aceternity-inspired **Pixel Prompt Button** (`PixelGenerateButton`) tailored to Graph CV's **Editorial Cobalt** frosted-glass design system, with dedicated animated SVG icons for **Roast**, **Enhancer**, and **ATS Evaluator**, while keeping all backend API calls untouched.

---

## Google AI Studio Prompt

> Copy everything below this line and paste it directly into Google AI Studio.

Create a reusable **Pixel Generate Button** (`src/components/ui/PixelGenerateButton.jsx`) inspired by the **Aceternity UI "Pixel Prompt Button"** interaction (tactile glossy pill/squircle button featuring a crisp animated pixel-matrix grid shimmer across its surface on hover and active generation), and replace the primary **Generate** action buttons across **Resume Roast**, **Resume Enhancer**, and **ATS Evaluator** in my **Graph CV** Vite React frontend.

### 1. Hard Constraints (Zero Backend or Design Regressions)

* **DO NOT** modify any backend API calls, endpoints, HTTP methods, Axios/Fetch clients, `VITE_*` env vars, `FormData` keys, headers, `withCredentials`, auth logic, polling/async job handlers, React Router paths, or state stores.
* Wire `<PixelGenerateButton onClick={existingHandler} />` (or `type="submit"`) directly into the existing generate/submit handlers already in the repo.
* Keep plain JavaScript (`.js` / `.jsx`) with ES Modules, Vite, Tailwind CSS v4, and Framer Motion (`framer-motion`). **DO NOT** convert files to TypeScript.
* Strictly follow our locked **Graph CV Design System**:
  * **Color:** Editorial Cobalt (`var(--brand-400)`, `var(--brand-500)`, `var(--brand-600)`, `var(--btn-accent-top)`, `var(--btn-accent-bottom)`, `var(--btn-accent-border)`, `var(--btn-accent-glow)`) across both `data-theme="dark"` and `data-theme="light"`. No rogue purple/indigo/neon green colors.
  * **Typography:** `Geist` (`font-sans`, `font-medium`, `text-[14.5px]`, `tracking-[-0.01em]`). Zero font inconsistency.
  * **Motion:** Respect `<MotionConfig reducedMotion="user">`. NEVER use `transition-all` (animate explicit properties only: `transform`, `opacity`, `box-shadow`, `border-color`).
  * **Zero UI Metadata:** No debug percentages, no token counts, no model names, no em-dashes in copy.

---

### 2. Custom Animated Mode Icons (Replace the Default Bolt Icon)

Do **NOT** use a generic lightning/bolt icon. Add three dedicated Framer Motion SVG icons to `src/components/icons/AnimatedIcons.jsx` (`24x24` viewBox, `strokeWidth={1.7}`, `stroke="currentColor"`, `fill="none"`, `strokeLinecap="round"`, `strokeLinejoin="round"`, accepting `size`, `className`, and `hovered` boolean prop):

1. **`AnimatedRoastIcon` (for Resume Roast):**
   * Crisp minimalist flame icon with an inner core tongue.
   * On `hovered={true}`: outer flame gently sways/flickers organically while the inner core pulses upward (`pathLength` + subtle scale/rotate spring).
2. **`AnimatedEnhancerIcon` (for Resume Enhancer — 3 Nodes + Final Judge):**
   * Crisp geometric 3-node diamond/sparkle convergence icon (3 tiny input dots/rays feeding into a central crisp 4-point star/judge node).
   * On `hovered={true}`: the 3 outer points pulse inward sequentially and the central judge star rotates/scales cleanly (`45deg` micro-glint).
3. **`AnimatedAtsIcon` (for ATS Evaluator):**
   * Crisp viewfinder/document-target icon with corner brackets and an inner check/scan bar.
   * On `hovered={true}`: corner brackets tighten inward slightly while a crisp horizontal scan line sweeps down and the inner checkmark draws (`pathLength: 0 -> 1`).

---

### 3. Component Specification (`src/components/ui/PixelGenerateButton.jsx`)

Build `<PixelGenerateButton />` with these exact props and interactive mechanics:

**Props:**
* `mode`: `"roast" | "enhancer" | "ats"` (automatically selects `AnimatedRoastIcon`, `AnimatedEnhancerIcon`, or `AnimatedAtsIcon`, and sensible default loading text).
* `label`: string (e.g., `"Generate Roast"`, `"Enhance Resume"`, `"Evaluate ATS"`).
* `loadingLabel`: optional string (defaults to `"Roasting resume..."`, `"Enhancing resume..."`, `"Evaluating ATS..."`).
* `isLoading = false`
* `disabled = false`
* `onClick`
* `type = "button"`
* `className = ""`

**Visual & Pixel-Matrix Mechanics:**
1. **Glossy Beveled Editorial Cobalt Shell (matching `<GlassButton variant="primary" />`):**
   * `relative overflow-hidden inline-flex items-center justify-center gap-2.5 rounded-[14px] px-6 h-12 select-none cursor-pointer`
   * Background: `linear-gradient(180deg, var(--btn-accent-top) 0%, var(--btn-accent-bottom) 100%)`
   * Border: `1px solid var(--btn-accent-border)`
   * Bevel & Elevation: `box-shadow: inset 0 1px 1px 0 rgba(255, 255, 255, 0.45), inset 0 -2px 4px 0 rgba(0, 0, 0, 0.22), 0 6px 18px -4px var(--btn-accent-glow), 0 1px 2px rgba(0, 0, 0, 0.2);`
   * Crisp pure white icon and label (`#FFFFFF`) on `relative z-10`.
   * Disabled state: `opacity-50 cursor-not-allowed`, pixel canvas pauses cleanly.

2. **Animated Pixel-Matrix Canvas Overlay (`absolute inset-0 pointer-events-none z-0`):**
   * Render a lightweight `<canvas>` (scaled cleanly by `window.devicePixelRatio`, cleaned up on unmount) divided into a fine crisp pixel grid (`4px` squares with `2px` gaps).
   * **Idle state:** Subtle, ultra-low-opacity ambient pixel grid (`rgba(255, 255, 255, 0.04)`) so the button looks refined and quiet at rest.
   * **Hover state:** Smoothly ignites a shimmering wave of crisp white/ice-cobalt pixels (`rgba(255, 255, 255, 0.18–0.42)` and `rgba(191, 219, 254, 0.35)`) radiating outward from the pointer's `(x, y)` coordinates or sweeping left-to-right across the button, fading smoothly back to idle on mouse leave.
   * **Click / Active Press:** Crisp tactile press (`transform: translateY(1px) scale(0.985)`) + brief bright pixel ripple burst from the click point.
   * **Loading (`isLoading={true}`):** Swaps the left icon to `<SheetLoader />`, updates text to `loadingLabel`, and runs a calm, continuous left-to-right pixel-matrix shimmer wave so the user feels active processing without jarring flashing.
   * **Reduced Motion:** If `prefers-reduced-motion: reduce` is enabled, skip the canvas animation loop and render a clean static subtle dot texture.

---

### 4. Repo-Wide Integration (All Generate Actions)

Scan `src/` and replace the primary generate/submit button in all three core flows with `<PixelGenerateButton />`:
1. **Resume Roast page/section:** `<PixelGenerateButton mode="roast" ... />` wired to the existing roast trigger & loading/disabled states.
2. **Resume Enhancer page/section (3-Node + Final Judge):** `<PixelGenerateButton mode="enhancer" ... />` wired to the existing enhancer trigger & loading/disabled states.
3. **ATS Evaluator page/section:** `<PixelGenerateButton mode="ats" ... />` wired to the existing ATS evaluation trigger & loading/disabled states.

Do **NOT** replace standard navigation buttons, auth buttons, LaTeX export buttons, or `<HoldToDeleteButton />`—keep `<PixelGenerateButton />` strictly reserved for AI generation actions so they feel special and unmistakable.

---

### 5. Verification Checklist

1. Confirm all three custom icons (`AnimatedRoastIcon`, `AnimatedEnhancerIcon`, `AnimatedAtsIcon`) animate their internal SVG paths on button hover (zero bolt icons remaining).
2. Confirm the pixel-matrix canvas cleans up `requestAnimationFrame` on unmount and respects `prefers-reduced-motion`.
3. Confirm visual harmony in BOTH Dark and Light glass themes with `Geist` font consistency and Editorial Cobalt color tokens.
4. Confirm ZERO backend/API files, endpoints, or payload contracts were modified.
5. Run `npm run build` and verify it passes with zero errors.