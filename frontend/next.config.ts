import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Autorise le chargement optimisé des images de démonstration hébergées
    // sur Unsplash. À adapter/retirer une fois les images servies par l'API.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
