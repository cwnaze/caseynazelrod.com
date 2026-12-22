import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

/**
 * The hardened security module: a procedural exploded-view assembly.
 *
 * Every part is built in code (no model files), parented the way the real thing
 * goes together: the chip and shield ride on the board, the screws ride on the
 * lid. Each scroll stage (0..1) moves one part from its exploded offset to its
 * seated position, so scrolling down assembles the unit and scrolling up takes
 * it apart again.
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
	render(stages: readonly number[], time: number, motion: boolean): void;
	resize(width: number, height: number): void;
	anchors(): AnchorReading[];
	dispose(): void;
}

const INK = '#14171a';

// Exponential ease-out: fast travel, long settle, no overshoot.
const settle = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

function canvasTexture(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
	const canvas = document.createElement('canvas');
	canvas.width = w;
	canvas.height = h;
	const ctx = canvas.getContext('2d')!;
	draw(ctx);
	const tex = new THREE.CanvasTexture(canvas);
	tex.colorSpace = THREE.SRGBColorSpace;
	tex.anisotropy = 8;
	return tex;
}

function pcbTexture() {
	return canvasTexture(1024, 740, (ctx) => {
		ctx.fillStyle = '#1a1e21';
		ctx.fillRect(0, 0, 1024, 740);
		// Deterministic pseudo-random traces so every visit draws the same board.
		let seed = 7;
		const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
		ctx.lineCap = 'square';
		for (let i = 0; i < 70; i++) {
			const x = 40 + rand() * 940;
			const y = 40 + rand() * 660;
			const horizontal = rand() > 0.5;
			const len = 80 + rand() * 260;
			ctx.strokeStyle = rand() > 0.82 ? '#9a7a43' : '#2f363c';
			ctx.lineWidth = rand() > 0.7 ? 6 : 3;
			ctx.beginPath();
			ctx.moveTo(x, y);
			if (horizontal) {
				ctx.lineTo(x + len, y);
				ctx.lineTo(x + len + 30, y + 30);
			} else {
				ctx.lineTo(x, y + len);
				ctx.lineTo(x + 30, y + len + 30);
			}
			ctx.stroke();
		}
		ctx.fillStyle = '#b48d4c';
		for (let i = 0; i < 40; i++) {
			ctx.beginPath();
			ctx.arc(40 + rand() * 944, 40 + rand() * 660, 7, 0, Math.PI * 2);
			ctx.fill();
		}
		ctx.fillStyle = '#d9dcd8';
		ctx.font = '600 26px monospace';
		ctx.fillText('CN-SM1  REV D', 48, 700);
	});
}

function chipTexture() {
	return canvasTexture(512, 512, (ctx) => {
		ctx.fillStyle = '#e2531b';
		ctx.fillRect(0, 0, 512, 512);
		ctx.strokeStyle = 'rgba(20,23,26,0.55)';
		ctx.lineWidth = 6;
		ctx.strokeRect(40, 40, 432, 432);
		ctx.fillStyle = 'rgba(20,23,26,0.75)';
		ctx.font = '700 150px sans-serif';
		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		ctx.fillText('SE', 256, 236);
		ctx.font = '600 40px monospace';
		ctx.fillText('SECURE', 256, 370);
		ctx.beginPath();
		ctx.arc(90, 90, 16, 0, Math.PI * 2);
		ctx.fill();
	});
}

function sealTexture() {
	return canvasTexture(1024, 300, (ctx) => {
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
		ctx.font = '700 84px sans-serif';
		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		ctx.fillText('TAMPER EVIDENT', 512, 130);
		ctx.font = '600 40px monospace';
		ctx.fillText('VOID IF REMOVED · CN', 512, 230);
	});
}

function shadowTexture() {
	return canvasTexture(256, 256, (ctx) => {
		const g = ctx.createRadialGradient(128, 128, 10, 128, 128, 128);
		g.addColorStop(0, 'rgba(20,23,26,0.55)');
		g.addColorStop(1, 'rgba(20,23,26,0)');
		ctx.fillStyle = g;
		ctx.fillRect(0, 0, 256, 256);
	});
}

/** Draw every mesh's hard edges as one-pixel graphite lines, like a drawing. */
function withEdges(mesh: THREE.Mesh, lineMat: THREE.LineBasicMaterial) {
	const edges = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, 28), lineMat);
	mesh.add(edges);
	return mesh;
}

