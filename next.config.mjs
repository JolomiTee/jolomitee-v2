import { withGTConfig } from "gt-next/config";

/** @type {import('next').NextConfig} */
const nextConfig = {
	images: { loader: "custom", loaderFile: "./lib/image-loader.ts" },
	// Lets a phone on the home Wi-Fi open the dev server. Production ignores this.
	allowedDevOrigins: ["192.168.1.*"],
};

export default withGTConfig(nextConfig);
