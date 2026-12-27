# Graph CV v2 — Frontend Implementation Prompt (React + Vite)

You are upgrading my existing **Graph CV** React (Vite) frontend to connect seamlessly with the **Graph CV v2** production backend (Extract-Once Vision, Deterministic Metrics, SSRF-Safe Proof Auditing, Zero-Hallucination JD Tailoring + LaTeX, Version Lineage Comparator, Interview Defense Brief + Grounded Outreach, Live SSE Streaming, and Read-Only Mentor Share Links).

Execute strictly in **sequential phases** with zero visual or functional regressions to authentication, routing, or legacy v1 history rendering.

---

## 0. Global Hard Constraints (Do Not Violate)

1. **Inspect Existing Codebase First:** Before creating or editing any files, inspect my router (`App.jsx` / `main.jsx`), Axios/fetch API client (extract the exact API base URL prefix and credential config), Auth context/Redux store, Navbar/Sidebar, existing Evaluate/Enhance/Roast pages, History pages, and theme tokens (`index.css`, `tailwind.config.*`).
2. **100% Design & Typography Parity:** Strictly inherit Graph CV's existing dark/light surface hierarchy, hairline borders, primary brand accent, and semantic status colors (emerald for verified/gain, amber for warning/reframeable, coral-red for critical/regression). Use **Geist** (UI/headings) and **Geist Mono** (`font-mono tabular-nums` for all scores, percentages, deltas, latency timings, and badges). Do NOT introduce rainbow gradients, neon glows, heavy drop shadows, or emojis anywhere in headings, labels, or buttons.
3. **Plain JavaScript (ES Modules) & Zero Comments:** Keep all files as `.js` / `.jsx`. Leave **ZERO developer comments** (`//`, `/* */`, `{/* */}`) in any created or modified file.
4. **Animation & Layout Discipline:** Never use `transition-all`. Use targeted transitions (`transition-colors`, `transition-opacity`, `transition-transform`). Prevent layout shift across all interactive panels and progress bars.
5. **100% Legacy Backward Compatibility:** Existing v1 MongoDB records may only contain legacy `result` keys (`roast`, `overall_score`, `final_fit`, `critical_flags`, `executive_summary`, `experience_upgrades`, `project_upgrades`, `achievement_upgrades`, `general_ats_advice`). Every upgraded view MUST safely guard optional v2 fields so old history records render cleanly with zero runtime errors.

---

## 1. Phase 1: API Service Layer & Real-Time SSE Infrastructure

### 1.1 Extend API Client (`src/services/graphcvApi.js` or existing API module)
Preserve all existing endpoints and add clean wrappers matching the existing base URL and `withCredentials: true`:
- `triggerEvaluation(payload)` -> `POST /evaluate` (supports `resumeImage` file OR `resumeImageUrl`, `jdImage` file OR `jdText`, optional `trackName`)
- `triggerEnhancement(payload)` -> `POST /enhance` (supports `resumeImage` file OR `resumeImageUrl`, optional `jdText`, `targetRole`, `trackName`)
- `triggerProofAudit(payload)` -> `POST /audit-proof` (supports `resumeImage` file OR `resumeImageUrl`, optional `trackName`)
- `triggerInterviewBrief(payload)` -> `POST /interview-brief` (supports `resumeImage` file OR `resumeImageUrl`, optional `jdImage` OR `jdText`, `targetRole`)
- `triggerVersionCompare(payload)` -> `POST /compare` (supports `resumeImageA` + `resumeImageB` files OR two Vault URLs, optional `jdText`, `targetRole`)
- `triggerCritique(payload)` -> `POST /upload` (supports `resume` file OR `resumeImageUrl`)
- `getJobById(jobId)` -> `GET /jobs/:jobId`
- `getJobStreamUrl(jobId)` -> returns full URL for `GET /jobs/:jobId/stream`
- `toggleJobShareLink(jobId)` -> `POST /jobs/:jobId/share`
- `getSharedJobReport(token)` -> `GET /share/:token` (public, no auth required)
- `addMentorNote(token, { authorName, section, note })` -> `POST /share/:token/notes` (public)
- `getUnifiedHistory({ type, status, page, limit })` -> `GET /history/all`
- `getProofAuditHistory()` -> `GET /history/proof-audits`
- `getInterviewBriefHistory()` -> `GET /history/interview-briefs`
- `getComparisonHistory()` -> `GET /history/comparisons`
- `getAnalyticsSummary()` -> `GET /analytics/summary`
- `getMyResumes()` -> `GET /myresumes`

Whenever a job trigger response returns `remainingCredits`, sync it immediately into global user state.

