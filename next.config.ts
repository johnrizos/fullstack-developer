import type { NextConfig } from "next";
import createMDX from "@next/mdx";

const isGitHubPages = process.env.GITHUB_PAGES === "true";

const nextConfig: NextConfig = {
  output: isGitHubPages ? "export" : undefined,
  basePath: isGitHubPages ? "/fullstack-developer" : undefined,
  assetPrefix: isGitHubPages ? "/fullstack-developer/" : undefined,
  trailingSlash: isGitHubPages,
  env: {
    // Για links σε στατικά αρχεία του public/ (π.χ. /ai-engineer/*.html) που δεν περνούν από το <Link>.
    NEXT_PUBLIC_BASE_PATH: isGitHubPages ? "/fullstack-developer" : "",
  },
  images: {
    unoptimized: true,
  },
  pageExtensions: ["js", "jsx", "md", "mdx", "ts", "tsx"],
  // Στο dev, το Next μπλοκάρει JS/HMR από origins εκτός localhost → χωρίς αυτό
  // η σελίδα δεν κάνει hydrate όταν ανοίγει από άλλη συσκευή στο LAN.
  allowedDevOrigins: ["192.168.2.6"],
};

const withMDX = createMDX({
  options: {
    // Turbopack requires plugin names as strings with serializable options.
    // remark-gfm enables GitHub-Flavored Markdown (tables, strikethrough, etc.).
    remarkPlugins: [["remark-gfm"]],
    rehypePlugins: [
      // Turbopack requires plugin names as strings with serializable options.
      [
        "rehype-pretty-code",
        {
          theme: { light: "github-light", dark: "github-dark" },
          keepBackground: false,
          defaultLang: "txt",
        },
      ],
    ],
  },
});

export default withMDX(nextConfig);
