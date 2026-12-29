import { createImageUrlBuilder, type SanityImageSource } from "@sanity/image-url";
import { dataset, projectId } from "../env";

const builder = createImageUrlBuilder({ projectId, dataset });

export const urlFor = (source: SanityImageSource) => builder.image(source);

/** Width and height are part of every Sanity asset id: image-<hash>-1366x768-png */
export function imageSize(ref: string) {
	const match = ref.match(/-(\d+)x(\d+)-/);
	return match ? { width: Number(match[1]), height: Number(match[2]) } : { width: 1366, height: 768 };
}
