import React, { useMemo } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Button } from "react-native-paper";
import {
  CompositeNavigationProp,
  useNavigation,
} from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import ScreenContainer from "../../components/common/ScreenContainer";
import { colors } from "../../constants/colors";
import { getCategoryMeta } from "../../constants/categoryMeta";
import { useBudget } from "../../hooks/useBudget";
import { useProfile } from "../../hooks/useProfile";
import { formatCurrency } from "../../utils/formatCurrency";
import { ALL_BADGES } from "../../services/firestore/badgeService";
import { RootStackParamList } from "../../navigation/RootStack";
import { MainTabParamList } from "../../navigation/MainTabs";
import { useNotifications } from "../../hooks/useNotifications";

type StackNavProp = NativeStackNavigationProp<RootStackParamList>;
type TabNavProp = BottomTabNavigationProp<MainTabParamList, "Home">;

type NavigationProp = CompositeNavigationProp<TabNavProp, StackNavProp>;

function getRelativeDateLabel(value?: string) {
  if (!value) return "No date";

  const inputDate = new Date(value);
  if (Number.isNaN(inputDate.getTime())) return "No date";

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const target = new Date(
    inputDate.getFullYear(),
    inputDate.getMonth(),
    inputDate.getDate()
  );

  const diffMs = today.getTime() - target.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays > 1 && diffDays < 7) return `${diffDays} days ago`;

  return inputDate.toLocaleDateString();
}

function getBadgeRarity(index: number) {
  if (index < 4) {
    return {
      label: "Common",
      color: "#475569",
      background: "#F8FAFC",
      border: "#CBD5E1",
      icon: "shield-outline",
    };
  }

  if (index < 9) {
    return {
      label: "Rare",
      color: "#2563EB",
      background: "#EFF6FF",
      border: "#93C5FD",
      icon: "star-outline",
    };
  }

  if (index < 15) {
    return {
      label: "Epic",
      color: "#7C3AED",
      background: "#F5F3FF",
      border: "#C4B5FD",
      icon: "diamond-stone",
    };
  }

  return {
    label: "Legendary",
    color: "#D97706",
    background: "#FFF7ED",
    border: "#FCD34D",
    icon: "crown-outline",
  };
}

