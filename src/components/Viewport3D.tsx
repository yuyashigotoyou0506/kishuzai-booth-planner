import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Camera, Compass, Eye, Grid3x3, Leaf, RotateCcw, Sun } from 'lucide-react';
import { PlacedItem } from '../types/layout';
import {
  computeItemBaseHeights,
  computeZoneClip,
  StageGeometry,
} from '../utils/geometry';
import { buildItem3DModel } from '../three/models';

interface Viewport3DProps {
  stageGeom: StageGeometry;
  items: PlacedItem[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  /** 天板詳細プレビュー専用モード（単体コンテナ＋小物にフォーカス） */
  focusSingleItem?: PlacedItem | null;
}

type CameraPreset = 'iso' | 'front' | 'top' | 'eye';

export const Viewport3D: React.FC<Viewport3DProps> = ({
  stageGeom,
  items,
  selectedId,
  onSelect,
  focusSingleItem = null,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const dynamicGroupRef = useRef<THREE.Group | null>(null);
  const floorGroupRef = useRef<THREE.Group | null>(null);
  const dirLightRef = useRef<THREE.DirectionalLight | null>(null);

  const [shadowsEnabled, setShadowsEnabled] = useState(true);
  const [showGrid, setShowGrid] = useState(true);
  const [mood, setMood] = useState<'forest' | 'hall'>('forest');
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  // シーン初期化（マウント時1回のみ）
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#dfeff0');
    scene.fog = new THREE.Fog('#dfeff0', 2600, 7200);
    sceneRef.current = scene;

    const width = el.clientWidth || 800;
    const height = el.clientHeight || 600;
    const camera = new THREE.PerspectiveCamera(42, width / height, 2, 16000);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      preserveDrawingBuffer: true, // PNG書き出し・印刷用
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.domElement.style.touchAction = 'none';
    el.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.maxPolarAngle = Math.PI / 2 - 0.02;
    controls.minDistance = 20;
    controls.maxDistance = 4500;
    controlsRef.current = controls;

    // 柔らかな展示会場ライティング
    const hemi = new THREE.HemisphereLight('#fffdf8', '#c8bfb0', 0.85);
    scene.add(hemi);

    const dir = new THREE.DirectionalLight('#fff8ec', 1.25);
    dir.position.set(550, 900, 620);
    dir.castShadow = true;
    dir.shadow.mapSize.width = 2048;
    dir.shadow.mapSize.height = 2048;
    dir.shadow.camera.near = 50;
    dir.shadow.camera.far = 3500;
    dir.shadow.bias = -0.0005;
    scene.add(dir);
    dirLightRef.current = dir;

    const fill = new THREE.DirectionalLight('#dbe9f6', 0.35);
    fill.position.set(-500, 400, -400);
    scene.add(fill);

    const floorGroup = new THREE.Group();
    scene.add(floorGroup);
    floorGroupRef.current = floorGroup;

    const dynamicGroup = new THREE.Group();
    scene.add(dynamicGroup);
    dynamicGroupRef.current = dynamicGroup;

    // クリック選択（ドラッグと区別）
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };
    const onPointerUp = (e: PointerEvent) => {
      if (focusSingleItem) return;
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(dynamicGroup.children, true);
      if (hits.length > 0) {
        let obj: THREE.Object3D | null = hits[0].object;
        while (obj && !obj.userData.itemId) {
          obj = obj.parent;
        }
        onSelectRef.current(obj?.userData.itemId ?? null);
      } else {
        onSelectRef.current(null);
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // リサイズ監視
    const ro = new ResizeObserver(() => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    ro.observe(el);

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === el) {
        el.removeChild(renderer.domElement);
      }
    };
  }, [focusSingleItem]);

  // 影 ON/OFF 反映
  useEffect(() => {
    if (rendererRef.current && dirLightRef.current) {
      rendererRef.current.shadowMap.enabled = shadowsEnabled;
      dirLightRef.current.castShadow = shadowsEnabled;
    }
  }, [shadowsEnabled]);

