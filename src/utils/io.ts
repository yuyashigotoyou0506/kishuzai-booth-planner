import {
  CatalogItem,
  DEFAULT_WOOD_COLOR,
  OBSTACLE_GENRES,
  PlacedItem,
  ProjectData,
  VISITOR_GENRES,
} from '../types/layout';

/**
 * 特別な3Dモデル（専用形状・テクスチャ）が割り当てられている商品の説明を返す
 */
export function getSpecial3DModelNote(item: Pick<CatalogItem, 'name' | 'genre' | 'maker'>): string {
  const { name, genre, maker } = item;

  // 天板小物（雑貨）の特別3Dモデル
  if (name.includes('商品名札')) return '特別3Dモデル（L字木製ベース＋斜め透明アクリル）';
  if (name === '森ガチャ') return '特別3Dモデル（上部アクリル窓＋立体カプセル＋ハンドル）';
  if (name.includes('ボールペン')) return '特別3Dモデル（透明アクリル台座＋斜め木軸ペン）';
  if (name === 'パソコン台') return '特別3Dモデル（ヒノキ天板＋4段そろばん玉回転体脚）';
  if (name === 'POP（A4）') return '特別3Dモデル（上下木製台座＋真鍮ポール＋斜めアクリル）';
  if (name === '眼鏡スタンド') return '特別3Dモデル（3本木柱＋上下2段極細真鍮ワイヤー）';
  if (name.includes('森の精霊')) return '特別3Dモデル（ドーム台座＋有機的回転体造形）';
  if (name.includes('つみきゅスリム')) return '特別3Dモデル（ピンクシールクラフト箱立て＋手前スリム積み木展示）';
  if (name.includes('つみきゅ')) return '特別3Dモデル（水色シールクラフト箱立て＋手前無垢杉積み木展示）';
  if (name.includes('オルゴールカー')) return '特別3Dモデル（ヒノキ丸み乗用車・丸貫通窓2個＋ウォルナット4輪）';
  if (name.includes('オルゴールトレイン')) return '特別3Dモデル（ヒノキ蒸気機関車・丸窓＋ウォルナット屋根＆煙突＆4輪）';
  if (name.includes('オルゴールトラック')) return '特別3Dモデル（ヒノキダンプトラック・アーチ窓＆荷台＋ウォルナット4輪）';

  // 大型展示品の特別3Dモデル（実物仕様準拠）
  if (name.includes('モニターラック')) return '特別3Dモデル（32インチ液晶モニター＋3段スチール棚＋4輪キャスター・全高150cm）';
  if (name === 'モニター' || (genre === '展示会備品' && name.includes('モニター'))) return '特別3Dモデル（32インチ薄型液晶モニター・机上直接配置対応）';
  if (name.includes('床材サンプル')) return '特別3Dモデル（L字立てかけ棚・天板揃え＋縦8枚床材：スギ2・桧2・シイ2・桧台形集成材2）';
  if (name.includes('県内全社')) return '特別3Dモデル（3段刀掛けJAS構造材角材＋下部パンフレット置き棚）';
  if (name.includes('JASサンプル')) return '特別3Dモデル（長手木目＋左右年輪断面＋黒金属傾斜スタンド）';
  if (genre === '玩具' && name.includes('木の玉プール')) return '特別3Dモデル（3段木製円形枠＋立体木の玉敷き詰め）';
  if (name.includes('アドベンチー')) return '特別3Dモデル（14cm角材水平貫通＋ボルトレス最小金属フレーム）';
  if (name.includes('Kiipy') && genre === 'テーブル') return '特別3Dモデル（角丸側板＋持ち運びアーチ切り欠き＋天板下収納棚）';
  if (name.includes('Kiipy') && genre === 'イス') return '特別3Dモデル（角丸側板＋高野口パイル生地座面＋座面下収納棚）';
  if (name.includes('Kii-PRESS')) return '特別3Dモデル（台形集成材ストライプ木目天板＋4本無垢脚）';
  if (name.includes('ロッキングチェア')) return '特別3Dモデル（紀州スギ厚板S字背もたれ＋千切り＋硬質材曲線ロッカー）';
  if (name.includes('回転コシハイチェア')) return '特別3Dモデル（U字杉ベルト＋7本スポーク＋回転台座＋4方向足掛け貫）';
  if (name.includes('回転コシローチェア')) return '特別3Dモデル（U字杉ベルト＋7本スポーク＋十字4本爪木製回転ベース脚）';
  if (name.includes('コシイス')) return '特別3Dモデル（紀州スギ厚板座面＋U字杉ベルト＋7本スポーク＋H型貫）';
  if (name.includes('コティチェア')) return '特別3Dモデル（座面・背一体L字厚板＋持ち手くり抜き＋片側アーム＋回転4本脚）';
  if (name.includes('フィットチェア')) return '特別3Dモデル（座面・背一体L字厚板＋持ち手くり抜き＋ハの字4本脚）';
  if (name.includes('シンプルアームチェア')) return '特別3Dモデル（ヒノキ座ぐり座面＋一体カーブ笠木アーム＋ヤマザクラ横貫）';
  if (name.includes('玄関スツール')) return '特別3Dモデル（ヒノキフラット座面＋両端2本柱手すりバー＋4本テーパー脚）';
  if (name.includes('ふんわりスツール')) return '特別3Dモデル（鞍型曲線紀州スギ厚板座面＋淡色ヒノキ細4本脚・貫なし）';
  if (name.includes('いすスツール')) return '特別3Dモデル（後部せり上がり紀州スギ曲面座面＋4本脚＆H型貫）';
  if (name.includes('やっほー') || name.includes('やっひー')) return '特別3Dモデル（角丸子ども椅子＋背もたれくり抜き持ち手）';
  if (name.includes('ラウンジベンチ')) return '特別3Dモデル（L字一体曲面紀州スギ座・背＋ヒノキ門型木フレーム＆平角アーム）';
  if (name.includes('紀州スギのベンチ')) return '特別3Dモデル（紀州スギ厚板座面＆幅広傾斜背板＋4本脚）';
  if (name.includes('ふんわりベンチ')) return '特別3Dモデル（前後対称くぼみ紀州スギ座面＋4本脚＆座下幕板）';
  if (name.includes('ISUベンチ')) return '特別3Dモデル（後部せり上がり曲面紀州スギ座面＋太め4本角脚＆幕板）';
  if (name.includes('紀州スギのソファ')) return '特別3Dモデル（オール無垢紀州スギL字曲面座・背＋左右分厚い板脚＆丸み笠木アーム）';
  if (name.includes('ケヤキのダイニングテーブル')) return '特別3Dモデル（耳付きケヤキ一枚板＋千切り＋一枚板脚＆通しほぞ貫）';
  if (name.includes('KOGUCHI')) return '特別3Dモデル（木口寄せ木モザイク丸座面＋3本テーパー脚）';
  if (name.includes('あかね材ハシゴシェルフ')) return '特別3Dモデル（左右2基のA字ダブルはしごアイアン＋前後2枚あかね材棚板・段数可変）';
  if (name.includes('CAFE TABLE') || name.includes('BT-03')) return '特別3Dモデル（あかね材ヒノキ天板＋黒アイアン丸支柱＆X字4方向脚）';
  if (name.includes('ウッドフレームソファ') || name.includes('ＢＳ-01') || name.includes('BS-01')) return '特別3Dモデル（ヒノキ一枚板パネル脚＆全面背面パネル＋2分割カーキ系布クッション）';
  if (name.includes('BC-01') || (maker === 'Re-barrack' && name.includes('アームチェア'))) return '特別3Dモデル（深緑合皮張り座面＋ヒノキ幅広カーブ笠木＋貫なし4本脚）';
  if (name.includes('あかね材スツール')) return '特別3Dモデル（あかね材2枚板スリット角座面＋黒アイアンハの字4本脚＆X貫）';
  if (genre === 'イス' && name.includes('パイプイス')) return '特別3Dモデル（シルバー金属パイプ脚＋クッション）';
  if (genre === 'ラック' && maker === 'ソマノベース') return '特別3Dモデル（4段ひな壇ヒノキ什器＋24本どんぐり幼木）';
  if (genre === 'テーブル' && name.includes('長机')) return '特別3Dモデル（長机専用天板＋折りたたみ黒金属脚）';
  if (genre === '展示台' || genre === '屋台') return '特別3Dモデル（白木カウンター＆陳列棚＋無地アイボリー帆布屋根＋サクラノブ）';
  if (genre === 'パネル' && (name.includes('壁掛け') || name.includes('A1'))) return '特別3Dモデル（壁掛けA1縦紙パネル・地面から上端高さ指定対応）';
  if (genre === 'パネル') return '特別3Dモデル（木製A型イーゼル＋展示パネル）';
  if (genre === 'タペストリー') return '特別3Dモデル（上下木製バー＋垂れ幕）';
  if (genre === 'ラック') return '特別3Dモデル（5段斜めポケット＋パンフレット）';

  return '';
}

