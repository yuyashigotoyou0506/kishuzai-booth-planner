import React from 'react';
import { PlacedItem } from '../types/layout';
import { ZoneClipResult } from './geometry';

interface ItemPlanSvgProps {
  item: PlacedItem;
  zoneClip?: ZoneClipResult | null;
}

/**
 * 2D平面図用のクリーンなベクターアイコン（商品ごとの専用平面図に対応）
 */
export const ItemPlanSvg: React.FC<ItemPlanSvgProps> = ({ item, zoneClip }) => {
  const { genre, color, maker, name } = item;
  const gradId = `wg-${item.id.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const hatchId = `ht-${item.id.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  // 区画（障害物切り抜き済み）
  if (genre === '区画' && zoneClip && zoneClip.segments.length > 0) {
    const { segments, grid, xs, ys, zL, zT, zW, zH } = zoneClip;
    let d = '';
    for (let i = 0; i < xs.length - 1; i++) {
      for (let j = 0; j < ys.length - 1; j++) {
        if (grid[i][j]) {
          const rx = xs[i] - zL;
          const ry = ys[j] - zT;
          const rw = xs[i + 1] - xs[i];
          const rh = ys[j + 1] - ys[j];
          d += `M ${rx} ${ry} h ${rw} v ${rh} h ${-rw} Z `;
        }
      }
    }
    return (
      <svg className="w-full h-full block" viewBox={`0 0 ${zW} ${zH}`} preserveAspectRatio="none">
        <path d={d} fill={color} fillOpacity={0.14} />
        {segments.map((s, idx) => (
          <line
            key={idx}
            x1={s.x1 - zL}
            y1={s.y1 - zT}
            x2={s.x2 - zL}
            y2={s.y2 - zT}
            stroke={color}
            strokeWidth={3.5}
            strokeDasharray="10,5"
          />
        ))}
      </svg>
    );
  }

  return (
    <svg className="w-full h-full block" viewBox="0 0 100 100" preserveAspectRatio="none">
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.38)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0.12)" />
        </linearGradient>
        <pattern id={hatchId} width="10" height="10" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0" x2="0" y2="10" stroke="rgba(0,0,0,0.2)" strokeWidth="4" />
        </pattern>
      </defs>

      {genre === 'テーブル' && (
        <>
          <rect x="2" y="2" width="96" height="96" rx="5" fill={color} stroke="rgba(0,0,0,0.38)" strokeWidth="1.8" />
          <rect x="2" y="2" width="96" height="96" rx="5" fill={`url(#${gradId})`} />
          <rect x="8" y="8" width="84" height="84" rx="3" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1.4" />
        </>
      )}

      {genre === 'イス' && (
        <>
          <rect x="5" y="5" width="90" height="90" rx="12" fill={color} stroke="rgba(0,0,0,0.38)" strokeWidth="1.8" />
          <rect x="5" y="5" width="90" height="90" rx="12" fill={`url(#${gradId})`} />
          <path d="M 6 24 Q 50 38 94 24 L 94 6 Q 50 16 6 6 Z" fill="rgba(0,0,0,0.18)" />
          <rect x="16" y="40" width="68" height="44" rx="6" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="2" />
        </>
      )}

      {genre === 'ベンチ' && name.includes('アドベンチー') && (
        <>
          <rect x="4" y="22" width="92" height="20" rx="2" fill={color} stroke="rgba(0,0,0,0.4)" strokeWidth="1.5" />
          <rect x="4" y="22" width="92" height="20" rx="2" fill={`url(#${gradId})`} />
          <rect x="4" y="58" width="92" height="20" rx="2" fill={color} stroke="rgba(0,0,0,0.4)" strokeWidth="1.5" />
          <rect x="4" y="58" width="92" height="20" rx="2" fill={`url(#${gradId})`} />
          <rect x="16" y="19" width="6" height="62" rx="1" fill="none" stroke="#222" strokeWidth="3" />
          <rect x="78" y="19" width="6" height="62" rx="1" fill="none" stroke="#222" strokeWidth="3" />
        </>
      )}

      {genre === 'ベンチ' && !name.includes('アドベンチー') && (
        <>
          <rect x="4" y="18" width="92" height="64" rx="4" fill={color} stroke="rgba(0,0,0,0.38)" strokeWidth="1.8" />
          <rect x="4" y="18" width="92" height="64" rx="4" fill={`url(#${gradId})`} />
          <line x1="4" y1="34" x2="96" y2="34" stroke="rgba(0,0,0,0.18)" strokeWidth="2" />
          <line x1="4" y1="50" x2="96" y2="50" stroke="rgba(0,0,0,0.18)" strokeWidth="2" />
          <line x1="4" y1="66" x2="96" y2="66" stroke="rgba(0,0,0,0.18)" strokeWidth="2" />
        </>
      )}

      {genre === 'ソファ' && (
        <>
          <rect x="4" y="8" width="92" height="84" rx="8" fill={color} stroke="rgba(0,0,0,0.38)" strokeWidth="1.8" />
          <rect x="10" y="12" width="80" height="24" rx="5" fill="rgba(0,0,0,0.16)" />
          <rect x="14" y="42" width="72" height="44" rx="5" fill="rgba(255,255,255,0.35)" />
          <rect x="2" y="18" width="13" height="68" rx="4" fill={color} stroke="rgba(0,0,0,0.25)" />
          <rect x="85" y="18" width="13" height="68" rx="4" fill={color} stroke="rgba(0,0,0,0.25)" />
        </>
      )}

      {genre === '棚' && (
        <>
          <rect x="2" y="2" width="96" height="96" rx="3" fill={color} stroke="rgba(0,0,0,0.38)" strokeWidth="1.8" />
          <rect x="2" y="2" width="96" height="96" rx="3" fill={`url(#${gradId})`} />
          <rect x="8" y="8" width="84" height="84" fill="rgba(0,0,0,0.08)" />
          <rect x="2" y="33" width="96" height="5" fill={color} stroke="rgba(0,0,0,0.25)" strokeWidth="1" />
          <rect x="2" y="62" width="96" height="5" fill={color} stroke="rgba(0,0,0,0.25)" strokeWidth="1" />
        </>
      )}

      {genre === 'ラック' && maker === 'ソマノベース' && (
        <>
          <rect x="4" y="4" width="92" height="92" rx="2" fill={color} stroke="rgba(0,0,0,0.38)" strokeWidth="1.8" />
          {[27, 50, 73].map((y) => (
            <line key={y} x1="4" y1={y} x2="96" y2={y} stroke="rgba(0,0,0,0.22)" strokeWidth="1.5" />
          ))}
          {[16, 38, 61, 84].map((cy) =>
            [15, 29, 43, 57, 71, 85].map((cx) => (
              <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="3.4" fill="#2d6a4f" stroke="#222" strokeWidth="0.7" />
            ))
          )}
        </>
      )}

      {genre === 'ラック' && maker !== 'ソマノベース' && (
        <>
          <rect x="10" y="8" width="80" height="84" rx="4" fill={color} stroke="rgba(0,0,0,0.38)" strokeWidth="1.8" />
          {[14, 30, 46, 62, 76].map((y) => (
            <rect key={y} x="16" y={y} width="68" height="11" fill="#ffffff" stroke="rgba(0,0,0,0.18)" />
          ))}
        </>
      )}

      {genre === 'ラグ' && (
        <>
          <ellipse cx="50" cy="50" rx="47" ry="47" fill={color} stroke="rgba(0,0,0,0.32)" strokeWidth="2" strokeDasharray="5,4" />
          <ellipse cx="50" cy="50" rx="39" ry="39" fill="rgba(255,255,255,0.15)" />
        </>
      )}

      {genre === '床材' && (
        <>
          <rect x="1" y="1" width="98" height="98" fill={color} stroke="rgba(0,0,0,0.3)" strokeWidth="1.5" />
          <line x1="1" y1="33" x2="99" y2="33" stroke="rgba(0,0,0,0.14)" strokeWidth="1.8" />
          <line x1="1" y1="66" x2="99" y2="66" stroke="rgba(0,0,0,0.14)" strokeWidth="1.8" />
          <line x1="33" y1="1" x2="33" y2="33" stroke="rgba(0,0,0,0.14)" strokeWidth="1.8" />
          <line x1="66" y1="33" x2="66" y2="66" stroke="rgba(0,0,0,0.14)" strokeWidth="1.8" />
          <line x1="45" y1="66" x2="45" y2="99" stroke="rgba(0,0,0,0.14)" strokeWidth="1.8" />
        </>
      )}

      {genre === '玩具' && name.includes('木の玉プール') && (
        <>
          <circle cx="50" cy="50" r="46" fill={color} stroke="#7a4b23" strokeWidth="6" />
          <circle cx="50" cy="50" r="41" fill="#efd2a8" stroke="rgba(0,0,0,0.2)" strokeWidth="1" />
          {[
            [30, 35], [46, 26], [66, 32], [26, 56], [46, 48],
            [62, 52], [75, 60], [38, 70], [58, 74], [35, 45], [55, 38],
          ].map(([cx, cy], i) => (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r="5.2"
              fill={i % 2 === 0 ? '#f6e1bc' : '#deb887'}
              stroke="rgba(122,75,35,0.35)"
              strokeWidth="1"
            />
          ))}
        </>
      )}

      {genre === '玩具' && !name.includes('木の玉プール') && (
        <>
          <rect x="4" y="4" width="92" height="92" rx="5" fill={color} stroke="rgba(0,0,0,0.35)" strokeWidth="1.8" />
          <rect x="18" y="18" width="24" height="24" rx="2" fill="#e76f51" />
          <circle cx="66" cy="34" r="12" fill="#457b9d" />
          <polygon points="50,54 76,84 24,84" fill="#2a9d8f" />
        </>
      )}

      {genre === 'タペストリー' && (
        <>
          <line x1="4" y1="22" x2="96" y2="22" stroke="#2c2520" strokeWidth="8" strokeLinecap="round" />
          <rect x="10" y="28" width="80" height="62" fill={color === '#e8c396' ? '#ffffff' : color} stroke="rgba(0,0,0,0.35)" strokeWidth="2" />
        </>
      )}

      {(genre === '屋台' || genre === '展示台') && (
        <>
          <rect x="4" y="14" width="92" height="72" rx="3" fill={color} stroke="rgba(0,0,0,0.38)" strokeWidth="1.8" />
          <rect x="10" y="20" width="80" height="60" rx="2" fill={`url(#${gradId})`} />
          <rect x="4" y="40" width="92" height="20" fill="rgba(255,255,255,0.45)" stroke="rgba(0,0,0,0.18)" />
          <polygon points="4,14 96,14 86,4 14,4" fill="#c84b31" stroke="#99321e" strokeWidth="1.2" />
        </>
      )}

      {genre === 'パネル' && (
        <>
          <polygon points="50,6 86,94 14,94" fill="none" stroke={color} strokeWidth="6" strokeLinejoin="round" />
          <rect x="24" y="20" width="52" height="60" fill="#ffffff" stroke="#333" strokeWidth="2" />
          <line x1="30" y1="36" x2="70" y2="36" stroke="#bbb" strokeWidth="2.5" />
          <line x1="30" y1="48" x2="62" y2="48" stroke="#bbb" strokeWidth="2.5" />
        </>
      )}

      {genre === '区画' && (
        <rect
          x="2"
          y="2"
          width="96"
          height="96"
          rx="3"
          fill={color}
          fillOpacity={0.14}
          stroke={color}
          strokeWidth="3.5"
          strokeDasharray="10,5"
        />
      )}

      {genre === '通路' && (
        <rect x="1" y="1" width="98" height="98" fill={color || '#e5e7eb'} stroke="#9ca3af" strokeWidth="2" />
      )}

      {genre === 'ガラス（防止柵）' && (
        <rect x="2" y="34" width="96" height="32" fill="#bae6fd" stroke={color || '#1e293b'} strokeWidth="5" />
      )}

      {genre === '柱（円）' && (
        <>
          <circle cx="50" cy="50" r="47" fill={color} stroke="#4b5563" strokeWidth="2.5" />
          <circle cx="50" cy="50" r="38" fill="rgba(0,0,0,0.1)" />
        </>
      )}

      {(genre === '障害物' || genre === '柱（四角）' || genre === '壁') && (
        <>
          <rect x="2" y="2" width="96" height="96" rx="2" fill={color} stroke="#4b5563" strokeWidth="2" />
          <rect x="2" y="2" width="96" height="96" rx="2" fill={`url(#${hatchId})`} />
          <line x1="2" y1="2" x2="98" y2="98" stroke="rgba(0,0,0,0.22)" strokeWidth="2" />
          <line x1="98" y1="2" x2="2" y2="98" stroke="rgba(0,0,0,0.22)" strokeWidth="2" />
        </>
      )}

      {(genre === 'お母さんと赤ちゃん' || genre === 'お父さんと赤ちゃん') && (
        <>
          <rect x="16" y="6" width="68" height="62" rx="6" fill="rgba(0,0,0,0.08)" stroke={color} strokeWidth="2.5" />
          <rect x="26" y="16" width="48" height="36" rx="5" fill={color} fillOpacity={0.3} />
          <path d="M 22 68 L 36 82 M 78 68 L 64 82" stroke={color} strokeWidth="3" fill="none" />
          <ellipse cx="50" cy="88" rx="34" ry="8" fill={color} stroke="rgba(0,0,0,0.35)" strokeWidth="2" />
          <ellipse cx="50" cy="88" rx="14" ry="6" fill={color} stroke="rgba(0,0,0,0.55)" strokeWidth="2" />
        </>
      )}

      {(genre === '男性' || genre === '女性' || genre === 'こども') && (
        <>
          <ellipse cx="50" cy="50" rx="36" ry="28" fill={color} stroke="rgba(0,0,0,0.35)" strokeWidth="2.5" />
          <ellipse cx="50" cy="50" rx="15" ry="18" fill={color} stroke="rgba(0,0,0,0.55)" strokeWidth="2" />
        </>
      )}

      {![
        'テーブル', 'イス', 'ベンチ', 'ソファ', '棚', 'ラック', 'ラグ', '床材',
        '玩具', 'タペストリー', '屋台', '展示台', 'パネル', '区画', '通路',
        'ガラス（防止柵）', '柱（円）', '障害物', '柱（四角）', '壁',
        'お母さんと赤ちゃん', 'お父さんと赤ちゃん', '男性', '女性', 'こども',
      ].includes(genre) && (
        <>
          <rect x="2" y="2" width="96" height="96" rx="4" fill={color} stroke="rgba(0,0,0,0.35)" strokeWidth="1.8" />
          <rect x="2" y="2" width="96" height="96" rx="4" fill={`url(#${gradId})`} />
          <circle cx="50" cy="50" r="32" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="2" />
        </>
      )}
    </svg>
  );
};
