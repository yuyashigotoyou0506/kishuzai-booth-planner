import * as THREE from 'three';
import { OBSTACLE_GENRES, PlacedItem, VISITOR_GENRES } from '../../types/layout';
import { ZoneClipResult } from '../../utils/geometry';
import {
  buildEaselPanel,
  buildFloorPanel,
  buildFlooringSampleRack,
  buildJasSample,
  buildJasSampleAllRack,
  buildMarcheStall,
  buildModorinae,
  buildMonitor,
  buildMonitorRack,
  buildPamphletRack,
  buildRug,
  buildTapestry,
  buildToyBox,
  buildWallPanel,
  buildWoodBallPool,
} from './display';
import { buildObstacleModel, buildVisitorModel, buildZoneModel } from './environment';
import {
  addBox,
  buildAdbenchy,
  buildBench,
  buildKiiPressTable,
  buildKiipyChair,
  buildKiipyDesk,
  buildLadderShelf,
  buildPipeChair,
  buildRockingChair,
  buildShelf,
  buildSofa,
  buildStandardChair,
  buildStool,
  buildTable,
  getShelfTiers,
} from './furniture';
import {
  buildFitChair,
  buildFunwariStool,
  buildGenkanStool,
  buildGworksBench,
  buildGworksSofa,
  buildKeyakiDiningTable,
  buildKidsChairYahho,
  buildKoshiChair,
  buildKotiChair,
  buildSimpleArmChair,
} from './gworks';
import {
  buildAkaneCafeTable,
  buildAkaneStool,
  buildBc01Chair,
  buildBs01Sofa,
} from './rebarrack';
import { buildZakkaModel } from './zakka';

/**
 * コンテナ（テーブル・屋台・展示台・棚）の上に小物を載せる際の基準高さ (cm)
 * ※ 棚（genre === '棚'）の場合は shelfLevel に応じた正確な各段天面高さを返す
 */
export function getContainerSurfaceY(item: PlacedItem, shelfLevel = 0): number {
  if (item.genre === '棚') {
    const tiers = getShelfTiers(item);
    const idx = Math.max(0, Math.min(tiers.length - 1, shelfLevel));
    return tiers[idx]?.surfaceY ?? item.z;
  }
  if (item.genre === '展示台' || item.genre === '屋台' || item.genre === '展示棚') {
    return item.z * 0.45 + 3;
  }
  return item.z;
}

/**
 * 商品名・メーカー・ジャンルに応じて最適なThree.js 3Dモデルを構築するレジストリ
 *
 * ※ 今後、実物写真をもとに個別モデルを精巧化したい場合は、
 *    ここに商品ごとの専用ビルダーを登録するだけで即座に反映できます。
 */
