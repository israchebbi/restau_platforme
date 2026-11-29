import { useEffect, useRef } from "react";
import { Animated } from "react-native";
import type { DimensionValue, StyleProp, ViewStyle } from "react-native";

export default function Skeleton({
  height,
  width = "100%",
  radius = 12,
  style,
}: {
  height: number;
  width?: DimensionValue;
  radius?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const opacity = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.5, duration: 700, useNativeDriver: true }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        { height, width, borderRadius: radius, backgroundColor: "#e2e8f0", opacity },
        style,
      ]}
    />
  );
}