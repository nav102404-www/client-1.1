import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

function BrandMark({ theme, size = 38 }) {
  const styles = useMemo(() => createStyles(theme, size), [theme, size]);

  return (
    <View style={styles.frame} accessible={false}>
      <View style={styles.barsRow}>
        <View style={styles.barShort} />
        <View style={styles.barTall} />
        <View style={styles.barMedium} />
      </View>
    </View>
  );
}

function createStyles(theme, size) {
  const radius = Math.round(size * 0.28);
  const barWidth = Math.max(4, Math.round(size * 0.14));
  return StyleSheet.create({
    frame: {
      width: size,
      height: size,
      borderRadius: radius,
      backgroundColor: theme.accentSoft,
      borderWidth: 1.5,
      borderColor: theme.accentBorder,
      alignItems: 'center',
      justifyContent: 'center',
    },
    barsRow: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      justifyContent: 'center',
    },
    barShort: {
      width: barWidth,
      height: Math.round(size * 0.3),
      borderRadius: 3,
      backgroundColor: theme.accent,
      marginHorizontal: 1.5,
      opacity: 0.7,
    },
    barTall: {
      width: barWidth,
      height: Math.round(size * 0.56),
      borderRadius: 3,
      backgroundColor: theme.accent,
      marginHorizontal: 1.5,
    },
    barMedium: {
      width: barWidth,
      height: Math.round(size * 0.42),
      borderRadius: 3,
      backgroundColor: theme.editAccent,
      marginHorizontal: 1.5,
    },
  });
}

export default BrandMark;
