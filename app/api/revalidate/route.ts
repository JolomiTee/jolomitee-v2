import { createHmac, timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";

const MAX_AGE = 5 * 60 * 1000;

/** Checks Sanity's webhook signature: "t=<ms>,v1=<base64url HMAC-SHA256 of t.body>". */
function signed(body: string, header: string | null, secret: string) {
	const match = header?.trim().match(/^t=(\d+)[, ]+v1=([^, ]+)$/);
	if (!match) return false;
	const [, time, signature] = match;
	if (Math.abs(Date.now() - Number(time)) > MAX_AGE) return false;
	const expected = Buffer.from(createHmac("sha256", secret).update(`${time}.${body}`).digest("base64url"));
	const given = Buffer.from(signature);
	return expected.length === given.length && timingSafeEqual(expected, given);
}

/** Sanity calls this on publish, so edits show up without a new deployment. */
export async function POST(request: Request) {
	const secret = process.env.SANITY_REVALIDATE_SECRET;
	if (!secret) return new Response("Webhook secret is not set", { status: 503 });
	const body = await request.text();
	if (!signed(body, request.headers.get("sanity-webhook-signature"), secret)) {
		return new Response("Invalid signature", { status: 401 });
	}
	revalidateTag("sanity", { expire: 0 });
	return Response.json({ revalidated: true });
}
