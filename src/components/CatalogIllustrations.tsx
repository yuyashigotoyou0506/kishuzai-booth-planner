import React from 'react';

interface ItemIllustrationProps {
  genre: string;
  name?: string;
  maker?: string;
  woodColor?: string;
  className?: string;
}

const STROKE = '#4a3728';

/**
 * あつ森風の丸みと温かみのある専用イラストアイコン集
 * ジャンル名・商品名・メーカー名から、ひと目で形がわかるイラストを描画します。
 */
export const ItemIllustration: React.FC<ItemIllustrationProps> = ({
  genre,
  name = '',
  maker = '',
  woodColor = '#e8c396',
  className = 'w-9 h-9',
}) => {
  const fill = woodColor || '#e8c396';

  // === 1. 天板小物（雑貨）の専用イラスト ===
  if (name.includes('森ガチャ')) {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none">
        {/* 下部木製ボックス */}
        <rect x="11" y="25" width="26" height="17" rx="3" fill={fill} stroke={STROKE} strokeWidth="2.4" />
        {/* 上部アクリルケース */}
        <rect x="11" y="7" width="26" height="19" rx="3" fill="#dff4fb" stroke={STROKE} strokeWidth="2.4" />
        {/* 天板木枠 */}
        <rect x="9" y="6" width="30" height="4.5" rx="2" fill={fill} stroke={STROKE} strokeWidth="2.2" />
        {/* 中のカプセル */}
        <circle cx="18" cy="20" r="3.4" fill="#f4b961" stroke={STROKE} strokeWidth="1.6" />
        <circle cx="25" cy="19" r="3.4" fill="#ea7b62" stroke={STROKE} strokeWidth="1.6" />
        <circle cx="31" cy="21" r="3.2" fill="#6bc48c" stroke={STROKE} strokeWidth="1.6" />
        <circle cx="21" cy="14.5" r="3" fill="#7ec4e2" stroke={STROKE} strokeWidth="1.6" />
        <circle cx="28.5" cy="15" r="3" fill="#f7d560" stroke={STROKE} strokeWidth="1.6" />
        {/* 取り出し口と赤ハンドル */}
        <rect x="14.5" y="31" width="8" height="7" rx="1.5" fill="#4a3728" />
        <circle cx="30" cy="34" r="4" fill="#fffdf5" stroke={STROKE} strokeWidth="2" />
        <line x1="27.5" y1="34" x2="32.5" y2="34" stroke="#e0563c" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
    );
  }

  if (name.includes('眼鏡スタンド')) {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none">
        {/* 木製台座と支柱 */}
        <rect x="11" y="36" width="26" height="5" rx="2" fill={fill} stroke={STROKE} strokeWidth="2.2" />
        <line x1="17" y1="12" x2="17" y2="36" stroke={STROKE} strokeWidth="2.6" strokeLinecap="round" />
        <line x1="31" y1="12" x2="31" y2="36" stroke={STROKE} strokeWidth="2.6" strokeLinecap="round" />
        {/* 真鍮バー */}
        <line x1="17" y1="22" x2="31" y2="22" stroke="#c9a23f" strokeWidth="2.2" />
        {/* 掛かっているメガネ */}
        <circle cx="16.5" cy="17" r="6" fill="#e5f6fc" stroke={STROKE} strokeWidth="2.4" />
        <circle cx="31.5" cy="17" r="6" fill="#e5f6fc" stroke={STROKE} strokeWidth="2.4" />
        <path d="M22.5 17 Q24 15 25.5 17" stroke={STROKE} strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    );
  }

  if (name.includes('ボールペン')) {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none">
        {/* アクリル台座 */}
        <rect x="8" y="35" width="32" height="5" rx="2" fill="#dff4fb" stroke={STROKE} strokeWidth="2.2" />
        {/* ペン本体（斜め） */}
        <g transform="rotate(-32 24 23)">
          <rect x="8" y="19" width="28" height="7" rx="3" fill={fill} stroke={STROKE} strokeWidth="2.3" />
          {/* ペン先 */}
          <polygon points="8,19.5 2,22.5 8,25.5" fill="#d8dde3" stroke={STROKE} strokeWidth="2" strokeLinejoin="round" />
          {/* 真鍮クリップ＆ノック */}
          <rect x="35" y="20.5" width="4" height="4" rx="1" fill="#d4ad48" stroke={STROKE} strokeWidth="1.8" />
          <line x1="25" y1="17" x2="34" y2="17" stroke="#c9a23f" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      </svg>
    );
  }

  if (name.includes('パソコン台')) {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none">
        {/* 天板 */}
        <rect x="5" y="16" width="38" height="6" rx="2.5" fill={fill} stroke={STROKE} strokeWidth="2.4" />
        {/* そろばん玉の脚（左右） */}
        {[12, 36].map((cx) => (
          <g key={cx}>
            <ellipse cx={cx} cy="25.5" rx="4.5" ry="2.8" fill="#c89f70" stroke={STROKE} strokeWidth="1.8" />
            <ellipse cx={cx} cy="30.5" rx="4.5" ry="2.8" fill="#8b5a2b" stroke={STROKE} strokeWidth="1.8" />
            <ellipse cx={cx} cy="35.5" rx="4.5" ry="2.8" fill="#5c4033" stroke={STROKE} strokeWidth="1.8" />
          </g>
        ))}
        {/* 上のミニノートPC線 */}
        <path d="M16 16 L18 9 H30 L32 16" fill="#edf4f7" stroke={STROKE} strokeWidth="2" strokeLinejoin="round" />
      </svg>
    );
  }

  if (name.includes('POP')) {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none">
        {/* 上下ダークウッド */}
        <rect x="11" y="36" width="26" height="5.5" rx="2" fill="#6b4a35" stroke={STROKE} strokeWidth="2.2" />
        <rect x="13" y="7" width="22" height="4.5" rx="1.8" fill="#6b4a35" stroke={STROKE} strokeWidth="2.2" />
        {/* 真鍮ポール */}
        <line x1="16" y1="11.5" x2="16" y2="36" stroke="#c9a23f" strokeWidth="2.2" />
        <line x1="32" y1="11.5" x2="32" y2="36" stroke="#c9a23f" strokeWidth="2.2" />
        {/* 透明A4パネル */}
        <rect x="13.5" y="12" width="21" height="24" rx="1.5" fill="#ffffff" stroke={STROKE} strokeWidth="2.2" />
        <rect x="16.5" y="15.5" width="15" height="4" rx="1" fill="#46b272" />
        <line x1="16.5" y1="23.5" x2="31.5" y2="23.5" stroke="#b5a58d" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="16.5" y1="28.5" x2="27" y2="28.5" stroke="#b5a58d" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }

  if (name.includes('商品名札')) {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none">
        {/* 木製ベース */}
        <rect x="8" y="32" width="32" height="7" rx="2.5" fill="#6b4a35" stroke={STROKE} strokeWidth="2.3" />
        {/* 名札カード */}
        <rect x="10" y="13" width="28" height="19" rx="2.5" fill="#ffffff" stroke={STROKE} strokeWidth="2.3" />
        <line x1="15" y1="20" x2="33" y2="20" stroke={STROKE} strokeWidth="2.4" strokeLinecap="round" />
        <line x1="18" y1="26" x2="30" y2="26" stroke="#be7b3c" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }

  if (name.includes('つみきゅ')) {
    const isSlim = name.includes('スリム');
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none">
        {/* 後ろのクラフト箱 */}
        <rect x="10" y="7" width="28" height="26" rx="2.5" fill="#c89f72" stroke={STROKE} strokeWidth="2.2" />
        {/* カラーシール（通常＝水色、スリム＝ピンク） */}
        <rect x={isSlim ? 13 : 19} y="10" width="10" height="10" rx="1.5" fill={isSlim ? '#e485a3' : '#57b4db'} stroke="#ffffff" strokeWidth="1" />
        <circle cx={isSlim ? 18 : 24} cy="15" r="2.6" fill="#ffffff" />
        {/* 手前の積み木 */}
        {isSlim ? (
          <>
            <rect x="8" y="34" width="16" height="4" rx="1" fill="#f0d9b8" stroke={STROKE} strokeWidth="1.8" />
            <rect x="10" y="29.5" width="14" height="4" rx="1" fill="#e5c195" stroke={STROKE} strokeWidth="1.8" />
            <rect x="25" y="33" width="15" height="4" rx="1" transform="rotate(-18 32 35)" fill="#f0d9b8" stroke={STROKE} strokeWidth="1.8" />
          </>
        ) : (
          <>
            <rect x="8" y="32" width="10" height="9" rx="1.5" fill="#f0d9b8" stroke={STROKE} strokeWidth="1.8" />
            <rect x="18" y="32" width="16" height="9" rx="1.5" fill="#e5c195" stroke={STROKE} strokeWidth="1.8" />
            <rect x="14" y="24" width="14" height="8" rx="1.5" fill="#f0d9b8" stroke={STROKE} strokeWidth="1.8" />
            <rect x="19" y="17" width="8" height="7" rx="1.5" fill="#dfb889" stroke={STROKE} strokeWidth="1.8" />
          </>
        )}
      </svg>
    );
  }

  if (name.includes('オルゴールカー')) {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none">
        {/* ヒノキ車体 */}
        <path
          d="M8 29 V24 Q8 22 10 22 H14 L18 14 H30 L34 22 H38 Q40 22 40 24 V29 Q40 31 38 31 H10 Q8 31 8 29 Z"
          fill="#f1dab2"
          stroke={STROKE}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* 丸い貫通窓2つ */}
        <circle cx="20.5" cy="19.5" r="2.6" fill="#fffdf5" stroke={STROKE} strokeWidth="1.8" />
        <circle cx="27.5" cy="19.5" r="2.6" fill="#fffdf5" stroke={STROKE} strokeWidth="1.8" />
        {/* ウォルナット車輪 */}
        <circle cx="15" cy="32" r="5" fill="#5a3d2b" stroke={STROKE} strokeWidth="2" />
        <circle cx="33" cy="32" r="5" fill="#5a3d2b" stroke={STROKE} strokeWidth="2" />
        <circle cx="15" cy="32" r="1.4" fill="#d9b485" />
        <circle cx="33" cy="32" r="1.4" fill="#d9b485" />
      </svg>
    );
  }

  if (name.includes('オルゴールトレイン')) {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none">
        {/* ウォルナット煙突＆屋根 */}
        <rect x="14" y="12" width="5" height="8" rx="1.2" fill="#5a3d2b" stroke={STROKE} strokeWidth="1.8" />
        <rect x="25" y="10" width="15" height="4" rx="1.5" fill="#5a3d2b" stroke={STROKE} strokeWidth="1.8" />
        {/* ヒノキ機関車ボディ */}
        <path
          d="M8 31 L11 20 H26 V14 H39 V31 Z"
          fill="#f1dab2"
          stroke={STROKE}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* 運転室の丸窓 */}
        <circle cx="32.5" cy="21" r="3.2" fill="#fffdf5" stroke={STROKE} strokeWidth="1.8" />
        {/* ウォルナット車輪 */}
        <circle cx="16" cy="32.5" r="5" fill="#5a3d2b" stroke={STROKE} strokeWidth="2" />
        <circle cx="33" cy="32.5" r="5" fill="#5a3d2b" stroke={STROKE} strokeWidth="2" />
        <circle cx="16" cy="32.5" r="1.4" fill="#d9b485" />
        <circle cx="33" cy="32.5" r="1.4" fill="#d9b485" />
      </svg>
    );
  }

  if (name.includes('オルゴールトラック')) {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none">
        {/* 前方キャブ */}
        <path
          d="M8 30 V22 Q8 14 16 14 H21 V30 Z"
          fill="#f1dab2"
          stroke={STROKE}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* かまぼこ窓 */}
        <path d="M11.5 23 V20 Q11.5 17 15 17 Q18 17 18 20 V23 Z" fill="#fffdf5" stroke={STROKE} strokeWidth="1.6" />
        {/* 後方ダンプ荷台 */}
        <rect x="22" y="17" width="18" height="13" rx="2" fill="#f1dab2" stroke={STROKE} strokeWidth="2.2" />
        {/* ウォルナット車輪 */}
        <circle cx="15" cy="32" r="5" fill="#5a3d2b" stroke={STROKE} strokeWidth="2" />
        <circle cx="33" cy="32" r="5" fill="#5a3d2b" stroke={STROKE} strokeWidth="2" />
        <circle cx="15" cy="32" r="1.4" fill="#d9b485" />
        <circle cx="33" cy="32" r="1.4" fill="#d9b485" />
      </svg>
    );
  }

  if (name.includes('森の精霊')) {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none">
        {/* ドーム台座 */}
        <path d="M11 40 C11 33 37 33 37 40 Z" fill="#cfa372" stroke={STROKE} strokeWidth="2.3" strokeLinejoin="round" />
        {/* ころんとした精霊オブジェ本体 */}
        <path
          d="M24 9 C32 9 34 18 31 27 C29 32 26 35 24 35 C22 35 19 32 17 27 C14 18 16 9 24 9 Z"
          fill={fill}
          stroke={STROKE}
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        {/* やさしい木目ハイライト */}
        <path d="M21 15 C20 19 20 23 22 27" stroke="#fffdf5" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
      </svg>
    );
  }

  // === 2. 特徴的な大型展示品の専用イラスト ===
  if (name.includes('木の玉プール') || (genre === '玩具' && !name)) {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none">
        {/* 木製円形枠 */}
        <ellipse cx="24" cy="27" rx="18" ry="13" fill={fill} stroke={STROKE} strokeWidth="2.4" />
        <ellipse cx="24" cy="23" rx="18" ry="11" fill="#d9a974" stroke={STROKE} strokeWidth="2.4" />
        <ellipse cx="24" cy="23" rx="14" ry="8" fill="#f2d6ab" stroke={STROKE} strokeWidth="1.8" />
        {/* ころころ木の玉 */}
        <circle cx="17" cy="22" r="3.4" fill="#fae5be" stroke={STROKE} strokeWidth="1.6" />
        <circle cx="24" cy="20" r="3.6" fill="#e6ba83" stroke={STROKE} strokeWidth="1.6" />
        <circle cx="31" cy="22.5" r="3.4" fill="#fae5be" stroke={STROKE} strokeWidth="1.6" />
        <circle cx="20.5" cy="26" r="3.4" fill="#e6ba83" stroke={STROKE} strokeWidth="1.6" />
        <circle cx="27.5" cy="26" r="3.4" fill="#fae5be" stroke={STROKE} strokeWidth="1.6" />
      </svg>
    );
  }

  if (name.includes('ロッキングチェア')) {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none">
        {/* 背もたれ */}
        <path d="M14 9 L19 29" stroke={STROKE} strokeWidth="3.2" strokeLinecap="round" />
        <rect x="13" y="10" width="6" height="16" rx="2" transform="rotate(-12 16 18)" fill={fill} stroke={STROKE} strokeWidth="2.2" />
        {/* 肘掛け・座面 */}
        <line x1="17" y1="21" x2="32" y2="21" stroke={STROKE} strokeWidth="2.6" strokeLinecap="round" />
        <rect x="17" y="27" width="18" height="4.5" rx="2" fill={fill} stroke={STROKE} strokeWidth="2.2" />
        {/* 脚 */}
        <line x1="19" y1="31" x2="17" y2="39" stroke={STROKE} strokeWidth="2.5" strokeLinecap="round" />
        <line x1="32" y1="31" x2="34" y2="39" stroke={STROKE} strokeWidth="2.5" strokeLinecap="round" />
        {/* ゆらゆらカーブランナー */}
        <path d="M9 36 Q24 44 40 36" stroke={STROKE} strokeWidth="3" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  if (name.includes('モニターラック')) {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none">
        {/* 上部32インチモニター */}
        <rect x="8" y="6" width="32" height="17" rx="2.2" fill="#2b2e33" stroke={STROKE} strokeWidth="2.1" />
        <rect x="11" y="9" width="26" height="11" rx="1" fill="#e6f4ea" />
        <rect x="13" y="10.5" width="14" height="3" rx="0.8" fill="#46b272" />
        {/* スチール支柱＋3段棚 */}
        <line x1="13" y1="23" x2="13" y2="39" stroke="#30343a" strokeWidth="2.4" />
        <line x1="35" y1="23" x2="35" y2="39" stroke="#30343a" strokeWidth="2.4" />
        <rect x="11" y="26.5" width="26" height="2.6" rx="1" fill="#555c66" stroke={STROKE} strokeWidth="1.2" />
        <rect x="11" y="31.5" width="26" height="2.6" rx="1" fill="#555c66" stroke={STROKE} strokeWidth="1.2" />
        <rect x="11" y="36.5" width="26" height="2.6" rx="1" fill="#555c66" stroke={STROKE} strokeWidth="1.2" />
        {/* 4輪キャスター */}
        <circle cx="13" cy="41.5" r="2.3" fill="#22252a" />
        <circle cx="35" cy="41.5" r="2.3" fill="#22252a" />
      </svg>
    );
  }

  if (name.includes('モニター') || genre === '展示会備品') {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none">
        {/* 32インチモニター本体 */}
        <rect x="6" y="9" width="36" height="23" rx="2.5" fill="#2b2e33" stroke={STROKE} strokeWidth="2.3" />
        <rect x="9.5" y="12.5" width="29" height="16" rx="1.2" fill="#f2f6ee" />
        <rect x="12" y="15" width="24" height="3.5" rx="1" fill="#46b272" />
        <rect x="12" y="20.5" width="11" height="5.5" rx="1" fill="#cde6d3" />
        <line x1="26" y1="22" x2="35" y2="22" stroke="#b9783a" strokeWidth="2" strokeLinecap="round" />
        <line x1="26" y1="25.5" x2="33" y2="25.5" stroke="#b5a58d" strokeWidth="1.8" strokeLinecap="round" />
        {/* ネック＆台座スタンド */}
        <rect x="21.5" y="32" width="5" height="6" fill="#444a52" stroke={STROKE} strokeWidth="1.6" />
        <rect x="14" y="37.5" width="20" height="3.8" rx="1.5" fill="#30343a" stroke={STROKE} strokeWidth="1.8" />
      </svg>
    );
  }

  if (name.includes('床材サンプル')) {
    const plankCols = ['#d49a6a', '#e6c192', '#f2d9ad', '#ead09e', '#c4986a', '#b5875a', '#efd3a2', '#e5c590'];
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none">
        {/* L字立てかけフレーム（背面横桟＆底板） */}
        <rect x="6" y="14" width="36" height="4" rx="1.2" fill={fill} stroke={STROKE} strokeWidth="1.8" />
        <rect x="6" y="38" width="36" height="4" rx="1.5" fill={fill} stroke={STROKE} strokeWidth="2.1" />
        {/* 縦に並ぶ8枚の床材（スギ2・桧2・シイ2・桧台形集成材2） */}
        {plankCols.map((col, idx) => (
          <rect
            key={idx}
            x={8 + idx * 4}
            y="8"
            width="3.6"
            height="30"
            rx="0.8"
            fill={col}
            stroke={STROKE}
            strokeWidth="1.2"
          />
        ))}
      </svg>
    );
  }

  if (name.includes('県内全社')) {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none">
        {/* 左右の木製スタンド支柱 */}
        <path d="M13 8 V41 M35 8 V41" stroke={STROKE} strokeWidth="2.8" strokeLinecap="round" />
        <line x1="9" y1="41" x2="39" y2="41" stroke={STROKE} strokeWidth="2.8" strokeLinecap="round" />
        {/* 刀掛け3段のJAS構造材角材 */}
        <rect x="6" y="10" width="36" height="4.5" rx="1.2" fill={fill} stroke={STROKE} strokeWidth="1.9" />
        <rect x="6" y="17.5" width="36" height="4.5" rx="1.2" fill="#d8ad78" stroke={STROKE} strokeWidth="1.9" />
        <rect x="6" y="25" width="36" height="4.5" rx="1.2" fill={fill} stroke={STROKE} strokeWidth="1.9" />
        {/* 下部のパンフレット置き棚＆パンフレット */}
        <rect x="13" y="33" width="22" height="5" rx="1" fill="#e6f4ea" stroke={STROKE} strokeWidth="1.8" />
        <line x1="20" y1="33" x2="20" y2="38" stroke="#3b8d57" strokeWidth="1.6" />
        <line x1="28" y1="33" x2="28" y2="38" stroke="#3b8d57" strokeWidth="1.6" />
      </svg>
    );
  }

  if (name.includes('アドベンチー')) {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none">
        {/* 黒鉄フレーム */}
        <path d="M13 14 V38 M35 14 V38 M13 28 L13 38 M35 28 L35 38" stroke="#2c2c2c" strokeWidth="3" strokeLinecap="round" />
        {/* 背もたれ角材 */}
        <rect x="6" y="14" width="36" height="7" rx="1.8" fill={fill} stroke={STROKE} strokeWidth="2.2" />
        {/* 座面角材 */}
        <rect x="6" y="25" width="36" height="7" rx="1.8" fill={fill} stroke={STROKE} strokeWidth="2.2" />
        {/* ロの字貫通金具 */}
        <rect x="11" y="13" width="4" height="9" rx="1" fill="none" stroke="#222" strokeWidth="2.2" />
        <rect x="33" y="13" width="4" height="9" rx="1" fill="none" stroke="#222" strokeWidth="2.2" />
        <rect x="11" y="24" width="4" height="9" rx="1" fill="none" stroke="#222" strokeWidth="2.2" />
        <rect x="33" y="24" width="4" height="9" rx="1" fill="none" stroke="#222" strokeWidth="2.2" />
      </svg>
    );
  }

  if (name.includes('スツール')) {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none">
        {/* 3本脚 */}
        <line x1="17" y1="21" x2="12" y2="40" stroke={STROKE} strokeWidth="3" strokeLinecap="round" />
        <line x1="24" y1="22" x2="24" y2="41" stroke={STROKE} strokeWidth="3" strokeLinecap="round" />
        <line x1="31" y1="21" x2="36" y2="40" stroke={STROKE} strokeWidth="3" strokeLinecap="round" />
        {/* 丸座面 */}
        <ellipse cx="24" cy="18" rx="14" ry="6.5" fill={fill} stroke={STROKE} strokeWidth="2.4" />
      </svg>
    );
  }

  if (name.includes('パイプイス')) {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none">
        {/* シルバー金属パイプ脚 */}
        <path d="M15 10 L13 40 M33 10 L35 40 M15 26 L34 39 M33 26 L14 39" stroke="#7d8792" strokeWidth="2.5" strokeLinecap="round" />
        {/* 黒背もたれ＆座面 */}
        <rect x="14" y="10" width="20" height="7" rx="2.5" fill="#3a3f47" stroke={STROKE} strokeWidth="2.2" />
        <rect x="12" y="25" width="24" height="5" rx="2" fill="#3a3f47" stroke={STROKE} strokeWidth="2.2" />
      </svg>
    );
  }

  if (name.includes('ハシゴシェルフ')) {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none">
        {/* 左右2基のA字黒アイアンはしごフレーム（実物仕様） */}
        <path d="M14 8 L9 41 M14 8 L19 41" stroke="#22252a" strokeWidth="2.1" strokeLinecap="round" />
        <path d="M34 8 L29 41 M34 8 L39 41" stroke="#22252a" strokeWidth="2.1" strokeLinecap="round" />
        {/* 3段のあかね材棚板（両端がA字フレームから突き出す） */}
        <rect x="6" y="15" width="36" height="4" rx="1.2" fill={fill} stroke={STROKE} strokeWidth="1.9" />
        <rect x="6" y="24" width="36" height="4" rx="1.2" fill={fill} stroke={STROKE} strokeWidth="1.9" />
        <rect x="6" y="33" width="36" height="4" rx="1.2" fill={fill} stroke={STROKE} strokeWidth="1.9" />
      </svg>
    );
  }

  if (name.includes('壁掛け') || (genre === 'パネル' && name.includes('A1'))) {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none">
        {/* 壁掛け縦長A1紙パネル（イーゼルなし） */}
        <rect x="13" y="7" width="22" height="32" rx="2" fill="#ffffff" stroke={STROKE} strokeWidth="2.3" />
        {/* タイトル帯＆レイアウト線 */}
        <rect x="16" y="11" width="16" height="4.5" rx="1" fill="#46b272" />
        <rect x="16" y="18" width="16" height="9" rx="1.2" fill="#e7f5ec" stroke="#b7dec4" strokeWidth="1" />
        <line x1="16" y1="31" x2="31" y2="31" stroke="#c8b99e" strokeWidth="2" strokeLinecap="round" />
        <line x1="16" y1="35" x2="27" y2="35" stroke="#c8b99e" strokeWidth="2" strokeLinecap="round" />
        {/* 上部ピン留めアクセント */}
        <circle cx="24" cy="9" r="1.4" fill="#be7b3c" />
      </svg>
    );
  }

  if (maker === 'ソマノベース' || name.includes('MODORINAE')) {
    return (
      <svg viewBox="0 0 48 48" className={className} fill="none">
        {/* ひな壇木製スタンド */}
        <path d="M8 40 V26 H19 V19 H29 V12 H40 V40 Z" fill={fill} stroke={STROKE} strokeWidth="2.3" strokeLinejoin="round" />
        {/* どんぐり幼木 */}
        {[
          [14, 24],
          [24, 17],
          [34, 10],
        ].map(([x, y], i) => (
          <g key={i}>
            <line x1={x} y1={y + 2} x2={x} y2={y - 3} stroke={STROKE} strokeWidth="2" />
            <circle cx={x - 2} cy={y - 4} r="3" fill="#46b272" stroke={STROKE} strokeWidth="1.5" />
            <circle cx={x + 2} cy={y - 4.5} r="2.8" fill="#6bc48c" stroke={STROKE} strokeWidth="1.5" />
          </g>
        ))}
      </svg>
    );
  }

  // === 3. ジャンル別のひと目でわかるイラスト ===
  switch (genre) {
    case 'テーブル':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          {/* 4本脚 */}
          <rect x="10" y="22" width="4.5" height="17" rx="1.5" fill="#c99a68" stroke={STROKE} strokeWidth="2.2" />
          <rect x="33.5" y="22" width="4.5" height="17" rx="1.5" fill="#c99a68" stroke={STROKE} strokeWidth="2.2" />
          <rect x="14" y="22" width="20" height="4" fill="#d9ad7c" stroke={STROKE} strokeWidth="2" />
          {/* 天板 */}
          <rect x="6" y="14" width="36" height="8" rx="3" fill={fill} stroke={STROKE} strokeWidth="2.4" />
          <line x1="12" y1="18" x2="26" y2="18" stroke="#fffdf5" strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
        </svg>
      );

    case 'イス':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          {/* 背もたれ支柱＆笠木 */}
          <line x1="15" y1="9" x2="15" y2="26" stroke={STROKE} strokeWidth="2.6" strokeLinecap="round" />
          <line x1="33" y1="9" x2="33" y2="26" stroke={STROKE} strokeWidth="2.6" strokeLinecap="round" />
          <rect x="13" y="9" width="22" height="8" rx="2.5" fill={fill} stroke={STROKE} strokeWidth="2.3" />
          {/* 脚 */}
          <line x1="15" y1="29" x2="14" y2="40" stroke={STROKE} strokeWidth="2.8" strokeLinecap="round" />
          <line x1="33" y1="29" x2="34" y2="40" stroke={STROKE} strokeWidth="2.8" strokeLinecap="round" />
          {/* 座面 */}
          <rect x="11" y="24" width="26" height="6" rx="2.5" fill={fill} stroke={STROKE} strokeWidth="2.4" />
        </svg>
      );

    case 'ベンチ':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          {/* 脚 */}
          <rect x="10" y="28" width="4.5" height="12" rx="1.5" fill="#c99a68" stroke={STROKE} strokeWidth="2.2" />
          <rect x="33.5" y="28" width="4.5" height="12" rx="1.5" fill="#c99a68" stroke={STROKE} strokeWidth="2.2" />
          {/* 背もたれ支柱＆板 */}
          <line x1="12" y1="12" x2="12" y2="24" stroke={STROKE} strokeWidth="2.5" />
          <line x1="36" y1="12" x2="36" y2="24" stroke={STROKE} strokeWidth="2.5" />
          <rect x="7" y="12" width="34" height="7" rx="2.5" fill={fill} stroke={STROKE} strokeWidth="2.3" />
          {/* 座面 */}
          <rect x="5" y="23" width="38" height="6.5" rx="2.5" fill={fill} stroke={STROKE} strokeWidth="2.4" />
        </svg>
      );

    case 'ソファ':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          {/* 脚 */}
          <line x1="12" y1="35" x2="12" y2="40" stroke={STROKE} strokeWidth="3" strokeLinecap="round" />
          <line x1="36" y1="35" x2="36" y2="40" stroke={STROKE} strokeWidth="3" strokeLinecap="round" />
          {/* 背もたれクッション */}
          <rect x="10" y="12" width="28" height="14" rx="4.5" fill="#f7f1e3" stroke={STROKE} strokeWidth="2.4" />
          {/* 座面＆木枠ベース */}
          <rect x="10" y="24" width="28" height="9" rx="3" fill="#fffdf5" stroke={STROKE} strokeWidth="2.3" />
          <rect x="7" y="31" width="34" height="5" rx="2" fill={fill} stroke={STROKE} strokeWidth="2.3" />
          {/* 左右の肘掛け */}
          <rect x="6" y="19" width="7" height="15" rx="3.5" fill={fill} stroke={STROKE} strokeWidth="2.4" />
          <rect x="35" y="19" width="7" height="15" rx="3.5" fill={fill} stroke={STROKE} strokeWidth="2.4" />
        </svg>
      );

    case '棚':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          <rect x="9" y="7" width="30" height="34" rx="3" fill={fill} stroke={STROKE} strokeWidth="2.4" />
          <rect x="13" y="11" width="22" height="7" rx="1" fill="#fff9ec" stroke={STROKE} strokeWidth="1.8" />
          <rect x="13" y="21" width="22" height="7" rx="1" fill="#fff9ec" stroke={STROKE} strokeWidth="1.8" />
          <rect x="13" y="31" width="22" height="6" rx="1" fill="#fff9ec" stroke={STROKE} strokeWidth="1.8" />
        </svg>
      );

    case '展示台':
    case '屋台':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          {/* 支柱 */}
          <line x1="12" y1="18" x2="12" y2="28" stroke={STROKE} strokeWidth="2.6" />
          <line x1="36" y1="18" x2="36" y2="28" stroke={STROKE} strokeWidth="2.6" />
          {/* カウンター本体 */}
          <rect x="8" y="27" width="32" height="14" rx="2.5" fill={fill} stroke={STROKE} strokeWidth="2.4" />
          <rect x="6" y="25" width="36" height="4" rx="1.5" fill="#fffdf5" stroke={STROKE} strokeWidth="2.2" />
          {/* 赤白オーニング屋根 */}
          <path d="M6 17 L10 9 H38 L42 17 Z" fill="#e05d44" stroke={STROKE} strokeWidth="2.3" strokeLinejoin="round" />
          <path d="M16 9 L14 17 M24 9 V17 M32 9 L34 17" stroke="#fffdf5" strokeWidth="2.2" />
        </svg>
      );

    case 'ラック':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          {/* スタンド枠 */}
          <rect x="12" y="7" width="24" height="33" rx="3" fill={fill} stroke={STROKE} strokeWidth="2.3" />
          {/* 3段パンフレット */}
          <rect x="16" y="11" width="16" height="6.5" rx="1" fill="#ffffff" stroke={STROKE} strokeWidth="1.8" />
          <rect x="16" y="20" width="16" height="6.5" rx="1" fill="#ffffff" stroke={STROKE} strokeWidth="1.8" />
          <rect x="16" y="29" width="16" height="6.5" rx="1" fill="#ffffff" stroke={STROKE} strokeWidth="1.8" />
          <line x1="19" y1="14" x2="29" y2="14" stroke="#46b272" strokeWidth="2" strokeLinecap="round" />
          <line x1="19" y1="23" x2="29" y2="23" stroke="#be7b3c" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'パネル':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          {/* イーゼル三脚 */}
          <line x1="24" y1="6" x2="12" y2="41" stroke={STROKE} strokeWidth="2.6" strokeLinecap="round" />
          <line x1="24" y1="6" x2="36" y2="41" stroke={STROKE} strokeWidth="2.6" strokeLinecap="round" />
          <line x1="24" y1="6" x2="24" y2="39" stroke={STROKE} strokeWidth="2.2" strokeLinecap="round" />
          {/* 白展示パネル */}
          <rect x="13" y="11" width="22" height="19" rx="2" fill="#ffffff" stroke={STROKE} strokeWidth="2.3" />
          <rect x="16" y="14" width="16" height="4" rx="1" fill="#46b272" />
          <line x1="16" y1="22" x2="31" y2="22" stroke="#b5a58d" strokeWidth="2" strokeLinecap="round" />
          <line x1="16" y1="26" x2="27" y2="26" stroke="#b5a58d" strokeWidth="2" strokeLinecap="round" />
          {/* 受け桟 */}
          <line x1="11" y1="30" x2="37" y2="30" stroke={fill} strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'タペストリー':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          {/* 吊り紐 */}
          <path d="M16 10 L24 5 L32 10" stroke={STROKE} strokeWidth="2" strokeLinejoin="round" />
          {/* 上下バー */}
          <line x1="10" y1="10" x2="38" y2="10" stroke={STROKE} strokeWidth="3.2" strokeLinecap="round" />
          {/* 垂れ幕本体 */}
          <rect x="13" y="11" width="22" height="28" rx="1" fill="#ffffff" stroke={STROKE} strokeWidth="2.3" />
          <rect x="16" y="15" width="16" height="5" rx="1" fill="#be7b3c" />
          <circle cx="24" cy="28" r="4.5" fill="#46b272" />
          <line x1="11" y1="39" x2="37" y2="39" stroke="#8a8a8a" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );

    case '床材':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          <rect x="7" y="9" width="34" height="30" rx="3" fill={fill} stroke={STROKE} strokeWidth="2.4" />
          <line x1="7" y1="19" x2="41" y2="19" stroke={STROKE} strokeWidth="1.8" />
          <line x1="7" y1="29" x2="41" y2="29" stroke={STROKE} strokeWidth="1.8" />
          <line x1="20" y1="9" x2="20" y2="19" stroke={STROKE} strokeWidth="1.8" />
          <line x1="30" y1="19" x2="30" y2="29" stroke={STROKE} strokeWidth="1.8" />
          <line x1="17" y1="29" x2="17" y2="39" stroke={STROKE} strokeWidth="1.8" />
        </svg>
      );

    case 'ラグ':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          <ellipse cx="24" cy="24" rx="17" ry="13" fill="#8bc996" stroke={STROKE} strokeWidth="2.4" />
          <ellipse cx="24" cy="24" rx="12" ry="8.5" fill="none" stroke="#fffdf5" strokeWidth="2" strokeDasharray="3.5 3" />
          <ellipse cx="24" cy="24" rx="6" ry="4" fill="#6ab378" />
        </svg>
      );

    case 'サンプル':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          {/* 紀州材の角材（斜め立体＋くっきり年輪断面） */}
          <polygon points="8,24 26,12 40,18 22,30" fill={fill} stroke={STROKE} strokeWidth="2.3" strokeLinejoin="round" />
          <polygon points="22,30 40,18 40,28 22,40" fill="#d4a46f" stroke={STROKE} strokeWidth="2.3" strokeLinejoin="round" />
          <polygon points="8,24 22,30 22,40 8,34" fill="#f5dfb9" stroke={STROKE} strokeWidth="2.3" strokeLinejoin="round" />
          {/* 断面の年輪 */}
          <circle cx="15" cy="32" r="3" fill="none" stroke="#9e6d3b" strokeWidth="1.5" />
          <circle cx="15" cy="32" r="1.2" fill="#9e6d3b" />
        </svg>
      );

    case '玩具':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          <rect x="8" y="24" width="14" height="14" rx="2.5" fill="#ea6f52" stroke={STROKE} strokeWidth="2.2" />
          <rect x="24" y="24" width="15" height="14" rx="2.5" fill="#4db3d6" stroke={STROKE} strokeWidth="2.2" />
          <polygon points="24,9 34,24 14,24" fill="#f4c145" stroke={STROKE} strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          <rect x="9" y="12" width="30" height="24" rx="5" fill={fill} stroke={STROKE} strokeWidth="2.4" />
          <path d="M24 18 C28 18 30 22 28 26 C26 29 22 29 20 26 C18 22 20 18 24 18 Z" fill="#46b272" stroke={STROKE} strokeWidth="1.8" />
        </svg>
      );
  }
};
