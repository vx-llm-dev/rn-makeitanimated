import { Pressable, Text, View } from "react-native";
import Shimmer from "@/src/shared/components/shimmer";
import { cn } from "@/src/shared/lib/utils/cn";

// runbuds-next-button-loading-animation 🔽

const TEXT_CLASSNAME = "text-xl font-bold tracking-wider";

/**
 * Loading state: Shimmer.Mask clips overlay to text alpha; Shimmer.Overlay sweeps a gradient across.
 * Uses borderCurve: "continuous" for smooth rounded corners on iOS (radius > 12).
 */
type AccountNextButtonProps = {
  label?: string;
  isLoading?: boolean;
  isDisabled?: boolean;
  onPress?: () => void;
};

export const AccountNextButton = ({
  label = "Next",
  isLoading = false,
  isDisabled = false,
  onPress,
}: AccountNextButtonProps) => {
  /** Disabled styling only when not loading — loading overrides disabled look. */
  const isDisabledValue = isDisabled && !isLoading;

  /** Block press during loading to avoid double-submit. */
  const isPressDisabled = isDisabled || isLoading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isPressDisabled}
      className={cn(
        "w-full py-3 rounded-full items-center justify-center bg-white",
        isDisabledValue && "bg-white/25",
        isLoading && "bg-white/25",
      )}
      style={{ borderCurve: "continuous" }}
    >
      {isLoading ? (
        <Shimmer>
          <Shimmer.Mask
            overlay={
              <Shimmer.Overlay width="200%" duration={1200}>
                {/* width 200%: overlay wider than container for visible sweep; duration 1200ms per pass */}
                <View
                  className="flex-1"
                  style={{
                    /* Gradient: transparent edges → white center. 40–60% = visible highlight band. */
                    experimental_backgroundImage:
                      "linear-gradient(to right, transparent 0%, #ffffff90 40%, #ffffff90 60%, transparent 100%)",
                  }}
                />
              </Shimmer.Overlay>
            }
          >
            {/* Opaque text-black required: MaskedView clips overlay to alpha channel of children */}
            <Text className={cn("text-black", TEXT_CLASSNAME)}>{label}</Text>
          </Shimmer.Mask>
        </Shimmer>
      ) : (
        <Text
          className={cn(
            TEXT_CLASSNAME,
            isDisabledValue && "text-white/50",
            !isDisabledValue && "text-red-800 font-semibold",
          )}
        >
          {label}
        </Text>
      )}
    </Pressable>
  );
};

// runbuds-next-button-loading-animation 🔼