### 1.2 Live SSE Hook (`src/hooks/useJobStream.js`)
Build `useJobStream(jobId, { onComplete, onFail })`:
- Opens `new EventSource(getJobStreamUrl(jobId), { withCredentials: true })` whenever `jobId` is non-null.
- Handles initial `snapshot` and incremental node events, exposing `{ status, nodeProgress, metrics, result, inputMeta, error, isStreaming }`.
- **Automatic Polling Fallback:** If `EventSource` errors or disconnects before reaching `COMPLETED` or `FAILED`, close it cleanly and poll `GET /jobs/:jobId` every 3 seconds until terminal state.
- Clean up `EventSource` and timers on unmount or `jobId` change.

---

## 2. Phase 2: Shared Production UI Components (`src/components/shared/`)

Build 5 reusable components styled strictly with Graph CV's design tokens:

1. **`<ResumeSourcePicker />`**
   - 2-tab segmented toggle: `Upload New Image` | `Select from Vault`.
   - `Upload New Image`: Clean drag-and-drop image zone (`JPEG`, `PNG`, `WebP`) with instant preview thumbnail, dimensions/size indicator, and optional `Track Name` input (e.g., `"SDE Intern Resume"`) for Version Lineage.
   - `Select from Vault`: Fetches `/myresumes` and renders a compact selectable grid of previously uploaded resume thumbnails for 1-click reuse without re-uploading.
   - Accepts `label` prop (e.g., `"Resume Image"`, `"Version A (Previous)"`, `"Version B (Updated)"`).

2. **`<LiveAgentPipeline />`**
   - Replaces plain loading spinners while a job is `WAITING` or `ACTIVE`.
   - Renders each item in `nodeProgress` as a connected pipeline step with:
     - Status indicator (`pending`: muted dot, `running`: subtle pulsing accent ring, `done`: emerald check, `error`: coral-red alert)
     - Node label (e.g., `Blueprint Extractor`, `Deterministic Metrics`, `Layout Risk Auditor`, `Evidence & Depth Critic`, `Final Synthesis`)
     - Monospace model pill (`qwen3.5-397b`, `deepseek-v4.1-flash-1017`, `glm-5.2`, or `Deterministic JS`) and `durationMs` (`1.2s`).
   - Displays a compact completion bar (`totalDurationMs`, `totalTokens`) once finished.

3. **`<JobErrorRefundNotice />`**
   - Displays a clear error alert when `status === "FAILED"`.
   - Shows a crisp emerald-tinted badge (`Credit automatically refunded`) whenever `inputMeta?.creditRefunded` is true, plus a `Retry` action.

4. **`<ShareReportButton jobId={jobId} initialShareEnabled={...} initialShareToken={...} />`**
   - Calls `POST /jobs/:jobId/share` to enable/disable a Read-Only Mentor Share Link.
   - Displays a compact popover/inline bar with the public `/share/:token` URL, a 1-click `Copy Share Link` button, and a `Disable Link` toggle.

5. **`<ExportReportButton job={job} />`**
   - Generates a clean, printable/downloadable Markdown (`.md`) summary of the active report (ATS scorecard, bullet diffs, LaTeX snippets, or interview defense brief) or triggers a clean print stylesheet (`window.print()`) with zero external PDF dependencies.

---

## 3. Phase 3: Build the New Production Workspaces

### 3.1 Live Link, GitHub & Claim Proof Auditor (`/audit-proof`)
Create `src/pages/ProofAuditorPage.jsx`:
- **Input Panel:** `<ResumeSourcePicker />` + primary CTA `Run Proof Audit` (helper text: `Verifies live URLs, GitHub stack alignment, and public claims`).
- **Live State:** `<LiveAgentPipeline />` tracking `Blueprint Extractor` -> `Deterministic Link Check` -> `Public Claim Verifier`.
- **Report View:**
  - Top header with `credibility_score` (`0-100` monospace meter), `overall_status` pill, `<ShareReportButton />`, and `<ExportReportButton />`.
  - **Section A: Live URL Reachability Table (`link_checks`):** Lists every URL found on the resume with HTTP status pill (`200 OK` in emerald, `404` / `Timeout` in coral-red), `latencyMs`, and clickable link (`target="_blank" rel="noopener noreferrer"`).
  - **Section B: GitHub Repository Audits (`github_audits`):** Compact cards showing repo name, existence status, detected languages vs. claimed stack match badge, README presence, and last commit recency.
  - **Section C: Public Claims & Certifications (`public_claims`):** Filterable cards (`All` | `Verified` | `Mismatch` | `Unverifiable`) with evidence summary, clickable web citations, and `Recruiter Fix` callout.
- **History Drawer/List:** Loads past runs from `/history/proof-audits`.

