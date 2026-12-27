import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
	resolve: {
		alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
	},
	test: {
		environment: "edge-runtime",
		include: [
			"convex/**/*.test.ts",
			"shared/**/*.test.ts",
			"src/**/*.test.ts",
			"workers/**/*.test.ts",
			// These name the node environment themselves, in their first line.
			"scripts/**/*.test.ts",
			"next.config.test.ts",
		],
		// One process at a time. The machine that runs this has little memory to spare.
		fileParallelism: false,
		maxWorkers: 1,
		// These ship `import.meta.glob`, which only Vite can expand.
		server: { deps: { inline: ["convex-test", /@convex-dev\//] } },
	},
});