/**
 * 登録済みカタログ（家具＋小物すべて）を登録用CSV文字列として生成
 * ※ 9列目（備考）は読み込み時に無視されるため、そのまま追記・再インポート可能
 */
export function buildCatalogCSVContent(catalog: CatalogItem[]): string {
  const headers = ['製品名', '幅', '奥行', '高さ', 'ジャンル', 'メーカー', '材質', '色コード', '備考'];
  let csv = '\uFEFF' + headers.join(',') + '\n';

  for (const item of catalog) {
    const note = getSpecial3DModelNote(item);
    const cols = [
      item.name,
      item.w,
      item.h,
      item.z,
      item.genre,
      item.maker || '',
      item.material || '',
      item.color || DEFAULT_WOOD_COLOR,
      note,
    ];
    csv += cols.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',') + '\n';
  }
  return csv;
}

/**
 * 現在のカタログ全品目（家具＋小物）をCSVファイルとしてダウンロード
 */
export function exportCatalogCSV(catalog: CatalogItem[], filename = 'kishuzai_catalog_master.csv') {
  const csv = buildCatalogCSVContent(catalog);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, filename);
}

/**
 * Shift_JIS / UTF-8 を自動判別してCSVテキストを読み込む
 */
export async function readCsvFileSmart(file: File): Promise<string> {
  const buf = await file.arrayBuffer();
  // UTF-8 BOMチェックまたはUTF-8厳密デコード試行
  try {
    const utf8 = new TextDecoder('utf-8', { fatal: true }).decode(buf);
    return utf8.replace(/^\uFEFF/, '');
  } catch {
    return new TextDecoder('shift_jis').decode(buf);
  }
}