  // 会場床・グリッドの再構築
  useEffect(() => {
    const floorGroup = floorGroupRef.current;
    const dir = dirLightRef.current;
    if (!floorGroup) return;

    while (floorGroup.children.length > 0) {
      floorGroup.remove(floorGroup.children[0]);
    }

    if (focusSingleItem) {
      // 天板単体モード用のシンプルなスタジオ床
      const studioFloor = new THREE.Mesh(
        new THREE.CircleGeometry(Math.max(focusSingleItem.w, focusSingleItem.h) * 2.2, 48),
        new THREE.MeshStandardMaterial({ color: '#e6e2da', roughness: 0.95 })
      );
      studioFloor.rotation.x = -Math.PI / 2;
      studioFloor.position.y = -0.2;
      studioFloor.receiveShadow = true;
      floorGroup.add(studioFloor);

      if (dir) {
        const s = Math.max(focusSingleItem.w, focusSingleItem.h, focusSingleItem.z) * 1.4;
        dir.shadow.camera.left = -s;
        dir.shadow.camera.right = s;
        dir.shadow.camera.top = s;
        dir.shadow.camera.bottom = -s;
        dir.shadow.camera.updateProjectionMatrix();
      }
      return;
    }

    const cx = stageGeom.width / 2;
    const cz = stageGeom.height / 2;

    // 雰囲気テーマに応じて背景空＆外周床を更新
    const scene = sceneRef.current;
    if (scene) {
      const bgHex = mood === 'forest' ? '#dfeff0' : '#ece9e2';
      scene.background = new THREE.Color(bgHex);
      scene.fog = new THREE.Fog(bgHex, 2600, 7200);
    }

    // 外部の床（木のひろば：優しい若草色 ／ 展示ホール：明るいグレー）
    const hallFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(12000, 12000),
      new THREE.MeshStandardMaterial({
        color: mood === 'forest' ? '#d9e8cf' : '#dcd7cd',
        roughness: 0.95,
      })
    );
    hallFloor.rotation.x = -Math.PI / 2;
    hallFloor.position.set(cx, -1.5, cz);
    hallFloor.receiveShadow = true;
    floorGroup.add(hallFloor);

    // 会場区画の白床（ExtrudeGeometryでわずかな厚みを持たせる）
    const shape = new THREE.Shape();
    if (stageGeom.circle) {
      shape.absarc(stageGeom.circle.cx, -stageGeom.circle.cy, stageGeom.circle.r, 0, Math.PI * 2, false);
    } else {
      stageGeom.points.forEach((p, idx) => {
        if (idx === 0) shape.moveTo(p.x, -p.y);
        else shape.lineTo(p.x, -p.y);
      });
      shape.closePath();
    }
    const stageGeo = new THREE.ExtrudeGeometry(shape, { depth: 1.2, bevelEnabled: false });
    stageGeo.rotateX(-Math.PI / 2);
    const stageMesh = new THREE.Mesh(
      stageGeo,
      new THREE.MeshStandardMaterial({ color: '#fbfaf6', roughness: 0.9 })
    );
    stageMesh.position.y = -1.2;
    stageMesh.receiveShadow = true;
    floorGroup.add(stageMesh);

    // 会場外周の紀州材ブラウン枠線
    const borderPts: THREE.Vector3[] = [];
    stageGeom.points.forEach((p) => borderPts.push(new THREE.Vector3(p.x, 0.3, p.y)));
    if (stageGeom.points.length > 0) {
      borderPts.push(new THREE.Vector3(stageGeom.points[0].x, 0.3, stageGeom.points[0].y));
    }
    const borderLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(borderPts),
      new THREE.LineBasicMaterial({ color: '#7a4b23', linewidth: 2 })
    );
    floorGroup.add(borderLine);

    // 1m (100cm) / 50cm グリッド
    if (showGrid) {
      const gridSize = Math.ceil(Math.max(stageGeom.width, stageGeom.height) / 100) * 100 + 200;
      const grid = new THREE.GridHelper(gridSize, gridSize / 50, '#c4b8a6', '#e6dfd3');
      grid.position.set(cx, 0.15, cz);
      floorGroup.add(grid);
    }

