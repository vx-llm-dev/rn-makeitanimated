import React, { FC, memo, useMemo } from "react";
import {
  Canvas,
  Skia,
  Group,
  Paint,
  RuntimeShader,
  rect,
  rrect,
  Image as SkiaImage,
  SkPath,
  vec,
  useClock,
  SkImage,
} from "@shopify/react-native-skia";
import { View, StyleProp, ViewStyle, PixelRatio } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { useDerivedValue, useSharedValue } from "react-native-reanimated";

import { RIPPLE_SHADER } from "../../lib/constants/total-steps";

// go-club-total-steps-shader-ripple-animation 🔽

/**
 * Compile shader at module load time for performance.
 * Runtime shader compilation is expensive, so we do it once here.
 */
const RIPPLE_SHADER_EFFECT = Skia.RuntimeEffect.Make(RIPPLE_SHADER);

/**
 * Device pixel ratio used for supersampling.
 * Higher density screens (e.g., Retina) render at 2x or 3x resolution
 * for crisp visuals, then scale down. Shader uniforms must account for this.
 */
const PIXEL_DENSITY = PixelRatio.get();

export interface Props {
  width: number;
  height: number;
  snapshot: SkImage | null;
  amplitude?: number;
  frequency?: number;
  decay?: number;
  speed?: number;
  duration?: number;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
  fit?: "contain" | "cover" | "fill" | "none" | "scaleDown";
}

export const RippleView: FC<Props> = memo(
  ({
    width,
    height,
    snapshot,
    amplitude = 8,
    frequency = 12,
    decay = 8,
    speed = 1200,
    duration = 4,
    borderRadius = 0,
    style,
    fit = "cover",
  }) => {
    /**
     * Continuous clock value for animation timing.
     * Provides high-precision timestamp for calculating elapsed time.
     */
    const clock = useClock();

    /**
     * Touch coordinates in logical pixels (not scaled by pixel density).
     * Initialized to center to prevent undefined behavior before first tap.
     */
    const touchX = useSharedValue(width / 2);
    const touchY = useSharedValue(height / 2);

    /**
     * Timestamp when ripple animation started.
     * Large negative initial value ensures elapsedTime is negative before first tap,
     * which disables the shader effect until user interaction.
     */
    const touchStartTime = useSharedValue(-100000);

    /**
     * Calculate elapsed time since touch in seconds.
     * Negative values mean animation hasn't started yet (before tap).
     */
    const elapsedTime = useDerivedValue(() => {
      return (clock.get() - touchStartTime.get()) / 1000;
    }, [clock, touchStartTime]);

    /**
     * Shader uniforms in logical pixel space (before supersampling scaling).
     * These values are used for calculations but will be scaled for the actual shader.
     *
     * Animation is only active during the specified duration window to prevent
     * unnecessary shader computation when ripple has fully decayed.
     */
    const uniforms = useDerivedValue(() => {
      const elapsed = elapsedTime.get();
      // Only activate shader during animation window to save GPU cycles
      const isActive = elapsed > 0 && elapsed < duration;

      return {
        u_origin: vec(touchX.get(), touchY.get()),
        u_time: isActive ? elapsed : 0,
        u_amplitude: amplitude,
        u_frequency: frequency,
        u_decay: decay,
        u_speed: speed,
      };
    }, [touchX, touchY, elapsedTime, amplitude, frequency, decay, speed, duration]);

    /**
     * Scale uniforms to match supersampled coordinate space.
     *
     * Supersampling technique: We render at higher resolution (PIXEL_DENSITY x)
     * then scale down for crisp visuals on high-DPI screens. The shader operates
     * in this scaled space, so all distance-based uniforms must be scaled:
     *
     * - u_origin: Touch point scaled to match shader coordinate space
     * - u_amplitude: Displacement distance scaled (ripple size stays consistent visually)
     * - u_speed: Wave speed scaled (propagation timing stays consistent)
     * - u_frequency & u_decay: Time-based, no scaling needed
     *
     * Without this scaling, ripples would appear smaller/faster on high-DPI screens.
     */
    const scaledUniforms = useDerivedValue(() => {
      const baseUniforms = uniforms.value;
      return {
        u_origin: vec(touchX.get() * PIXEL_DENSITY, touchY.get() * PIXEL_DENSITY),
        u_time: baseUniforms.u_time,
        u_amplitude: baseUniforms.u_amplitude * PIXEL_DENSITY,
        u_frequency: baseUniforms.u_frequency,
        u_decay: baseUniforms.u_decay,
        u_speed: baseUniforms.u_speed * PIXEL_DENSITY,
      };
    }, [uniforms, touchX, touchY]);

    /**
     * Clip path for rounded corners.
     * Only created if borderRadius > 0 to avoid unnecessary path creation.
     * Memoized to prevent recreation on every render.
     */
    const clipPath = useMemo<SkPath | null>(() => {
      if (borderRadius <= 0) return null;
      const path = Skia.Path.Make();
      path.addRRect(rrect(rect(0, 0, width, height), borderRadius, borderRadius));
      return path;
    }, [width, height, borderRadius]);

    /**
     * Tap gesture handler that triggers ripple animation.
     * Captures touch coordinates and records start time for elapsed time calculation.
     */
    const tap = Gesture.Tap().onBegin((event) => {
      touchX.set(event.x);
      touchY.set(event.y);
      touchStartTime.set(clock.get());
    });

    if (!RIPPLE_SHADER_EFFECT) {
      return null;
    }

    return (
      <GestureDetector gesture={tap}>
        <View style={[{ width, height, borderRadius, overflow: "hidden" }, style]}>
          <Canvas style={{ width, height }}>
            {/* 
              Outer group: Scale down from supersampled resolution to logical pixels.
              Applies clip path for rounded corners in logical space.
            */}
            <Group transform={[{ scale: 1 / PIXEL_DENSITY }]} clip={clipPath ?? undefined}>
              {/* 
                Inner group: Scale up to supersampled resolution for crisp rendering.
                The RuntimeShader applies the ripple distortion effect as a paint layer,
                affecting all children (the image) beneath it.
              */}
              <Group
                transform={[{ scale: PIXEL_DENSITY }]}
                layer={
                  <Paint antiAlias>
                    <RuntimeShader source={RIPPLE_SHADER_EFFECT} uniforms={scaledUniforms} />
                  </Paint>
                }
              >
                <SkiaImage image={snapshot} x={0} y={0} width={width} height={height} fit={fit} />
              </Group>
            </Group>
          </Canvas>
        </View>
      </GestureDetector>
    );
  },
);

RippleView.displayName = "RippleView";

// go-club-total-steps-shader-ripple-animation 🔼
