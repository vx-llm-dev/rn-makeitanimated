import { useCallback, useEffect, useRef, useState } from "react";
import { Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { ArrowRight } from "lucide-react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { withUniwind } from "uniwind";
import { AccountNextButton } from "../components/account-next-button";

const StyledLinearGradient = withUniwind(LinearGradient);

const COUNTRY_CODE = "+380";
const PLACEHOLDER = "050 123 4567";
const MIN_PHONE_DIGITS = 9;
/** Demo timeout: how long the loading shimmer runs before reset. Keeps button in loading state for showcase. */
const LOADING_DURATION_MS = 6000;

const parsePhoneDigits = (formatted: string): string => {
  return formatted.replace(/\D/g, "");
};

export const Account = () => {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const loadingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const textInputRef = useRef<TextInput>(null);

  const safeAreaInsets = useSafeAreaInsets();

  const digitCount = parsePhoneDigits(phoneNumber).length;
  const isNextDisabled = digitCount < MIN_PHONE_DIGITS;

  useEffect(() => {
    setTimeout(() => {
      textInputRef.current?.focus();
    }, 750);
    return () => {
      if (loadingTimeoutRef.current) {
        clearTimeout(loadingTimeoutRef.current);
      }
    };
  }, []);

  const handlePhoneChange = useCallback((text: string) => {
    const digits = parsePhoneDigits(text);
    if (digits.length <= 10) {
      setPhoneNumber(digits);
    }
  }, []);

  /** Triggers loading state → AccountNextButton shows Shimmer overlay. Timeout resets for demo. */
  const handleNextPress = useCallback(() => {
    setIsLoading(true);

    if (loadingTimeoutRef.current) {
      clearTimeout(loadingTimeoutRef.current);
    }

    loadingTimeoutRef.current = setTimeout(() => {
      loadingTimeoutRef.current = null;
      setIsLoading(false);
      setPhoneNumber("");
    }, LOADING_DURATION_MS);
  }, []);

  return (
    <StyledLinearGradient
      colors={["#C92F1B", "#78180D"]}
      className="flex-1"
      style={{ paddingTop: safeAreaInsets.top, paddingBottom: safeAreaInsets.bottom }}
    >
      <KeyboardAvoidingView behavior="padding" className="flex-1">
        <View className="flex-1 px-6 pt-8">
          <View className="items-center">
            <Text className="text-white text-3xl font-bold">Account</Text>
          </View>

          <View className="mt-12 flex-row items-center">
            <ArrowRight size={24} color="white" strokeWidth={3} />
            <View className="ml-3 flex-row flex-1 items-center pb-1">
              <Text className="text-white text-xl font-bold underline">{COUNTRY_CODE}</Text>
              <TextInput
                ref={textInputRef}
                className="ml-2 flex-1 text-xl/[24.5px] text-white font-bold"
                placeholder={PLACEHOLDER}
                placeholderTextColor="rgba(255, 255, 255, 0.5)"
                value={phoneNumber}
                onChangeText={handlePhoneChange}
                keyboardType="phone-pad"
                selectionColor="white"
                maxLength={9}
              />
            </View>
          </View>
        </View>
        <View className="pb-6 px-6">
          {/* runbuds-next-button-loading-animation 🔽 */}
          {/* AccountNextButton: when isLoading, Shimmer.Mask clips overlay to text shape. */}
          <AccountNextButton
            isLoading={isLoading}
            isDisabled={isNextDisabled}
            onPress={handleNextPress}
          />
          {/* runbuds-next-button-loading-animation 🔼 */}
        </View>
      </KeyboardAvoidingView>
    </StyledLinearGradient>
  );
};
