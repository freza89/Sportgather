import type { NextConfig } from "next";

const config: NextConfig = {
  output: "export",
  devIndicators: false, // jangan menutupi profil di sidebar saat presentasi lokal
  trailingSlash: true, // out/<route>/index.html: jalan di host statis mana pun
  turbopack: { root: process.cwd() }, // repo induk punya lockfile sendiri
};

export default config;
