import { defineConfig } from "vitest/config";

export default defineConfig({
  // Resolves the `@/*` alias from tsconfig.json.
  resolve: { tsconfigPaths: true },
  test: {
    // Fails tests whose `expect` never runs, which Biome's static `useExpect` misses.
    expect: { requireAssertions: true },
    server: {
      deps: {
        // `react-confetti` importa `tween-functions` (CJS) com `import * as`;
        // inlinar os dois deixa o Vite resolver os exports nomeados.
        inline: ["react-confetti", "tween-functions"],
      },
    },
    projects: [
      {
        extends: true,
        test: { name: "unit", exclude: ["e2e/**", "node_modules/**"] },
      },
      {
        extends: true,
        // One shared production server and database connection for every e2e file.
        test: {
          name: "e2e",
          include: ["e2e/**/*.test.ts"],
          globalSetup: ["e2e/global-setup.ts"],
        },
      },
    ],
  },
});