### 3.2 Resume Version Lineage & Comparator (`/compare`)
Create `src/pages/VersionComparePage.jsx`:
- **Input Panel:**
  - 2-column side-by-side picker: `<ResumeSourcePicker label="Version A (Previous)" />` and `<ResumeSourcePicker label="Version B (Updated)" />`.
  - Optional `Target Role` input and `Paste JD Text` textarea.
  - Primary CTA: `Compare Versions A vs B` (disabled until both A and B are selected).
- **Live State:** `<LiveAgentPipeline />` tracking `Deterministic Diff` -> `Deep Diff Analyst` -> `Verdict Synthesizer`.
- **Comparison Report View:**
  - **Winner Summary Banner:** `winner` badge (`Version B Wins` / `Version A Wins` / `Tie`), side-by-side monospace scores (`71 -> 86`), signed `score_delta` pill (`+15 pts` emerald or `-4 pts` coral-red), `<ShareReportButton />`, and `summary`.
  - **Deterministic Deltas Strip (`deterministic_deltas`):** Crisp metric cards showing `Quantified Bullets` (`35% -> 72%`), `Avg Words/Bullet`, `Skills Added` (emerald chips), and `Skills Dropped` (amber/coral chips).
  - **4-Dimension Delta Bars (`dimension_deltas`):** Paired horizontal bars (`A` muted baseline vs `B` accent fill) for `ATS`, `Impact`, `Clarity`, and `Depth`.
  - **Improvements vs. Regressions (2-Column Grid):** Left lists `improvements` with emerald checks; right lists `regressions` (good signals accidentally lost in Version B) with amber/coral alerts.
- **History List:** Loads past runs from `/history/comparisons`.

### 3.3 Interview Defense Brief & Grounded Outreach (`/interview-brief`)
Create `src/pages/InterviewBriefPage.jsx`:
- **Input Panel:**
  - `<ResumeSourcePicker />`
  - Optional `Target Role` input + optional JD toggle (`No JD` | `Paste JD Text` | `Upload JD Image`).
  - Primary CTA: `Generate Interview Brief & Outreach`.
- **Live State:** `<LiveAgentPipeline />` tracking `Blueprint Extractor` -> `Bar Raiser Brief` -> `Grounded Outreach`.
- **Report View (2 Clean Tabs):**
  - **Tab 1: Technical Cross-Examination (`questions`):**
    - Top bar with `target_role`, `weakest_defensible_areas` amber pills, local `X / N Drilled` progress bar, and `Expand All / Collapse All`.
    - Interactive Question Cards: Question number (`01`), `topic` badge, recessed `Anchored to:` quote from the resume, the technical `question`, and a `Mark Drilled` toggle.
    - **Hidden-by-Default Reveal (`Reveal Strong-Hire Rubric & Red Flags`):** Expands cleanly to show `what_interviewer_tests`, `strong_hire_rubric` (emerald checklist), `red_flag_answers` (coral-red warnings), and `follow_up_drill` (recessed follow-up box).
  - **Tab 2: Grounded Outreach (`cold_email` & `referral_dm`):**
    - Two clean, editable/copyable cards (`Recruiter Cold Email` with Subject + Body, and `Referral DM`) with word-count badges and 1-click `Copy` buttons.
- **History List:** Loads past runs from `/history/interview-briefs`.

### 3.4 Public Read-Only Mentor Share Page (`/share/:token`)
Create `src/pages/SharedReportPage.jsx` (accessible without logging in):
- Fetches `GET /share/:token`.
- Displays a clean read-only banner (`Shared Graph CV Audit · Read-Only`), the resume image alongside the sanitized scorecard/diffs/proof results (never exposing user email or credits).
- **Mentor Notes Panel:** Displays existing `mentorNotes` grouped or tagged by `section`, plus a compact form (`Your Name`, `Section` dropdown, `Note` textarea) calling `POST /share/:token/notes` and appending the new note immediately.

---

## 4. Phase 4: Upgrade Existing Workspaces (100% Backward Compatible)

