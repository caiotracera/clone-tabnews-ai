import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    server: {
      deps: {
        // `react-confetti` importa `tween-functions` (CJS) com `import * as`;
        // inlinar os dois deixa o Vite resolver os exports nomeados.
        inline: ["react-confetti", "tween-functions"],
      },
    },
  },
});
