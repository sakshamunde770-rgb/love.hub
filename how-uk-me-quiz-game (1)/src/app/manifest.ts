import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "how uk me ? — 4D Cat Girl Instagram Quiz",
    short_name: "how uk me ?",
    description:
      "Shareable Instagram friendship quiz game with a cute 4D animated cat-outfit girl, 10 fun questions, live leaderboard, and Instagram link inspection.",
    start_url: "/",
    display: "standalone",
    background_color: "#FDF2F8",
    theme_color: "#FF4F8B",
    orientation: "portrait",
    icons: [
      {
        src: "/images/cat-girl-hero.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
