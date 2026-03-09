import { SharedTransition } from "react-native-reanimated";

// capwords-shared-transition-animation 🔽

/**
 * Shared transition config used across all transitioning elements (images, text).
 * `duration(550)` sets a 550ms base, then `springify()` converts it to spring physics
 * so the transition overshoots slightly and settles naturally instead of easing linearly.
 * A single config ensures visual consistency — every shared element moves in sync.
 */
export const SHARED_TRANSITION = SharedTransition.duration(550).springify();

// capwords-shared-transition-animation 🔼
