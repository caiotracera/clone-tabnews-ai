# Homepage Performance Design

## Intent

Reduce the homepage's client-side JavaScript and request-time server work while preserving its current appearance, content, accessibility behavior, and fallback behavior.

## Goals

- Load the confetti library only in the browser and only when the animation can run.
- Avoid downloading the confetti library for users who prefer reduced motion.
- Cache the TabNews content total for 60 seconds instead of calling the external API on every visit.
- Keep the change small and verify it with the existing test suite and production build.

## Non-goals

- Redesign the homepage or change its copy.
- Change the confetti animation's visual behavior.
- Add dependencies or introduce a broader caching architecture.
- Optimize unrelated routes or modules.

## Constraints

- Preserve the reduced-motion behavior and the existing five-second external request timeout.
- Preserve the current error fallbacks: an unavailable or invalid total renders an em dash.
- Accept that the displayed total may be up to 60 seconds old.
- Keep repository content in English.

## Approaches

### Client-only optimization

Dynamically import the confetti library inside the existing Client Component. This preserves the live counter but leaves request-time external latency and API load unchanged.

### Client optimization plus time-based caching

Combine the dynamic import with a 60-second revalidation window for the page and external fetch. This improves both initial client delivery and server response reuse, with a bounded loss of counter freshness.

The second approach was selected because the counter is informational and the user accepted the 60-second freshness trade-off.

## Implementation Direction

- Replace the eager `react-confetti` import with `next/dynamic` inside `components/Confetti.tsx`, using `ssr: false` so the browser-only dependency is split from the initial route-specific client code.
- Keep the confetti mounted only after the viewport is known and reduced motion is not requested.
- Replace `force-dynamic` with a 60-second route revalidation setting in `app/page.tsx`.
- Replace `cache: "no-store"` with a 60-second Next.js fetch revalidation setting in `lib/tabnews.ts`.
- Update focused tests to assert the new caching policy and preserve the current confetti behavior coverage.
- Run the test suite and production build, then compare the route's client-reference JavaScript and route rendering mode with the baseline.

## Baseline

- Tests: 12 passing.
- Route: dynamically rendered on demand.
- Route-specific client-reference JavaScript: 68,121 bytes uncompressed, including a 10,212-byte chunk containing the confetti implementation.