export default function HomeScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { unreadCount } = useNotifications();
  const { profile } = useProfile();

  const {
    totalBalance,
    totalIncome,
    totalExpenses,
    transactions,
    loading,
    badges,
    categoryBudgets,
  } = useBudget();

  const fullName = useMemo(() => {
    return (profile.fullName || "").trim();
  }, [profile.fullName]);

  const firstName = useMemo(() => {
    if (!fullName) return "";
    return fullName.split(" ")[0];
  }, [fullName]);

  const initials = useMemo(() => {
    if (!fullName) return "U";

    return fullName
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("");
  }, [fullName]);

  const recentTransactions = useMemo(() => {
    return transactions.slice(0, 5);
  }, [transactions]);

  const unlockedBadges = useMemo(() => {
    return ALL_BADGES.filter((badge) => badges.includes(badge.key));
  }, [badges]);

  const previewUnlockedBadges = useMemo(() => {
    return unlockedBadges.slice(0, 3);
  }, [unlockedBadges]);

  const totalBudgetSet = useMemo(() => {
    return categoryBudgets.reduce((sum, item) => sum + item.amount, 0);
  }, [categoryBudgets]);

  const handleSeeAllTransactions = () => {
    navigation.navigate("Transactions");
  };

  const handleOpenTransaction = (id: string) => {
    navigation.navigate("TransactionDetails", { id });
  };

  const handleOpenBadges = () => {
    navigation.navigate("Badges");
  };

  return (
    <ScreenContainer style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.profileRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>

            <View style={styles.greetingWrap}>
              <Text style={styles.headerGreeting}>Hi, {firstName || "User"}!</Text>
              <Text style={styles.headerSubtitle}>
                Stay on top of your spending
              </Text>
            </View>
          </View>
        </View>

        <Pressable
          style={styles.notificationButton}
          onPress={() => navigation.navigate("Notifications")}
        >
          <MaterialCommunityIcons
            name="bell-outline"
            size={22}
            color={colors.text}
          />
          {unreadCount > 0 && (
            <View style={styles.badgeCount}>
              <Text style={styles.badgeCountText}>{unreadCount}</Text>
            </View>
          )}
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.balanceCard}>
          <View style={styles.balanceTopRow}>
            <View>
              <Text style={styles.balanceLabel}>Total Balance</Text>
              <Text style={styles.balanceAmount}>
                {formatCurrency(totalBalance)}
              </Text>
            </View>

            <View style={styles.balanceIconWrap}>
              <MaterialCommunityIcons
                name="wallet-outline"
                size={24}
                color={colors.white}
              />
            </View>
          </View>

          <View style={styles.balanceBottomRow}>
            <View style={styles.balanceMiniCard}>
              <Text style={styles.balanceSubLabel}>Income</Text>
              <Text style={styles.balanceSubValue}>
                {formatCurrency(totalIncome)}
              </Text>
            </View>

            <View style={styles.balanceMiniCard}>
              <Text style={styles.balanceSubLabel}>Expenses</Text>
              <Text style={styles.balanceSubValue}>
                {formatCurrency(totalExpenses)}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.sectionTitle}>Budget Overview</Text>
            <MaterialCommunityIcons
              name="wallet-outline"
              size={20}
              color={colors.textSecondary}
            />
          </View>

          {categoryBudgets.length > 0 ? (
            <>
              <View style={styles.budgetRow}>
                <Text style={styles.budgetLabel}>Budgeted Categories</Text>
                <Text style={styles.budgetValue}>{categoryBudgets.length}</Text>
              </View>

              <View style={styles.budgetRow}>
                <Text style={styles.budgetLabel}>Total Budget Set</Text>
                <Text style={styles.budgetValue}>
                  {formatCurrency(totalBudgetSet)}
                </Text>
              </View>

              <Text style={styles.budgetHint}>
                Manage your weekly and monthly category budgets in one place.
              </Text>
            </>
          ) : (
            <Text style={styles.infoText}>
              No category budgets set yet. Add a budget first before logging
              expenses.
            </Text>
          )}

          <Button
            mode="contained"
            buttonColor={colors.primary}
            onPress={() => navigation.navigate("BudgetManager")}
            style={styles.manageBudgetButton}
            contentStyle={styles.manageBudgetButtonContent}
          >
            Manage Budgets
          </Button>
        </View>

        <View style={styles.card}>
          <View style={styles.recentHeaderRow}>
            <Text style={styles.sectionTitle}>Unlocked Badges</Text>

            <Pressable onPress={handleOpenBadges}>
              <Text style={styles.seeAllText}>See All</Text>
            </Pressable>
          </View>

          <Text style={styles.badgeSummaryText}>
            {unlockedBadges.length > 0
              ? `You unlocked ${unlockedBadges.length} badge${
                  unlockedBadges.length > 1 ? "s" : ""
                }`
              : "Start logging transactions to unlock your first badge."}
          </Text>

          {previewUnlockedBadges.length === 0 ? (
            <View style={styles.emptyBadgeWrap}>
              <MaterialCommunityIcons
                name="trophy-outline"
                size={28}
                color={colors.textSecondary}
                style={styles.emptyRecentIcon}
              />
              <Text style={styles.infoText}>
                Your unlocked badges will appear here as you complete goals.
              </Text>
            </View>
          ) : (
            previewUnlockedBadges.map((badge) => {
              const originalIndex = ALL_BADGES.findIndex(
                (item) => item.key === badge.key
              );
              const rarity = getBadgeRarity(originalIndex);

              return (
                <Pressable
                  key={badge.key}
                  style={[
                    styles.homeBadgeRow,
                    {
                      backgroundColor: rarity.background,
                      borderColor: rarity.border,
                    },
                  ]}
                  onPress={handleOpenBadges}
                >
                  <View style={styles.homeBadgeLeft}>
                    <View
                      style={[
                        styles.homeBadgeIcon,
                        { backgroundColor: "#FFFFFF" },
                      ]}
                    >
                      <MaterialCommunityIcons
                        name={rarity.icon as any}
                        size={18}
                        color={rarity.color}
                      />
                    </View>

                    <View style={{ flex: 1 }}>
                      <Text style={styles.homeBadgeTitle}>{badge.title}</Text>
                      <Text style={styles.homeBadgeDesc}>{badge.description}</Text>

                      <View
                        style={[
                          styles.homeBadgeRarity,
                          {
                            backgroundColor: "#FFFFFF",
                            borderColor: rarity.border,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.homeBadgeRarityText,
                            { color: rarity.color },
                          ]}
                        >
                          {rarity.label}
                        </Text>
                      </View>
                    </View>
                  </View>

                  <View style={styles.homeBadgeRight}>
                    <MaterialCommunityIcons
                      name="check-circle"
                      size={20}
                      color={rarity.color}
                    />
                  </View>
                </Pressable>
              );
            })
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Weekly Challenge</Text>
          <View style={styles.challengeRow}>
            <View style={styles.challengeIconWrap}>
              <MaterialCommunityIcons
                name="target"
                size={20}
                color={colors.primary}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.challengeTitle}>
                Log 5 transactions this week
              </Text>
              <Text style={styles.challengeText}>
                Current progress: {Math.min(transactions.length, 5)} / 5
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.recentHeaderRow}>
            <Text style={styles.sectionTitle}>Recent Transactions</Text>

            {recentTransactions.length > 0 ? (
              <Pressable onPress={handleSeeAllTransactions}>
                <Text style={styles.seeAllText}>See All</Text>
              </Pressable>
            ) : null}
          </View>

          {loading ? (
            <Text style={styles.infoText}>Loading recent transactions...</Text>
          ) : recentTransactions.length === 0 ? (
            <View style={styles.emptyRecentWrap}>
              <MaterialCommunityIcons
                name="receipt-text-outline"
                size={28}
                color={colors.textSecondary}
                style={styles.emptyRecentIcon}
              />
              <Text style={styles.infoText}>
                Your recent transactions will appear here once you start logging.
              </Text>
            </View>
          ) : (
            recentTransactions.map((item, index) => {
              const meta = getCategoryMeta(item.category);
              const dateLabel = getRelativeDateLabel(
                item.date || item.createdAt || item.updatedAt
              );

              return (
                <Pressable
                  key={item.id}
                  onPress={() => handleOpenTransaction(item.id)}
                  style={[
                    styles.transactionRow,
                    index === recentTransactions.length - 1 && styles.noBorder,
                  ]}
                >
                  <View style={styles.transactionLeft}>
                    <View
                      style={[
                        styles.transactionIcon,
                        { backgroundColor: meta.background },
                      ]}
                    >
                      <MaterialCommunityIcons
                        name={meta.icon as any}
                        size={18}
                        color={meta.color}
                      />
                    </View>

                    <View style={styles.transactionTextWrap}>
                      <Text style={styles.transactionTitle}>{item.title}</Text>

                      <View style={styles.transactionMetaRow}>
                        <View
                          style={[
                            styles.categoryBadge,
                            { backgroundColor: meta.background },
                          ]}
                        >
                          <Text
                            style={[
                              styles.categoryBadgeText,
                              { color: meta.color },
                            ]}
                          >
                            {item.category}
                          </Text>
                        </View>

                        <Text style={styles.transactionDate}>{dateLabel}</Text>
                      </View>
                    </View>
                  </View>

                  <View style={styles.transactionRight}>
                    <Text
                      style={[
                        styles.transactionAmount,
                        item.type === "income" ? styles.income : styles.expense,
                      ]}
                    >
                      {item.type === "income" ? "+ " : "- "}
                      {formatCurrency(item.amount)}
                    </Text>

                    <MaterialCommunityIcons
                      name="chevron-right"
                      size={18}
                      color={colors.textSecondary}
                    />
                  </View>
                </Pressable>
              );
            })
          )}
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
    minHeight: 84,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.background,
    justifyContent: "space-between",
    alignItems: "center",
    flexDirection: "row",
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  headerLeft: {
    flex: 1,
    marginRight: 12,
  },
  profileRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  avatarText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "800",
  },
  greetingWrap: {
    flex: 1,
  },
  headerGreeting: {
    fontSize: 22,
    fontWeight: "800",
    color: colors.text,
    marginBottom: 2,
  },
  headerSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 24,
  },
  notificationButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
    position: "relative",
  },
  badgeCount: {
    position: "absolute",
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.danger,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  badgeCountText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "700",
  },
  balanceCard: {
    backgroundColor: colors.primary,
    borderRadius: 26,
    padding: 20,
    marginBottom: 16,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 18,
    elevation: 6,
  },
  balanceTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 18,
  },
  balanceIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
  balanceLabel: {
    color: "#DFF7EF",
    fontSize: 14,
    marginBottom: 8,
  },
  balanceAmount: {
    color: "#FFFFFF",
    fontSize: 30,
    fontWeight: "800",
  },
  balanceBottomRow: {
    flexDirection: "row",
    gap: 12,
  },
  balanceMiniCard: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.14)",
    borderRadius: 16,
    padding: 14,
  },
  balanceSubLabel: {
    color: "#DFF7EF",
    fontSize: 13,
    marginBottom: 6,
  },
  balanceSubValue: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 16,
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
  cardHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  recentHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.text,
    marginBottom: 12,
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: "800",
    color: colors.primary,
  },
  budgetRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  budgetLabel: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: "700",
  },
  budgetValue: {
    fontSize: 15,
    color: colors.text,
    fontWeight: "800",
  },
  budgetHint: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 20,
    marginTop: 6,
    marginBottom: 14,
  },
  manageBudgetButton: {
    borderRadius: 14,
    marginTop: 4,
  },
  manageBudgetButtonContent: {
    height: 46,
  },
  badgeSummaryText: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: 12,
  },
  emptyBadgeWrap: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
  },
  homeBadgeRow: {
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  homeBadgeLeft: {
    flexDirection: "row",
    alignItems: "flex-start",
    flex: 1,
    marginRight: 12,
  },
  homeBadgeIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  homeBadgeTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: colors.text,
    marginBottom: 4,
  },
  homeBadgeDesc: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 18,
    marginBottom: 8,
  },
  homeBadgeRarity: {
    alignSelf: "flex-start",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
  },
  homeBadgeRarityText: {
    fontSize: 11,
    fontWeight: "800",
  },
  homeBadgeRight: {
    alignItems: "center",
    justifyContent: "center",
  },
  challengeRow: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
  },
  challengeIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.surfaceSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  challengeTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 6,
  },
  challengeText: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  infoText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: "center",
  },
  emptyRecentWrap: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
  },
  emptyRecentIcon: {
    marginBottom: 10,
  },
  transactionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#EDF2F7",
  },
  noBorder: {
    borderBottomWidth: 0,
  },
  transactionLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 10,
  },
  transactionTextWrap: {
    flex: 1,
  },
  transactionRight: {
    alignItems: "flex-end",
    justifyContent: "center",
    gap: 4,
  },
  transactionIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  transactionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 6,
  },
  transactionMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  transactionDate: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: "700",
  },
  categoryBadge: {
    alignSelf: "flex-start",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  categoryBadgeText: {
    fontSize: 12,
    fontWeight: "700",
  },
  transactionAmount: {
    fontSize: 14,
    fontWeight: "800",
  },
  income: {
    color: colors.success,
  },
  expense: {
    color: colors.danger,
  },
});