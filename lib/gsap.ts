"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);
// Some pages have none of the elements an effect looks for, which is fine.
gsap.config({ nullTargetWarn: false });
gsap.defaults({ ease: "expo.out", duration: 1 });

export const MOTION_OK = "(prefers-reduced-motion: no-preference)";
export const DESKTOP = "(min-width: 64rem)";

export { gsap, ScrollTrigger, SplitText, useGSAP };
