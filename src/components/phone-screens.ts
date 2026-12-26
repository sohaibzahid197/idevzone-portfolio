/**
 * What the 3D phone shows. Each app draws itself onto a 2D canvas that becomes
 * the phone's screen, so it can react to a tap instead of being a picture.
 */
const W = 640;
const H = 1420;

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const easeOut = (n: number) => 1 - Math.pow(1 - clamp01(n), 3);
const backOut = (n: number) => {
  const t = clamp01(n) - 1;
  return 1 + 2.2 * t * t * t + 1.2 * t * t;
};

interface Painter {
  /** Seconds the animation runs after it starts or is tapped. */
  length: number;
  paint: (ctx: CanvasRenderingContext2D, seconds: number, taps: number, scale: number, image: HTMLImageElement) => void;
}

function rounded(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function warning(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = size * 0.14;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y - size * 0.5);
  ctx.lineTo(x + size * 0.56, y + size * 0.45);
  ctx.lineTo(x - size * 0.56, y + size * 0.45);
  ctx.closePath();
  ctx.moveTo(x, y - size * 0.1);
  ctx.lineTo(x, y + size * 0.12);
  ctx.stroke();
}

const FONT = 'system-ui, Helvetica, Arial, sans-serif';
const RIVER = '#2196b5';
const ALERT = '#ff6200';

/** Where each tap reports an accident: the pin's tip, the road, its direction and how far away it is. */
const ACCIDENTS = [
  [430, 630, 'King George Hwy', 'Eastbound', '0.6 km away'],
  [440, 816, 'Water St', 'Westbound', '1.4 km away'],
  [152, 610, 'Newcastle Blvd', 'Northbound', '2.1 km away'],
  [404, 506, 'Route 11', 'Southbound', '1.8 km away'],
] as const;

/** MiRiver's map pin, with its tip at 0, 0. */
function accidentPin(ctx: CanvasRenderingContext2D, scale: number) {
  ctx.save();
  ctx.scale(1.7, 1.7);
  ctx.translate(-24, -72);
  const shape = new Path2D('M24 0C10.8 0 0 10.8 0 22C0 40 24 72 24 72S48 40 48 22C48 10.8 37.2 0 24 0Z');
  ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
  ctx.shadowBlur = 16 * scale;
  ctx.shadowOffsetY = 8 * scale;
  ctx.fillStyle = ALERT;
  ctx.fill(shape);
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2.6;
  ctx.stroke(shape);
  warning(ctx, 24, 22, 18);
  ctx.restore();
}

