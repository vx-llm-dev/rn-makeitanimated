import { ReactNode } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { cn } from "@/src/shared/lib/utils/cn";

type HeaderProps = {
  children: ReactNode;
};

/**
 * Root Header component that provides safe area padding.
 * Use with Header.Navigation and Header.Content for full layout.
 */
const HeaderRoot = ({ children }: HeaderProps) => {
  const safeAreaInsets = useSafeAreaInsets();

  return <View style={{ paddingTop: safeAreaInsets.top + 12 }}>{children}</View>;
};

type HeaderNavigationProps = {
  children: ReactNode;
  className?: string;
};

/**
 * Navigation row containing Left, Center, and Right slots.
 * Renders a flex row with space distribution between slots.
 */
const HeaderNavigation = ({ children, className }: HeaderNavigationProps) => {
  return <View className={cn("flex-row px-4 pb-3", className)}>{children}</View>;
};

type HeaderSlotProps = {
  children?: ReactNode;
  className?: string;
};

/**
 * Left slot for navigation items (e.g., back button).
 */
const HeaderLeft = ({ children, className }: HeaderSlotProps) => {
  return <View className={cn("flex-row", className)}>{children}</View>;
};

/**
 * Center slot for navigation items (e.g., logo, promotional banner).
 */
const HeaderCenter = ({ children, className }: HeaderSlotProps) => {
  return <View className={cn("flex-1", className)}>{children}</View>;
};

/**
 * Right slot for navigation items (e.g., actions, icons).
 */
const HeaderRight = ({ children, className }: HeaderSlotProps) => {
  return <View className={cn("flex-row", className)}>{children}</View>;
};

type HeaderContentProps = {
  children: ReactNode;
  className?: string;
};

/**
 * Main content area below the navigation row.
 */
const HeaderContent = ({ children, className }: HeaderContentProps) => {
  return <View className={cn("px-7", className)}>{children}</View>;
};

/**
 * Compound Header component for the words screen.
 * Composes Navigation (Left, Center, Right) and Content sections.
 *
 * @example
 * <Header>
 *   <Header.Navigation>
 *     <Header.Left>...</Header.Left>
 *     <Header.Center>...</Header.Center>
 *     <Header.Right>...</Header.Right>
 *   </Header.Navigation>
 *   <Header.Content>{children}</Header.Content>
 * </Header>
 */
export const Header = Object.assign(HeaderRoot, {
  Navigation: HeaderNavigation,
  Left: HeaderLeft,
  Center: HeaderCenter,
  Right: HeaderRight,
  Content: HeaderContent,
});
