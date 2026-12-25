import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/** Phone body in scene units. Everything else is placed relative to it. */
const W = 1;
const H = 2.12;
const DEPTH = 0.1;
const RADIUS = 0.17;
const BEZEL = 0.035;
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

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (a: number, b: number, n: number) => {
  const t = clamp01((n - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export interface PhoneSceneOptions {
  canvas: HTMLCanvasElement;
  /** One screen per scroll step; the phone shows the next one when its back is turned. */
  screens: string[];
  glows: string[];
  icons: string[];
  still: boolean;
  /** Called once every image is on the GPU side, so nothing appears half loaded. */
  onReady: () => void;
}

export interface PhoneScene {
  render: (progress: number, seconds: number, pointer: { x: number; y: number }) => void;
  /** `textBottom` is where the opening text ends, so a narrow layout can start the phone below it. */
  resize: (width: number, height: number, textBottom: number) => void;
  dispose: () => void;
}

export function createPhoneScene({ canvas, screens, glows, icons, still, onReady }: PhoneSceneOptions): PhoneScene {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 50);
  camera.position.z = CAMERA_Z;

  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.03);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.6;

  const key = new THREE.DirectionalLight('#ffffff', 2.2);
  key.position.set(2.5, 3, 5);
  const rimLeft = new THREE.PointLight('#ffffff', 60);
  rimLeft.position.set(-3.2, 1.6, -1.2);
  const rimRight = new THREE.PointLight('#ffffff', 60);
  rimRight.position.set(3.2, -1.2, -1);
  scene.add(key, rimLeft, rimRight);

  const loader = new THREE.TextureLoader(new THREE.LoadingManager(onReady));
  const load = (url: string) => {
    const texture = loader.load(url);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return texture;
  };

  // --- Phone -------------------------------------------------------------
  const metal = new THREE.MeshStandardMaterial({ color: '#8d9096', metalness: 1, roughness: 0.24 });
  const glass = new THREE.MeshPhysicalMaterial({ color: '#050506', roughness: 0.12, clearcoat: 1 });
  const backGlass = new THREE.MeshPhysicalMaterial({ color: '#1d1f23', metalness: 0.5, roughness: 0.38, clearcoat: 0.6 });
  const lens = new THREE.MeshPhysicalMaterial({ color: '#07080c', roughness: 0.05, clearcoat: 1, metalness: 0.4 });

  const phone = new THREE.Group();
  phone.add(new THREE.Mesh(slab(W, H, RADIUS, DEPTH, 0.022), metal));

  const face = new THREE.Mesh(panel(W - 0.022, H - 0.022, RADIUS - 0.011), glass);
  face.position.z = DEPTH / 2 + 0.0015;
  phone.add(face);

  const textures = screens.map(load);
  const screenMaterial = new THREE.MeshBasicMaterial({ map: textures[0], toneMapped: false });
  const screen = new THREE.Mesh(panel(W - BEZEL * 2, H - BEZEL * 2, RADIUS - BEZEL), screenMaterial);
  screen.position.z = DEPTH / 2 + 0.004;
  phone.add(screen);

  const back = new THREE.Mesh(panel(W - 0.03, H - 0.03, RADIUS - 0.015), backGlass);
  back.position.z = -DEPTH / 2 - 0.0015;
  back.rotation.y = Math.PI;
  phone.add(back);

  const bump = new THREE.Mesh(slab(0.44, 0.44, 0.12, 0.04, 0.012), backGlass);
  bump.position.set(W / 2 - 0.27, H / 2 - 0.27, -DEPTH / 2 - 0.016);
  phone.add(bump);
  for (const [x, y] of [[0.1, 0.1], [0.1, -0.1], [-0.1, 0]]) {
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.083, 0.083, 0.035, 40), metal);
    const inner = new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.066, 0.04, 40), lens);
    for (const part of [ring, inner]) {
      part.rotation.x = Math.PI / 2;
      part.position.set(bump.position.x + x, bump.position.y + y, -DEPTH / 2 - 0.045);
      phone.add(part);
    }
  }
  for (const [x, y, height] of [[1, 0.42, 0.26], [-1, 0.5, 0.16], [-1, 0.28, 0.16], [-1, 0.74, 0.08]]) {
    const button = new THREE.Mesh(new THREE.BoxGeometry(0.014, height, 0.034), metal);
    button.position.set((x * W) / 2, y, 0);
    phone.add(button);
  }
  scene.add(phone);

  // --- Floating app icons --------------------------------------------------
  const iconBody = slab(0.4, 0.4, 0.1, 0.07, 0.016);
  const iconFace = panel(0.395, 0.395, 0.096);
  const iconMetal = new THREE.MeshStandardMaterial({ color: '#dfe1e4', metalness: 0.2, roughness: 0.35 });
  // x, y on a ring around the phone; z is depth, so some pass in front of it.
  const places: [number, number, number][] = [
    [-0.76, 0.74, -0.4], [-0.9, 0.06, 0.3], [-0.74, -0.62, 0.5],
    [0.86, 0.74, -0.3], [1.0, 0.16, 0.4], [0.88, -0.42, -0.4], [0.76, -0.94, 0.5],
  ];
  const tiles = icons.slice(0, places.length).map((url, index) => {
    const tile = new THREE.Group();
    const material = new THREE.MeshBasicMaterial({ map: load(url), transparent: true, toneMapped: false });
    const front = new THREE.Mesh(iconFace, material);
    front.position.z = 0.0365;
    tile.add(new THREE.Mesh(iconBody, iconMetal), front);
    scene.add(tile);
    return { tile, place: places[index], phase: index * 1.7 };
  });

  // --- Layout ----------------------------------------------------------------
  let viewHeight = 1;
  let viewWidth = 1;
  let textEnd = 0.5;
  let wideLayout = false;

  const resize: PhoneScene['resize'] = (width, height, textBottom) => {
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    viewHeight = 2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * CAMERA_Z;
    viewWidth = viewHeight * camera.aspect;
    textEnd = textBottom / height;
    // Same rule as the `wide` variant in globals.css.
    wideLayout = width >= 700 && camera.aspect >= 1.05;
  };

  const glowColours = glows.map((glow) => new THREE.Color(glow));
  const glow = new THREE.Color();
  const last = screens.length - 1;

  const render: PhoneScene['render'] = (progress, seconds, pointer) => {
    const step = Math.min(last - 1, Math.floor(progress));
    const local = progress - step;
    // The turn happens mid-step, so the phone rests facing you at each app.
    const turn = smooth(0.2, 0.8, local);
    const showing = turn < 0.5 ? step : step + 1;
    if (screenMaterial.map !== textures[showing]) screenMaterial.map = textures[showing];

    const wide = wideLayout;
    const settle = smooth(0.1, 0.9, progress);
    const drift = still ? 0 : 1;

    const heroHeight = wide ? 0.8 : 0.62;
    const appHeight = wide ? 0.76 : 0.54;
    const size = Math.min((mix(heroHeight, appHeight, settle) * viewHeight) / H, (0.62 * viewWidth) / W);
    // Narrow: the phone starts just under the text and runs off the bottom edge.
    const underText = 0.5 - textEnd - 0.05 - (size * H) / viewHeight / 2;
    phone.scale.setScalar(size);
    phone.position.set(
      mix(wide ? viewWidth * PHONE_X : 0, 0, settle),
      mix(wide ? -0.015 : underText, wide ? 0.0 : 0.09, settle) * viewHeight + Math.sin(seconds * 0.9) * 0.025 * drift,
      0
    );

    const restA = step === 0 ? -0.5 : step % 2 ? 0.3 : -0.3;
    const restB = (step + 1) % 2 ? 0.3 : -0.3;
    const spin = still ? 0 : turn * Math.PI * 2;
    phone.rotation.set(
      mix(0.1, 0.02, settle) - pointer.y * 0.1 * drift,
      mix(restA, restB, turn) + spin + (pointer.x * 0.22 + Math.sin(seconds * 0.5) * 0.05) * drift,
      mix(0.13, 0, settle) + Math.sin(turn * Math.PI) * 0.1 * drift
    );

    const away = smooth(0.02, 0.4, progress);
    // Icons stay on screen, and on a wide layout clear of the headline's half.
    const heroX = wide ? viewWidth * PHONE_X : 0;
    const right = (viewWidth / 2 - heroX) / size - 0.34;
    const left = wide ? heroX / size - 0.2 : right;
    for (const [index, { tile, place, phase }] of tiles.entries()) {
      // Six icons are enough beside a phone-width layout.
      tile.visible = away < 1 && (wide || index < 6);
      if (!tile.visible) continue;
      const spread = 1 + away * 1.6;
      tile.position.set(
        phone.position.x + (THREE.MathUtils.clamp(place[0], -left, right) * spread + Math.sin(seconds * 0.6 + phase) * 0.03 * drift + pointer.x * place[2] * 0.12) * size,
        phone.position.y + (place[1] * (wide ? 1 : 0.8) * spread + Math.cos(seconds * 0.75 + phase) * 0.05 * drift - pointer.y * place[2] * 0.12) * size,
        place[2]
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
  };

  const dispose = () => {
    scene.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose();
        const material = object.material as THREE.MeshBasicMaterial;
        material.map?.dispose();
        material.dispose();
      }
    });
    textures.forEach((texture) => texture.dispose());
    environment.dispose();
    pmrem.dispose();
    renderer.dispose();
  };

  return { render, resize, dispose };
}
