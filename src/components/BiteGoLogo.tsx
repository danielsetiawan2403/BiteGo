import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Colors, Radius, Shadows } from '../constants/theme';

interface BiteGoLogoProps {
  size?: number;
  boxed?: boolean;
}

export function BiteGoLogo({ size = 40, boxed = true }: BiteGoLogoProps) {
  const svg = (
    <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      {/* Map Pin Silhouette in Burnt Tangerine */}
      <Path
        d="M24 4C15.163 4 8 11.163 8 20C8 30.5 24 44 24 44C24 44 40 30.5 40 20C40 11.163 32.837 4 24 4Z"
        stroke={Colors.burntTangerine}
        strokeWidth={2.5}
        strokeLinejoin="round"
        fill={Colors.softApricot}
      />
      {/* Minimalist Food Bowl inside Pin in Espresso Brown */}
      <Path
        d="M16.5 20.5H31.5C31.5 24.642 28.142 28 24 28C19.858 28 16.5 24.642 16.5 20.5Z"
        fill={Colors.espressoBrown}
      />
      {/* Warm Steam Lines */}
      <Path
        d="M19.5 16.5C19.5 15.2 20.4 14.4 20.4 13.2"
        stroke={Colors.burntTangerine}
        strokeWidth={2}
        strokeLinecap="round"
      />
      <Path
        d="M24 16.5C24 15.2 24.9 14.4 24.9 13.2"
        stroke={Colors.burntTangerine}
        strokeWidth={2}
        strokeLinecap="round"
      />
      <Path
        d="M28.5 16.5C28.5 15.2 29.4 14.4 29.4 13.2"
        stroke={Colors.burntTangerine}
        strokeWidth={2}
        strokeLinecap="round"
      />
    </Svg>
  );

  if (!boxed) return svg;

  return <View style={[styles.box, Shadows.card]}>{svg}</View>;
}

const styles = StyleSheet.create({
  box: {
    width: 64,
    height: 64,
    borderRadius: Radius.lg,
    backgroundColor: Colors.pureWhite,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
