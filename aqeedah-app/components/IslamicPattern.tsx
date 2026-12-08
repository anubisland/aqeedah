// زخرفة إسلامية متكررة: نجمة ثمانية (خاتم سليمان) من مربعين متداخلين،
// تتصل رؤوسها بالنجوم المجاورة فتتشابك في شبكة واحدة. تُرسم بـ SVG فتبقى حادة بأي حجم.
import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, Pattern, Rect, Polygon, Line, Circle, G } from 'react-native-svg';

interface Props {
  color: string;
  opacity?: number; // شدة الخطوط
  tile?: number; // حجم الخلية المتكررة بالبكسل
  id: string; // معرّف فريد لكل استعمال على الشاشة نفسها
}

/** رؤوس نجمة ثمانية حول (cx, cy): R للرؤوس و r للزوايا الداخلية. */
function starPoints(cx: number, cy: number, R: number, r: number) {
  const pts: string[] = [];
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8 - Math.PI / 2;
    const d = i % 2 === 0 ? R : r;
    pts.push(`${(cx + d * Math.cos(a)).toFixed(2)},${(cy + d * Math.sin(a)).toFixed(2)}`);
  }
  return pts.join(' ');
}

/** مربع مدوَّر حول (cx, cy) بنصف قطر h وزاوية rot. */
function squarePoints(cx: number, cy: number, h: number, rot: number) {
  return [0, 1, 2, 3]
    .map((k) => {
      const a = rot + (k * Math.PI) / 2;
      return `${(cx + h * Math.cos(a)).toFixed(2)},${(cy + h * Math.sin(a)).toFixed(2)}`;
    })
    .join(' ');
}

/** نجمة كاملة: مربعان متداخلان، ونجمة داخلية، ووردة في المركز. */
function Khatam({ cx, cy, s }: { cx: number; cy: number; s: number }) {
  return (
    <G>
      <Polygon points={squarePoints(cx, cy, s * 0.3, 0)} />
      <Polygon points={squarePoints(cx, cy, s * 0.3, Math.PI / 4)} />
      <Polygon points={starPoints(cx, cy, s * 0.17, s * 0.1)} />
      <Circle cx={cx} cy={cy} r={s * 0.045} />
    </G>
  );
}

export default function IslamicPattern({ color, opacity = 0.25, tile = 72, id }: Props) {
  const s = tile;
  const h = s / 2;
  // نجوم في المركز والأركان الأربعة حتى تلتحم الخلايا المتجاورة بلا فواصل.
  const centers = [
    [h, h],
    [0, 0],
    [s, 0],
    [0, s],
    [s, s],
  ];
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%" style={[StyleSheet.absoluteFill, { pointerEvents: 'none' } as any]} pointerEvents="none">
        <Defs>
          <Pattern id={id} patternUnits="userSpaceOnUse" width={s} height={s}>
            <G fill="none" stroke={color} strokeOpacity={opacity} strokeWidth={0.9}>
              {centers.map(([cx, cy], i) => (
                <Khatam key={i} cx={cx} cy={cy} s={s} />
              ))}
              {/* الأشرطة المتشابكة: تصل رؤوس نجمة المركز بنجوم الأركان */}
              <Line x1={0} y1={0} x2={s} y2={s} />
              <Line x1={s} y1={0} x2={0} y2={s} />
              <Line x1={h} y1={0} x2={h} y2={s} strokeOpacity={opacity * 0.55} />
              <Line x1={0} y1={h} x2={s} y2={h} strokeOpacity={opacity * 0.55} />
            </G>
            <G fill={color} fillOpacity={opacity * 0.9}>
              {centers.map(([cx, cy], i) => (
                <Circle key={i} cx={cx} cy={cy} r={s * 0.02} />
              ))}
            </G>
          </Pattern>
        </Defs>
        <Rect x={0} y={0} width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}
