import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

/**
 * The hardened security module: a procedural exploded-view assembly.
 *
 * Every part is built in code (no model files) and parented the way the real
 * thing goes together: the chip and shield ride on the board, the screws ride
 * on the lid. Each scroll stage (0..1) moves one part from its exploded station
 * to its seated position, so scrolling down assembles the unit and scrolling up
 * takes it apart again.
 *
 * Units are roughly centimetres: the enclosure is 4.2 x 3.2, the board 3.7 x 2.7.
 */

export const STAGE_COUNT = 5;

export interface AnchorReading {
	stage: number;
	x: number;
	y: number;
	visible: boolean;
}

export interface AssemblyScene {
	/** stages[i] in 0..1 — how far part i has seated. */
	/**
	 * stages[i] in 0..1 — how far part i has seated; page in 0..1 — how far down the
	 * whole page the visitor is, which slowly closes the exploded gaps everywhere.
	 */
	render(stages: readonly number[], time: number, motion: boolean, page?: number): void;
	resize(width: number, height: number): void;
	anchors(): AnchorReading[];
	/** The assembly axis the parts travel along, as two screen points. */
	axis(): [number, number, number, number];
	dispose(): void;
}

const INK = '#14171a';
// Loaded by the page before the scene is built (see Assembly.svelte).
const DISPLAY = '"Barlow Condensed", sans-serif';
const MONO = '"JetBrains Mono Variable", monospace';

// Board outline and the four screw axes shared by base bosses, board holes, lid holes and screws.
const BOARD_W = 3.7;
const BOARD_D = 2.7;
const HOLES: [number, number][] = [
	[1.6, 1.1],
	[-1.6, 1.1],
	[1.6, -1.1],
	[-1.6, -1.1]
];

// Screw thread: the drive phase turns the screw exactly one revolution per pitch of travel.
const PITCH = 0.045;
const ENGAGE = 0.45; // how far the screw threads in after it lands on its hole

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
// Smootherstep: zero velocity at both ends, so parts ease off and ease in.
const ease = (t: number) => {
	const x = clamp01(t);
	return x * x * x * (x * (x * 6 - 15) + 10);
};
const span = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));

