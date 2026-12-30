@AGENTS.md

# Knowunity voice active-recall sprint

Mocked iOS prototype of a voice-in / text-out active-recall step, built in Next.js against the "Yummy__Knowie Design System" Figma file (`Km4r5Waxhm1bysmCcFNYiB`).

## Always true

- The recall is mocked. No speech-to-text, no audio, no model calls.
- The flow reacts to what the person does, and every control is live. Each term can be answered by voice or by typing, and the input mode sticks until they switch. A normal attempt resolves by term number: 1 Recalled, 2 Hinted, 3 Revealed, 4 Recalled. "I don't know" is Revealed, and Skip (only before an attempt) is Skipped. "Review what you missed" covers the terms not yet recalled; a normal attempt in it is Recalled, and Skip and "I don't know" still work. Summary, its BLAZING time (derived per status) and the study plan state all read what was recorded (`src/lib/recall-session.ts`, sessionStorage). By design: the outcome of an attempt is scripted by term number, not judged from what was said or typed. Never report that as a defect. A control that does nothing is a defect. A state without a Figma frame (the typed Hinted, retry and Revealed screens) is flagged in `component-gaps.md`, not silently filled. Only a state Figma designs that the prototype fails to show counts as a finding.
- Knowie replies in text and never speaks. Voice is input only.
- Mobile only. 390px, dark mode only.
- Build from the components that already exist. A gap gets named and flagged, not filled.
- Every value comes from `tokens/tokens.json`, every behavior and naming rule from `docs/design-system.md`. Figma wins when they disagree.
- `build/css/tokens.css` is generated. Never edit it. Edit `tokens/tokens.json` and run `npm run tokens`.
- Sentence case on every label, button, and heading.
- Design a distinct visual for each of `idle → recording → processing → result`.
- Run `npm run check:tokens` after building anything. It fails on a raw hex color, a `var()` fallback, or a `--color-primitives-*` read in `src/` outside comments. It also fails on a new unrecorded deviation: an `rgba()`/`hsla()` literal, a hard-coded `font-family`, a `font-stretch` other than `normal`, or a px literal equal to a token value. Record a deliberate one with `[gap:<id>]` in a comment at the site and the same tag in its `component-gaps.md` entry.

## V1 and V2

Two versions live side by side so they can be compared. Everything in this file applies to both, except where this section says otherwise.

- **V1 is frozen**: `/`, `/primer`, `/session`, `/summary`, the shared `src/components/` and `src/lib/`, V1 copy, and every Figma page not marked V2. Don't change any of it, even for an obvious fix. If V2 needs a shared file changed, ask Mia first or copy it under `src/app/v2/`.
- **V2 is the visual redesign**: `/v2`, `/v2/primer`, `/v2/session`, `/v2/summary`. The loop never leaves `/v2`. It reads the same recorded session and follows the same recall rules as V1.
- V2 in Figma: "Mascot & components V2" (`13830:11606`) and "Screen & flow V2" (`13830:11607`). Work only on these two pages.
- Mia approved V2 going past V1's Figma frames and building parts inline, in `src/app/v2/`. Token rules still hold, and each gap or deviation is logged in the V2 sections of `component-gaps.md`.
- V2 look: headlines and main buttons in Greed Condensed Heavy. A button is an opaque fill or text only, never translucent. No glow behind Knowie; the glow behind the mic stays.
- After any V2 CSS edit, screenshot every state of that screen again.

## Never

- Never invent a token value or a new component. Say what's missing, let Mia decide.
- Never use a CSS fallback like `var(--token, #333)`.
- Never read a primitive (`color/*`, `space/*`, `font/*`) from a component. Bind the semantic layer.
- Never ship an untested state pairing without screenshotting it first.
- Never add voice output, auto-endpointing, or a tutoring branch.
- Never edit `AGENTS.md`.
- Full list: `docs/design-system.md` §4.

## Storybook MCP

When working on UI, use the storybook tools to read the component library before answering or writing anything. Never assume a component prop exists. Query the documentation, and use only props that are documented or shown in a story. If a prop isn't there, stop and ask me.

## Files

- `docs/design-brief.md` — mandate, hard constraints, success metrics. Before any design decision.
- `docs/sprint-context.md` — committed concept, logged decisions, out of scope. Before proposing or reopening anything.
- `docs/design-system.md` — components, scaffold slots, naming, the six recall-loop components. Before touching UI.
- `docs/voice-ux-reference.md` — voice traps, state triage table. When designing a loop screen.
- `tokens/tokens.json` — every color, size, type, and spacing value. `npm run tokens` builds it into `build/css/tokens.css`, imported by `globals.css`.
- `component-gaps.md` — running list of things built inline during a screen build because Storybook had no component for them. Read before building a new screen.
- `reference/*.PNG` — 30 screenshots of the real flow, explain-out-loud is 20-28. When matching real behavior or copy.
- `public/images/*.svg` — Knowie expressions. When a screen needs a mascot state.
- `src/app/` — `page.tsx` root screen, `layout.tsx` shell and fonts, `globals.css` Tailwind entry and theme vars.
- `src/app/v2/` — the V2 screens, with their components (stories under `V2/` in Storybook) and microphone handling in `_shared/`.
- `src/lib/recall-session.ts` — the recorded session (results per term, review results), the term data, and the rules that derive Summary, BLAZING and the study plan state from it.
- `.claude/skills/` — `ux-designer` flows, `ui-designer` visual craft, `ux-motion` transitions, `interactive-prototype` clickable build.
- `package.json` — `npm run dev | build | start | lint | tokens | check:tokens`. `style-dictionary.config.mjs` — token build config. `scripts/check-tokens.mjs` — `check:tokens` fails on a raw hex color, a `var()` fallback, or a primitive color read in `src/` outside comments, and on unrecorded deviations (see "Always true"). `scripts/check-tokens.baseline.json` counts the deviations that predate that check; a file may not exceed its count. `tsconfig.json` — `@/*` maps to `./src/*`.
- Remaining root files are scaffold config. `README.md` is not project documentation.
