import tailwindcss from "@tailwindcss/vite";
import react from "@astrojs/react";
import starlight from "@astrojs/starlight";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://dudurpp.github.io",
  base: "/WorkbookV2",
  trailingSlash: "always",
  integrations: [starlight({
    title: "Workbook",
    description: "A record of solved coding problems.",
    customCss: ["./src/styles/global.css"],
    components: { Header: "./src/components/WorkbookHeader.astro" },
    social: [{ icon: "github", label: "Workbook on GitHub", href: "https://github.com/DuduRPP/WorkbookV2" }],
    sidebar: [
      { label: "Browse", items: [{ label: "Home", link: "/" }, { label: "Problems", link: "/problems/" }, { label: "Platforms", link: "/platforms/" }, { label: "Lists", link: "/lists/" }] },
      { label: "Authoring", items: [{ autogenerate: { directory: "authoring" } }] },
    ],
  }), react()],
  vite: { plugins: [tailwindcss()] },
});