/** The picture shows five reports. This adds the sixth, with its pin and its card. */
const miriver: Painter = {
  length: 1.9,
  paint(ctx, seconds, taps, scale) {
    const drop = clamp01((seconds - 0.25) / 0.45);
    const card = backOut((seconds - 0.8) / 0.6);
    const [x, y, road, direction, distance] = ACCIDENTS[taps % ACCIDENTS.length];

    if (seconds > 0.7) {
      ctx.fillStyle = '#fff';
      ctx.fillRect(104, 146, 200, 26);
      ctx.fillStyle = '#82909f';
      ctx.font = `500 18px ${FONT}`;
      ctx.fillText('6 active reports', 105, 165);
      const pop = 1 + Math.sin(clamp01((seconds - 0.7) / 0.35) * Math.PI) * 0.25;
      ctx.save();
      ctx.translate(124, 237);
      ctx.scale(pop, pop);
      ctx.fillStyle = '#59b0c8';
      rounded(ctx, -16, -13, 32, 26, 13);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = `700 16px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('6', 0, 6);
      ctx.restore();
    }

    if (drop > 0) {
      for (const delay of [0.65, 0.95]) {
        const ring = clamp01((seconds - delay) / 0.9);
        if (ring <= 0 || ring >= 1) continue;
        ctx.strokeStyle = `rgba(255, 98, 0, ${1 - ring})`;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.ellipse(x, y, 20 + ring * 100, 10 + ring * 50, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.save();
      ctx.globalAlpha = clamp01(drop * 4);
      ctx.translate(x, y - (1 - easeOut(drop)) * 260);
      accidentPin(ctx, scale);
      ctx.restore();
    }

    if (seconds <= 0.8) return;
    ctx.save();
    ctx.globalAlpha = clamp01((seconds - 0.8) / 0.2);
    ctx.translate(0, (1 - card) * 220);
    ctx.shadowColor = 'rgba(15, 35, 50, 0.26)';
    ctx.shadowBlur = 40 * scale;
    ctx.shadowOffsetY = 14 * scale;
    ctx.fillStyle = '#fff';
    rounded(ctx, 26, 950, 588, 196, 30);
    ctx.fill();
    ctx.shadowColor = 'transparent';

    ctx.fillStyle = ALERT;
    ctx.beginPath();
    ctx.arc(92, 1016, 39, 0, Math.PI * 2);
    ctx.fill();
    warning(ctx, 92, 1016, 34);

    ctx.fillStyle = '#16202d';
    ctx.font = `700 29px ${FONT}`;
    ctx.fillText(road, 152, 1009);
    ctx.fillStyle = '#10b981';
    rounded(ctx, 520, 984, 70, 30, 15);
    ctx.fill();
    ctx.fillStyle = ALERT;
    rounded(ctx, 152, 1027, 118, 32, 16);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.font = `700 17px ${FONT}`;
    ctx.fillText('NEW', 555, 1005);
    ctx.fillText('ACCIDENT', 211, 1049);
    ctx.textAlign = 'start';
    ctx.fillStyle = RIVER;
    ctx.font = `600 20px ${FONT}`;
    ctx.fillText(direction, 284, 1050);

    ctx.fillStyle = '#e4e7eb';
    ctx.fillRect(152, 1078, 438, 2);
    ctx.fillStyle = '#d3edf3';
    rounded(ctx, 152, 1095, 54, 28, 9);
    ctx.fill();
    ctx.fillStyle = '#1a7a95';
    ctx.font = `700 16px ${FONT}`;
    ctx.fillText('YOU', 162, 1115);
    ctx.fillStyle = '#66717e';
    ctx.font = `500 20px ${FONT}`;
    ctx.fillText(`${distance}  ·  just now`, 222, 1116);
    ctx.restore();
  },
};

const GREEN = '#00281c';
const CREAM = '#f8f3e6';
const GOLD = '#dba02c';

function sparkle(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.quadraticCurveTo(x, y, x + size, y);
  ctx.quadraticCurveTo(x, y, x, y + size);
  ctx.quadraticCurveTo(x, y, x - size, y);
  ctx.quadraticCurveTo(x, y, x, y - size);
  ctx.fill();
}

const FLAP = 232;

/** The flap hangs from the top edge: 1 is shut, -1 is folded right up. */
function flap(ctx: CanvasRenderingContext2D, fold: number) {
  ctx.fillStyle = fold > 0 ? '#eadfc9' : '#cdbd9c';
  ctx.beginPath();
  ctx.moveTo(6, 2);
  ctx.lineTo(270 - 34, (FLAP - 24) * fold);
  ctx.quadraticCurveTo(270, FLAP * 1.05 * fold, 270 + 34, (FLAP - 24) * fold);
  ctx.lineTo(534, 2);
  ctx.closePath();
  ctx.fill();
}

/** SantaDrop's envelope, 540 by 372 from its top left corner, with `card` drawn inside it. */
function envelope(ctx: CanvasRenderingContext2D, scale: number, fold: number, seal: number, hold: number, card?: () => void) {
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
  ctx.shadowBlur = 44 * scale;
  ctx.shadowOffsetY = 20 * scale;
  ctx.fillStyle = '#b9a883';
  rounded(ctx, 0, 0, 540, 372, 20);
  ctx.fill();
  ctx.restore();
  if (fold < 0) flap(ctx, fold);
  card?.();

  ctx.save();
  rounded(ctx, 0, 0, 540, 372, 20);
  ctx.clip();
  ctx.fillStyle = CREAM;
  for (const side of [0, 540]) {
    ctx.beginPath();
    ctx.moveTo(side, 0);
    ctx.lineTo(270, 214);
    ctx.lineTo(side, 410);
    ctx.fill();
  }
  ctx.shadowColor = 'rgba(70, 50, 10, 0.25)';
  ctx.shadowBlur = 14 * scale;
  ctx.fillStyle = '#eadfc9';
  ctx.beginPath();
  ctx.moveTo(-10, 384);
  ctx.lineTo(244, 194);
  ctx.quadraticCurveTo(270, 176, 296, 194);
  ctx.lineTo(550, 384);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = GOLD;
  sparkle(ctx, 466, 236, 16);
  sparkle(ctx, 500, 274, 8);
  sparkle(ctx, 58, 210, 12);
  ctx.fillStyle = '#d3c6a8';
  rounded(ctx, 150, 306, 124, 9, 5);
  ctx.fill();
  rounded(ctx, 150, 328, 84, 9, 5);
  ctx.fill();
  ctx.restore();

  if (fold > 0) {
    ctx.save();
    ctx.shadowColor = 'rgba(70, 50, 10, 0.35)';
    ctx.shadowBlur = 16 * scale;
    ctx.shadowOffsetY = 5 * scale;
    flap(ctx, fold);
    ctx.restore();
  }
  if (seal <= 0) return;

  ctx.save();
  ctx.globalAlpha *= seal;
  ctx.translate(270, 208);
  ctx.scale(1.4 - seal * 0.4, 1.4 - seal * 0.4);
  if (hold > 0) {
    ctx.strokeStyle = '#f3bd4e';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, 72, -Math.PI / 2, -Math.PI / 2 + hold * Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#14305f';
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, 0, 54, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = CREAM;
  rounded(ctx, -21, -12, 42, 12, 3);
  ctx.fill();
  rounded(ctx, -18, 2, 36, 24, 4);
  ctx.fill();
  ctx.fillStyle = GOLD;
  ctx.fillRect(-4, -12, 8, 38);
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(side * 10, -19, 11, 6, side * -0.45, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

const CONFETTI = ['#e5484d', GOLD, CREAM, '#3fa66b', '#6f8fe0'];

/** The picture is the last frame, so the card and the button are lifted from it. */
const santadrop: Painter = {
  length: 2.8,
  paint(ctx, seconds, _taps, scale, image) {
    if (seconds >= this.length) return;
    const hold = clamp01((seconds - 0.15) / 0.55);
    const seal = 1 - clamp01((seconds - 0.72) / 0.2);
    const fold = Math.cos(easeOut((seconds - 0.85) / 0.5) * Math.PI);
    const rise = (1 - easeOut((seconds - 1.05) / 0.8)) * 292;
    const button = easeOut((seconds - 1.6) / 0.5);
    const ratio = image.naturalWidth / W;
    const lift = (x: number, y: number, w: number, h: number, dy: number) =>
      ctx.drawImage(image, x * ratio, y * ratio, w * ratio, h * ratio, x, y + dy, w, h);

    ctx.fillStyle = GREEN;
    ctx.fillRect(0, 430, W, H - 460);

    ctx.save();
    ctx.translate(50, 720);
    envelope(ctx, scale, fold, seal, hold, seconds < 1.05 ? undefined : () => {
      ctx.save();
      ctx.beginPath();
      ctx.rect(-50, -300, W, 520);
      ctx.clip();
      ctx.translate(-50, -720);
      rounded(ctx, 84, 456 + rise, 472, 500, 30);
      ctx.clip();
      lift(84, 456, 472, 470, rise);
      ctx.restore();
    });
    ctx.restore();

    if (button < 1) {
      ctx.save();
      ctx.globalAlpha = 1 - button;
      ctx.fillStyle = '#a9c4b6';
      ctx.font = '400 27px Helvetica, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Check nobody’s looking,', W / 2, 1170);
      ctx.fillText('then press and hold the seal.', W / 2, 1206);
      ctx.restore();
    }
    if (button > 0) {
      ctx.save();
      ctx.globalAlpha = button;
      lift(0, 1140, W, 230, (1 - button) * 70);
      ctx.restore();
    }

    const burst = (seconds - 1.05) / 1.75;
    if (burst <= 0) return;
    ctx.save();
    ctx.globalAlpha = clamp01((1 - burst) * 2.5);
    for (let i = 0; i < 44; i++) {
      const angle = -Math.PI / 2 + (((i * 0.618) % 1) - 0.5) * 2.3;
      const reach = (300 + ((i * 97) % 340)) * easeOut(burst * 1.3);
      ctx.save();
      ctx.translate(W / 2 + Math.cos(angle) * reach, 760 + Math.sin(angle) * reach + burst * burst * 420);
      ctx.rotate(i + burst * (5 + (i % 4)));
      ctx.fillStyle = CONFETTI[i % CONFETTI.length];
      ctx.fillRect(-8, -5, 16, 10);
      ctx.restore();
    }
    ctx.restore();
  },
};

const ZIKR_CARD = '#ffffff';
const ZIKR_PRIMARY = '#0f6b4f';

// Segments in the order top, top-right, bottom-right, bottom, bottom-left, top-left, middle.
const DIGITS = ['1111110', '0110000', '1101101', '1111001', '0110011', '1011011', '1011111', '1110000', '1111111', '1111011'];

/** Where DigitalZikr's ring sits on the screen, how big one of its units is, and its middle. */
const RING = { x: 110, y: 486, unit: 1.78, middle: 118 };
const OLED = '#3df59e';

function segments(ctx: CanvasRenderingContext2D, x: number, y: number, on: string) {
  const w = 21.4;
  const h = 33;
  const half = 2.35;
  const lines = [
    [half, half, w - half, half],
    [w - half, half, w - half, h / 2],
    [w - half, h / 2, w - half, h - half],
    [half, h - half, w - half, h - half],
    [half, h / 2, half, h - half],
    [half, half, half, h / 2],
    [half, h / 2, w - half, h / 2],
  ];
  ctx.beginPath();
  lines.forEach(([ax, ay, bx, by], i) => {
    if (on[i] === '0') return;
    const [dx, dy] = ay === by ? [1, 0] : [0, 1];
    const at = (px: number, py: number, along: number, across: number) =>
      [x + px + dx * along + dy * across, y + py + dy * along + dx * across] as const;
    ctx.moveTo(...at(ax, ay, 0.5, 0));
    ctx.lineTo(...at(ax, ay, 0.5 + half, -half));
    ctx.lineTo(...at(bx, by, -0.5 - half, -half));
    ctx.lineTo(...at(bx, by, -0.5, 0));
    ctx.lineTo(...at(bx, by, -0.5 - half, half));
    ctx.lineTo(...at(ax, ay, 0.5 + half, half));
    ctx.closePath();
  });
  ctx.fill();
}

/** DigitalZikr's Smart Ring in rose gold, in its own units. One count turns it 30 degrees. */
function smartRing(ctx: CanvasRenderingContext2D, count: number, turn: number, press: number, wave: number, scale: number) {
  const c = RING.middle;
  const circle = (radius: number) => {
    ctx.beginPath();
    ctx.arc(c, c, radius, 0, Math.PI * 2);
  };

  // Older browsers have no conic gradient and get a plain metal ring.
  const metal = ctx.createConicGradient?.(((turn + 4) * Math.PI) / 6, c, c) ?? ctx.createLinearGradient(0, 0, c * 2, c * 2);
  ['#f8d7c8', '#7e4e3e', '#f8d7c8', '#7e4e3e', '#c9907b', '#7e4e3e', '#f8d7c8'].forEach((colour, i) =>
    metal.addColorStop([0, 0.18, 0.34, 0.52, 0.68, 0.84, 1][i], colour)
  );
  ctx.fillStyle = metal;
  circle(c);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
  circle(c - 1);
  ctx.stroke();

  const well = ctx.createRadialGradient(c, c - 33, 0, c, c - 33, 115);
  well.addColorStop(0, '#2a2a2a');
  well.addColorStop(0.7, '#050505');
  ctx.fillStyle = well;
  circle(82);
  ctx.fill();
  if (press > 0) {
    const lit = ctx.createRadialGradient(c, c, 0, c, c, 82);
    lit.addColorStop(0, `rgba(61, 245, 158, ${0.4 * press})`);
    lit.addColorStop(1, 'rgba(61, 245, 158, 0)');
    ctx.fillStyle = lit;
    ctx.fill();
  }
  if (wave > 0 && wave < 1) {
    ctx.strokeStyle = `rgba(61, 245, 158, ${(1 - wave) * 0.6})`;
    ctx.lineWidth = wave * 18;
    circle(82 + wave * 9);
    ctx.stroke();
  }
  ctx.fillStyle = `rgba(61, 245, 158, ${0.6 + press * 0.4})`;
  ctx.font = '800 12px ui-rounded, Helvetica, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('T A P', c, c + 32);
  ctx.textAlign = 'start';

  ctx.beginPath();
  ctx.roundRect(56, -2, 124, 48, [16, 16, 24, 24]);
  ctx.fillStyle = '#0d0d0d';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#3a3a3a';
  ctx.stroke();

  const text = String(count);
  const size = 23 / 33;
  ctx.save();
  ctx.translate(c - (text.length * 26.9 * size) / 2, 13);
  ctx.scale(size, size);
  ctx.fillStyle = OLED;
  ctx.shadowColor = 'rgba(61, 245, 158, 0.8)';
  ctx.shadowBlur = (14 + press * 14) * RING.unit * scale;
  for (let i = 0; i < text.length; i++) segments(ctx, 2.75 + i * 26.9, 0, DIGITS[Number(text[i])]);
  ctx.restore();

  const button = ctx.createLinearGradient(229, 0, 243, 0);
  button.addColorStop(0, '#999999');
  button.addColorStop(0.5, '#f2f2f2');
  button.addColorStop(1, '#888888');
  ctx.fillStyle = button;
  rounded(ctx, 229, c - 21, 14, 42, 7);
  ctx.fill();
}

/** The picture shows 27, which is where it comes to rest by itself. */
const digitalzikr: Painter = {
  length: 0.9,
  paint(ctx, seconds, taps, scale) {
    if (taps === 0 && seconds >= this.length) return;
    // It ticks from 26 to 27 by itself, then every tap adds one.
    const count = taps === 0 ? (seconds < 0.35 ? 26 : 27) : 27 + taps;
    const since = taps === 0 ? seconds - 0.35 : seconds;
    const turn = count - 27 - (taps === 0 && since < 0 ? 0 : 1 - easeOut(since / 0.5));

    ctx.save();
    ctx.translate(RING.x, RING.y);
    ctx.scale(RING.unit, RING.unit);
    smartRing(ctx, count, turn, since > 0 ? Math.max(0, 1 - since / 0.45) : 0, clamp01(since / 0.6), scale);
    ctx.restore();

    if (count === 27) return;
    ctx.textAlign = 'center';
    ctx.font = '900 25px ui-rounded, Helvetica, Arial, sans-serif';
    for (const middle of [120, 320]) {
      ctx.fillStyle = ZIKR_CARD;
      ctx.fillRect(middle - 50, 1208, 100, 30);
      ctx.fillStyle = ZIKR_PRIMARY;
      ctx.fillText(String(count), middle, 1233);
    }
    ctx.textAlign = 'start';
  },
};

const painters: Record<string, Painter> = { miriver, santadrop, digitalzikr };

export class LiveScreen {
  readonly canvas = document.createElement('canvas');
  private readonly ctx: CanvasRenderingContext2D;
  private readonly painter?: Painter;
  private readonly scale: number;
  private readonly width: number;
  private readonly height: number;
  private started: number | null = null;
  private taps = 0;
  private dirty = true;

  /** `sharpness` draws the moving parts and their text finer than the picture under them. */
  constructor(id: string, private readonly image: HTMLImageElement, sharpness: number) {
    this.painter = painters[id];
    this.scale = this.painter ? sharpness : 1;
    // Painters draw on a W by H grid, whatever the size of the picture under them.
    this.width = this.painter ? W : image.naturalWidth;
    this.height = this.painter ? H : image.naturalHeight;
    this.canvas.width = Math.round(this.width * this.scale);
    this.canvas.height = Math.round(this.height * this.scale);
    this.ctx = this.canvas.getContext('2d')!;
    this.ctx.imageSmoothingQuality = 'high';
    this.ctx.scale(this.scale, this.scale);
  }

  /** Start from the beginning, as when the phone turns to this app. */
  play(now: number) {
    if (this.started !== null) return;
    this.started = now;
    this.dirty = true;
  }

  tap(now: number) {
    this.taps += 1;
    this.started = now;
    this.dirty = true;
  }

  reset() {
    if (this.started === null && this.taps === 0) return;
    this.started = null;
    this.taps = 0;
    this.dirty = true;
  }

  /** Returns true when the canvas changed and has to be sent to the GPU again. */
  update(now: number, still: boolean): boolean {
    if (!this.dirty) return false;
    const length = this.painter?.length ?? 0;
    const seconds = still ? length : this.started === null ? 0 : now - this.started;
    this.ctx.drawImage(this.image, 0, 0, this.width, this.height);
    this.painter?.paint(this.ctx, Math.min(seconds, length), this.taps, this.scale, this.image);
    this.dirty = !still && this.started !== null && seconds < length;
    return true;
  }

  get playing() {
    return this.dirty;
  }
}