/** Deterministic PRNG so every visit draws the same board. */
function prng(seed: number) {
	let s = seed;
	return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function canvas(w: number, h: number) {
	const c = document.createElement('canvas');
	c.width = w;
	c.height = h;
	return { c, ctx: c.getContext('2d')! };
}

function toTexture(c: HTMLCanvasElement, color = true) {
	const tex = new THREE.CanvasTexture(c);
	if (color) tex.colorSpace = THREE.SRGBColorSpace;
	tex.anisotropy = 8;
	return tex;
}

function roundedRect(w: number, h: number, r: number, cx = 0, cy = 0) {
	const s = new THREE.Shape();
	const x = cx - w / 2;
	const y = cy - h / 2;
	s.moveTo(x + r, y);
	s.lineTo(x + w - r, y);
	s.quadraticCurveTo(x + w, y, x + w, y + r);
	s.lineTo(x + w, y + h - r);
	s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
	s.lineTo(x + r, y + h);
	s.quadraticCurveTo(x, y + h, x, y + h - r);
	s.lineTo(x, y + r);
	s.quadraticCurveTo(x, y, x + r, y);
	return s;
}

function circlePath(r: number, cx = 0, cy = 0) {
	const p = new THREE.Path();
	p.absarc(cx, cy, r, 0, Math.PI * 2, true);
	return p;
}

/**
 * Extrude a 2D outline upward by `depth`, centred on y = 0. Shape coordinates
 * are (x, -z) in the board plane, so pass -z for plane positions.
 */
function slab(shape: THREE.Shape, depth: number, bevel = 0) {
	const g = new THREE.ExtrudeGeometry(shape, {
		depth,
		bevelEnabled: bevel > 0,
		bevelThickness: bevel,
		bevelSize: bevel,
		bevelSegments: 2,
		curveSegments: 24
	});
	g.rotateX(-Math.PI / 2);
	g.translate(0, -depth / 2, 0);
	return g;
}

// ---------- Textures ----------

/** Board-plane (x, z) to canvas pixels for the PCB artwork. */
const PCB_PX = 560;
const pcbX = (x: number) => (x + BOARD_W / 2) * PCB_PX;
const pcbY = (z: number) => (z + BOARD_D / 2) * PCB_PX;

interface PcbLayout {
	pads: { x: number; z: number; w: number; d: number }[];
	outlines: { x: number; z: number; w: number; d: number; ref: string }[];
}

/**
 * The board's artwork in matching layers: color (solder mask, copper under
 * mask, ENIG pads, silkscreen), bump (copper and silk stand proud of the
 * laminate), roughness and metalness (pads shine, mask stays satin).
 */
function pcbTextures(layout: PcbLayout) {
	const W = Math.round(BOARD_W * PCB_PX);
	const H = Math.round(BOARD_D * PCB_PX);
	const col = canvas(W, H);
	const bump = canvas(W, H);
	const rough = canvas(W, H);
	const metal = canvas(W, H);
	const rand = prng(11);

	col.ctx.fillStyle = '#1a1d1f';
	col.ctx.fillRect(0, 0, W, H);
	for (let i = 0; i < 9000; i++) {
		col.ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.018)' : 'rgba(0,0,0,0.05)';
		col.ctx.fillRect(rand() * W, rand() * H, 2, 2);
	}
	bump.ctx.fillStyle = '#202020';
	bump.ctx.fillRect(0, 0, W, H);
	rough.ctx.fillStyle = '#9a9a9a';
	rough.ctx.fillRect(0, 0, W, H);
	metal.ctx.fillStyle = '#000';
	metal.ctx.fillRect(0, 0, W, H);

	const both = (fn: (ctx: CanvasRenderingContext2D, layer: 'col' | 'bump') => void) => {
		fn(col.ctx, 'col');
		fn(bump.ctx, 'bump');
	};

	// Ground pour along two edges.
	both((ctx, layer) => {
		ctx.fillStyle = layer === 'col' ? '#202427' : '#2c2c2c';
		ctx.fillRect(40, H - 260, W * 0.42, 220);
		ctx.fillRect(W - 300, 60, 240, H * 0.45);
	});

	// Routed traces: buses that leave the MCU and secure element and turn at 45°.
	const route = (pts: [number, number][], width: number) =>
		both((ctx, layer) => {
			ctx.strokeStyle = layer === 'col' ? '#2b3034' : '#5a5a5a';
			ctx.lineWidth = width;
			ctx.lineJoin = 'round';
			ctx.lineCap = 'round';
			ctx.beginPath();
			ctx.moveTo(pts[0][0], pts[0][1]);
			for (const [x, y] of pts.slice(1)) ctx.lineTo(x, y);
			ctx.stroke();
		});
	const mcu = { x: pcbX(-0.55), y: pcbY(-0.25) };
	const se = { x: pcbX(0.55), y: pcbY(-0.15) };
	for (let i = 0; i < 10; i++) {
		const y = mcu.y - 120 + i * 26;
		route(
			[
				[mcu.x + 190, y],
				[mcu.x + 260, y],
				[se.x - 300, y + 40],
				[se.x - 250, y + 40]
			],
			7
		);
		const x = mcu.x - 120 + i * 26;
		route(
			[
				[x, mcu.y + 190],
				[x, mcu.y + 330],
				[x + 200, mcu.y + 530],
				[x + 200, pcbY(1.05)]
			],
			6
		);
	}
	for (let i = 0; i < 6; i++) {
		const y = pcbY(0.3) - 60 + i * 24;
		route(
			[
				[W - 40, y],
				[W - 300, y],
				[W - 420, y + 120],
				[se.x + 260, y + 120]
			],
			i < 2 ? 18 : 8
		);
	}
	for (let i = 0; i < 40; i++) {
		const x = 120 + rand() * (W - 240);
		const y = 120 + rand() * (H - 240);
		const len = 60 + rand() * 160;
		route(
			rand() > 0.5
				? [
						[x, y],
						[x + len, y],
						[x + len + 40, y + 40]
					]
				: [
						[x, y],
						[x, y + len],
						[x + 40, y + len + 40]
					],
			4
		);
	}

	const disc = (ctx: CanvasRenderingContext2D, color: string, x: number, y: number, r: number) => {
		ctx.fillStyle = color;
		ctx.beginPath();
		ctx.arc(x, y, r, 0, Math.PI * 2);
		ctx.fill();
	};
	// Vias: drilled, plated rings.
	const via = (x: number, y: number, r: number) => {
		disc(col.ctx, '#b89454', x, y, r);
		disc(col.ctx, '#060807', x, y, r * 0.42);
		disc(bump.ctx, '#7a7a7a', x, y, r);
		disc(metal.ctx, '#ffffff', x, y, r);
		disc(rough.ctx, '#383838', x, y, r);
	};
	for (let i = 0; i < 90; i++)
		via(60 + rand() * (W - 120), 60 + rand() * (H - 120), 7 + rand() * 4);
	for (let x = 70; x < W * 0.42; x += 48) via(x, H - 70, 7);

	// Plated mounting-hole rings.
	for (const [x, z] of HOLES) {
		const r = 0.16 * PCB_PX;
		disc(col.ctx, '#c9a75e', pcbX(x), pcbY(z), r);
		disc(metal.ctx, '#fff', pcbX(x), pcbY(z), r);
		disc(rough.ctx, '#303030', pcbX(x), pcbY(z), r);
	}

	// ENIG pads under every component.
	for (const p of layout.pads) {
		const x = pcbX(p.x - p.w / 2);
		const y = pcbY(p.z - p.d / 2);
		const w = p.w * PCB_PX;
		const h = p.d * PCB_PX;
		for (const [ctx, color] of [
			[col.ctx, '#d4b46a'],
			[bump.ctx, '#8a8a8a'],
			[metal.ctx, '#fff'],
			[rough.ctx, '#2a2a2a']
		] as const) {
			ctx.fillStyle = color;
			ctx.fillRect(x, y, w, h);
		}
	}

	// Silkscreen: part outlines, reference designators, pin-1 marks, board ID.
	const silk = (ctx: CanvasRenderingContext2D, color: string) => {
		ctx.strokeStyle = color;
		ctx.fillStyle = color;
		ctx.lineWidth = 4;
		ctx.font = `600 30px ${MONO}`;
		for (const o of layout.outlines) {
			const x = pcbX(o.x - o.w / 2) - 10;
			const y = pcbY(o.z - o.d / 2) - 10;
			ctx.strokeRect(x, y, o.w * PCB_PX + 20, o.d * PCB_PX + 20);
			ctx.fillText(o.ref, x, y - 12);
			ctx.beginPath();
			ctx.arc(x - 12, y + 12, 5, 0, Math.PI * 2);
			ctx.fill();
		}
		ctx.font = `700 64px ${DISPLAY}`;
		ctx.fillText('CN-SM1  HARDENED MODULE', 70, H - 290);
		ctx.font = `600 30px ${MONO}`;
		ctx.fillText('REV D   2026-12   LAYER 1/4', 74, H - 240);
	};
	silk(col.ctx, '#e8e6dc');
	silk(bump.ctx, '#909090');

	return {
		map: toTexture(col.c),
		bumpMap: toTexture(bump.c, false),
		roughnessMap: toTexture(rough.c, false),
		metalnessMap: toTexture(metal.c, false)
	};
}

