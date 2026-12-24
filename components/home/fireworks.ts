/** The fireworks show: rockets climb the grid lines and burst into straight, dashed rays. */

const DARK = ["#FF5A1F", "#FFC24B", "#FAFBFB", "#E0352B", "#8FBF5A"];
const LIGHT = ["#FF5A1F", "#D98A00", "#121516", "#C9251C", "#4F7F22"];

interface Firework {
	x: number;
	y: number;
	radius: number;
	rays: number;
	color: number;
	/** Seconds since launch. */
	age: number;
	climb: number;
}

const BURST = 1.9;
const easeOut = (t: number) => 1 - (1 - t) ** 4;

export class Fireworks {
	private live: Firework[] = [];
	private ctx: CanvasRenderingContext2D;
	private width = 0;
	private height = 0;
	private next = 0.2;
	private count = 0;

	constructor(private canvas: HTMLCanvasElement) {
		this.ctx = canvas.getContext("2d") as CanvasRenderingContext2D;
		this.resize();
	}

	resize() {
		const ratio = Math.min(window.devicePixelRatio || 1, 2);
		this.width = this.canvas.clientWidth;
		this.height = this.canvas.clientHeight;
		this.canvas.width = this.width * ratio;
		this.canvas.height = this.height * ratio;
		this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
	}

	/** Fires one from the grid line nearest to x, or from a random line. */
	launch(x?: number, y?: number) {
		if (this.live.length > 14) return;
		const column = this.width / 12;
		const line = x === undefined ? 1 + Math.floor(Math.random() * 11) : Math.round(x / column);
		const radius = Math.min(this.width * 0.3, this.height * (0.2 + Math.random() * 0.17));
		const highest = radius * 0.9;
		const lowest = Math.max(highest, this.height - radius * 1.1);
		this.live.push({
			x: Math.min(Math.max(line, 0), 12) * column,
			y: y === undefined ? highest + Math.random() * (lowest - highest) : Math.min(Math.max(y, highest * 0.5), lowest),
			radius,
			rays: 2 * Math.round(7 + Math.random() * 5),
			color: this.count++ % DARK.length,
			age: 0,
			climb: 0.7 + Math.random() * 0.35,
		});
	}

	step(delta: number, dark: boolean) {
		this.next -= delta;
		if (this.next <= 0) {
			this.launch();
			this.next = 0.45 + Math.random() * 0.75;
		}
		for (const f of this.live) f.age += delta;
		this.live = this.live.filter((f) => f.age < f.climb + BURST);
		this.draw(dark);
	}

	/** One finished frame, for people who prefer no motion. */
	still(dark: boolean) {
		const at = [[2, 0.46, 0.34, 24], [5, 0.3, 0.25, 20], [7, 0.62, 0.2, 16], [9, 0.36, 0.31, 24], [11, 0.26, 0.16, 14]];
		this.live = at.map(([line, y, r, rays], i) => ({
			x: (this.width / 12) * line,
			y: this.height * y,
			radius: Math.min(this.height * r, this.width * 0.2),
			rays,
			color: i,
			age: 1.62,
			climb: 1,
		}));
		this.draw(dark, true);
	}

	private draw(dark: boolean, trails = false) {
		const { ctx } = this;
		const palette = dark ? DARK : LIGHT;
		ctx.clearRect(0, 0, this.width, this.height);
		for (const f of this.live) {
			ctx.strokeStyle = palette[f.color];
			const rise = Math.min(f.age / f.climb, 1);
			const burst = (f.age - f.climb) / BURST;

			if (burst < 0.35 || trails) {
				const head = this.height + (f.y - this.height) * easeOut(rise);
				ctx.globalAlpha = trails ? 0.7 : 1 - Math.max(burst, 0) / 0.35;
				ctx.lineWidth = 2;
				ctx.setLineDash([2, 10]);
				ctx.beginPath();
				ctx.moveTo(f.x, this.height);
				ctx.lineTo(f.x, head);
				ctx.stroke();
				ctx.setLineDash([]);
				if (burst < 0) {
					ctx.globalAlpha = 1;
					ctx.lineWidth = 5;
					ctx.beginPath();
					ctx.moveTo(f.x, head);
					ctx.lineTo(f.x, head + 18);
					ctx.stroke();
				}
			}
			if (burst < 0) continue;

			const grow = easeOut(Math.min(burst * 1.5, 1));
			const fade = burst < 0.5 ? 1 : 1 - (burst - 0.5) / 0.5;
			const drop = trails ? 0 : burst * burst * f.radius * 0.22;
			ctx.lineWidth = Math.max(2, Math.min(5, f.radius / 28));
			for (const [from, to, alpha] of [[0.22, 0.62, 1], [0.7, 0.86, 0.7], [0.94, 1, 0.4]]) {
				ctx.globalAlpha = alpha * fade;
				ctx.beginPath();
				for (let i = 0; i < f.rays; i++) {
					const angle = (i / f.rays) * Math.PI * 2;
					const reach = f.radius * grow * (i % 2 ? 0.78 : 1);
					// The centre empties as the rays fly out.
					const inner = Math.min(from + burst * 0.35, to);
					ctx.moveTo(f.x + Math.cos(angle) * reach * inner, f.y + Math.sin(angle) * reach * inner + drop);
					ctx.lineTo(f.x + Math.cos(angle) * reach * to, f.y + Math.sin(angle) * reach * to + drop);
				}
				ctx.stroke();
			}
		}
		ctx.globalAlpha = 1;
	}
}
