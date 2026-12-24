import { createNextMiddleware } from "gt-next/middleware";

export default createNextMiddleware();

export const config = {
	// Skip API routes, Next internals and anything with a file extension.
	matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
