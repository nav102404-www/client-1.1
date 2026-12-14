import { useMemo } from 'react';
import { useWindowDimensions } from 'react-native';

export function useResponsiveLayout() {
  const { width, height } = useWindowDimensions();

  return useMemo(() => {
    const isCompact = width < 380;
    const isLandscape = width > height;
    const isTablet = width >= 720;
    const isWideLayout = width >= 680;
    const numColumns = isWideLayout ? 2 : 1;
    const horizontalPadding = isTablet ? 28 : isCompact ? 12 : 16;
    const contentMaxWidth = isWideLayout ? 960 : 540;

    return {
      width,
      height,
      isCompact,
      isLandscape,
      isTablet,
      isWideLayout,
      numColumns,
      horizontalPadding,
      contentMaxWidth,
    };
  }, [width, height]);
}
