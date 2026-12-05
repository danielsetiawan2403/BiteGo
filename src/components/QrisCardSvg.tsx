import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { Colors, Radius } from '../constants/theme';

/**
 * Visualisasi QRIS Simulasi yang rapi dan deterministik (21x21 matrix)
 */
const QR_MODULES: [number, number][] = [
  // Timing & data pattern simulasi
  [8, 0], [10, 0], [12, 0], [8, 2], [9, 2], [11, 2], [12, 2],
  [8, 4], [10, 4], [12, 4], [8, 6], [10, 6], [12, 6],
  [0, 8], [2, 8], [4, 8], [6, 8], [8, 8], [11, 8], [13, 8], [15, 8], [18, 8], [20, 8],
  [1, 9], [3, 9], [7, 9], [9, 9], [10, 9], [14, 9], [16, 9], [19, 9],
  [0, 10], [2, 10], [5, 10], [6, 10], [8, 10], [12, 10], [13, 10], [15, 10], [17, 10], [20, 10],
  [1, 11], [4, 11], [7, 11], [11, 11], [14, 11], [18, 11], [19, 11],
  [0, 12], [3, 12], [5, 12], [6, 12], [9, 12], [10, 12], [12, 12], [15, 12], [16, 12], [20, 12],
  [8, 13], [11, 13], [13, 13], [14, 13], [17, 13], [19, 13],
  [8, 14], [9, 14], [12, 14], [15, 14], [16, 14], [18, 14], [20, 14],
  [8, 15], [10, 15], [13, 15], [14, 15], [17, 15], [19, 15],
  [8, 16], [11, 16], [12, 16], [15, 16], [18, 16], [20, 16],
  [9, 17], [10, 17], [14, 17], [16, 17], [17, 17], [19, 17],
  [8, 18], [12, 18], [13, 18], [15, 18], [18, 18], [20, 18],
  [8, 19], [9, 19], [11, 19], [14, 19], [17, 19], [19, 19],
  [8, 20], [10, 20], [13, 20], [15, 20], [16, 20], [18, 20], [20, 20],
];

export function QrisCardSvg({ size = 176 }: { size?: number }) {
  const cell = 10;
  const view = 21 * cell;

  const renderFinder = (ox: number, oy: number) => (
    <>
      <Rect x={ox * cell} y={oy * cell} width={7 * cell} height={7 * cell} rx={8} fill={Colors.espressoBrown} />
      <Rect x={(ox + 1) * cell} y={(oy + 1) * cell} width={5 * cell} height={5 * cell} rx={4} fill={Colors.pureWhite} />
      <Rect x={(ox + 2) * cell} y={(oy + 2) * cell} width={3 * cell} height={3 * cell} rx={3} fill={Colors.espressoBrown} />
    </>
  );

  return (
    <View style={styles.frame}>
      <Svg width={size} height={size} viewBox={`0 0 ${view} ${view}`}>
        <Rect x={0} y={0} width={view} height={view} fill={Colors.pureWhite} />
        {renderFinder(0, 0)}
        {renderFinder(14, 0)}
        {renderFinder(0, 14)}
        {QR_MODULES.map(([x, y], idx) => (
          <Rect
            key={idx}
            x={x * cell + 0.5}
            y={y * cell + 0.5}
            width={cell - 1}
            height={cell - 1}
            rx={1.5}
            fill={Colors.espressoBrown}
          />
        ))}
        {/* Center BiteGo accent badge */}
        <Rect x={85} y={85} width={40} height={40} rx={8} fill={Colors.pureWhite} />
        <Rect x={90} y={90} width={30} height={30} rx={6} fill={Colors.burntTangerine} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    padding: 12,
    borderRadius: Radius.lg,
    backgroundColor: Colors.pureWhite,
    borderWidth: 1.5,
    borderColor: Colors.warmSand,
    alignSelf: 'center',
  },
});
