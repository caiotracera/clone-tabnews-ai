# Homepage Performance Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reduce initial homepage client JavaScript and reuse the rendered page and external content-total response for 60 seconds.

**Architecture:** Keep `Confetti` as the sole browser boundary and dynamically import `react-confetti` there with SSR disabled. Replace request-time rendering with Next.js time-based revalidation while preserving the existing fetch timeout and error fallbacks.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Vitest, Testing Library

**Spec:** `docs/superpowers/specs/2026-11-13-homepage-performance-design.md`

## Global Constraints

- Preserve the current appearance, copy, reduced-motion behavior, five-second timeout, and em-dash fallback.
- Use a 60-second revalidation window; the total may be up to 60 seconds old.
- Add no dependencies and make no unrelated changes.
- Do not run Git mutations without explicit user authorization.

## Review Focus

- Reduced-motion preference: render no canvas and retain the client-only dynamic import; Task 1 preserves the existing test and adds the dynamic-import configuration assertion.
- Normal-motion preference: still render the confetti canvas after mount; Task 1 runs the existing canvas test.
- Failed or invalid API responses: preserve the null and em-dash fallbacks; Task 2 runs all existing parsing, formatting, and failure tests.
- Freshness policy: use exactly 60 seconds for both fetch and route revalidation; Task 2 asserts the fetch option and verifies route output through the production build.

---

### Task 1: Lazy-load the Confetti Implementation

**Files:**
- Modify: `components/Confetti.tsx`
- Test: `components/Confetti.test.tsx`

**Interfaces:**
- Consumes: the existing default `Confetti` component from `app/page.tsx`.
- Produces: an unchanged default `Confetti` component with browser-only dynamic loading of `react-confetti`.

- [ ] **Step 1: Write the failing dynamic-loading test**

Mock `next/dynamic` so its returned component renders a canvas. Add a test named `carrega a biblioteca de confete somente no cliente` that renders `<Confetti />` and asserts that `dynamic` received an import function and `{ ssr: false }`.

- [ ] **Step 2: Run the focused test and verify the new assertion fails**

Run: `npx vitest run components/Confetti.test.tsx`
Expected: the two behavior tests still run, but the new assertion fails because `next/dynamic` has not been called.

- [ ] **Step 3: Implement the dynamic import**

In `components/Confetti.tsx`, import `dynamic` from `next/dynamic`, remove the eager `react-confetti` import, and define the component through `dynamic(() => import("react-confetti"), { ssr: false })`. Keep all viewport, reduced-motion, resize, and rendering logic unchanged.

- [ ] **Step 4: Run the focused test and verify it passes**

Run: `npx vitest run components/Confetti.test.tsx`
Expected: all confetti tests pass, including reduced motion and normal motion.

### Task 2: Revalidate the Homepage and Content Total

**Files:**
- Modify: `app/page.tsx`
- Modify: `lib/tabnews.ts`
- Test: `lib/tabnews.test.ts`

**Interfaces:**
- Consumes: the existing `fetchTotalContents(): Promise<number | null>` function and the optimized default `Confetti` component.
- Produces: a homepage and content-total fetch that revalidate every 60 seconds, with no change to the public function signature or returned markup.

- [ ] **Step 1: Update the cache-policy test so it fails against the current code**

Rename the existing successful-fetch test to `usa strategy=new, lê o header e revalida após 60 segundos`. Retain its URL and total assertions, replace the `no-store` assertion with an assertion that `init.next` equals `{ revalidate: 60 }`, and assert that `init.cache` is not `no-store`.

- [ ] **Step 2: Run the focused test and verify the cache assertion fails**

Run: `npx vitest run lib/tabnews.test.ts`
Expected: the successful-fetch test fails because the current fetch uses `cache: "no-store"` and has no `next.revalidate` value.

- [ ] **Step 3: Implement 60-second revalidation**

In `lib/tabnews.ts`, replace `cache: "no-store"` with `next: { revalidate: 60 }` and retain `AbortSignal.timeout(5000)`. In `app/page.tsx`, replace `export const dynamic = "force-dynamic"` with `export const revalidate = 60`. Change no other page or fetch behavior.

- [ ] **Step 4: Run the focused test and verify it passes**

Run: `npx vitest run lib/tabnews.test.ts`
Expected: all content-total tests pass, including existing error and invalid-input coverage.

- [ ] **Step 5: Run the complete verification suite**

Run: `npm test && npm run build`
Expected: all 13 tests pass and the production build succeeds, with `/` no longer reported as forced dynamic.

- [ ] **Step 6: Measure the final route-specific client JavaScript**

Read `.next/server/app/page_client-reference-manifest.js`, sum its unique JavaScript chunks, and compare them with the 68,121-byte baseline. Confirm the confetti implementation is in a separate on-demand chunk and is absent from the initial client-reference set.
