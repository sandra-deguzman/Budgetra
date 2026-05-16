import React, { useRef, useState } from "react";
import {
  Dimensions,
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useNavigation } from "@react-navigation/native";
import { colors } from "../../constants/colors";
import { RootStackParamList } from "../../navigation/RootStack";

const { width } = Dimensions.get("window");
export const ONBOARDING_KEY = "budgetra_onboarding_done";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const slides = [
  {
    id: "1",
    icon: "wallet-outline",
    title: "Track your spending",
    description:
      "Record your income and expenses easily so you can manage your daily budget better.",
    accent: "#ECFDF5",
    iconBg: "#10B981",
  },
  {
    id: "2",
    icon: "trophy-outline",
    title: "Earn rewards",
    description:
      "Get XP, coins, and badges while building better money habits inside Budgetra.",
    accent: "#FFF7ED",
    iconBg: "#F59E0B",
  },
  {
    id: "3",
    icon: "chart-line",
    title: "See your progress",
    description:
      "Monitor your budget, recent transactions, and achievements in one place.",
    accent: "#EFF6FF",
    iconBg: "#3B82F6",
  },
];

export default function OnboardingScreen() {
  const navigation = useNavigation<NavigationProp>();
  const flatListRef = useRef<FlatList>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  const finishOnboarding = async () => {
    await AsyncStorage.setItem(ONBOARDING_KEY, "true");
  };

  const handleSkip = async () => {
    await finishOnboarding();
    navigation.replace("Login");
  };

  const handleNext = () => {
    if (currentIndex < slides.length - 1) {
      flatListRef.current?.scrollToIndex({
        index: currentIndex + 1,
        animated: true,
      });
    }
  };

  const handleBack = () => {
    if (currentIndex > 0) {
      flatListRef.current?.scrollToIndex({
        index: currentIndex - 1,
        animated: true,
      });
    }
  };

  const handleCreateAccount = async () => {
    await finishOnboarding();
    navigation.replace("Register");
  };

  const handleLogin = async () => {
    await finishOnboarding();
    navigation.replace("Login");
  };

  const handleMomentumScrollEnd = (
    event: NativeSyntheticEvent<NativeScrollEvent>
  ) => {
    const index = Math.round(event.nativeEvent.contentOffset.x / width);
    setCurrentIndex(index);
  };

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View style={styles.brandWrap}>
          <Text style={styles.brand}>Budgetra</Text>
        </View>

        {currentIndex !== slides.length - 1 ? (
          <TouchableOpacity onPress={handleSkip}>
            <Text style={styles.skipText}>Skip</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.skipPlaceholder} />
        )}
      </View>

      <FlatList
        ref={flatListRef}
        data={slides}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        renderItem={({ item }) => (
          <View style={styles.slide}>
            <View style={[styles.heroCard, { backgroundColor: item.accent }]}>
              <View style={[styles.iconWrap, { backgroundColor: item.iconBg }]}>
                <MaterialCommunityIcons
                  name={item.icon as any}
                  size={62}
                  color={colors.white}
                />
              </View>

              <View style={styles.miniCardRow}>
                <View style={styles.miniCard} />
                <View style={[styles.miniCard, styles.miniCardWide]} />
              </View>

              <View style={styles.miniCardRow}>
                <View style={[styles.miniCard, styles.miniCardTall]} />
                <View style={[styles.miniCard, styles.miniCardSmall]} />
              </View>
            </View>

            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.description}>{item.description}</Text>
          </View>
        )}
      />

      <View style={styles.bottomArea}>
        <View style={styles.dotsWrap}>
          {slides.map((_, index) => (
            <View
              key={index}
              style={[styles.dot, index === currentIndex && styles.activeDot]}
            />
          ))}
        </View>

        {currentIndex === slides.length - 1 ? (
          <>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={handleCreateAccount}
            >
              <Text style={styles.primaryButtonText}>Create Account</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={handleLogin}
            >
              <Text style={styles.secondaryButtonText}>Login</Text>
            </TouchableOpacity>
          </>
        ) : (
          <View style={styles.navRow}>
            <TouchableOpacity
              style={[
                styles.backButton,
                currentIndex === 0 && styles.backButtonDisabled,
              ]}
              onPress={handleBack}
              disabled={currentIndex === 0}
            >
              <Text
                style={[
                  styles.backButtonText,
                  currentIndex === 0 && styles.backButtonTextDisabled,
                ]}
              >
                Back
              </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
              <Text style={styles.nextButtonText}>Next</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingTop: 56,
    paddingBottom: 30,
  },
  topRow: {
    paddingHorizontal: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  brandWrap: {
    backgroundColor: colors.surface,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  brand: {
    fontSize: 14,
    fontWeight: "800",
    color: colors.primary,
  },
  skipText: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.textSecondary,
  },
  skipPlaceholder: {
    width: 40,
  },
  slide: {
    width,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 28,
    marginTop: -6,
  },
  heroCard: {
    width: width - 72,
    borderRadius: 32,
    padding: 28,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 34,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  iconWrap: {
    width: 122,
    height: 122,
    borderRadius: 61,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.14,
    shadowRadius: 16,
    elevation: 8,
  },
  miniCardRow: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  miniCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    height: 44,
    width: "31%",
    opacity: 0.95,
  },
  miniCardWide: {
    width: "65%",
  },
  miniCardTall: {
    height: 58,
    width: "58%",
  },
  miniCardSmall: {
    height: 58,
    width: "38%",
  },
  title: {
    fontSize: 29,
    fontWeight: "800",
    color: colors.text,
    textAlign: "center",
    marginBottom: 12,
  },
  description: {
    fontSize: 15,
    lineHeight: 24,
    color: colors.textSecondary,
    textAlign: "center",
    paddingHorizontal: 12,
  },
  bottomArea: {
    paddingHorizontal: 24,
    marginTop: 16,
  },
  dotsWrap: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 22,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#D1D9E6",
    marginHorizontal: 5,
  },
  activeDot: {
    width: 24,
    backgroundColor: colors.primary,
  },
  navRow: {
    flexDirection: "row",
    gap: 12,
  },
  backButton: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 18,
    height: 54,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  backButtonDisabled: {
    backgroundColor: "#F3F4F6",
    borderColor: "#E5E7EB",
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.text,
  },
  backButtonTextDisabled: {
    color: "#9CA3AF",
  },
  nextButton: {
    flex: 1,
    backgroundColor: colors.primary,
    borderRadius: 18,
    height: 54,
    alignItems: "center",
    justifyContent: "center",
  },
  nextButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "800",
  },
  primaryButton: {
    backgroundColor: colors.primary,
    borderRadius: 18,
    height: 54,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  primaryButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "800",
  },
  secondaryButton: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    height: 54,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  secondaryButtonText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "800",
  },
});