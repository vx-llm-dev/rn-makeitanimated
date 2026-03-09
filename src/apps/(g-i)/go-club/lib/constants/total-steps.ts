// go-club-total-steps-shader-ripple-animation 🔽

/**
 * GLSL shader implementing a radial ripple distortion effect.
 *
 * The shader creates a wave that propagates outward from the touch point:
 * - Uses distance-based delay to create concentric ripple waves
 * - Applies exponential decay to fade the ripple over time
 * - Adds brightness boost at ripple peaks for visual feedback
 *
 * Uniforms:
 * - u_origin: Touch point coordinates (x, y)
 * - u_time: Elapsed time since touch (seconds)
 * - u_amplitude: Maximum displacement distance (pixels)
 * - u_frequency: Number of ripple waves per second
 * - u_decay: Exponential decay rate (higher = faster fade)
 * - u_speed: Wave propagation speed (pixels/second)
 */
export const RIPPLE_SHADER = `
uniform float2 u_origin;
uniform float u_time;
uniform float u_amplitude;
uniform float u_frequency;
uniform float u_decay;
uniform float u_speed;

uniform shader image;

half4 main(float2 position) {
  // Calculate distance from touch point to current pixel
  float dist = length(position - u_origin);
  
  // Distance-based delay: pixels farther from origin see the ripple later
  // Creates the concentric wave propagation effect
  float delay = dist / u_speed;
  
  // Local time for this pixel: negative values mean ripple hasn't reached here yet
  // Clamped to 0 to prevent negative time calculations
  float time = max(0.0, u_time - delay);
  
  // Ripple displacement calculation:
  // - sin() creates oscillating wave pattern
  // - exp() applies exponential decay (ripple fades over time)
  // - Result: displacement amount that decreases over time and oscillates
  float rippleAmount = u_amplitude * sin(u_frequency * time) * exp(-u_decay * time);
  
  // Normalized direction vector from origin to current pixel
  // Used to displace pixels radially outward from touch point
  // Small epsilon check prevents division by zero at origin
  float2 n = dist > 0.001 ? normalize(position - u_origin) : float2(0.0, 0.0);
  
  // Displace pixel position radially outward/inward based on ripple wave
  // Positive rippleAmount = outward, negative = inward (creates wave pattern)
  float2 newPosition = position + rippleAmount * n;
  
  // Sample the source image at the displaced position
  // This creates the visual distortion effect
  half4 color = image.eval(newPosition);
  
  // Add brightness boost at ripple peaks (when rippleAmount is near maximum)
  // Multiplied by alpha to only affect visible pixels
  // 0.3 factor controls brightness intensity
  float brightness = 0.3 * (rippleAmount / max(u_amplitude, 0.001)) * color.a;
  color.rgb += brightness;
  
  return color;
}
`;

/**
 * Extra padding added to content dimensions to prevent ripple clipping at edges.
 * The ripple effect can extend beyond the original content bounds, so we add
 * this gap to ensure the full ripple animation is visible.
 */
export const SAFE_RIPPLE_GAP = 20;

// go-club-total-steps-shader-ripple-animation 🔼