/**
 * 既存HTML互換フォーマットのCSVをパースしてカタログ項目に変換（新規追加＋同名品目の更新に対応）
 * 列: 製品名, 幅, 奥行, 高さ, ジャンル, メーカー, 材質, 色コード (, 備考 ※読込対象外)
 */
export function parseCatalogCSV(
  csvText: string,
  existingCatalog: CatalogItem[]
): { nextCatalog: CatalogItem[]; addedCount: number; updatedCount: number; skippedCount: number } {
  const lines = csvText.split(/\r?\n/);
  const updatedList = [...existingCatalog];
  let addedCount = 0;
  let updatedCount = 0;
  let skippedCount = 0;

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i].trim();
    if (!raw) continue;
    const cols = raw.split(',').map((c) => c.trim().replace(/^"|"$/g, '').replace(/""/g, '"'));
    if (cols.length < 4) continue;

    const name = cols[0];
    if (!name || name === '製品名' || name === '名称') continue;

    const parsedItem = {
      name,
      w: parseInt(cols[1], 10) || 30,
      h: parseInt(cols[2], 10) || 30,
      z: parseInt(cols[3], 10) || 70,
      genre: cols[4] || 'その他',
      maker: cols[5] || '',
      material: cols[6] || '',
      color: cols[7] && cols[7] !== '' ? cols[7] : DEFAULT_WOOD_COLOR,
    };

    // 同名＆同寸法 or 同名品目がすでにある場合は内容比較して差分があれば更新
    const existIdx = updatedList.findIndex(
      (c) => c.name === parsedItem.name && c.genre === parsedItem.genre
    );
    if (existIdx >= 0) {
      const cur = updatedList[existIdx];
      const changed =
        cur.w !== parsedItem.w ||
        cur.h !== parsedItem.h ||
        cur.z !== parsedItem.z ||
        cur.maker !== parsedItem.maker ||
        cur.material !== parsedItem.material ||
        cur.color !== parsedItem.color;
      if (changed) {
        updatedList[existIdx] = { ...cur, ...parsedItem };
        updatedCount++;
      } else {
        skippedCount++;
      }
      continue;
    }

    updatedList.push({
      id: `csv-${Date.now()}-${i}`,
      ...parsedItem,
    });
    addedCount++;
  }

  return { nextCatalog: updatedList, addedCount, updatedCount, skippedCount };
}

/**
 * プロジェクトJSONをファイルとしてダウンロード保存
 */
export function downloadProjectJSON(data: ProjectData, filename = 'kishuzai-layout.json') {
  const finalName = filename.endsWith('.json') ? filename : `${filename}.json`;
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  triggerDownload(blob, finalName);
}

/**
 * 実際に会場へ持ち込む展示品かどうかを判定（来場者・障害物・通路・区画は除外）
 */
export function isExhibitItem(item: Pick<PlacedItem, 'genre'>): boolean {
  if (item.genre === '区画') return false;
  if ((OBSTACLE_GENRES as readonly string[]).includes(item.genre)) return false;
  if ((VISITOR_GENRES as readonly string[]).includes(item.genre)) return false;
  return true;
}

/**
 * 配置アイテム一覧（搬入展示品＋天板上の小物のみ。来場者・障害物・区画は除外）をフラット配列に変換
 */