### 4.1 Upgrade ATS Scorecard & Layout Audit (`/evaluate`)
- Replace single upload with `<ResumeSourcePicker />` and add a 2-tab JD input (`Upload JD Image` | `Paste JD Text`).
- Wire `<LiveAgentPipeline />` via `useJobStream`.
- Upgrade the Scorecard Output (guarding all v2 fields so v1 records still render):
  - Top bar with `overall_score`, `final_fit`, `executive_summary`, `<ShareReportButton />`, and `<ExportReportButton />`.
  - **Deterministic Metrics Strip** (when `deterministic_metrics` exists): 4 compact monospace tiles (`Quantified Bullets %`, `Avg Words / Bullet`, `Repeated Verbs`, `Buzzwords Flagged`).
  - **4-Dimension Breakdown** (when `dimensions` exists): `ATS Compliance`, `Evidence Density`, `Technical Depth`, `Visual Layout`.
  - **Human Image vs. Linear ATS Parse Preview Toggle** (when `linear_ats_preview` exists): Clean 2-tab or split view letting the candidate compare their visual resume image against the raw linear text an ATS parser reads, alongside `layout_risks`.
  - Categorized skill chips (`verified_skills`, `missing_mandatory_skills`) and numbered `priority_action_plan`.

### 4.2 Upgrade JD Tailoring & Overleaf LaTeX Patch (`/enhance`)
- Replace upload with `<ResumeSourcePicker />` and add optional `Target Role` + `Paste JD Text` tailoring inputs.
- Wire `<LiveAgentPipeline />` via `useJobStream`.
- Upgrade Output View into 3 clean tabs (falling back cleanly to Section Upgrades for legacy v1 records):
  - **Tab 1: Before / After Diffs** (`bullet_diffs`): Struck-through `original` bullet, highlighted `rewritten` bullet (rendering `**bold**` cleanly), `reason`, and 1-click `Copy Bullet`.
  - **Tab 2: Skill Gaps & Section Upgrades:** Splits missing JD skills into `Reframeable from Existing Work` (amber) vs. `True Skill Gaps` (neutral/coral, zero fabrication), plus `experience_upgrades`, `project_upgrades`, `achievement_upgrades`, and `general_ats_advice`.
  - **Tab 3: Overleaf LaTeX** (`latex_snippets`): Monospace code blocks for `Experience`, `Projects`, and `Achievements` with individual `Copy LaTeX` buttons.

### 4.3 Upgrade Direct Critique / Legacy Roast (`/upload` or `/roast`)
- Replace upload with `<ResumeSourcePicker />` and wire `<LiveAgentPipeline />`.
- Render `result.roast` cleanly (100% v1 compatible) plus structured `critique_cards` (`section`, `issue`, `fix`) when present.

---

## 5. Phase 5: Navigation, Unified History & Career Analytics Dashboard

### 5.1 Clean Grouped Navigation
Organize authenticated navigation cleanly across Desktop and Mobile without crowding the top bar:
- **Core Audit:** `ATS Scorecard` (`/evaluate`), `JD Tailor & LaTeX` (`/enhance`), `Proof Auditor` (`/audit-proof`)
- **Strategy & Prep:** `Version Compare` (`/compare`), `Interview Brief` (`/interview-brief`), `Direct Critique` (`/roast`)
- **Right Cluster:** `Dashboard / History`, remaining credits pill (`font-mono tabular-nums`), and user account menu.

### 5.2 Unified History & Analytics Dashboard
Upgrade the Dashboard / History view using `GET /analytics/summary` and `GET /history/all`:
- **4 Compact KPI Cards:** `Total Runs`, `Average ATS Score`, `ATS Score Progression` (lightweight inline SVG sparkline/bars, zero heavy chart packages), and `Recurring Missing Skills` (chips) + `Credits Remaining`.
- **Unified Filterable History List:**
  - Filter tabs: `All` | `ATS Scorecards` | `JD Tailoring` | `Proof Audits` | `Version Compares` | `Interview Briefs` | `Critiques`.
  - Each row displays job type badge, status pill (`WAITING`, `ACTIVE`, `COMPLETED`, `FAILED`), resume thumbnail, key metric preview (`Score 84/100`, `Credibility 91%`, `Version B +15`, `8 Questions`), relative timestamp, and share indicator.
  - Clicking any row opens its full report (or attaches `useJobStream` if still `ACTIVE`).
  - Newly completed jobs immediately refresh/prepend to the top of history.

---

## 6. Final Verification Checklist

1. Verify all routes (`/evaluate`, `/enhance`, `/audit-proof`, `/compare`, `/interview-brief`, `/roast`, `/share/:token`, and Dashboard/History) render cleanly across Mobile (`375px`), Tablet (`768px`), and Desktop (`1280px` / `1440px`) with zero horizontal overflow.
2. Verify `useJobStream` cleanly falls back from SSE to 3-second polling on disconnect and cleans up on unmount.
3. Verify legacy v1 history items render with zero undefined crashes.
4. Verify ONLY **Geist** and **Geist Mono** fonts are rendered, ZERO developer comments exist in any modified/created file, and `transition-all` is never used.
5. Run `npm run build` and fix any warnings or errors until the production build succeeds cleanly.
6. Output a concise summary of all created/modified files and added routes.