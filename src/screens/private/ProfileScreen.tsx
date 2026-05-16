import React, { useMemo, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import ScreenContainer from "../../components/common/ScreenContainer";
import { colors } from "../../constants/colors";
import { useProfile } from "../../hooks/useProfile";
import { useBudget } from "../../hooks/useBudget";
import { useAuth } from "../../hooks/useAuth";
import { RootStackParamList } from "../../navigation/RootStack";
import { formatCurrency } from "../../utils/formatCurrency";
import { ALL_BADGES } from "../../services/firestore/badgeService";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function ProfileScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { profile } = useProfile();
  const { logout } = useAuth();
  const {
    totalIncome,
    totalExpenses,
    totalBalance,
    badges,
    currentStreak,
    level,
    coins,
    xp,
  } = useBudget();

  const [loggingOut, setLoggingOut] = useState(false);

  const fullName = useMemo(() => {
    return (profile.fullName || "").trim();
  }, [profile.fullName]);

  const email = useMemo(() => {
    return (profile.email || "").trim();
  }, [profile.email]);

  const initials = useMemo(() => {
    if (!fullName) return "U";

    return fullName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("");
  }, [fullName]);

  const unlockedBadges = useMemo(() => {
    return ALL_BADGES.filter((badge) => badges.includes(badge.key)).length;
  }, [badges]);

  const handleLogout = () => {
    Alert.alert("Log Out", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log Out",
        style: "destructive",
        onPress: async () => {
          try {
            setLoggingOut(true);
            await logout();
          } catch (error: any) {
            Alert.alert("Error", error?.message || "Failed to log out.");
          } finally {
            setLoggingOut(false);
          }
        },
      },
    ]);
  };

  return (
    <ScreenContainer style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profile</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.profileCard}>
          <View style={styles.avatarWrap}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
          </View>

          <Text style={styles.nameText}>{fullName || "User"}</Text>
          <Text style={styles.emailText}>{email || "No email available"}</Text>

          <Pressable
            style={styles.editButton}
            onPress={() => navigation.navigate("EditProfile")}
          >
            <MaterialCommunityIcons
              name="account-edit-outline"
              size={18}
              color={colors.white}
            />
            <Text style={styles.editButtonText}>Edit Profile</Text>
          </Pressable>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Financial Overview</Text>

          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Income</Text>
              <Text style={styles.statValue}>
                {formatCurrency(totalIncome)}
              </Text>
            </View>

            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Expenses</Text>
              <Text style={styles.statValue}>
                {formatCurrency(totalExpenses)}
              </Text>
            </View>

            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Balance</Text>
              <Text style={styles.statValue}>
                {formatCurrency(totalBalance)}
              </Text>
            </View>

            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Streak</Text>
              <Text style={styles.statValue}>{currentStreak} days</Text>
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Gamification Overview</Text>

          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Level</Text>
              <Text style={styles.statValue}>{level}</Text>
            </View>

            <View style={styles.statCard}>
              <Text style={styles.statLabel}>XP</Text>
              <Text style={styles.statValue}>{xp}</Text>
            </View>

            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Coins</Text>
              <Text style={styles.statValue}>{coins}</Text>
            </View>

            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Badges</Text>
              <Text style={styles.statValue}>{unlockedBadges}</Text>
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>

          <Pressable
            style={styles.actionRow}
            onPress={() => navigation.navigate("Badges")}
          >
            <View style={styles.actionLeft}>
              <View style={styles.actionIcon}>
                <MaterialCommunityIcons
                  name="trophy-outline"
                  size={18}
                  color={colors.primary}
                />
              </View>
              <Text style={styles.actionText}>View Badges</Text>
            </View>
            <MaterialCommunityIcons
              name="chevron-right"
              size={20}
              color={colors.textSecondary}
            />
          </Pressable>

          <Pressable
            style={styles.actionRow}
            onPress={() => navigation.navigate("BudgetManager")}
          >
            <View style={styles.actionLeft}>
              <View style={styles.actionIcon}>
                <MaterialCommunityIcons
                  name="wallet-outline"
                  size={18}
                  color={colors.primary}
                />
              </View>
              <Text style={styles.actionText}>Manage Budgets</Text>
            </View>
            <MaterialCommunityIcons
              name="chevron-right"
              size={20}
              color={colors.textSecondary}
            />
          </Pressable>

          <Pressable
            style={styles.actionRow}
            onPress={() => navigation.navigate("Notifications")}
          >
            <View style={styles.actionLeft}>
              <View style={styles.actionIcon}>
                <MaterialCommunityIcons
                  name="bell-outline"
                  size={18}
                  color={colors.primary}
                />
              </View>
              <Text style={styles.actionText}>Notifications</Text>
            </View>
            <MaterialCommunityIcons
              name="chevron-right"
              size={20}
              color={colors.textSecondary}
            />
          </Pressable>

          <Pressable
            style={[styles.actionRow, styles.noBorder]}
            onPress={handleLogout}
            disabled={loggingOut}
          >
            <View style={styles.actionLeft}>
              <View style={[styles.actionIcon, styles.logoutIcon]}>
                <MaterialCommunityIcons
                  name="logout"
                  size={18}
                  color={colors.danger}
                />
              </View>
              <Text style={styles.logoutText}>
                {loggingOut ? "Logging out..." : "Log Out"}
              </Text>
            </View>
            <MaterialCommunityIcons
              name="chevron-right"
              size={20}
              color={colors.textSecondary}
            />
          </Pressable>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 0,
    paddingTop: 0,
  },
  header: {
    height: 58,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.background,
    justifyContent: "center",
    paddingHorizontal: 18,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: colors.text,
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 24,
  },
  profileCard: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: 22,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    marginBottom: 16,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
  },
  avatarWrap: {
    marginBottom: 12,
  },
  avatar: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: colors.white,
    fontSize: 28,
    fontWeight: "800",
  },
  nameText: {
    fontSize: 20,
    fontWeight: "800",
    color: colors.text,
    marginBottom: 4,
    textAlign: "center",
  },
  emailText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 16,
    textAlign: "center",
  },
  editButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
  },
  editButtonText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: "800",
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 22,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 16,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: colors.text,
    marginBottom: 14,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  statCard: {
    width: "47%",
    backgroundColor: colors.surfaceSoft,
    borderRadius: 16,
    padding: 14,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: "700",
    marginBottom: 6,
  },
  statValue: {
    fontSize: 15,
    fontWeight: "800",
    color: colors.text,
  },
  actionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#EDF2F7",
  },
  noBorder: {
    borderBottomWidth: 0,
  },
  actionLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  actionIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surfaceSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  actionText: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.text,
  },
  logoutIcon: {
    backgroundColor: "#FEF2F2",
  },
  logoutText: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.danger,
  },
});