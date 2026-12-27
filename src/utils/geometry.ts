import {
  OBSTACLE_GENRES,
  PlacedItem,
  StageConfig,
  StageShape,
  VISITOR_GENRES,
} from '../types/layout';

export interface Point2D {
  x: number;
  y: number;
}

export interface StageGeometry {
  width: number;
  height: number;
  /** ステージ内の余白（枠線描画用） */
  padding: number;
  /** 正規化済みの頂点群（円形の場合は32角形近似） */
  points: Point2D[];
  /** 円形の場合の中心と半径 */
  circle?: { cx: number; cy: number; r: number };
  /** 会場面積 (㎡) */
  areaSqm: number;
}

export function getDefaultEdges(shape: StageShape): number[] {
  switch (shape) {
    case 'circle':
      return [400];
    case 'triangle':
      return [400, 300, 300];
    case 'rect':
      return [1100, 400, 1100, 400];
    case 'pentagon':
      return [300, 300, 300, 300, 300];
  }
}

/**
 * 指定された形状と辺の長さからステージの幾何学情報を計算（単位: cm）
 */
export function computeStageGeometry(config: StageConfig): StageGeometry {
  const padding = 0;

  if (config.shape === 'circle') {
    const d = Math.max(50, config.edges[0] || 400);
    const r = d / 2;
    const pts: Point2D[] = [];
    const segs = 48;
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      pts.push({ x: r + Math.cos(a) * r, y: r + Math.sin(a) * r });
    }
    return {
      width: d,
      height: d,
      padding,
      points: pts,
      circle: { cx: r, cy: r, r },
      areaSqm: (Math.PI * r * r) / 10000,
    };
  }

  const edges = config.edges.map((e) => Math.max(20, e || 200));
  const n = edges.length;

  // 四角形で向かい合う辺が等しい場合は厳密な長方形にする
  if (config.shape === 'rect' && n === 4 && edges[0] === edges[2] && edges[1] === edges[3]) {
    const w = edges[0];
    const h = edges[1];
    return {
      width: w,
      height: h,
      padding,
      points: [
        { x: 0, y: 0 },
        { x: w, y: 0 },
        { x: w, y: h },
        { x: 0, y: h },
      ],
      areaSqm: (w * h) / 10000,
    };
  }

  // 三角形の場合は余弦定理で厳密計算（成立しない場合はフォールバック）
  if (config.shape === 'triangle' && n === 3) {
    const [a, b, c] = edges;
    if (a + b > c && b + c > a && c + a > b) {
      const cosC = (a * a + c * c - b * b) / (2 * a * c);
      const sinC = Math.sqrt(Math.max(0, 1 - cosC * cosC));
      const raw: Point2D[] = [
        { x: 0, y: c * sinC },
        { x: a, y: c * sinC },
        { x: c * cosC, y: 0 },
      ];
      const minX = Math.min(...raw.map((p) => p.x));
      const maxX = Math.max(...raw.map((p) => p.x));
      const minY = Math.min(...raw.map((p) => p.y));
      const maxY = Math.max(...raw.map((p) => p.y));
      const norm = raw.map((p) => ({ x: p.x - minX, y: p.y - minY }));
      return {
        width: maxX - minX,
        height: maxY - minY,
        padding,
        points: norm,
        areaSqm: polygonArea(norm) / 10000,
      };
    }
  }

  // 汎用ポリゴン閉合計算（既存HTML互換）
  const rawPts: Point2D[] = [];
  let angle = config.shape === 'pentagon' ? Math.PI / 10 : 0;
  let x = 0;
  let y = 0;
  for (let i = 0; i < n; i++) {
    rawPts.push({ x, y });
    x += edges[i] * Math.cos(angle);
    y += edges[i] * Math.sin(angle);
    angle += (2 * Math.PI) / n;
  }
  const errX = x;
  const errY = y;
  const corrected = rawPts.map((p, i) => ({
    x: p.x - errX * (i / n),
    y: p.y - errY * (i / n),
  }));
  const minX = Math.min(...corrected.map((p) => p.x));
  const maxX = Math.max(...corrected.map((p) => p.x));
  const minY = Math.min(...corrected.map((p) => p.y));
  const maxY = Math.max(...corrected.map((p) => p.y));
  const norm = corrected.map((p) => ({ x: p.x - minX, y: p.y - minY }));

  return {
    width: Math.max(50, maxX - minX),
    height: Math.max(50, maxY - minY),
    padding,
    points: norm,
    areaSqm: polygonArea(norm) / 10000,
  };
}