/** Bead-blasted aluminum: fine noise in roughness and relief. */
function blastTexture() {
	const { c, ctx } = canvas(512, 512);
	const img = ctx.createImageData(512, 512);
	const rand = prng(3);
	for (let i = 0; i < img.data.length; i += 4) {
		const v = 150 + rand() * 70;
		img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
		img.data[i + 3] = 255;
	}
	ctx.putImageData(img, 0, 0);
	const tex = toTexture(c, false);
	tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
	tex.repeat.set(4, 4);
	return tex;
}

function chipTexture() {
	const { c, ctx } = canvas(512, 512);
	ctx.fillStyle = '#d94e17';
	ctx.fillRect(0, 0, 512, 512);
	ctx.fillStyle = 'rgba(20,23,26,0.72)';
	ctx.font = `700 170px ${DISPLAY}`;
	ctx.textAlign = 'center';
	ctx.textBaseline = 'middle';
	ctx.fillText('SE-01', 256, 210);
	ctx.font = `600 38px ${MONO}`;
	ctx.fillText('SECURE ELEMENT', 256, 330);
	ctx.fillText('CN 2650  A3', 256, 385);
	ctx.beginPath();
	ctx.arc(70, 70, 18, 0, Math.PI * 2);
	ctx.fill();
	return toTexture(c);
}

function mcuTexture() {
	const { c, ctx } = canvas(256, 256);
	ctx.fillStyle = '#1b1d1f';
	ctx.fillRect(0, 0, 256, 256);
	ctx.fillStyle = 'rgba(220,222,216,0.55)';
	ctx.font = `600 34px ${MONO}`;
	ctx.textAlign = 'center';
	ctx.fillText('MCU', 128, 120);
	ctx.font = `500 20px ${MONO}`;
	ctx.fillText('M4  2648', 128, 160);
	ctx.beginPath();
	ctx.arc(36, 36, 10, 0, Math.PI * 2);
	ctx.fill();
	return toTexture(c);
}

function sealTexture() {
	const { c, ctx } = canvas(1024, 300);
	ctx.fillStyle = '#e2531b';
	ctx.fillRect(0, 0, 1024, 300);
	ctx.strokeStyle = 'rgba(255,255,255,0.22)';
	ctx.lineWidth = 18;
	for (let x = -300; x < 1100; x += 56) {
		ctx.beginPath();
		ctx.moveTo(x, 300);
		ctx.lineTo(x + 300, 0);
		ctx.stroke();
	}
	ctx.fillStyle = '#ffffff';
	ctx.font = `700 110px ${DISPLAY}`;
	ctx.textAlign = 'center';
	ctx.textBaseline = 'middle';
	ctx.fillText('TAMPER EVIDENT', 512, 130);
	ctx.font = `600 40px ${MONO}`;
	ctx.fillText('VOID IF REMOVED · CN', 512, 232);
	return toTexture(c);
}

function lidTexture() {
	const { c, ctx } = canvas(1024, 780);
	ctx.fillStyle = '#ffffff';
	ctx.fillRect(0, 0, 1024, 780);
	ctx.fillStyle = 'rgba(40,44,48,0.5)';
	ctx.font = `700 64px ${DISPLAY}`;
	ctx.fillText('CN-SM1', 170, 660);
	ctx.font = `600 26px ${MONO}`;
	ctx.fillText('HARDENED MODULE · REV D', 172, 700);
	ctx.strokeStyle = 'rgba(40,44,48,0.35)';
	ctx.lineWidth = 3;
	ctx.strokeRect(150, 600, 370, 120);
	return toTexture(c);
}

function shadowTexture() {
	const { c, ctx } = canvas(256, 256);
	const g = ctx.createRadialGradient(128, 128, 10, 128, 128, 128);
	g.addColorStop(0, 'rgba(20,23,26,0.55)');
	g.addColorStop(1, 'rgba(20,23,26,0)');
	ctx.fillStyle = g;
	ctx.fillRect(0, 0, 256, 256);
	return toTexture(c);
}

/** Helical thread around a shank, from y = 0 down to y = -length. */
function threadGeometry(radius: number, length: number, pitch: number) {
	const turns = length / pitch;
	class Helix extends THREE.Curve<THREE.Vector3> {
		getPoint(t: number, target = new THREE.Vector3()) {
			const a = t * turns * Math.PI * 2;
			return target.set(Math.cos(a) * radius, -t * length, Math.sin(a) * radius);
		}
	}
	return new THREE.TubeGeometry(new Helix(), Math.ceil(turns * 28), 0.011, 6, false);
}

function hexShape(r: number) {
	const s = new THREE.Shape();
	for (let i = 0; i < 6; i++) {
		const a = (i / 6) * Math.PI * 2;
		if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
		else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
	}
	s.closePath();
	return s;
}

/** Socket-cap head: a round head with a real hexagonal socket recess. */
function socketHeadGeometry(r: number, h: number, socket: number) {
	const shape = new THREE.Shape();
	shape.absarc(0, 0, r, 0, Math.PI * 2, false);
	const hex = new THREE.Path(hexShape(socket).getPoints());
	shape.holes.push(hex);
	return slab(shape, h, 0.01);
}

/** Draw a mesh's hard edges as one-pixel graphite lines, like a drawing. */
function withEdges(mesh: THREE.Mesh, lineMat: THREE.LineBasicMaterial) {
	mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, 28), lineMat));
	return mesh;
}