export function buildItem3DModel(
  item: PlacedItem,
  zoneClip?: ZoneClipResult | null
): THREE.Group {
  const { name, genre, maker } = item;
  let root: THREE.Group;

  // 1. 会場環境（区画・障害物・来場者）
  if (genre === '区画') {
    root = buildZoneModel(item, zoneClip);
  } else if ((OBSTACLE_GENRES as readonly string[]).includes(genre)) {
    root = buildObstacleModel(item);
  } else if ((VISITOR_GENRES as readonly string[]).includes(genre)) {
    root = buildVisitorModel(item);
  }
  // 2. 雑貨（小物）
  else if (genre === '雑貨') {
    root = buildZakkaModel(item);
  }
  // 3. 商品名・メーカー固有の専用モデル
  else if (name.includes('モニターラック')) {
    root = buildMonitorRack(item);
  } else if (name === 'モニター' || (genre === '展示会備品' && name.includes('モニター'))) {
    root = buildMonitor(item);
  } else if (name.includes('床材サンプル')) {
    root = buildFlooringSampleRack(item);
  } else if (name.includes('県内全社')) {
    root = buildJasSampleAllRack(item);
  } else if (name.includes('JASサンプル')) {
    root = buildJasSample(item);
  } else if (genre === '玩具' && name.includes('木の玉プール')) {
    root = buildWoodBallPool(item);
  } else if (name.includes('アドベンチー')) {
    root = buildAdbenchy(item);
  } else if (name.includes('Kiipy') && genre === 'テーブル') {
    root = buildKiipyDesk(item);
  } else if (name.includes('Kiipy') && genre === 'イス') {
    root = buildKiipyChair(item);
  } else if (name.includes('Kii-PRESS')) {
    root = buildKiiPressTable(item);
  } else if (name.includes('ロッキングチェア')) {
    root = buildRockingChair(item);
  } else if (name.includes('コシ')) {
    root = buildKoshiChair(item);
  } else if (name.includes('コティチェア')) {
    root = buildKotiChair(item);
  } else if (name.includes('フィットチェア')) {
    root = buildFitChair(item);
  } else if (name.includes('シンプルアームチェア')) {
    root = buildSimpleArmChair(item);
  } else if (name.includes('玄関スツール')) {
    root = buildGenkanStool(item);
  } else if (name.includes('ふんわりスツール') || name.includes('いすスツール')) {
    root = buildFunwariStool(item);
  } else if (name.includes('やっほー') || name.includes('やっひー')) {
    root = buildKidsChairYahho(item);
  } else if (
    name.includes('ふんわりベンチ') ||
    name.includes('ISUベンチ') ||
    name.includes('ラウンジベンチ') ||
    name.includes('紀州スギのベンチ')
  ) {
    root = buildGworksBench(item);
  } else if (name.includes('紀州スギのソファ')) {
    root = buildGworksSofa(item);
  } else if (name.includes('ケヤキのダイニングテーブル')) {
    root = buildKeyakiDiningTable(item);
  } else if (name.includes('あかね材ハシゴシェルフ')) {
    root = buildLadderShelf(item);
  } else if (name.includes('CAFE TABLE') || name.includes('BT-03')) {
    root = buildAkaneCafeTable(item);
  } else if (name.includes('ウッドフレームソファ') || name.includes('ＢＳ-01') || name.includes('BS-01')) {
    root = buildBs01Sofa(item);
  } else if (
    name.includes('BC-01') ||
    (maker === 'Re-barrack' && name.includes('アームチェア'))
  ) {
    root = buildBc01Chair(item);
  } else if (name.includes('あかね材スツール')) {
    root = buildAkaneStool(item);
  } else if (genre === 'イス' && name.includes('スツール')) {
    root = buildStool(item);
  } else if (genre === 'イス' && name.includes('パイプイス')) {
    root = buildPipeChair(item);
  } else if (genre === 'ラック' && maker === 'ソマノベース') {
    root = buildModorinae(item);
  }
  // 4. ジャンル標準モデル
  else if (genre === 'テーブル') {
    root = buildTable(item);
  } else if (genre === 'イス') {
    root = buildStandardChair(item);
  } else if (genre === 'ベンチ') {
    root = buildBench(item);
  } else if (genre === 'ソファ') {
    root = buildSofa(item);
  } else if (genre === '棚') {
    root = buildShelf(item);
  } else if (genre === 'ラック') {
    root = buildPamphletRack(item);
  } else if (genre === '屋台' || genre === '展示台') {
    root = buildMarcheStall(item);
  } else if (genre === 'パネル') {
    if (name.includes('壁掛け') || name.includes('A1') || item.topElevation !== undefined) {
      root = buildWallPanel(item);
    } else {
      root = buildEaselPanel(item);
    }
  } else if (genre === 'タペストリー') {
    root = buildTapestry(item);
  } else if (genre === '玩具') {
    root = buildToyBox(item);
  } else if (genre === 'ラグ') {
    root = buildRug(item);
  } else if (genre === '床材') {
    root = buildFloorPanel(item);
  } else {
    root = new THREE.Group();
    addBox(root, item.w, Math.max(1, item.z), item.h, 0, Math.max(1, item.z) / 2, 0, item.color, 'wood', item.material);
  }

  // 天板上・棚の各段上の小物／展示品（詳細レイアウトの子要素）を配置
  if (item.children && item.children.length > 0) {
    for (const child of item.children) {
      const surfaceY = getContainerSurfaceY(item, child.shelfLevel ?? 0);
      const childGroup =
        child.genre === '雑貨'
          ? buildZakkaModel(child)
          : buildItem3DModel({ ...child, children: undefined }, null);
      // 親ローカル座標（中心原点）への変換
      const cx = child.x + child.w / 2 - item.w / 2;
      const cz = child.y + child.h / 2 - item.h / 2;
      childGroup.position.set(cx, surfaceY, cz);
      childGroup.rotation.y = -(child.angle * Math.PI) / 180;
      root.add(childGroup);
    }
  }

  return root;
}