export function createAssemblyScene(canvas: HTMLCanvasElement): AssemblyScene {
	const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
	renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
	renderer.toneMapping = THREE.ACESFilmicToneMapping;
	renderer.toneMappingExposure = 1.05;
	renderer.outputColorSpace = THREE.SRGBColorSpace;

	const scene = new THREE.Scene();
	const pmrem = new THREE.PMREMGenerator(renderer);
	const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
	scene.environment = envTex;

	const key = new THREE.DirectionalLight('#ffffff', 1.4);
	key.position.set(4, 9, 6);
	scene.add(key);

	const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);

	const disposables: { dispose(): void }[] = [renderer, pmrem, envTex];
	const track = <T extends { dispose(): void }>(d: T) => (disposables.push(d), d);

	const aluminum = track(
		new THREE.MeshStandardMaterial({ color: '#c9cdd1', metalness: 1, roughness: 0.42 })
	);
	const steel = track(
		new THREE.MeshStandardMaterial({ color: '#aab0b6', metalness: 1, roughness: 0.26 })
	);
	const darkSteel = track(
		new THREE.MeshStandardMaterial({ color: '#3b4147', metalness: 0.9, roughness: 0.4 })
	);
	const pcbSide = track(new THREE.MeshStandardMaterial({ color: '#1a1e21', roughness: 0.7 }));
	const pcbTop = track(
		new THREE.MeshStandardMaterial({ map: track(pcbTexture()), roughness: 0.62, metalness: 0.1 })
	);
	const component = track(new THREE.MeshStandardMaterial({ color: '#2a2f34', roughness: 0.5 }));
	const anodized = track(
		new THREE.MeshStandardMaterial({ color: '#e2531b', metalness: 0.55, roughness: 0.34 })
	);
	const chipTop = track(
		new THREE.MeshStandardMaterial({
			map: track(chipTexture()),
			metalness: 0.55,
			roughness: 0.34
		})
	);
	const lines = track(
		new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.32 })
	);

	const geo = <T extends THREE.BufferGeometry>(g: T) => track(g);
	const mesh = (g: THREE.BufferGeometry, m: THREE.Material | THREE.Material[]) =>
		withEdges(new THREE.Mesh(g, m), lines);

	const root = new THREE.Group();
	scene.add(root);

	// --- Enclosure base: a machined tray with corner bosses. Fixed in place.
	const base = new THREE.Group();
	base.add(mesh(geo(new RoundedBoxGeometry(4.2, 0.14, 3.2, 3, 0.05)), aluminum));
	const walls: [number, number, number, number][] = [
		[0, 1.56, 4.2, 0.08],
		[0, -1.56, 4.2, 0.08],
		[2.06, 0, 0.08, 3.2],
		[-2.06, 0, 0.08, 3.2]
	];
	for (const [x, z, w, d] of walls) {
		const wall = mesh(geo(new THREE.BoxGeometry(w, 0.52, d)), aluminum);
		wall.position.set(x, 0.3, z);
		base.add(wall);
	}
	const corners: [number, number][] = [
		[1.8, 1.3],
		[-1.8, 1.3],
		[1.8, -1.3],
		[-1.8, -1.3]
	];
	for (const [x, z] of corners) {
		const boss = mesh(geo(new THREE.CylinderGeometry(0.16, 0.16, 0.4, 24)), aluminum);
		boss.position.set(x, 0.27, z);
		base.add(boss);
	}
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
	shadow.position.y = -0.08;
	scene.add(shadow);

	// --- Mainboard (stage 3 seats it into the base), carrying chip and shield.
	const board = new THREE.Group();
	board.add(
		mesh(geo(new THREE.BoxGeometry(3.7, 0.07, 2.7)), [
			pcbSide,
			pcbSide,
			pcbTop,
			pcbSide,
			pcbSide,
			pcbSide
		])
	);
	const parts: [number, number, number, number, number][] = [
		[-1.1, 0.7, 0.7, 0.12, 0.45],
		[-1.2, -0.6, 0.5, 0.1, 0.5],
		[1.35, -0.8, 0.5, 0.22, 0.7],
		[-0.3, -0.85, 0.9, 0.08, 0.3]
	];
	for (const [x, z, w, h, d] of parts) {
		const c = mesh(geo(new THREE.BoxGeometry(w, h, d)), component);
		c.position.set(x, 0.035 + h / 2, z);
		board.add(c);
	}
	root.add(board);

	// --- Secure element (stage 1): the orange core, seats onto the board.
	const chip = mesh(geo(new THREE.BoxGeometry(0.86, 0.12, 0.86)), [
		anodized,
		anodized,
		chipTop,
		anodized,
		anodized,
		anodized
	]);
	board.add(chip);

	// --- Shield can (stage 2): stamped steel shell that closes over the chip.
	const shield = new THREE.Group();
	shield.add(mesh(geo(new THREE.BoxGeometry(1.36, 0.035, 1.36)), steel));
	for (const [x, z, w, d] of [
		[0, 0.665, 1.36, 0.03],
		[0, -0.665, 1.36, 0.03],
		[0.665, 0, 0.03, 1.36],
		[-0.665, 0, 0.03, 1.36]
	] as [number, number, number, number][]) {
		const skirt = mesh(geo(new THREE.BoxGeometry(w, 0.26, d)), steel);
		skirt.position.set(x, -0.13, z);
		shield.add(skirt);
	}
	for (let i = 0; i < 5; i++) {
		const vent = mesh(geo(new THREE.BoxGeometry(0.9, 0.012, 0.05)), darkSteel);
		vent.position.set(0, 0.02, -0.4 + i * 0.2);
		shield.add(vent);
	}
	board.add(shield);

	// --- Lid (stage 4), carrying the screws and the tamper seal (stage 5).
	const lid = new THREE.Group();
	lid.add(mesh(geo(new RoundedBoxGeometry(4.2, 0.12, 3.2, 3, 0.05)), aluminum));
	root.add(lid);

	const screws: THREE.Group[] = [];
	for (const [x, z] of corners) {
		const screw = new THREE.Group();
		const head = mesh(geo(new THREE.CylinderGeometry(0.15, 0.15, 0.07, 28)), steel);
		const socket = mesh(geo(new THREE.CylinderGeometry(0.07, 0.07, 0.072, 6)), darkSteel);
		const shaft = mesh(geo(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 16)), steel);
		shaft.position.y = -0.28;
		screw.add(head, socket, shaft);
		screw.userData.x = x;
		screw.userData.z = z;
		lid.add(screw);
		screws.push(screw);
	}

	const seal = new THREE.Mesh(
		geo(new THREE.PlaneGeometry(1.7, 0.5)),
		track(new THREE.MeshBasicMaterial({ map: track(sealTexture()), toneMapped: false }))
	);
	seal.rotation.x = -Math.PI / 2;
	seal.position.set(0, 0.062, 1.05);
	lid.add(seal);

	// Anchor points (local to each part) that the DOM callouts point at.
	const anchorTargets: { stage: number; obj: THREE.Object3D; local: THREE.Vector3 }[] = [
		{ stage: 0, obj: chip, local: new THREE.Vector3(0.43, 0.06, 0.2) },
		{ stage: 1, obj: shield, local: new THREE.Vector3(0.68, 0, 0.3) },
		{ stage: 2, obj: board, local: new THREE.Vector3(1.85, 0, 0.6) },
		{ stage: 3, obj: lid, local: new THREE.Vector3(2.1, 0.06, 0.4) },
		{ stage: 4, obj: screws[0], local: new THREE.Vector3(0.15, 0.04, 0) }
	];

	let width = 1;
	let height = 1;
	let distance = 14;
	const target = new THREE.Vector3(0, 2.2, 0);
	const box = new THREE.Box3();
	const sphere = new THREE.Sphere();
	const tmp = new THREE.Vector3();

	return {
		render(stages, time, motion) {
			const s = stages.map((v) => settle(clamp01(v)));
			const drift = (phase: number, amp: number) =>
				motion ? Math.sin(time * 0.0009 + phase) * amp : 0;

			// Seated positions plus exploded offsets that collapse to zero as each stage completes.
			board.position.set(0, 0.47 + (1 - s[2]) * 1.7 + drift(0, 0.03) * (1 - s[2]), 0);
			board.rotation.y = (1 - s[2]) * 0.12;

			chip.position.set(0.55, 0.095 + (1 - s[0]) * 1.15 + drift(1, 0.04) * (1 - s[0]), -0.15);
			chip.rotation.y = (1 - s[0]) * -0.5;

			shield.position.set(0.55, 0.3 + (1 - s[1]) * 2.25 + drift(2, 0.05) * (1 - s[1]), -0.15);
			shield.rotation.y = (1 - s[1]) * 0.35;

			lid.position.set(0, 0.6 + (1 - s[3]) * 4.6 + drift(3, 0.05) * (1 - s[3]), 0);
			lid.rotation.y = (1 - s[3]) * -0.18;

			for (const screw of screws) {
				screw.position.set(screw.userData.x, 0.095 + (1 - s[4]) * 0.95, screw.userData.z);
				screw.rotation.y = (1 - s[4]) * Math.PI * 6;
			}
			seal.scale.set(Math.max(0.0001, s[4]), 1, 1);
			seal.visible = s[4] > 0.01;

			// Frame whatever is on the table: fit the camera to the stack's bounding
			// sphere every frame, smoothed, so nothing clips while the unit closes up and
			// the camera naturally moves in as it gets smaller.
			const done = s.reduce((a, b) => a + b, 0) / STAGE_COUNT;
			box.setFromObject(root, false);
			box.getBoundingSphere(sphere);
			const narrow = width / height < 0.9;
			const fit =
				(sphere.radius * (narrow ? 1.18 : 1.32)) /
				Math.sin(THREE.MathUtils.degToRad(camera.fov / 2));
			const fitH = fit / Math.min(1, camera.aspect * 1.1);
			distance += (fitH - distance) * 0.12;
			target.lerp(sphere.center, 0.12);
			const azimuth = THREE.MathUtils.degToRad(38 - done * 26 + drift(4, 0.8));
			const elevation = THREE.MathUtils.degToRad(22 + done * 12);
			camera.position.set(
				target.x + distance * Math.cos(elevation) * Math.sin(azimuth),
				target.y + distance * Math.sin(elevation),
				target.z + distance * Math.cos(elevation) * Math.cos(azimuth)
			);
			camera.lookAt(target);
			(shadow.material as THREE.MeshBasicMaterial).opacity = 0.25 + done * 0.35;

			renderer.render(scene, camera);
		},
		resize(w, h) {
			width = Math.max(1, w);
			height = Math.max(1, h);
			renderer.setSize(width, height, false);
			camera.aspect = width / height;
			if (width / height >= 0.9) camera.setViewOffset(width, height, width * 0.1, 0, width, height);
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
		dispose() {
			scene.traverse((o) => {
				if (o instanceof THREE.LineSegments) o.geometry.dispose();
			});
			for (const d of disposables) d.dispose();
		}
	};
}
