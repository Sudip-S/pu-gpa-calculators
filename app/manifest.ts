import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PU Gradebook – GPA Calculator",
    short_name: "PU Gradebook",
    start_url: "/",
    display: "standalone",
    background_color: "#f4f7f7",
    theme_color: "#076c60",
    icons: [192, 512].map(size => ({
      src: "/icon-" + size + ".png", sizes: size + "x" + size, type: "image/png",
    })),
  };
}
