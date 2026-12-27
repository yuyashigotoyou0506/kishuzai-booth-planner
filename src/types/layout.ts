// 展示会レイアウトプランナー 型定義

export type StageShape = 'rect' | 'triangle' | 'pentagon' | 'circle';

export type LabelState = 'full' | 'name_only' | 'hidden';

export type ViewMode = '2d' | 'split' | '3d';

export interface StageConfig {
  shape: StageShape;
  /** 各辺の長さ (cm)。円形の場合は [直径] */
  edges: number[];
}

export interface CatalogItem {
  id: string;
  name: string;
  /** 幅 W (cm) */
  w: number;
  /** 奥行 D (cm) */
  h: number;
  /** 高さ H (cm) */
  z: number;
  genre: string;
  maker: string;
  material: string;
  color: string;
}

export interface PlacedItem {
  id: string;
  catalogId?: string;
  name: string;
  w: number;
  h: number;
  z: number;
  /** ステージ左上基準の X 座標 (cm) */
  x: number;
  /** ステージ左上基準の Y 座標 (cm) */
  y: number;
  /** 回転角度 (deg) */
  angle: number;
  genre: string;
  maker: string;
  material: string;
  color: string;
  textColor: string;
  labelState: LabelState;
  /** 棚ジャンルの段数（例: 2〜6段） */
  shelfLevels?: number;
  /** 棚の子アイテムが配置されている段インデックス（0=1段目/最下段, 1=2段目...） */
  shelfLevel?: number;
  /** 壁掛けパネル等の「地面から上端までの高さ」(cm) */
  topElevation?: number;
  /** 元の商品と自動配置された商品名札などを連動移動させるグループID */
  groupId?: string;
  /** 天板・カウンター・棚の各段上に配置した小物・展示品（詳細レイアウト） */
  children?: PlacedItem[];
}

export interface PrintMeta {
  year: string;
  startDate: string;
  endDate: string;
  eventName: string;
}

export interface ProjectData {
  version: number;
  exportedAt: string;
  stage: StageConfig;
  items: PlacedItem[];
  catalog: CatalogItem[];
  printMeta?: PrintMeta;
}

export const OBSTACLE_GENRES = [
  '障害物',
  '通路',
  '柱（四角）',
  '柱（円）',
  'ガラス（防止柵）',
  '壁',
] as const;

export const VISITOR_GENRES = [
  '男性',
  '女性',
  'こども',
  'お母さんと赤ちゃん',
  'お父さんと赤ちゃん',
] as const;

export const CONTAINER_GENRES = [
  'テーブル',
  '棚',
  '展示台',
  '屋台',
  '展示棚',
] as const;

export const BOTTOM_LAYER_GENRES = [
  '区画',
  '通路',
  '床材',
  'ラグ',
] as const;

export const ALL_GENRES = [
  'テーブル',
  'イス',
  'ベンチ',
  'ソファ',
  '棚',
  '展示台',
  '屋台',
  'パネル',
  'タペストリー',
  'ラック',
  'サンプル',
  '展示会備品',
  '床材',
  'ラグ',
  '玩具',
  '文房具',
  '小物',
  '雑貨',
  'その他',
] as const;

export const DEFAULT_WOOD_COLOR = '#e8c396';
