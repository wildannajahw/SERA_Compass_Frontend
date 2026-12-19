import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const at = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
    plugins: [
        // Must come before the React plugin. Generates src/routeTree.gen.ts from src/routes.
        tanstackRouter({ target: "react", autoCodeSplitting: true, routesDirectory: at("./src/routes"), generatedRouteTree: at("./src/routeTree.gen.ts") }),
        react(),
        tailwindcss(),
    ],
    // "@/…" is src/, for example "@/components/ui" and "@/components/ui/icons".
    resolve: { alias: { "@": at("./src") } },
    server: { port: 5173 },
});