export function flattenPlacedItemsForReport(items: PlacedItem[]) {
  const rows: {
    階層: string;
    名称: string;
    ジャンル: string;
    'W(幅cm)': number;
    'D(奥行cm)': number;
    'H(高さcm)': number;
    メーカー: string;
    材質: string;
    備考: string;
  }[] = [];

  const exhibits = items.filter(isExhibitItem);

  for (const item of exhibits) {
    const notes: string[] = [];
    if (item.genre === '棚') {
      const lv = item.shelfLevels ?? (item.name.includes('ハシゴ') ? 3 : 4);
      notes.push(`${lv}段`);
    }
    if (item.topElevation !== undefined) {
      notes.push(`壁掛け上端 ${Math.round(item.topElevation)}cm`);
    }
    if (item.children && item.children.length > 0) {
      notes.push(`${item.genre === '棚' ? '棚上展示' : '天板小物'} ${item.children.length}点`);
    }
    rows.push({
      階層: 'フロア',
      名称: item.name,
      ジャンル: item.genre,
      'W(幅cm)': Math.round(item.w),
      'D(奥行cm)': Math.round(item.h),
      'H(高さcm)': Math.round(item.z),
      メーカー: item.maker || '',
      材質: item.material || '',
      備考: notes.join(' / '),
    });

    if (item.children && item.children.length > 0) {
      for (const child of item.children) {
        if (!isExhibitItem(child)) continue;
        const levelLabel =
          item.genre === '棚' ? `（${(child.shelfLevel ?? 0) + 1}段目）` : ' 上';
        rows.push({
          階層: `└ ${item.name}${levelLabel}`,
          名称: child.name,
          ジャンル: child.genre,
          'W(幅cm)': Math.round(child.w),
          'D(奥行cm)': Math.round(child.h),
          'H(高さcm)': Math.round(child.z),
          メーカー: child.maker || '',
          材質: child.material || '',
          備考: item.genre === '棚' ? `${(child.shelfLevel ?? 0) + 1}段目配置` : '天板配置',
        });
      }
    }
  }
  return rows;
}

/**
 * 配置アイテムリストをCSVでダウンロード（BOM付きUTF-8）
 */
export function exportItemsCSV(items: PlacedItem[]) {
  const rows = flattenPlacedItemsForReport(items);
  if (rows.length === 0) return false;
  const headers = Object.keys(rows[0]) as (keyof (typeof rows)[0])[];
  let csv = '\uFEFF' + headers.join(',') + '\n';
  for (const row of rows) {
    csv +=
      headers
        .map((h) => `"${String(row[h] ?? '').replace(/"/g, '""')}"`)
        .join(',') + '\n';
  }
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, 'kishuzai_layout_items.csv');
  return true;
}

/**
 * 配置アイテムリストを印刷用ウィンドウ（PDF保存対応）で開く
 */
export function exportItemsPDFWindow(items: PlacedItem[], title = '展示エリア 配置アイテムリスト') {
  const rows = flattenPlacedItemsForReport(items);
  if (rows.length === 0) return false;
  const headers = Object.keys(rows[0]) as (keyof (typeof rows)[0])[];

  const tableHtml = `
    <table>
      <thead>
        <tr>${headers.map((h) => `<th>${escapeHtml(String(h))}</th>`).join('')}</tr>
      </thead>
      <tbody>
        ${rows
          .map(
            (r) =>
              `<tr class="${r.階層.startsWith('└') ? 'child-row' : ''}">${headers
                .map((h) => `<td>${escapeHtml(String(r[h] ?? ''))}</td>`)
                .join('')}</tr>`
          )
          .join('')}
      </tbody>
    </table>
  `;

  const w = window.open('', '_blank');
  if (!w) return false;
  w.document.write(`<!doctype html>
  <html lang="ja">
  <head>
    <meta charset="utf-8" />
    <title>${escapeHtml(title)}</title>
    <style>
      @media print {
        @page { margin: 14mm; size: A4 portrait; }
        body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      }
      body { font-family: 'Yu Gothic UI', 'Meiryo', sans-serif; padding: 20px; color: #2c2520; }
      h1 { color: #7a4b23; font-size: 18px; border-bottom: 2px solid #7a4b23; padding-bottom: 6px; margin-bottom: 8px; }
      .meta { font-size: 12px; color: #666; margin-bottom: 16px; }
      table { width: 100%; border-collapse: collapse; font-size: 12px; }
      th, td { border: 1px solid #d5cfc5; padding: 6px 8px; text-align: left; }
      th { background: #f3ede2; color: #4a3520; font-weight: bold; }
      tr.child-row td { background: #faf8f4; color: #555; }
    </style>
  </head>
  <body>
    <h1>${escapeHtml(title)}</h1>
    <div class="meta">出力日時: ${new Date().toLocaleString('ja-JP')} ／ 総点数: ${rows.length}点</div>
    ${tableHtml}
    <script>window.onload = function(){ setTimeout(function(){ window.print(); }, 350); };</script>
  </body>
  </html>`);
  w.document.close();
  return true;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
