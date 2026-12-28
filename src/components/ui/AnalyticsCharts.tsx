import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, {
  Circle,
  Defs,
  Line,
  LinearGradient as SvgLinearGradient,
  Path,
  Rect,
  Stop,
  Text as SvgText,
} from "react-native-svg";
import { useTheme } from "@/lib/theme";

export interface BarDatum {
  label: string;
  value: number;
  maxValue?: number;
  color?: string;
}

export function ProgressBarChart({
  data,
  height = 170,
  unit = "",
  maxValue,
}: {
  data: BarDatum[];
  height?: number;
  unit?: string;
  maxValue?: number;
}) {
  const { colors, fonts } = useTheme();
  const safeData = data.length > 0 ? data : [{ label: "—", value: 0 }];
  const peak = Math.max(maxValue ?? 0, ...safeData.map((d) => d.value), 1);

  const chartWidth = 320;
  const padTop = 22;
  const padBottom = 28;
  const plotHeight = height - padTop - padBottom;
  const slotWidth = chartWidth / safeData.length;
  const barWidth = Math.min(28, Math.max(12, slotWidth * 0.48));

  return (
    <View style={styles.chartWrap}>
      <Svg width="100%" height={height} viewBox={`0 0 ${chartWidth} ${height}`}>
        {[0.25, 0.5, 0.75, 1].map((frac) => {
          const y = padTop + plotHeight * (1 - frac);
          return (
            <Line
              key={frac}
              x1={6}
              y1={y}
              x2={chartWidth - 6}
              y2={y}
              stroke={colors.border}
              strokeDasharray="3 4"
              strokeWidth={1}
            />
          );
        })}

        {safeData.map((d, idx) => {
          const barH = Math.max(4, (d.value / peak) * plotHeight);
          const x = idx * slotWidth + (slotWidth - barWidth) / 2;
          const y = padTop + plotHeight - barH;
          const fill = d.color ?? colors.teal;

          return (
            <React.Fragment key={`${d.label}-${idx}`}>
              <Rect
                x={x}
                y={y}
                width={barWidth}
                height={barH}
                rx={6}
                ry={6}
                fill={fill}
              />
              <SvgText
                x={x + barWidth / 2}
                y={y - 6}
                fontSize={10}
                fontWeight="600"
                fill={colors.textSecondary}
                textAnchor="middle"
              >
                {`${Math.round(d.value)}${unit}`}
              </SvgText>
              <SvgText
                x={x + barWidth / 2}
                y={height - 8}
                fontSize={10}
                fill={colors.textMuted}
                textAnchor="middle"
              >
                {d.label}
              </SvgText>
            </React.Fragment>
          );
        })}
      </Svg>
      {data.length === 0 && (
        <Text style={[styles.emptyHint, { color: colors.textMuted, fontFamily: fonts.bodyRegular }]}>
          Activity data will appear here after your first study session.
        </Text>
      )}
    </View>
  );
}

export interface TrendPoint {
  label: string;
  score: number;
}

