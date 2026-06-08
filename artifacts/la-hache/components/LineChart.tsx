import React from "react";
import { View } from "react-native";
import Svg, { Circle, Defs, LinearGradient, Path, Stop, Text as SvgText } from "react-native-svg";

export type DataPoint = { label: string; value: number };

type Props = {
  datasets: Array<{ data: DataPoint[]; color: string; label?: string }>;
  width: number;
  height?: number;
  textColor?: string;
  showLabels?: boolean;
};

export function LineChart({ datasets, width, height = 160, textColor = "#9CA3AF", showLabels = true }: Props) {
  const pL = 10;
  const pR = 10;
  const pT = 12;
  const pB = showLabels ? 28 : 8;
  const cW = width - pL - pR;
  const cH = height - pT - pB;

  const allValues = datasets.flatMap((ds) => ds.data.map((d) => d.value));
  const maxVal = Math.max(...allValues, 1);
  const dataLength = datasets[0]?.data.length ?? 1;

  const getX = (i: number) => pL + (dataLength === 1 ? cW / 2 : (i / (dataLength - 1)) * cW);
  const getY = (v: number) => pT + cH - (v / maxVal) * cH;

  return (
    <View>
      <Svg width={width} height={height}>
        <Defs>
          {datasets.map((ds, di) => (
            <LinearGradient key={di} id={`grad${di}`} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={ds.color} stopOpacity="0.25" />
              <Stop offset="1" stopColor={ds.color} stopOpacity="0" />
            </LinearGradient>
          ))}
        </Defs>

        {datasets.map((ds, di) => {
          if (ds.data.length < 2) return null;
          const linePath = ds.data.map((d, i) => `${i === 0 ? "M" : "L"}${getX(i)},${getY(d.value)}`).join(" ");
          const areaPath = `${linePath} L${getX(ds.data.length - 1)},${pT + cH} L${getX(0)},${pT + cH} Z`;
          return (
            <React.Fragment key={di}>
              <Path d={areaPath} fill={`url(#grad${di})`} />
              <Path d={linePath} stroke={ds.color} strokeWidth={2} fill="none" strokeLinejoin="round" strokeLinecap="round" />
              {ds.data.map((d, i) => (
                <Circle key={i} cx={getX(i)} cy={getY(d.value)} r={3} fill={ds.color} />
              ))}
            </React.Fragment>
          );
        })}

        {showLabels && datasets[0]?.data.map((d, i) => (
          <SvgText
            key={i}
            x={getX(i)}
            y={height - 6}
            textAnchor="middle"
            fontSize={10}
            fill={textColor}
            fontFamily="Inter_400Regular"
          >
            {d.label}
          </SvgText>
        ))}
      </Svg>
    </View>
  );
}
