import { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import { useWindowDimensions } from "react-native";

/**
 * DottedBackground component creates a subtle dotted pattern background
 * Since React Native doesn't support CSS background-image, we generate dots programmatically
 * For better performance, consider using an SVG or image asset in production
 */
export const DottedBackground = () => {
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();

  // Dot configuration
  const dotSize = 2;
  const spacing = 20;

  // Calculate number of dots needed to cover the screen
  const dotsPerRow = Math.ceil(screenWidth / spacing) + 1;
  const dotsPerColumn = Math.ceil(screenHeight / spacing) + 1;

  // Generate dots array
  const dots = useMemo(() => {
    const dotArray = [];
    for (let i = 0; i < dotsPerRow; i++) {
      for (let j = 0; j < dotsPerColumn; j++) {
        dotArray.push(
          <View
            key={`${i}-${j}`}
            style={{
              position: "absolute",
              left: i * spacing,
              top: j * spacing,
              width: dotSize,
              height: dotSize,
              borderRadius: dotSize / 2,
              backgroundColor: "#D0D0D0",
            }}
          />,
        );
      }
    }
    return dotArray;
  }, [dotsPerRow, dotsPerColumn, spacing]);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <View style={styles.container}>{dots}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F8F8",
  },
});
