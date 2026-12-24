import { withGTConfig } from "gt-next/config";

/** @type {import('next').NextConfig} */
const nextConfig = {
	images: { loader: "custom", loaderFile: "./lib/image-loader.ts" },
};

export default withGTConfig(nextConfig);
