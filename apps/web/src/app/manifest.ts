import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AIResume — One-page resume builder",
    short_name: "AIResume",
    start_url: "/",
    display: "standalone",
    background_color: "#101110",
    theme_color: "#101110",
    icons: [192, 512].map(size => ({
      src: `/brand/icon-${size}.png`,
      sizes: `${size}x${size}`,
      type: "image/png",
    })),
  };
}