export function createAssemblyScene(canvasEl: HTMLCanvasElement): AssemblyScene {
	const renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: true, alpha: true });
	renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
	renderer.toneMapping = THREE.ACESFilmicToneMapping;
	renderer.toneMappingExposure = 1.05;
	renderer.outputColorSpace = THREE.SRGBColorSpace;

	const scene = new THREE.Scene();
	const pmrem = new THREE.PMREMGenerator(renderer);
	const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
	scene.environment = envTex;

	const key = new THREE.DirectionalLight('#ffffff', 1.5);
	key.position.set(4, 9, 6);
	scene.add(key);
	const rim = new THREE.DirectionalLight('#dfe6ff', 0.6);
	rim.position.set(-6, 4, -5);
	scene.add(rim);

	const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);

	const disposables: { dispose(): void }[] = [renderer, pmrem, envTex];
	const track = <T extends { dispose(): void }>(d: T) => (disposables.push(d), d);
	const geo = <T extends THREE.BufferGeometry>(g: T) => track(g);
	const lines = track(new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.3 }));
	const mesh = (g: THREE.BufferGeometry, m: THREE.Material | THREE.Material[], edges = true) =>
		edges ? withEdges(new THREE.Mesh(g, m), lines) : new THREE.Mesh(g, m);
	const std = (p: THREE.MeshStandardMaterialParameters) => track(new THREE.MeshStandardMaterial(p));

	// ---------- Materials ----------
	const blast = track(blastTexture());
	const aluminum = std({
		color: '#c7cbcf',
		metalness: 1,
		roughness: 0.55,
		roughnessMap: blast,
		bumpMap: blast,
		bumpScale: 0.25
	});
	const anodizedDark = std({ color: '#2b2f33', metalness: 0.8, roughness: 0.45 });
	const steel = std({ color: '#b3b8bd', metalness: 1, roughness: 0.22 });
	const screwSteel = std({ color: '#d4d8dc', metalness: 1, roughness: 0.24 });
	const zinc = std({ color: '#c9ccd0', metalness: 1, roughness: 0.3 });
	const holeDark = std({ color: '#0d0f10', roughness: 0.9, side: THREE.DoubleSide });
	const epoxy = std({ color: '#1b1d1f', roughness: 0.55 });
	const ceramic = std({ color: '#b59a6a', roughness: 0.6 });
	const solder = std({ color: '#d7d9db', metalness: 1, roughness: 0.25 });
	const gold = std({ color: '#d9b35e', metalness: 1, roughness: 0.25 });
	const plastic = std({ color: '#16181a', roughness: 0.7 });
	const sleeve = std({ color: '#33373b', roughness: 0.5 });
	const pcbEdge = std({ color: '#b8a27a', roughness: 0.8 });

	const root = new THREE.Group();
	scene.add(root);

	// ---------- Enclosure base (fixed) ----------
	const base = new THREE.Group();
	base.add(mesh(geo(slab(roundedRect(4.2, 3.2, 0.14), 0.12, 0.02)), aluminum));
	const wallShape = roundedRect(4.2, 3.2, 0.14);
	wallShape.holes.push(roundedRect(4.04, 3.04, 0.07));
	const walls = mesh(geo(slab(wallShape, 0.83, 0.015)), aluminum);
	walls.position.y = 0.485;
	base.add(walls);

	// Threaded bosses: a tube with a real bore, a dark threaded insert inside it.
	for (const [x, z] of HOLES) {
		const ring = new THREE.Shape();
		ring.absarc(0, 0, 0.19, 0, Math.PI * 2, false);
		ring.holes.push(circlePath(0.065));
		const boss = mesh(geo(slab(ring, 0.4, 0.01)), aluminum);
		boss.position.set(x, 0.27, z);
		base.add(boss);
		const bore = new THREE.Mesh(
			geo(new THREE.CylinderGeometry(0.064, 0.064, 0.4, 20, 1, true)),
			holeDark
		);
		bore.position.set(x, 0.27, z);
		const threads = new THREE.Mesh(geo(threadGeometry(0.058, 0.36, PITCH)), screwSteel);
		threads.position.set(x, 0.46, z);
		base.add(bore, threads);
	}

	// Vent slots and the USB-C opening on the +x wall. They are drawn as flat
	// inset faces just proud of the wall's bevelled skin, with a polygon offset,
	// so they never fight the wall for the same pixels.
	const WALL_X = 2.117;
	const inset = (mat: THREE.MeshStandardMaterial) => {
		mat.polygonOffset = true;
		mat.polygonOffsetFactor = -2;
		mat.polygonOffsetUnits = -2;
		return mat;
	};
	const slotMat = inset(std({ color: '#141618', roughness: 0.85 }));
	const portRim = inset(std({ color: '#2a2d30', metalness: 0.6, roughness: 0.4 }));
	const tongue = inset(std({ color: '#c9ccd0', metalness: 1, roughness: 0.3 }));
	const face = (shape: THREE.Shape, mat: THREE.Material, y: number, z: number, lift = 0) => {
		const m = new THREE.Mesh(geo(new THREE.ShapeGeometry(shape, 12)), mat);
		m.rotation.y = Math.PI / 2; // face +x; shape x runs along -z
		m.position.set(WALL_X + lift, y, z);
		base.add(m);
	};
	for (let i = 0; i < 9; i++) {
		const z = -1.3 + i * 0.16;
		if (z > 0.0 && z < 0.6) continue; // leave room for the port
		face(roundedRect(0.06, 0.42, 0.03), slotMat, 0.5, z);
	}
	// USB-C: a dark stadium opening with a thin rim and the bright contact tongue.
	face(roundedRect(0.4, 0.16, 0.08), portRim, 0.59, 0.3);
	face(roundedRect(0.34, 0.11, 0.055), slotMat, 0.59, 0.3, 0.001);
	face(roundedRect(0.2, 0.025, 0.012), tongue, 0.59, 0.3, 0.002);
	root.add(base);

	const shadow = new THREE.Mesh(
		geo(new THREE.PlaneGeometry(7.5, 6)),
		track(
			new THREE.MeshBasicMaterial({
				map: track(shadowTexture()),
				transparent: true,
				depthWrite: false,
				opacity: 0.5
			})
		)
	);
	shadow.rotation.x = -Math.PI / 2;
	shadow.position.y = -0.09;
	scene.add(shadow);

	// ---------- Mainboard (stage 3), carrying the chip and the shield ----------
	const board = new THREE.Group();
	const layout: PcbLayout = { pads: [], outlines: [] };
	const TOP = 0.035; // board top surface, board-local
	const up = new THREE.Vector3(0, 1, 0);
	const m4 = new THREE.Matrix4();
	const q = new THREE.Quaternion();
	const one = new THREE.Vector3(1, 1, 1);

	// U1: QFP microcontroller with gull-wing leads on four sides.
	{
		const x = -0.55;
		const z = -0.25;
		const top = std({ map: track(mcuTexture()), roughness: 0.55 });
		const body = mesh(geo(new RoundedBoxGeometry(0.62, 0.07, 0.62, 2, 0.01)), [
			epoxy,
			epoxy,
			top,
			epoxy,
			epoxy,
			epoxy
		]);
		body.position.set(x, TOP + 0.045, z);
		board.add(body);
		const leads = new THREE.InstancedMesh(
			geo(new THREE.BoxGeometry(0.11, 0.012, 0.022)),
			solder,
			48
		);
		let n = 0;
		for (let side = 0; side < 4; side++) {
			const rot = (side * Math.PI) / 2;
			for (let i = 0; i < 12; i++) {
				const v = new THREE.Vector3(0.355, 0, -0.25 + (i / 11) * 0.5).applyAxisAngle(up, rot);
				q.setFromAxisAngle(up, rot);
				m4.compose(new THREE.Vector3(x + v.x, TOP + 0.012, z + v.z), q, one);
				leads.setMatrixAt(n++, m4);
				const along = side % 2 === 0;
				layout.pads.push({
					x: x + v.x,
					z: z + v.z,
					w: along ? 0.12 : 0.03,
					d: along ? 0.03 : 0.12
				});
			}
		}
		board.add(leads);
		layout.outlines.push({ x, z, w: 0.82, d: 0.82, ref: 'U1' });
	}

	// 0402 passives: ceramic bodies with tinned end caps.
	{
		const rand = prng(29);
		const spots: [number, number, number][] = [];
		for (let i = 0; i < 14; i++) {
			const a = (i / 14) * Math.PI * 2 + rand() * 0.2;
			spots.push([
				-0.55 + Math.cos(a) * 0.62,
				-0.25 + Math.sin(a) * 0.62,
				rand() > 0.5 ? 0 : Math.PI / 2
			]);
		}
		for (let i = 0; i < 8; i++) spots.push([1.42, -0.55 + i * 0.13, Math.PI / 2]);
		for (let i = 0; i < 7; i++) spots.push([-1.3 + i * 0.16, -1.15, 0]);
		for (let i = 0; i < 6; i++) spots.push([-0.2 + i * 0.16, 0.78, 0]);
		const bodies = new THREE.InstancedMesh(
			geo(new THREE.BoxGeometry(0.06, 0.035, 0.035)),
			ceramic,
			spots.length
		);
		const caps = new THREE.InstancedMesh(
			geo(new THREE.BoxGeometry(0.02, 0.037, 0.037)),
			solder,
			spots.length * 2
		);
		spots.forEach(([x, z, rot], i) => {
			q.setFromAxisAngle(up, rot);
			m4.compose(new THREE.Vector3(x, TOP + 0.018, z), q, one);
			bodies.setMatrixAt(i, m4);
			[-1, 1].forEach((side, k) => {
				const off = new THREE.Vector3(side * 0.04, 0, 0).applyQuaternion(q);
				m4.compose(new THREE.Vector3(x + off.x, TOP + 0.018, z + off.z), q, one);
				caps.setMatrixAt(i * 2 + k, m4);
				layout.pads.push({
					x: x + off.x,
					z: z + off.z,
					w: rot === 0 ? 0.035 : 0.045,
					d: rot === 0 ? 0.045 : 0.035
				});
			});
		});
		board.add(bodies, caps);
	}

	// C1, C2: electrolytic capacitors, sleeved aluminum cans with a scored vent.
	[1.0, 1.3].forEach((x, i) => {
		const z = -1.08;
		const can = mesh(geo(new THREE.CylinderGeometry(0.12, 0.12, 0.32, 32)), [sleeve, zinc, zinc]);
		can.position.set(x, TOP + 0.16, z);
		const vent = new THREE.Mesh(geo(new THREE.BoxGeometry(0.17, 0.004, 0.012)), epoxy);
		vent.position.set(x, TOP + 0.322, z);
		const vent2 = vent.clone();
		vent2.rotation.y = Math.PI / 2;
		board.add(can, vent, vent2);
		layout.outlines.push({ x, z, w: 0.26, d: 0.26, ref: `C${i + 1}` });
		layout.pads.push({ x: x - 0.06, z, w: 0.05, d: 0.08 }, { x: x + 0.06, z, w: 0.05, d: 0.08 });
	});

	// L1: shielded power inductor.
	{
		const l = mesh(geo(new RoundedBoxGeometry(0.34, 0.2, 0.34, 3, 0.04)), anodizedDark);
		l.position.set(1.3, TOP + 0.1, 0.75);
		board.add(l);
		layout.outlines.push({ x: 1.3, z: 0.75, w: 0.34, d: 0.34, ref: 'L1' });
	}

	// Y1: crystal in a seam-welded can.
	{
		const y = mesh(geo(new RoundedBoxGeometry(0.32, 0.08, 0.14, 2, 0.02)), zinc);
		y.position.set(-1.25, TOP + 0.04, 0.55);
		board.add(y);
		layout.outlines.push({ x: -1.25, z: 0.55, w: 0.32, d: 0.14, ref: 'Y1' });
	}

	// J1: USB-C receptacle at the right edge, behind the enclosure's port cutout.
	{
		const shell = mesh(geo(new RoundedBoxGeometry(0.3, 0.1, 0.34, 3, 0.045)), steel);
		shell.position.set(1.72, TOP + 0.05, 0.3);
		const mouth = new THREE.Mesh(geo(new RoundedBoxGeometry(0.02, 0.06, 0.26, 2, 0.025)), epoxy);
		mouth.position.set(1.871, TOP + 0.05, 0.3);
		board.add(shell, mouth);
		layout.outlines.push({ x: 1.72, z: 0.3, w: 0.3, d: 0.34, ref: 'J1' });
	}

	// J2: 2 x 6 debug header, black housing and gold pins.
	{
		const housing = mesh(geo(new THREE.BoxGeometry(0.62, 0.1, 0.2)), plastic);
		housing.position.set(-0.05, TOP + 0.05, 1.05);
		const pins = new THREE.InstancedMesh(geo(new THREE.BoxGeometry(0.025, 0.24, 0.025)), gold, 12);
		for (let i = 0; i < 12; i++) {
			m4.makeTranslation(-0.3 + (i % 6) * 0.1, TOP + 0.12, 1.05 + (i < 6 ? -0.05 : 0.05));
			pins.setMatrixAt(i, m4);
		}
		board.add(housing, pins);
		layout.outlines.push({ x: -0.05, z: 1.05, w: 0.62, d: 0.2, ref: 'J2' });
	}

	// D1: status LED.
	{
		const led = new THREE.Mesh(
			geo(new THREE.BoxGeometry(0.08, 0.04, 0.05)),
			std({ color: '#f2f0e8', roughness: 0.2, emissive: '#3a2a10' })
		);
		led.position.set(1.55, TOP + 0.02, 1.2);
		board.add(led);
		layout.outlines.push({ x: 1.55, z: 1.2, w: 0.08, d: 0.05, ref: 'D1' });
	}

	// The secure element's QFN land pattern, under where it lands.
	for (let i = 0; i < 8; i++) {
		const t = -0.33 + (i / 7) * 0.66;
		layout.pads.push(
			{ x: 0.55 + t, z: -0.6, w: 0.04, d: 0.08 },
			{ x: 0.55 + t, z: 0.3, w: 0.04, d: 0.08 },
			{ x: 0.1, z: -0.15 + t, w: 0.08, d: 0.04 },
			{ x: 1.0, z: -0.15 + t, w: 0.08, d: 0.04 }
		);
	}
	layout.outlines.push({ x: 0.55, z: -0.15, w: 1.36, d: 1.36, ref: 'U2' });

	// The board itself: an FR-4 slab with real mounting holes, textured on top.
	{
		const tex = pcbTextures(layout);
		for (const t of Object.values(tex)) {
			track(t);
			t.repeat.set(1 / BOARD_W, 1 / BOARD_D);
			t.offset.set(0.5, 0.5);
		}
		const top = std({
			map: tex.map,
			bumpMap: tex.bumpMap,
			bumpScale: 0.6,
			roughnessMap: tex.roughnessMap,
			metalnessMap: tex.metalnessMap,
			metalness: 1,
			roughness: 1
		});
		const outline = roundedRect(BOARD_W, BOARD_D, 0.06);
		for (const [x, z] of HOLES) outline.holes.push(circlePath(0.075, x, -z));
		board.add(mesh(geo(slab(outline, 0.07)), [top, pcbEdge]));
	}
	root.add(board);

	// ---------- Secure element (stage 1): the orange core ----------
	const chip = new THREE.Group();
	const anodized = std({ color: '#d94e17', metalness: 0.45, roughness: 0.38 });
	const chipTop = std({ map: track(chipTexture()), metalness: 0.45, roughness: 0.38 });
	chip.add(
		mesh(geo(new RoundedBoxGeometry(0.86, 0.12, 0.86, 2, 0.015)), [
			anodized,
			anodized,
			chipTop,
			anodized,
			anodized,
			anodized
		])
	);
	{
		const term = new THREE.InstancedMesh(geo(new THREE.BoxGeometry(0.04, 0.03, 0.02)), solder, 32);
		let n = 0;
		for (let side = 0; side < 4; side++) {
			const rot = (side * Math.PI) / 2;
			for (let i = 0; i < 8; i++) {
				const v = new THREE.Vector3(-0.33 + (i / 7) * 0.66, -0.045, 0.431).applyAxisAngle(up, rot);
				q.setFromAxisAngle(up, rot);
				m4.compose(v, q, one);
				term.setMatrixAt(n++, m4);
			}
		}
		chip.add(term);
	}
	board.add(chip);

	// ---------- Shield can (stage 2): plain stamped steel with pressed stiffening ribs ----------
	// (No fine surface pattern: a dense perforation texture shimmers into moiré in motion.)
	const shield = new THREE.Group();
	const shieldTop = std({ color: '#bfc4c9', metalness: 1, roughness: 0.34 });
	shield.add(
		mesh(geo(new THREE.BoxGeometry(1.36, 0.03, 1.36)), [
			steel,
			steel,
			shieldTop,
			steel,
			steel,
			steel
		])
	);
	for (const z of [-0.32, 0.32]) {
		const rib = new THREE.Mesh(geo(new RoundedBoxGeometry(1.0, 0.018, 0.09, 2, 0.008)), steel);
		rib.position.set(0, 0.022, z);
		shield.add(rib);
	}
	for (const [x, z, w, d] of [
		[0, 0.665, 1.36, 0.03],
		[0, -0.665, 1.36, 0.03],
		[0.665, 0, 0.03, 1.36],
		[-0.665, 0, 0.03, 1.36]
	] as [number, number, number, number][]) {
		const skirt = mesh(geo(new THREE.BoxGeometry(w, 0.5, d)), steel);
		skirt.position.set(x, -0.25, z);
		shield.add(skirt);
	}
	for (const [x, z] of [
		[0.6, 0.68],
		[-0.6, 0.68],
		[0.6, -0.68],
		[-0.6, -0.68]
	]) {
		const tab = new THREE.Mesh(geo(new THREE.BoxGeometry(0.1, 0.05, 0.04)), steel);
		tab.position.set(x, -0.51, z);
		shield.add(tab);
	}
	board.add(shield);

	// ---------- Lid (stage 4), carrying the screws and the tamper seal ----------
	const lid = new THREE.Group();
	{
		const outline = roundedRect(4.2, 3.2, 0.14);
		for (const [x, z] of HOLES) outline.holes.push(circlePath(0.17, x, -z));
		// Window over the shield can (board-plane centre 0.55, -0.15).
		outline.holes.push(
			new THREE.Path(roundedRect(1.42, 1.42, 0.06, 0.55, 0.15).getPoints().reverse())
		);
		const lidTex = track(lidTexture());
		lidTex.repeat.set(1 / 4.2, 1 / 3.2);
		lidTex.offset.set(0.5, 0.5);
		const lidTop = std({
			color: '#c7cbcf',
			map: lidTex,
			metalness: 1,
			roughness: 0.55,
			roughnessMap: blast,
			bumpMap: blast,
			bumpScale: 0.25
		});
		lid.add(mesh(geo(slab(outline, 0.12, 0.02)), [lidTop, aluminum]));
		// Counterbored holes: a bore wall, a seat the screw head lands on, a through hole.
		for (const [x, z] of HOLES) {
			const bore = new THREE.Mesh(
				geo(new THREE.CylinderGeometry(0.17, 0.17, 0.1, 32, 1, true)),
				holeDark
			);
			bore.position.set(x, 0.01, z);
			const seatShape = new THREE.Shape();
			seatShape.absarc(0, 0, 0.17, 0, Math.PI * 2, false);
			seatShape.holes.push(circlePath(0.06));
			const seat = new THREE.Mesh(geo(slab(seatShape, 0.04)), aluminum);
			seat.position.set(x, -0.04, z);
			lid.add(bore, seat);
		}
	}
	{
		// A raised machined bezel around the window.
		const bezel = roundedRect(1.62, 1.62, 0.12, 0.55, 0.15);
		bezel.holes.push(
			new THREE.Path(roundedRect(1.42, 1.42, 0.06, 0.55, 0.15).getPoints().reverse())
		);
		const frame = mesh(geo(slab(bezel, 0.04, 0.012)), aluminum);
		frame.position.y = 0.08;
		lid.add(frame);
	}
	root.add(lid);

	// Socket-cap screws. Origin is the underside of the head, which comes to rest
	// on the counterbore seat (lid-local y = -0.02).
	const SEAT = -0.02;
	const screws: THREE.Group[] = [];
	for (const [x, z] of HOLES) {
		const screw = new THREE.Group();
		const head = mesh(geo(socketHeadGeometry(0.14, 0.1, 0.058)), screwSteel);
		head.position.y = 0.05;
		const socket = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.058, 0.058, 0.02, 6)), holeDark);
		socket.position.y = 0.04;
		const shank = new THREE.Mesh(
			geo(new THREE.CylinderGeometry(0.046, 0.046, 0.78, 16)),
			screwSteel
		);
		shank.position.y = -0.39;
		const thread = new THREE.Mesh(geo(threadGeometry(0.05, 0.42, PITCH)), screwSteel);
		thread.position.y = -0.38;
		const tip = new THREE.Mesh(geo(new THREE.ConeGeometry(0.046, 0.06, 16)), screwSteel);
		tip.rotation.x = Math.PI;
		tip.position.y = -0.81;
		screw.add(head, socket, shank, thread, tip);
		screw.userData.x = x;
		screw.userData.z = z;
		lid.add(screw);
		screws.push(screw);
	}

	const seal = new THREE.Mesh(
		geo(new THREE.PlaneGeometry(1.4, 0.42)),
		track(new THREE.MeshBasicMaterial({ map: track(sealTexture()), toneMapped: false }))
	);
	seal.rotation.x = -Math.PI / 2;
	seal.position.set(0.65, 0.084, 0.98); // just above the bevelled top face
	lid.add(seal);

	// Anchor points (local to each part) that the DOM callouts point at.
	const anchorTargets: { stage: number; obj: THREE.Object3D; local: THREE.Vector3 }[] = [
		{ stage: 0, obj: chip, local: new THREE.Vector3(0.43, 0.06, 0.2) },
		{ stage: 1, obj: shield, local: new THREE.Vector3(0.68, 0, 0.3) },
		{ stage: 2, obj: board, local: new THREE.Vector3(1.85, 0, 0.6) },
		{ stage: 3, obj: lid, local: new THREE.Vector3(2.1, 0.06, -1.1) },
		{ stage: 4, obj: screws[0], local: new THREE.Vector3(0.14, 0.1, 0) }
	];

	let width = 1;
	let height = 1;
	let distance = 14;
	const target = new THREE.Vector3(0, 2.2, 0);
	// Same breakpoint as the stage's CSS: below it the model sits in a band under
	// the nav, centered, instead of beside the copy.
	const mobile = window.matchMedia('(max-width: 899px)');
	const box = new THREE.Box3();
	const centre = new THREE.Vector3();
	const ndc = new THREE.Vector3();
	const aim = new THREE.Vector3();
	const tmp = new THREE.Vector3();

	return {
		render(stages, time, motion, page = 0) {
			const s = stages.map((v) => 0.55 * clamp01(v) + 0.45 * ease(v));
			// Every exploded gap also closes a little with overall page progress, so the
			// stack is always visibly descending, even partway through a long section.
			const gap = 1 - 0.3 * clamp01(page);
			const drift = (phase: number, amp: number) =>
				motion ? Math.sin(time * 0.0009 + phase) * amp : 0;

			// Each part travels its axis, then the last stretch slows into its seat.
			board.position.set(0, 0.505 + (1 - s[2]) * 2.2 * gap + drift(0, 0.03) * (1 - s[2]), 0);
			board.rotation.y = (1 - s[2]) * 0.12;

			chip.position.set(0.55, 0.095 + (1 - s[0]) * 1.0 * gap + drift(1, 0.04) * (1 - s[0]), -0.15);
			chip.rotation.y = (1 - s[0]) * -0.5;

			shield.position.set(0.55, 0.54 + (1 - s[1]) * 1.9 * gap + drift(2, 0.05) * (1 - s[1]), -0.15);
			shield.rotation.y = (1 - s[1]) * 0.35;

			lid.position.set(0, 0.96 + (1 - s[3]) * 5.0 * gap + drift(3, 0.05) * (1 - s[3]), 0);
			lid.rotation.y = (1 - s[3]) * -0.18;

			// Stage 5 runs as a sequence over its scroll range: all four screws drop
			// onto their holes, then each one drives in turn, turning one
			// revolution per thread pitch, then the tamper seal goes on.
			const p = clamp01(stages[4]);
			const drop = ease(span(p, 0, 0.18));
			screws.forEach((screw, i) => {
				const a = 0.18 + i * 0.17;
				const drive = ease(span(p, a + 0.03, a + 0.15));
				const travel = ENGAGE * (1 - drive);
				screw.position.set(
					screw.userData.x,
					SEAT + travel + (1 - drop) * (1.0 + i * 0.1),
					screw.userData.z
				);
				screw.rotation.y = -(travel / PITCH) * Math.PI * 2;
			});
			const sealP = ease(span(p, 0.88, 1));
			seal.scale.set(Math.max(0.0001, sealP), 1, 1);
			seal.visible = sealP > 0.01;

			// Frame whatever is on the table. The camera aims partway up the stack (so
			// parts visibly travel down the frame), then its distance is fitted to
			// where the stack's corners actually land on screen, so the model fills
			// the space beside the copy without ever clipping or crossing the callouts.
			const done = s.reduce((sum, v) => sum + v, 0) / STAGE_COUNT;
			box.setFromObject(root, false);
			box.getCenter(centre);
			const narrow = mobile.matches;
			aim.set(centre.x, 0.6 + (centre.y - 0.6) * (narrow ? 1 : 0.6), centre.z);
			target.lerp(aim, 0.06);
			const azimuth = THREE.MathUtils.degToRad(38 - done * 26 + drift(4, 0.8));
			const elevation = THREE.MathUtils.degToRad(22 + done * 12);
			const place = () => {
				camera.position.set(
					target.x + distance * Math.cos(elevation) * Math.sin(azimuth),
					target.y + distance * Math.sin(elevation),
					target.z + distance * Math.cos(elevation) * Math.cos(azimuth)
				);
				camera.lookAt(target);
				camera.updateMatrixWorld();
			};
			place();
			// Usable frame in NDC: clear of the nav at the top, and on desktop clear of
			// the callout column on the right.
			const lim = narrow
				? { l: -0.88, r: 0.88, t: 0.6, b: -0.86 }
				: { l: -0.9, r: 0.42, t: 0.84, b: -0.88 };
			ndc.copy(target).project(camera);
			const cx = ndc.x;
			const cy = ndc.y;
			let need = 0;
			for (let i = 0; i < 8; i++) {
				ndc
					.set(
						i & 1 ? box.max.x : box.min.x,
						i & 2 ? box.max.y : box.min.y,
						i & 4 ? box.max.z : box.min.z
					)
					.project(camera);
				const dx = ndc.x - cx;
				const dy = ndc.y - cy;
				need = Math.max(
					need,
					dx > 0 ? dx / Math.max(0.05, lim.r - cx) : -dx / Math.max(0.05, cx - lim.l),
					dy > 0 ? dy / Math.max(0.05, lim.t - cy) : -dy / Math.max(0.05, cy - lim.b)
				);
			}
			const want = distance * THREE.MathUtils.clamp(need, 0.6, 1.6);
			distance += (want - distance) * 0.08;
			place();
			(shadow.material as THREE.MeshBasicMaterial).opacity = 0.25 + done * 0.35;

			renderer.render(scene, camera);
		},
		resize(w, h) {
			width = Math.max(1, w);
			height = Math.max(1, h);
			renderer.setSize(width, height, false);
			camera.aspect = width / height;
			if (!mobile.matches) camera.setViewOffset(width, height, width * 0.1, 0, width, height);
			else camera.clearViewOffset();
			camera.updateProjectionMatrix();
		},
		anchors() {
			return anchorTargets.map(({ stage, obj, local }) => {
				tmp.copy(local);
				obj.localToWorld(tmp);
				tmp.project(camera);
				const x = (tmp.x * 0.5 + 0.5) * width;
				const y = (-tmp.y * 0.5 + 0.5) * height;
				return { stage, x, y, visible: x > 0 && x < width && y > 60 && y < height - 20 };
			});
		},
		axis() {
			const a = new THREE.Vector3(0, -0.3, 0).project(camera);
			const b = new THREE.Vector3(0, 8.5, 0).project(camera);
			return [
				(a.x * 0.5 + 0.5) * width,
				(-a.y * 0.5 + 0.5) * height,
				(b.x * 0.5 + 0.5) * width,
				(-b.y * 0.5 + 0.5) * height
			];
		},
		dispose() {
			scene.traverse((o) => {
				if (o instanceof THREE.LineSegments) o.geometry.dispose();
				if (o instanceof THREE.InstancedMesh) o.dispose();
			});
			for (const d of disposables) d.dispose();
		}
	};
}
