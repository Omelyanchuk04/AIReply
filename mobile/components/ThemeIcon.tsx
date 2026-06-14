import React, { useEffect, useRef } from "react";
import { useTheme } from "../src/ThemeContext"; // Імпортуємо хук теми, щоб отримати поточну тему та її кольори
import Svg, { Circle, G, Path } from "react-native-svg";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";

export default function ThemeIcon() {
  const { themeName, theme } = useTheme();
  const rotation = useSharedValue(0);
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    // 🔥 ОНОВЛЕНО: Додаємо 90 градусів при кожній зміні теми (крутиться завжди в один бік!)
    rotation.value = withSpring(rotation.value + 90);
  }, [themeName]);

  // 🔥 ОНОВЛЕНО: Підбираємо кольори інь-янь залежно від теми
  // Бок 1 - акцентний колір теми (зелений, червоний, синій), бок 2 - фон теми.
  const color1 = themeName === "pink" ? theme.accentRed : theme.accent;
  const color2 = theme.bgMain;

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ rotate: `${rotation.value}deg` }],
    };
  });

  return (
    // Огортаємо Animated.View навколо Svg, щоб анімувати його трансформацію.
    <Animated.View style={[{ width: 24, height: 24 }, animatedStyle]}>
      <Svg width={24} height={24} viewBox="0 0 200 200">
        <Circle cx="100" cy="100" r="95" fill={color1} />
        {/* Прибираємо поворот -15, щоб іконка була рівною по вертикалі */}
        <G>
          <Path d="M 100 20 A 80 80 0 0 1 100 180 Z" fill={color1} />
          <Path d="M 100 20 A 80 80 0 0 0 100 180 Z" fill={color2} />
          <Path d="M 100 60 A 40 40 0 0 1 100 140 Z" fill={color2} />
          <Path d="M 100 60 A 40 40 0 0 0 100 140 Z" fill={color1} />
        </G>
      </Svg>
    </Animated.View>
  );
}