export function polygonArea(pts: Point2D[]): number {
  let area = 0;
  for (let i = 0; i < pts.length; i++) {
    const j = (i + 1) % pts.length;
    area += pts[i].x * pts[j].y - pts[j].x * pts[i].y;
  }
  return Math.abs(area) / 2;
}

/**
 * 点が多角形の内部にあるか判定（レイキャスティング）
 */
export function isPointInPolygon(pt: Point2D, poly: Point2D[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x;
    const yi = poly[i].y;
    const xj = poly[j].x;
    const yj = poly[j].y;
    const intersect =
      yi > pt.y !== yj > pt.y &&
      pt.x < ((xj - xi) * (pt.y - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

/**
 * 回転を考慮したアイテムの4頂点を取得
 */
export function getItemCorners(item: PlacedItem): Point2D[] {
  const cx = item.x + item.w / 2;
  const cy = item.y + item.h / 2;
  const rad = (item.angle * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const hw = item.w / 2;
  const hh = item.h / 2;
  const locals = [
    { x: -hw, y: -hh },
    { x: hw, y: -hh },
    { x: hw, y: hh },
    { x: -hw, y: hh },
  ];
  return locals.map((p) => ({
    x: cx + p.x * cos - p.y * sin,
    y: cy + p.x * sin + p.y * cos,
  }));
}

/**
 * アイテムが会場領域からはみ出しているか判定
 * （障害物・通路・区画ははみ出し対象から除外）
 */
export function isItemOutOfBounds(item: PlacedItem, stage: StageGeometry): boolean {
  if (
    item.genre === '区画' ||
    (OBSTACLE_GENRES as readonly string[]).includes(item.genre)
  ) {
    return false;
  }
  const corners = getItemCorners(item);
  // わずかな誤差(1cm)を許容しつつ4隅をチェック
  if (stage.circle) {
    const { cx, cy, r } = stage.circle;
    return corners.some((c) => Math.hypot(c.x - cx, c.y - cy) > r + 1.5);
  }
  const eps = 1.5;
  return corners.some((c) => {
    // 境界上の点を少し内側に寄せても外なら完全にはみ出し
    const center = { x: item.x + item.w / 2, y: item.y + item.h / 2 };
    const dx = center.x - c.x;
    const dy = center.y - c.y;
    const len = Math.hypot(dx, dy) || 1;
    const nudged = { x: c.x + (dx / len) * eps, y: c.y + (dy / len) * eps };
    return !isPointInPolygon(nudged, stage.points);
  });
}

export interface ZoneClipResult {
  segments: { x1: number; y1: number; x2: number; y2: number; dir: 'h' | 'v' }[];
  corners: Point2D[];
  grid: boolean[][];
  xs: number[];
  ys: number[];
  zL: number;
  zT: number;
  zW: number;
  zH: number;
  effW: number;
  effH: number;
  validAreaSqm: number;
}

/**
 * 区画割の自動切り抜き（障害物・通路・ステージ外を除外）＆有効面積計算
 */
export function computeZoneClip(
  zone: PlacedItem,
  allItems: PlacedItem[],
  stage: StageGeometry
): ZoneClipResult | null {
  if (zone.genre !== '区画' || zone.angle % 360 !== 0) return null;

  const zL = zone.x;
  const zT = zone.y;
  const zW = zone.w;
  const zH = zone.h;

  let xs = [zL, zL + zW, 0, stage.width];
  let ys = [zT, zT + zH, 0, stage.height];

  const obsBoxes = allItems
    .filter(
      (it) =>
        it.id !== zone.id &&
        (OBSTACLE_GENRES as readonly string[]).includes(it.genre) &&
        it.angle % 360 === 0
    )
    .map((o) => ({ l: o.x, r: o.x + o.w, t: o.y, b: o.y + o.h }));

  obsBoxes.forEach((o) => {
    xs.push(o.l, o.r);
    ys.push(o.t, o.b);
  });

  xs = Array.from(new Set(xs)).sort((a, b) => a - b);
  ys = Array.from(new Set(ys)).sort((a, b) => a - b);

  const grid: boolean[][] = Array.from({ length: xs.length - 1 }, () =>
    Array(ys.length - 1).fill(false)
  );
  let hasValid = false;

  for (let i = 0; i < xs.length - 1; i++) {
    for (let j = 0; j < ys.length - 1; j++) {
      const cx = (xs[i] + xs[i + 1]) / 2;
      const cy = (ys[j] + ys[j + 1]) / 2;
      const inZ = cx > zL && cx < zL + zW && cy > zT && cy < zT + zH;
      const inStage = stage.circle
        ? Math.hypot(cx - stage.circle.cx, cy - stage.circle.cy) <= stage.circle.r
        : isPointInPolygon({ x: cx, y: cy }, stage.points);
      const inO = obsBoxes.some((o) => cx > o.l && cx < o.r && cy > o.t && cy < o.b);
      grid[i][j] = inZ && inStage && !inO;
      if (grid[i][j]) hasValid = true;
    }
  }

  if (!hasValid) {
    return {
      segments: [],
      corners: [],
      grid,
      xs,
      ys,
      zL,
      zT,
      zW,
      zH,
      effW: 0,
      effH: 0,
      validAreaSqm: 0,
    };
  }

  const segments: ZoneClipResult['segments'] = [];
  for (let i = 0; i < xs.length - 1; i++) {
    for (let j = 0; j < ys.length - 1; j++) {
      if (!grid[i][j]) continue;
      if (j === 0 || !grid[i][j - 1]) {
        segments.push({ x1: xs[i], y1: ys[j], x2: xs[i + 1], y2: ys[j], dir: 'h' });
      }
      if (j === ys.length - 2 || !grid[i][j + 1]) {
        segments.push({ x1: xs[i], y1: ys[j + 1], x2: xs[i + 1], y2: ys[j + 1], dir: 'h' });
      }
      if (i === 0 || !grid[i - 1][j]) {
        segments.push({ x1: xs[i], y1: ys[j], x2: xs[i], y2: ys[j + 1], dir: 'v' });
      }
      if (i === xs.length - 2 || !grid[i + 1][j]) {
        segments.push({ x1: xs[i + 1], y1: ys[j], x2: xs[i + 1], y2: ys[j + 1], dir: 'v' });
      }
    }
  }

  const corners: Point2D[] = [];
  for (let i = 0; i < xs.length; i++) {
    for (let j = 0; j < ys.length; j++) {
      let trueCount = 0;
      if (i < xs.length - 1 && j < ys.length - 1 && grid[i][j]) trueCount++;
      if (i > 0 && j < ys.length - 1 && grid[i - 1][j]) trueCount++;
      if (i < xs.length - 1 && j > 0 && grid[i][j - 1]) trueCount++;
      if (i > 0 && j > 0 && grid[i - 1][j - 1]) trueCount++;
      if (trueCount === 1 || trueCount === 3) {
        corners.push({ x: xs[i], y: ys[j] });
      }
    }
  }

  let validAreaCm2 = 0;
  for (let i = 0; i < xs.length - 1; i++) {
    for (let j = 0; j < ys.length - 1; j++) {
      if (grid[i][j]) {
        validAreaCm2 += (xs[i + 1] - xs[i]) * (ys[j + 1] - ys[j]);
      }
    }
  }

  const minX = corners.length ? Math.min(...corners.map((c) => c.x)) : zL;
  const maxX = corners.length ? Math.max(...corners.map((c) => c.x)) : zL;
  const minY = corners.length ? Math.min(...corners.map((c) => c.y)) : zT;
  const maxY = corners.length ? Math.max(...corners.map((c) => c.y)) : zT;

  return {
    segments,
    corners,
    grid,
    xs,
    ys,
    zL,
    zT,
    zW,
    zH,
    effW: Math.round(maxX - minX),
    effH: Math.round(maxY - minY),
    validAreaSqm: validAreaCm2 / 10000,
  };
}

/**
 * 3D描画時の各アイテムの配置ベース高さ (cm) を計算
 * （床材・マット・テーブル上の重なりに対応。テーブルとイスは収納扱いで床置き）
 */
export function computeItemBaseHeights(items: PlacedItem[]): Map<string, number> {
  const result = new Map<string, number>();
  const placed: {
    left: number;
    right: number;
    top: number;
    bottom: number;
    maxZ: number;
    genre: string;
  }[] = [];

  for (const item of items) {
    const corners = getItemCorners(item);
    const myLeft = Math.min(...corners.map((c) => c.x));
    const myRight = Math.max(...corners.map((c) => c.x));
    const myTop = Math.min(...corners.map((c) => c.y));
    const myBottom = Math.max(...corners.map((c) => c.y));

    const isFloorOrObs =
      item.genre === '区画' ||
      item.genre === 'ラグ' ||
      item.genre === '床材' ||
      (OBSTACLE_GENRES as readonly string[]).includes(item.genre);
    const isVisitor = (VISITOR_GENRES as readonly string[]).includes(item.genre);

    let baseZ = 0;
    const isWallPanel =
      item.genre === 'パネル' &&
      (item.name.includes('壁掛け') || item.name.includes('A1') || item.topElevation !== undefined);

    if (!isFloorOrObs && !isVisitor && !isWallPanel) {
      for (const p of placed) {
        if (
          !(
            myRight <= p.left + 5 ||
            myLeft >= p.right - 5 ||
            myBottom <= p.top + 5 ||
            myTop >= p.bottom - 5
          )
        ) {
          // テーブルとイスは互いに乗せず床置き（収納扱い）
          const isMySet = item.genre === 'テーブル' || item.genre === 'イス';
          const isTargetSet = p.genre === 'テーブル' || p.genre === 'イス';
          if (isMySet && isTargetSet) continue;
          if (p.maxZ > baseZ) baseZ = p.maxZ;
        }
      }
    }

    result.set(item.id, baseZ);

    // 床材・マット・テーブル・展示台も上に乗れる土台として扱う（壁掛けパネルやモニター自体は土台にしない）
    const isMonitor = item.genre === '展示会備品' && item.name === 'モニター';
    const canBeBase =
      !isVisitor &&
      !isWallPanel &&
      !isMonitor &&
      item.genre !== '区画' &&
      !(OBSTACLE_GENRES as readonly string[]).includes(item.genre);
    if (canBeBase) {
      // 展示台・屋台は屋根高さではなくカウンター天板高さを基準にする
      const surfaceH =
        item.genre === '展示台' || item.genre === '屋台'
          ? (item.z || 0) * 0.45 + 3
          : item.z || 0;
      placed.push({
        left: myLeft,
        right: myRight,
        top: myTop,
        bottom: myBottom,
        maxZ: baseZ + surfaceH,
        genre: item.genre,
      });
    }
  }

  return result;
}

/**
 * 区画ラベルの自動繰り上げ番号付け
 */
export const CIRCLE_NUMBERS = [
  '①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨', '⑩',
  '⑪', '⑫', '⑬', '⑭', '⑮', '⑯', '⑰', '⑱', '⑲', '⑳',
];

export function normalizeZoneNames(items: PlacedItem[]): PlacedItem[] {
  const defaultPattern = /^区画 (①|②|③|④|⑤|⑥|⑦|⑧|⑨|⑩|⑪|⑫|⑬|⑭|⑮|⑯|⑰|⑱|⑲|⑳|\(\d+\))$/;
  let count = 1;
  return items.map((item) => {
    if (item.genre !== '区画') return item;
    const numStr = CIRCLE_NUMBERS[count - 1] || `(${count})`;
    count++;
    if (item.name && !defaultPattern.test(item.name)) {
      return item;
    }
    return { ...item, name: `区画 ${numStr}` };
  });
}