export function ScoreTrendChart({
  points,
  maxScore = 100,
  height = 175,
}: {
  points: TrendPoint[];
  maxScore?: number;
  height?: number;
}) {
  const { colors } = useTheme();
  const safePoints =
    points.length >= 2
      ? points
      : [
          { label: "Wk 1", score: points[0]?.score ?? 0 },
          { label: "Now", score: points[0]?.score ?? 0 },
        ];

  const width = 320;
  const padX = 24;
  const padTop = 20;
  const padBottom = 26;
  const plotW = width - padX * 2;
  const plotH = height - padTop - padBottom;

  const coords = safePoints.map((pt, idx) => {
    const x = padX + (idx / Math.max(1, safePoints.length - 1)) * plotW;
    const clamped = Math.max(0, Math.min(maxScore, pt.score));
    const y = padTop + plotH - (clamped / maxScore) * plotH;
    return { x, y, ...pt };
  });

  const linePath = coords
    .map((c, idx) => `${idx === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(" ");

  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(
    padTop + plotH
  ).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;

  return (
    <View style={styles.chartWrap}>
      <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
        <Defs>
          <SvgLinearGradient id="gyavuTrendFill" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={colors.teal} stopOpacity={0.28} />
            <Stop offset="100%" stopColor={colors.teal} stopOpacity={0.02} />
          </SvgLinearGradient>
        </Defs>

        {[0, 50, 100].map((mark) => {
          const y = padTop + plotH - (mark / maxScore) * plotH;
          return (
            <React.Fragment key={mark}>
              <Line
                x1={padX}
                y1={y}
                x2={width - padX}
                y2={y}
                stroke={mark === 50 ? colors.warning : colors.border}
                strokeOpacity={mark === 50 ? 0.55 : 1}
                strokeDasharray="3 4"
                strokeWidth={1}
              />
              <SvgText x={4} y={y + 3} fontSize={9} fill={colors.textMuted}>
                {mark}
              </SvgText>
            </React.Fragment>
          );
        })}

        <Path d={areaPath} fill="url(#gyavuTrendFill)" />
        <Path d={linePath} fill="none" stroke={colors.teal} strokeWidth={2.5} strokeLinejoin="round" />

        {coords.map((c, idx) => (
          <React.Fragment key={`${c.label}-${idx}`}>
            <Circle
              cx={c.x}
              cy={c.y}
              r={4.2}
              fill={colors.surface}
              stroke={c.score < 50 ? colors.warning : colors.teal}
              strokeWidth={2.4}
            />
            <SvgText
              x={c.x}
              y={c.y - 9}
              fontSize={9.5}
              fontWeight="700"
              fill={colors.text}
              textAnchor="middle"
            >
              {Math.round(c.score)}
            </SvgText>
            <SvgText
              x={c.x}
              y={height - 6}
              fontSize={9.5}
              fill={colors.textMuted}
              textAnchor="middle"
            >
              {c.label}
            </SvgText>
          </React.Fragment>
        ))}
      </Svg>
    </View>
  );
}

export function MasteryRingChart({
  percentage,
  size = 112,
  strokeWidth = 10,
  label = "Mastery",
  accentColor,
}: {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  accentColor?: string;
}) {
  const { colors, fonts } = useTheme();
  const clamped = Math.max(0, Math.min(100, percentage));
  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;
  const dashOffset = circumference * (1 - clamped / 100);

  return (
    <View style={[styles.ringWrap, { width: size, height: size }]}>
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={colors.surfaceAlt}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={accentColor ?? colors.teal}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={dashOffset}
          rotation={-90}
          originX={size / 2}
          originY={size / 2}
          fill="none"
        />
      </Svg>
      <View style={styles.ringCenter}>
        <Text
          style={{
            fontFamily: fonts.displayBold,
            fontSize: Math.round(size * 0.21),
            color: colors.text,
          }}
        >
          {Math.round(clamped)}%
        </Text>
        <Text
          style={{
            fontFamily: fonts.bodyMedium,
            fontSize: 11,
            color: colors.textMuted,
            marginTop: 1,
          }}
        >
          {label}
        </Text>
      </View>
    </View>
  );
}

export interface SubjectBarItem {
  subject: string;
  percent: number;
  subtitle?: string;
  color?: string;
}

export function SubjectBreakdownBars({ items }: { items: SubjectBarItem[] }) {
  const { colors, fonts } = useTheme();

  const defaultColorFor = (subj: string) => {
    const s = subj.toLowerCase();
    if (s.includes("phys")) return colors.subjectPhysics;
    if (s.includes("chem")) return colors.subjectChemistry;
    if (s.includes("math")) return colors.subjectMaths;
    if (s.includes("bio")) return colors.subjectBiology;
    return colors.teal;
  };

  return (
    <View style={styles.breakdownList}>
      {items.map((item) => {
        const pct = Math.max(0, Math.min(100, item.percent));
        const barColor = item.color ?? defaultColorFor(item.subject);
        return (
          <View key={item.subject} style={styles.breakdownRow}>
            <View style={styles.breakdownHeader}>
              <Text
                style={{
                  fontFamily: fonts.bodySemiBold,
                  fontSize: 13,
                  color: colors.text,
                }}
              >
                {item.subject}
              </Text>
              <Text
                style={{
                  fontFamily: fonts.displayBold,
                  fontSize: 13,
                  color: colors.textSecondary,
                }}
              >
                {Math.round(pct)}%
              </Text>
            </View>
            <View style={[styles.track, { backgroundColor: colors.surfaceAlt }]}>
              <View
                style={[
                  styles.fill,
                  { width: `${pct}%`, backgroundColor: barColor },
                ]}
              />
            </View>
            {item.subtitle ? (
              <Text
                style={{
                  fontFamily: fonts.bodyRegular,
                  fontSize: 11,
                  color: colors.textMuted,
                  marginTop: 3,
                }}
              >
                {item.subtitle}
              </Text>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  chartWrap: {
    width: "100%",
    alignItems: "center",
  },
  emptyHint: {
    fontSize: 12,
    marginTop: 4,
  },
  ringWrap: {
    alignItems: "center",
    justifyContent: "center",
  },
  ringCenter: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },
  breakdownList: {
    gap: 12,
    width: "100%",
  },
  breakdownRow: {
    width: "100%",
  },
  breakdownHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 5,
  },
  track: {
    height: 8,
    borderRadius: 999,
    overflow: "hidden",
    width: "100%",
  },
  fill: {
    height: "100%",
    borderRadius: 999,
  },
});
