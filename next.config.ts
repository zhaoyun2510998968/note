import type { NextConfig } from "next";

const nextConfig: NextConfig = {
	// Generate standalone output for OpenNext/Cloudflare bundling
	output: 'standalone',
	// Ensure tracing resolves from project root (avoids lockfile root warning)
	outputFileTracingRoot: __dirname,
};

export default nextConfig;

// Enable calling `getCloudflareContext()` in `next dev`.
// See https://opennext.js.org/cloudflare/bindings#local-access-to-bindings.
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
initOpenNextCloudflareForDev();
