import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { spring } from "motion";
import { springs } from "./src/features/motionPolicy.js";

// Generate CSS for shared controls without importing Motion on the initial route.
const controlSprings = {
  name: "luma-control-springs",
  transformIndexHtml() {
    const curves = Object.entries(springs).map(
      ([name, { duration, bounce }]) => {
        const curve = spring({
          keyframes: [0, 1],
          duration: duration * 1000,
          bounce,
        });
        return `--spring-${name}: ${curve};`;
      },
    );
    return [
      {
        tag: "style",
        injectTo: "head",
        children: `@supports (transition-timing-function:linear(0,1)){:root{${curves.join("")}}}`,
      },
    ];
  },
};
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), controlSprings],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  build: {
    manifest: !isSsrBuild,
    copyPublicDir: !isSsrBuild,
    rolldownOptions: {
      external: ["/three.js"],
      ...(!isSsrBuild && { input: ["index.html", "src/home.jsx"] }),
    },
  },
}));
