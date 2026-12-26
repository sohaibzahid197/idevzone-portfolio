import * as THREE from 'three';
import { LiveScreen } from '@/components/phone-screens';

/** Phone body in scene units. Everything else is placed relative to it. */
const W = 1;
const H = 2.12;
const DEPTH = 0.092;
const RADIUS = 0.14;
const BEZEL = 0.026;
const FOV = 26;
const CAMERA_Z = 8;
/** How far right of centre the phone opens on a wide layout, as a share of the width. */
const PHONE_X = 0.225;

function roundedRect(width: number, height: number, radius: number): THREE.Shape {
  const x = -width / 2;
  const y = -height / 2;
  const shape = new THREE.Shape();
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.absarc(x + width - radius, y + radius, radius, -Math.PI / 2, 0, false);
  shape.lineTo(x + width, y + height - radius);
  shape.absarc(x + width - radius, y + height - radius, radius, 0, Math.PI / 2, false);
  shape.lineTo(x + radius, y + height);
  shape.absarc(x + radius, y + height - radius, radius, Math.PI / 2, Math.PI, false);
  shape.lineTo(x, y + radius);
  shape.absarc(x + radius, y + radius, radius, Math.PI, Math.PI * 1.5, false);
  return shape;
}

/** Flat rounded panel whose texture coordinates run 0..1 across it. */
function panel(width: number, height: number, radius: number): THREE.ShapeGeometry {
  const geometry = new THREE.ShapeGeometry(roundedRect(width, height, radius), 24);
  const position = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  for (let i = 0; i < position.count; i++) {
    uv.setXY(i, position.getX(i) / width + 0.5, position.getY(i) / height + 0.5);
  }
  return geometry;
}

function slab(width: number, height: number, radius: number, depth: number, bevel: number): THREE.ExtrudeGeometry {
  const geometry = new THREE.ExtrudeGeometry(
    roundedRect(width - bevel * 2, height - bevel * 2, Math.max(0.001, radius - bevel)),
    { depth: depth - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 6, curveSegments: 24 }
  );
  geometry.center();
  return geometry;
}

/** Trims the picture instead of stretching it when the panel is a little wider than it. */
function cover(geometry: THREE.ShapeGeometry, width: number, height: number, imageAspect: number) {
  const shown = Math.min(1, imageAspect / (width / height));
  const uv = geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setY(i, 0.5 + (uv.getY(i) - 0.5) * shown);
  return geometry;
}

/** A dark photo studio: long strip lights that draw clean lines along the frame as it turns. */
function studio(): THREE.Scene {
  const room = new THREE.Scene();
  const add = (w: number, h: number, x: number, y: number, z: number, light: number, tint = '#ffffff') => {
    const material = new THREE.MeshBasicMaterial({ color: new THREE.Color(tint).multiplyScalar(light), side: THREE.DoubleSide });
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
    strip.position.set(x, y, z);
    strip.lookAt(0, 0, 0);
    room.add(strip);
  };
  room.background = new THREE.Color('#5a5d66');
  add(1.1, 9, -5, 0.5, 2.6, 15);
  add(0.5, 9, 5, 0, 3.2, 20);
  add(7, 1.6, 0, 6, 1, 9);
  add(1.4, 8, -4, 0, -4, 7, '#dfe8ff');
  add(0.7, 8, 4.4, 0, -3.6, 9, '#dfe8ff');
  add(6, 1, 0, -6, 1, 3);
  return room;
}

/** Midnight blue, lighter towards one top corner so the back is never a flat colour. */
function backTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const shade = ctx.createRadialGradient(100, 20, 10, 80, 70, 250);
  shade.addColorStop(0, '#4d68ae');
  shade.addColorStop(0.45, '#26396f');
  shade.addColorStop(1, '#0f1833');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, 128, 256);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** Two soft diagonal bands, slid across the screen as the phone turns. */
function sheenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const band = ctx.createLinearGradient(0, 130, 512, 382);
  for (const [stop, light] of [[0, 0], [0.34, 0], [0.4, 0.85], [0.53, 0.5], [0.545, 0], [0.575, 0], [0.585, 0.45], [0.625, 0.3], [0.635, 0], [1, 0]]) {
    band.addColorStop(stop, `rgba(255, 255, 255, ${light})`);
  }
  ctx.fillStyle = band;
  ctx.fillRect(0, 0, 512, 512);
  return new THREE.CanvasTexture(canvas);
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (a: number, b: number, n: number) => {
  const t = clamp01((n - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export interface PhoneSceneOptions {
  canvas: HTMLCanvasElement;
  /** App ids, one per scroll step; the phone changes app while its back is turned. */
  apps: string[];
  glows: string[];
  /** Apps whose icons float around the phone in the opening view. */
  icons: string[];
}

export interface Frame {
  progress: number;
  seconds: number;
  pointer: { x: number; y: number };
  /** Extra turn from dragging, in radians. */
  drag: number;
  /** 0..1, how much the idle floating shows; it fades out so the page can stop drawing. */
  life: number;
  still: boolean;
}

export interface PhoneScene {
  /** Returns true while a screen is still animating. */
  render: (frame: Frame) => boolean;
  tap: (step: number, seconds: number) => void;
  /** `textBottom` is where the opening text ends, so a narrow layout can start the phone below it. */
  resize: (width: number, height: number, textBottom: number) => void;
  dispose: () => void;
}

/** The icon's own colour near its edge, so the sides of the tile match its face. */
function edgeColour(image: HTMLImageElement): THREE.Color {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 16;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(image, 0, 0, 16, 16);
  const [r, g, b] = ctx.getImageData(0, 8, 1, 1).data;
  return new THREE.Color().setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace);
}

const loadImage = (url: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Could not load ${url}`));
    image.src = url;
  });

/** Resolves once the opening screen can be shown; the other images arrive as they load. */
export async function createPhoneScene({ canvas, apps, glows, icons }: PhoneSceneOptions): Promise<PhoneScene> {
  const screenImages = apps.map((id) => loadImage(`/apps/${id}-screen.webp`));
  screenImages.forEach((image) => image.catch(() => undefined));
  const firstImage = await screenImages[0];

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  // A phone that cannot keep up draws at 1.5x instead, once, and stays there.
  let watching = coarse && window.devicePixelRatio > 1.5;
  let lastFrame = 0;
  let frames = 0;
  let spent = 0;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 50);
  camera.position.z = CAMERA_Z;

  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(studio(), 0.015);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.75;

  const key = new THREE.DirectionalLight('#ffffff', 2.2);
  key.position.set(2.5, 3, 5);
  const rimLeft = new THREE.PointLight('#ffffff', 60);
  rimLeft.position.set(-3.2, 1.6, -1.2);
  const rimRight = new THREE.PointLight('#ffffff', 60);
  rimRight.position.set(3.2, -1.2, -1);
  scene.add(key, rimLeft, rimRight);

  let disposed = false;
  const prepare = <T extends THREE.Texture>(texture: T): T => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    // Upload now, so the phone does not stutter the first time it turns.
    renderer.initTexture(texture);
    return texture;
  };

  // --- Phone -------------------------------------------------------------
  const titanium = new THREE.MeshPhysicalMaterial({ color: '#6b6d74', metalness: 1, roughness: 0.27, anisotropy: 0.5 });
  const polished = new THREE.MeshStandardMaterial({ color: '#c3c5ca', metalness: 1, roughness: 0.1 });
  const seam = new THREE.MeshStandardMaterial({ color: '#4b4d54', metalness: 0.3, roughness: 0.6 });
  // Black in any light; the sheen below stands in for its reflections.
  const glass = new THREE.MeshBasicMaterial({ color: '#040405' });
  // Dark parts take less of the studio light, or they turn white at some angles.
  const dim = (envMapIntensity: number) => ({ envMap: environment.texture, envMapIntensity });
  const backMap = backTexture();
  const backGlass = new THREE.MeshPhysicalMaterial({
    map: backMap, metalness: 0.5, roughness: 0.5, clearcoat: 0.6, clearcoatRoughness: 0.2, ...dim(0.3),
  });
  const lens = new THREE.MeshPhysicalMaterial({ color: '#05060a', roughness: 0.05, clearcoat: 1, metalness: 0.4, ...dim(0.22) });
  const coating = new THREE.MeshPhysicalMaterial({ color: '#3350b0', roughness: 0.15, clearcoat: 1, metalness: 0.7, ...dim(0.4) });

  const phone = new THREE.Group();
  phone.add(new THREE.Mesh(slab(W, H, RADIUS, DEPTH, 0.016), titanium));
  // A thin bright edge where the frame meets the glass, front and back.
  for (const side of [1, -1]) {
    const edge = new THREE.Mesh(slab(W - 0.012, H - 0.012, RADIUS - 0.006, 0.01, 0.004), polished);
    edge.position.z = side * (DEPTH / 2 - 0.004);
    phone.add(edge);
  }
  // Fine lines across the frame, as on a real metal phone.
  for (const [x, y, w, h] of [
    [W / 2, H / 2 - 0.27, 0.002, 0.012], [-W / 2, H / 2 - 0.27, 0.002, 0.012],
    [W / 2, -H / 2 + 0.27, 0.002, 0.012], [-W / 2, -H / 2 + 0.27, 0.002, 0.012],
    [0.27, H / 2, 0.012, 0.002], [-0.27, -H / 2, 0.012, 0.002],
  ]) {
    const line = new THREE.Mesh(new THREE.BoxGeometry(w, h, DEPTH - 0.034), seam);
    line.position.set(x, y, 0);
    phone.add(line);
  }

  const face = new THREE.Mesh(panel(W - 0.018, H - 0.018, RADIUS - 0.009), glass);
  face.position.z = DEPTH / 2 + 0.0025;
  phone.add(face);

  const screens: ({ live: LiveScreen; texture: THREE.CanvasTexture } | null)[] = apps.map(() => null);
  const addScreen = (index: number, image: HTMLImageElement) => {
    if (disposed) return;
    const live = new LiveScreen(apps[index], image, coarse ? 1 : 1.5);
    live.update(0, false);
    screens[index] = { live, texture: prepare(new THREE.CanvasTexture(live.canvas)) };
  };
  addScreen(0, firstImage);
  screenImages.forEach((image, index) => {
    if (index > 0) image.then((loaded) => addScreen(index, loaded), () => undefined);
  });

  const screenMaterial = new THREE.MeshBasicMaterial({ map: screens[0]!.texture, toneMapped: false });
  const screen = new THREE.Mesh(
    cover(panel(W - BEZEL * 2, H - BEZEL * 2, RADIUS - BEZEL), W - BEZEL * 2, H - BEZEL * 2, firstImage.naturalWidth / firstImage.naturalHeight),
    screenMaterial
  );
  screen.position.z = DEPTH / 2 + 0.005;
  phone.add(screen);

  // Light on the glass, faint enough to keep the app readable.
  const sheenMap = sheenTexture();
  const sheenMaterial = new THREE.MeshBasicMaterial({
    map: sheenMap, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
  });
  const sheen = new THREE.Mesh(panel(W - 0.018, H - 0.018, RADIUS - 0.009), sheenMaterial);
  sheen.position.z = DEPTH / 2 + 0.007;
  phone.add(sheen);

  const back = new THREE.Mesh(panel(W - 0.018, H - 0.018, RADIUS - 0.009), backGlass);
  back.position.z = -DEPTH / 2 - 0.0025;
  back.rotation.y = Math.PI;
  phone.add(back);

  // A phone of no particular make: two lenses and a light in a level row.
  const disc = (radius: number, depth: number, x: number, z: number, material: THREE.Material) => {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, depth, 64), material);
    mesh.rotation.x = Math.PI / 2;
    mesh.position.set(x, H / 2 - 0.25, -DEPTH / 2 - z);
    phone.add(mesh);
  };
  for (const x of [0.2, -0.04]) {
    disc(0.1, 0.03, x, 0.012, titanium);
    disc(0.092, 0.004, x, 0.0275, polished);
    disc(0.086, 0.004, x, 0.029, lens);
    disc(0.046, 0.002, x, 0.0315, coating);
    disc(0.028, 0.002, x, 0.0325, lens);
  }
  disc(0.022, 0.006, -0.2, 0.004, new THREE.MeshStandardMaterial({ color: '#f4ead2', roughness: 0.35 }));
  for (const [y, length] of [[0.3, 0.2], [0.62, 0.32]]) {
    const button = new THREE.Mesh(slab(0.02, length, 0.009, 0.036, 0.004), titanium);
    button.position.set(W / 2 + 0.003, y, 0);
    phone.add(button);
  }

  // The next app's icon sits on the back, so the turn introduces it.
  const crestMaterial = new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false });
  const crest = new THREE.Mesh(panel(0.46, 0.46, 0.11), crestMaterial);
  crest.position.z = -DEPTH / 2 - 0.005;
  crest.rotation.y = Math.PI;
  crest.visible = false;
  phone.add(crest);
  scene.add(phone);

  // --- Floating app icons --------------------------------------------------
  const iconBody = slab(0.4, 0.4, 0.1, 0.07, 0.016);
  const iconFace = panel(0.395, 0.395, 0.096);
  // x, y on a ring around the phone; z is depth, so some pass in front of it.
  const places: [number, number, number][] = [
    [-0.76, 0.74, -0.4], [-0.9, 0.06, 0.3], [-0.74, -0.62, 0.5],
    [0.86, 0.74, -0.3], [1.0, 0.16, 0.4], [0.88, -0.42, -0.4], [0.76, -0.94, 0.5],
  ];
  const iconTextures = new Map<string, THREE.Texture>();
  const iconColours = new Map<string, THREE.Color>();
  for (const id of new Set([...icons, ...apps])) {
    loadImage(`/apps/${id}-icon.webp`).then(
      (image) => {
        if (disposed) return;
        const texture = new THREE.Texture(image);
        texture.needsUpdate = true;
        iconColours.set(id, edgeColour(image));
        iconTextures.set(id, prepare(texture));
      },
      () => undefined
    );
  }
  const tiles = places.slice(0, icons.length).map((place, index) => {
    const tile = new THREE.Group();
    const material = new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false });
    const front = new THREE.Mesh(iconFace, material);
    front.position.z = 0.0365;
    const side = new THREE.MeshStandardMaterial({ metalness: 0.2, roughness: 0.35 });
    tile.add(new THREE.Mesh(iconBody, side), front);
    tile.visible = false;
    scene.add(tile);
    return { tile, material, side, id: icons[index], place, phase: index * 1.7 };
  });

  // --- Layout ----------------------------------------------------------------
  let viewHeight = 1;
  let viewWidth = 1;
  let textEnd = 0.5;
  let wideLayout = false;
  /** A phone held sideways: the 3D phone shrinks to sit below the menu bar. */
  let sideways = false;
  /** Too narrow for icons between the text and the phone. */
  let cramped = false;
  /** A squarer screen, such as a tablet on its side: a smaller phone leaves room for the icons. */
  let square = false;
  /** An upright tablet, with room for a larger phone. */
  let tall = false;

  const resize: PhoneScene['resize'] = (width, height, textBottom) => {
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    viewHeight = 2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * CAMERA_Z;
    viewWidth = viewHeight * camera.aspect;
    textEnd = textBottom / height;
    // Same rule as the `wide` variant in globals.css.
    wideLayout = width >= 560 && camera.aspect >= 1.05;
    sideways = wideLayout && height <= 500;
    cramped = wideLayout && width < 800;
    square = wideLayout && camera.aspect <= 1.45;
    tall = !wideLayout && height >= 1000;
  };

  const glowColours = glows.map((glow) => new THREE.Color(glow));
  const glow = new THREE.Color();
  const last = apps.length - 1;
  let shown = 0;

  const keepUp = (seconds: number) => {
    const elapsed = seconds - lastFrame;
    lastFrame = seconds;
    if (elapsed <= 0 || elapsed > 0.25) return;
    frames += 1;
    // The first frames also load images, so they do not count.
    if (frames > 30) spent += elapsed;
    if (frames < 90) return;
    if (spent / 60 > 1 / 40) {
      renderer.setPixelRatio(1.5);
      watching = false;
    }
    frames = 30;
    spent = 0;
  };

  const render: PhoneScene['render'] = ({ progress, seconds, pointer, drag, life, still }) => {
    if (watching) keepUp(seconds);
    const step = Math.min(last - 1, Math.floor(progress));
    const local = progress - step;
    // The turn happens mid-step, so the phone rests facing you at each app.
    const turn = smooth(0.2, 0.8, local);
    const showing = turn < 0.5 ? step : step + 1;
    // An app whose image failed to load is skipped rather than shown blank.
    if (screens[showing] && screenMaterial.map !== screens[showing].texture) {
      screens[shown]?.live.reset();
      shown = showing;
      screenMaterial.map = screens[showing].texture;
    }
    const current = screens[shown]!;
    if (Math.abs(progress - shown) < 0.16) current.live.play(seconds);
    if (current.live.update(seconds, still)) current.texture.needsUpdate = true;

    const crestTexture = iconTextures.get(apps[step + 1]);
    crest.visible = Boolean(crestTexture);
    if (crestTexture && crestMaterial.map !== crestTexture) {
      crestMaterial.map = crestTexture;
      crestMaterial.needsUpdate = true;
    }

    const wide = wideLayout;
    const settle = smooth(0.1, 0.9, progress);
    const drift = still ? 0 : life;

    const heroHeight = sideways ? 0.74 : square ? 0.68 : wide ? 0.8 : 0.62;
    const appHeight = sideways ? 0.74 : wide ? 0.76 : tall ? 0.56 : 0.46;
    const heroLift = sideways ? -0.06 : -0.015;
    const appLift = sideways ? -0.06 : wide ? 0 : tall ? 0.02 : 0.05;
    const size = Math.min((mix(heroHeight, appHeight, settle) * viewHeight) / H, (0.62 * viewWidth) / W);
    // Narrow: the phone starts just under the text and runs off the bottom edge.
    const underText = 0.5 - textEnd - 0.05 - (size * H) / viewHeight / 2;
    phone.scale.setScalar(size);
    phone.position.set(
      mix(wide ? viewWidth * PHONE_X : 0, 0, settle),
      mix(wide ? heroLift : underText, appLift, settle) * viewHeight + Math.sin(seconds * 0.9) * 0.025 * drift,
      0
    );

    const restA = step === 0 ? -0.5 : step % 2 ? 0.3 : -0.3;
    const restB = (step + 1) % 2 ? 0.3 : -0.3;
    const spin = still ? 0 : turn * Math.PI * 2;
    phone.rotation.set(
      mix(0.1, 0.02, settle) - pointer.y * 0.1,
      mix(restA, restB, turn) + spin + drag + pointer.x * 0.22 + Math.sin(seconds * 0.5) * 0.05 * drift,
      mix(0.13, 0, settle) + Math.sin(turn * Math.PI) * 0.1 * drift
    );

    // The bands cross the glass as it turns, and drift a little while the phone floats.
    const facing = Math.sin(phone.rotation.y);
    sheenMap.offset.x = facing * 0.9 + 0.12 + Math.sin(seconds * 0.45) * 0.05 * drift;
    sheenMaterial.opacity = 0.035 + Math.min(1, Math.abs(facing) * 1.6) * 0.05;
    rimLeft.position.y = 1.6 + Math.sin(seconds * 0.6) * 1.1 * drift;
    rimRight.position.y = -1.2 + Math.cos(seconds * 0.5) * 1.1 * drift;

    const away = smooth(0.02, 0.4, progress);
    // Icons stay on screen, and on a wide layout clear of the headline's half.
    const heroX = wide ? viewWidth * PHONE_X : 0;
    const right = (viewWidth / 2 - heroX) / size - 0.34;
    const left = wide ? heroX / size - 0.2 : right;
    const heroY = (wide ? heroLift : underText) * viewHeight;
    for (const [index, item] of tiles.entries()) {
      const { tile, material, side, place, phase } = item;
      const texture = iconTextures.get(item.id);
      // Six icons are enough beside a phone-width layout.
      tile.visible = Boolean(texture) && away < 1 && (wide ? !cramped || place[0] > 0 : index < 6);
      if (!tile.visible) continue;
      if (material.map !== texture) {
        material.map = texture!;
        side.color.copy(iconColours.get(item.id)!);
        material.needsUpdate = true;
      }
      const x = THREE.MathUtils.clamp(place[0], -left, right);
      // Where there is no room beside the phone, icons go behind it, never over its screen.
      const z = Math.abs(x) < 0.74 ? -0.6 : place[2];
      // They leave to the right and outwards, never across the headline.
      const push = 1 + (x > 0 ? away * 1.6 : 0);
      tile.position.set(
        heroX + (x * push + Math.sin(seconds * 0.6 + phase) * 0.03 * drift + pointer.x * z * 0.12) * size,
        heroY + (place[1] * (wide ? 1 : 0.8) * (1 + away * 0.5) + Math.cos(seconds * 0.75 + phase) * 0.05 * drift - pointer.y * z * 0.12) * size,
        z
      );
      tile.scale.setScalar(size * (1 - away));
      tile.rotation.set(
        Math.sin(seconds * 0.5 + phase) * 0.16 * drift,
        -place[0] * 0.38 + Math.sin(seconds * 0.4 + phase) * 0.2 * drift,
        Math.sin(phase) * 0.14
      );
    }

    glow.copy(glowColours[step]).lerp(glowColours[step + 1], turn);
    rimLeft.color.copy(glow);
    rimRight.color.copy(glow);

    renderer.render(scene, camera);
    return !still && current.live.playing;
  };

  const tap: PhoneScene['tap'] = (step, seconds) => {
    if (step === shown) screens[step]?.live.tap(seconds);
  };

  const dispose = () => {
    disposed = true;
    scene.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose();
        const material = object.material as THREE.MeshBasicMaterial;
        material.dispose();
      }
    });
    screens.forEach((item) => item?.texture.dispose());
    iconTextures.forEach((texture) => texture.dispose());
    sheenMap.dispose();
    backMap.dispose();
    environment.dispose();
    pmrem.dispose();
    renderer.dispose();
  };

  return { render, tap, resize, dispose };
}
