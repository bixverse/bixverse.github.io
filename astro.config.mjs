import { defineConfig } from "astro/config";

// A custom domain later: set `site` to it and add `public/CNAME`.
export default defineConfig({
  site: "https://bixverse.github.io",
  redirects: { "/pipeline": "/single-cell/" },
});