    // シャドウカメラ範囲を会場サイズに最適化
    if (dir) {
      const extent = Math.max(stageGeom.width, stageGeom.height) * 0.75 + 200;
      dir.position.set(cx + extent * 0.55, extent * 0.95, cz + extent * 0.65);
      dir.target.position.set(cx, 0, cz);
      dir.target.updateMatrixWorld();
      dir.shadow.camera.left = -extent;
      dir.shadow.camera.right = extent;
      dir.shadow.camera.top = extent;
      dir.shadow.camera.bottom = -extent;
      dir.shadow.camera.updateProjectionMatrix();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stageGeom, showGrid, Boolean(focusSingleItem), focusSingleItem?.id, mood]);

  // 初回カメラ位置合わせ
  useEffect(() => {
    applyCameraPreset('iso');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stageGeom.width, stageGeom.height, focusSingleItem?.id]);

  // 配置アイテムの3D同期
  useEffect(() => {
    const group = dynamicGroupRef.current;
    if (!group) return;

    while (group.children.length > 0) {
      group.remove(group.children[0]);
    }

    if (focusSingleItem) {
      const model = buildItem3DModel(focusSingleItem, null);
      model.position.set(0, 0, 0);
      group.add(model);
      return;
    }

    const baseHeights = computeItemBaseHeights(items);

    for (const item of items) {
      const zoneClip = item.genre === '区画' ? computeZoneClip(item, items, stageGeom) : null;
      const model = buildItem3DModel(item, zoneClip);
      const baseZ = baseHeights.get(item.id) ?? 0;

      model.userData.itemId = item.id;
      model.position.set(item.x + item.w / 2, baseZ, item.y + item.h / 2);
      model.rotation.y = -(item.angle * Math.PI) / 180;

      // 選択中のアイテムにハイライトリングを表示
      if (item.id === selectedId) {
        const isWallP =
          item.genre === 'パネル' &&
          (item.name.includes('壁掛け') || item.name.includes('A1') || item.topElevation !== undefined);
        const boxGeo = new THREE.BoxGeometry(
          item.w + 6,
          Math.max(2, item.z + 4),
          isWallP ? 6 : item.h + 6
        );
        const edges = new THREE.EdgesGeometry(boxGeo);
        const line = new THREE.LineSegments(
          edges,
          new THREE.LineBasicMaterial({ color: '#d9480f' })
        );
        line.position.y = isWallP
          ? Math.max(item.z, item.topElevation ?? 180) - item.z / 2
          : Math.max(1, item.z / 2);
        model.add(line);
      }

      group.add(model);
    }
  }, [items, selectedId, stageGeom, focusSingleItem]);

  const applyCameraPreset = (preset: CameraPreset) => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;

    if (focusSingleItem) {
      const isShelfFocus = focusSingleItem.genre === '棚';
      const maxDim = Math.max(focusSingleItem.w, focusSingleItem.h, focusSingleItem.z, 90);
      const targetY = isShelfFocus ? focusSingleItem.z * 0.52 : focusSingleItem.z * 0.72;
      ctrl.target.set(0, targetY, 0);
      if (preset === 'top') {
        cam.position.set(0, targetY + maxDim * 1.55, 1);
      } else if (preset === 'front') {
        cam.position.set(0, targetY + maxDim * (isShelfFocus ? 0.08 : 0.3), maxDim * 1.55);
      } else {
        cam.position.set(
          maxDim * (isShelfFocus ? 0.75 : 0.95),
          targetY + maxDim * (isShelfFocus ? 0.35 : 0.95),
          maxDim * (isShelfFocus ? 1.45 : 1.35)
        );
      }
      ctrl.update();
      return;
    }

    const cx = stageGeom.width / 2;
    const cz = stageGeom.height / 2;
    const span = Math.max(stageGeom.width, stageGeom.height, 400);

    if (preset === 'iso') {
      ctrl.target.set(cx, 35, cz);
      cam.position.set(cx + span * 0.62, span * 0.75, cz + span * 1.0);
    } else if (preset === 'front') {
      ctrl.target.set(cx, 70, cz);
      cam.position.set(cx, span * 0.25, cz + span * 1.15);
    } else if (preset === 'top') {
      ctrl.target.set(cx, 0, cz);
      cam.position.set(cx, span * 1.35, cz + 1);
    } else if (preset === 'eye') {
      // 来場者の目線高さ（155cm）からブース正面を見渡す
      ctrl.target.set(cx, 120, cz - stageGeom.height * 0.15);
      cam.position.set(cx - stageGeom.width * 0.25, 155, stageGeom.height + 240);
    }
    ctrl.update();
  };

  const handleScreenshot = () => {
    const renderer = rendererRef.current;
    if (!renderer) return;
    const dataUrl = renderer.domElement.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = focusSingleItem
      ? `kishuzai_detail3d_${focusSingleItem.name}.png`
      : 'kishuzai_booth_3d.png';
    a.click();
  };

  return (
    <div className="relative w-full h-full bg-[#dfeff0] overflow-hidden select-none">
      <div ref={containerRef} className="w-full h-full" />

      {/* 視点プリセット＆操作ツールバー（あつ森クリームピル） */}
      <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center gap-1 bg-[#fffdf5]/94 backdrop-blur-md px-2.5 py-1.5 rounded-2xl shadow-md border-2 border-[#e5d8bc] w-fit max-w-[calc(100%-24px)] no-print">
        <button
          type="button"
          onClick={() => applyCameraPreset('iso')}
          className="ac-btn px-2.5 py-1 text-xs font-extrabold rounded-full hover:bg-[#f3ecd8] text-[#4a3728] flex items-center gap-1 cursor-pointer"
          title="斜め俯瞰視点"
        >
          <Compass className="w-3.5 h-3.5 text-[#be7b3c]" />
          俯瞰
        </button>
        <button
          type="button"
          onClick={() => applyCameraPreset('front')}
          className="ac-btn px-2.5 py-1 text-xs font-extrabold rounded-full hover:bg-[#f3ecd8] text-[#4a3728] cursor-pointer"
          title="正面視点"
        >
          正面
        </button>
        <button
          type="button"
          onClick={() => applyCameraPreset('top')}
          className="ac-btn px-2.5 py-1 text-xs font-extrabold rounded-full hover:bg-[#f3ecd8] text-[#4a3728] cursor-pointer"
          title="真上視点"
        >
          真上
        </button>
        {!focusSingleItem && (
          <button
            type="button"
            onClick={() => applyCameraPreset('eye')}
            className="ac-btn px-2.5 py-1 text-xs font-extrabold rounded-full bg-[#e3f5e9] hover:bg-[#d1eedc] text-[#287c4b] flex items-center gap-1 cursor-pointer"
            title="来場者の目線（高さ155cm）"
          >
            <Eye className="w-3.5 h-3.5" />
            来場者目線
          </button>
        )}
        <div className="w-px h-4 bg-[#e5d8bc] mx-0.5" />
        <button
          type="button"
          onClick={() => setShadowsEnabled((v) => !v)}
          className={`ac-btn px-2 py-1 text-xs font-extrabold rounded-full flex items-center gap-1 cursor-pointer ${
            shadowsEnabled
              ? 'bg-[#fbf0d1] text-[#9b6b12]'
              : 'text-[#7c6855] hover:bg-[#f3ecd8]'
          }`}
          title="影の表示切替"
        >
          <Sun className="w-3.5 h-3.5" />
          影
        </button>
        {!focusSingleItem && (
          <>
            <button
              type="button"
              onClick={() => setShowGrid((v) => !v)}
              className={`ac-btn px-2 py-1 text-xs font-extrabold rounded-full flex items-center gap-1 cursor-pointer ${
                showGrid
                  ? 'bg-[#f5e7cf] text-[#8d5420]'
                  : 'text-[#7c6855] hover:bg-[#f3ecd8]'
              }`}
              title="グリッド表示切替"
            >
              <Grid3x3 className="w-3.5 h-3.5" />
              グリッド
            </button>
            <button
              type="button"
              onClick={() => setMood((m) => (m === 'forest' ? 'hall' : 'forest'))}
              className={`ac-btn px-2.5 py-1 text-xs font-extrabold rounded-full flex items-center gap-1 cursor-pointer ${
                mood === 'forest'
                  ? 'bg-[#e3f5e9] text-[#287c4b]'
                  : 'bg-[#f1ede4] text-[#5e5245]'
              }`}
              title="背景の雰囲気を切替（木のひろば / 展示ホール）"
            >
              <Leaf className="w-3.5 h-3.5" />
              {mood === 'forest' ? 'ひろば' : 'ホール'}
            </button>
          </>
        )}
        <div className="w-px h-4 bg-[#e5d8bc] mx-0.5" />
        <button
          type="button"
          onClick={handleScreenshot}
          className="ac-btn ac-btn-leaf px-3 py-1 text-xs font-extrabold rounded-full flex items-center gap-1 cursor-pointer"
          title="現在の3DビューをPNG画像として保存"
        >
          <Camera className="w-3.5 h-3.5" />
          写真保存
        </button>
        <button
          type="button"
          onClick={() => applyCameraPreset('iso')}
          className="ac-btn p-1.5 text-[#7c6855] hover:bg-[#f3ecd8] rounded-full cursor-pointer"
          title="カメラをリセット"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 操作ガイド */}
      <div className="absolute bottom-3 left-3 max-w-[calc(100%-24px)] truncate bg-[#fffdf5]/92 backdrop-blur-sm px-3 py-1.5 rounded-full text-[11px] font-bold text-[#6e5a47] shadow-sm border-2 border-[#e5d8bc] pointer-events-none no-print">
        ドラッグ/1本指: 回転 ／ 右ドラッグ/2本指: 移動・ピンチ拡大
        {!focusSingleItem && ' ／ タップ: 選択'}
      </div>
    </div>
  );
};
