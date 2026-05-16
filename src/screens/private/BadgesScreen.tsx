import React, { useMemo, useState } from "react";
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import ScreenContainer from "../../components/common/ScreenContainer";
import { colors } from "../../constants/colors";
import { ALL_BADGES } from "../../services/firestore/badgeService";
import { useBudget } from "../../hooks/useBudget";

type FilterType = "All" | "Unlocked" | "Locked";

type SelectedBadge = {
  key: string;
  title: string;
  description: string;
  index: number;
  unlocked: boolean;
  progress: {
    current: number;
    target: number;
  };
};

function getBadgeRarity(index: number) {
  if (index < 4) {
    return {
      label: "Common",
      color: "#475569",
      background: "#F8FAFC",
      border: "#CBD5E1",
      glow: "#E2E8F0",
      icon: "shield-outline",
    };
  }

  if (index < 9) {
    return {
      label: "Rare",
      color: "#2563EB",
      background: "#EFF6FF",
      border: "#93C5FD",
      glow: "#DBEAFE",
      icon: "star-outline",
    };
  }

  if (index < 15) {
    return {
      label: "Epic",
      color: "#7C3AED",
      background: "#F5F3FF",
      border: "#C4B5FD",
      glow: "#EDE9FE",
      icon: "diamond-stone",
    };
  }

  return {
    label: "Legendary",
    color: "#D97706",
    background: "#FFF7ED",
    border: "#FCD34D",
    glow: "#FEF3C7",
    icon: "crown-outline",
  };
}

export default function BadgesScreen() {
  const [filter, setFilter] = useState<FilterType>("All");
  const [selectedBadge, setSelectedBadge] = useState<SelectedBadge | null>(null);

  const { badges, transactions, coins, level, categoryBudgets } = useBudget();

  const unlockedCount = ALL_BADGES.filter((badge) =>
    badges.includes(badge.key)
  ).length;

  const lockedCount = ALL_BADGES.length - unlockedCount;
  const progressPercent =
    ALL_BADGES.length > 0 ? (unlockedCount / ALL_BADGES.length) * 100 : 0;

  const expenseTransactions = useMemo(
    () => transactions.filter((item) => item.type === "expense"),
    [transactions]
  );

  const incomeTransactions = useMemo(
    () => transactions.filter((item) => item.type === "income"),
    [transactions]
  );

  const getBadgeProgress = (key: string) => {
    const totalTransactions = transactions.length;
    const hasBudget = categoryBudgets.length > 0;

    const isUnderBudget =
      hasBudget &&
      categoryBudgets.some((budget) => {
        const spent = expenseTransactions
          .filter((item) => item.category === budget.category)
          .reduce((sum, item) => sum + item.amount, 0);

        return spent <= budget.amount;
      });

    switch (key) {
      case "first_transaction":
        return { current: Math.min(totalTransactions, 1), target: 1 };
      case "five_transactions":
        return { current: Math.min(totalTransactions, 5), target: 5 };
      case "ten_transactions":
        return { current: Math.min(totalTransactions, 10), target: 10 };
      case "fifty_transactions":
        return { current: Math.min(totalTransactions, 50), target: 50 };
      case "first_income":
        return { current: Math.min(incomeTransactions.length, 1), target: 1 };
      case "under_budget":
        return { current: isUnderBudget ? 1 : 0, target: 1 };
      case "coin_100":
        return { current: Math.min(coins, 100), target: 100 };
      case "coin_500":
        return { current: Math.min(coins, 500), target: 500 };
      case "level_5":
        return { current: Math.min(level, 5), target: 5 };
      case "level_10":
        return { current: Math.min(level, 10), target: 10 };
      case "level_25":
        return { current: Math.min(level, 25), target: 25 };
      case "level_50":
        return { current: Math.min(level, 50), target: 50 };
      case "level_100":
        return { current: Math.min(level, 100), target: 100 };
      case "level_150":
        return { current: Math.min(level, 150), target: 150 };
      case "level_200":
        return { current: Math.min(level, 200), target: 200 };
      case "level_300":
        return { current: Math.min(level, 300), target: 300 };
      case "level_400":
        return { current: Math.min(level, 400), target: 400 };
      case "level_500":
        return { current: Math.min(level, 500), target: 500 };
      case "level_600":
        return { current: Math.min(level, 600), target: 600 };
      case "level_700":
        return { current: Math.min(level, 700), target: 700 };
      case "level_800":
        return { current: Math.min(level, 800), target: 800 };
      case "level_900":
        return { current: Math.min(level, 900), target: 900 };
      case "level_1000":
        return { current: Math.min(level, 1000), target: 1000 };
      default:
        return { current: 0, target: 1 };
    }
  };

  const filteredBadges = useMemo(() => {
    return ALL_BADGES.filter((badge) => {
      const unlocked = badges.includes(badge.key);

      if (filter === "Unlocked") return unlocked;
      if (filter === "Locked") return !unlocked;
      return true;
    });
  }, [badges, filter]);

  const renderFilter = (value: FilterType) => {
    const active = filter === value;

    return (
      <Pressable
        key={value}
        style={[styles.filterChip, active && styles.activeFilterChip]}
        onPress={() => setFilter(value)}
      >
        <Text style={[styles.filterText, active && styles.activeFilterText]}>
          {value}
        </Text>
      </Pressable>
    );
  };

  return (
    <ScreenContainer>
      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Badge Progress</Text>
        <Text style={styles.summaryValue}>
          {unlockedCount} / {ALL_BADGES.length}
        </Text>

        <View style={styles.progressBg}>
          <View
            style={[styles.progressFill, { width: `${progressPercent}%` }]}
          />
        </View>

        <View style={styles.summaryStatsRow}>
          <View style={styles.summaryMiniCard}>
            <Text style={styles.summaryMiniLabel}>Unlocked</Text>
            <Text style={styles.summaryMiniValue}>{unlockedCount}</Text>
          </View>

          <View style={styles.summaryMiniCard}>
            <Text style={styles.summaryMiniLabel}>Locked</Text>
            <Text style={styles.summaryMiniValue}>{lockedCount}</Text>
          </View>
        </View>

        <Text style={styles.summaryText}>
          Keep logging transactions, earning coins, and leveling up to unlock
          more badges.
        </Text>
      </View>

      <View style={styles.filtersRow}>
        {(["All", "Unlocked", "Locked"] as FilterType[]).map(renderFilter)}
      </View>

      <FlatList
        data={filteredBadges}
        keyExtractor={(item) => item.key}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyCard}>
            <MaterialCommunityIcons
              name="trophy-outline"
              size={36}
              color={colors.textSecondary}
              style={styles.emptyIcon}
            />
            <Text style={styles.emptyTitle}>No badges found</Text>
            <Text style={styles.emptyText}>
              Try changing the filter to see more badges.
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const originalIndex = ALL_BADGES.findIndex((badge) => badge.key === item.key);
          const unlocked = badges.includes(item.key);
          const rarity = getBadgeRarity(originalIndex);
          const badgeProgress = getBadgeProgress(item.key);
          const percent =
            badgeProgress.target > 0
              ? (badgeProgress.current / badgeProgress.target) * 100
              : 0;

          return (
            <Pressable
              style={[
                styles.card,
                unlocked
                  ? {
                      backgroundColor: rarity.background,
                      borderColor: rarity.border,
                    }
                  : styles.lockedCard,
              ]}
              onPress={() =>
                setSelectedBadge({
                  key: item.key,
                  title: item.title,
                  description: item.description,
                  index: originalIndex,
                  unlocked,
                  progress: badgeProgress,
                })
              }
            >
              <View style={styles.cardLeft}>
                <View
                  style={[
                    styles.iconWrap,
                    unlocked
                      ? {
                          backgroundColor: rarity.glow,
                          borderColor: rarity.border,
                        }
                      : styles.lockedIconWrap,
                  ]}
                >
                  <MaterialCommunityIcons
                    name={unlocked ? (rarity.icon as any) : "lock-outline"}
                    size={22}
                    color={unlocked ? rarity.color : colors.textSecondary}
                  />
                </View>

                <View style={styles.textWrap}>
                  <View style={styles.topRow}>
                    <Text
                      style={[styles.cardTitle, !unlocked && styles.lockedText]}
                    >
                      {item.title}
                    </Text>

                    {unlocked ? (
                      <View
                        style={[
                          styles.checkWrap,
                          {
                            backgroundColor: rarity.glow,
                            borderColor: rarity.border,
                          },
                        ]}
                      >
                        <MaterialCommunityIcons
                          name="check-circle"
                          size={20}
                          color={rarity.color}
                        />
                      </View>
                    ) : null}
                  </View>

                  <Text
                    style={[
                      styles.cardDescription,
                      !unlocked && styles.lockedText,
                    ]}
                  >
                    {item.description}
                  </Text>

                  <View
                    style={[
                      styles.rarityBadge,
                      unlocked
                        ? {
                            backgroundColor: rarity.glow,
                            borderColor: rarity.border,
                          }
                        : styles.lockedBadge,
                    ]}
                  >
                    <Text
                      style={[
                        styles.rarityText,
                        {
                          color: unlocked ? rarity.color : colors.textSecondary,
                        },
                      ]}
                    >
                      {unlocked ? rarity.label : "Locked"}
                    </Text>
                  </View>

                  {!unlocked ? (
                    <View style={styles.lockedProgressWrap}>
                      <View style={styles.lockedProgressHeader}>
                        <Text style={styles.lockedProgressLabel}>Progress</Text>
                        <Text style={styles.lockedProgressCount}>
                          {badgeProgress.current} / {badgeProgress.target}
                        </Text>
                      </View>

                      <View style={styles.lockedProgressBg}>
                        <View
                          style={[
                            styles.lockedProgressFill,
                            { width: `${Math.min(percent, 100)}%` },
                          ]}
                        />
                      </View>
                    </View>
                  ) : null}
                </View>
              </View>
            </Pressable>
          );
        }}
      />

      <Modal
        visible={!!selectedBadge}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedBadge(null)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setSelectedBadge(null)}
        >
          <Pressable
            style={[
              styles.modalCard,
              selectedBadge?.unlocked && styles.modalUnlockedCard,
            ]}
          >
            {selectedBadge ? (() => {
              const rarity = getBadgeRarity(selectedBadge.index);
              const percent =
                selectedBadge.progress.target > 0
                  ? (selectedBadge.progress.current /
                      selectedBadge.progress.target) *
                    100
                  : 0;

              return (
                <>
                  <View style={styles.modalTopRow}>
                    <Text style={styles.modalTitle}>Badge Details</Text>
                    <Pressable onPress={() => setSelectedBadge(null)}>
                      <MaterialCommunityIcons
                        name="close"
                        size={22}
                        color={colors.textSecondary}
                      />
                    </Pressable>
                  </View>

                  <View style={styles.modalHeroWrap}>
                    {selectedBadge.unlocked ? (
                      <>
                        <View
                          style={[
                            styles.glowLayerLarge,
                            { backgroundColor: rarity.glow },
                          ]}
                        />
                        <View
                          style={[
                            styles.glowLayerMedium,
                            { backgroundColor: rarity.glow },
                          ]}
                        />
                      </>
                    ) : null}

                    <View
                      style={[
                        styles.modalIconWrap,
                        selectedBadge.unlocked
                          ? {
                              backgroundColor: rarity.glow,
                              borderColor: rarity.border,
                            }
                          : styles.modalLockedIconWrap,
                      ]}
                    >
                      <MaterialCommunityIcons
                        name={
                          selectedBadge.unlocked
                            ? (rarity.icon as any)
                            : "lock-outline"
                        }
                        size={32}
                        color={
                          selectedBadge.unlocked
                            ? rarity.color
                            : colors.textSecondary
                        }
                      />
                    </View>
                  </View>

                  <Text style={styles.modalBadgeTitle}>
                    {selectedBadge.title}
                  </Text>

                  <Text style={styles.modalDescription}>
                    {selectedBadge.description}
                  </Text>

                  <View
                    style={[
                      styles.modalRarityBadge,
                      selectedBadge.unlocked
                        ? {
                            backgroundColor: rarity.glow,
                            borderColor: rarity.border,
                          }
                        : styles.lockedBadge,
                    ]}
                  >
                    <Text
                      style={[
                        styles.modalRarityText,
                        {
                          color: selectedBadge.unlocked
                            ? rarity.color
                            : colors.textSecondary,
                        },
                      ]}
                    >
                      {selectedBadge.unlocked ? rarity.label : "Locked"}
                    </Text>
                  </View>

                  {selectedBadge.unlocked ? (
                    <View style={styles.unlockBanner}>
                      <MaterialCommunityIcons
                        name="star-four-points"
                        size={18}
                        color={rarity.color}
                      />
                      <Text
                        style={[
                          styles.unlockBannerText,
                          { color: rarity.color },
                        ]}
                      >
                        Badge unlocked successfully
                      </Text>
                    </View>
                  ) : null}

                  <View style={styles.modalStatusBox}>
                    <Text style={styles.modalStatusLabel}>Status</Text>
                    <Text
                      style={[
                        styles.modalStatusValue,
                        selectedBadge.unlocked
                          ? styles.unlockedStatus
                          : styles.lockedStatus,
                      ]}
                    >
                      {selectedBadge.unlocked ? "Unlocked" : "Locked"}
                    </Text>
                  </View>

                  {!selectedBadge.unlocked ? (
                    <View style={styles.modalProgressWrap}>
                      <View style={styles.lockedProgressHeader}>
                        <Text style={styles.lockedProgressLabel}>Progress</Text>
                        <Text style={styles.lockedProgressCount}>
                          {selectedBadge.progress.current} /{" "}
                          {selectedBadge.progress.target}
                        </Text>
                      </View>

                      <View style={styles.lockedProgressBg}>
                        <View
                          style={[
                            styles.lockedProgressFill,
                            { width: `${Math.min(percent, 100)}%` },
                          ]}
                        />
                      </View>
                    </View>
                  ) : null}
                </>
              );
            })() : null}
          </Pressable>
        </Pressable>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  summaryCard: {
    backgroundColor: colors.primary,
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 18,
    elevation: 6,
  },
  summaryTitle: {
    color: colors.white,
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 6,
  },
  summaryValue: {
    color: colors.white,
    fontSize: 26,
    fontWeight: "800",
    marginBottom: 10,
  },
  progressBg: {
    height: 10,
    borderRadius: 99,
    backgroundColor: "rgba(255,255,255,0.22)",
    overflow: "hidden",
    marginBottom: 12,
  },
  progressFill: {
    height: "100%",
    backgroundColor: colors.white,
  },
  summaryStatsRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 10,
  },
  summaryMiniCard: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.14)",
    borderRadius: 16,
    padding: 14,
  },
  summaryMiniLabel: {
    color: "#DFF7EF",
    fontSize: 13,
    marginBottom: 6,
  },
  summaryMiniValue: {
    color: colors.white,
    fontWeight: "800",
    fontSize: 18,
  },
  summaryText: {
    color: "#DFF7EF",
    fontSize: 14,
    lineHeight: 22,
  },
  filtersRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 14,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: colors.surfaceSoft,
    borderWidth: 1,
    borderColor: colors.border,
  },
  activeFilterChip: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterText: {
    fontSize: 13,
    fontWeight: "800",
    color: colors.textSecondary,
  },
  activeFilterText: {
    color: colors.white,
  },
  listContent: {
    paddingBottom: 24,
  },
  card: {
    borderRadius: 22,
    padding: 16,
    borderWidth: 1.5,
    marginBottom: 12,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
  },
  lockedCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    opacity: 0.96,
  },
  cardLeft: {
    flexDirection: "row",
    alignItems: "flex-start",
    flex: 1,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
    borderWidth: 1,
  },
  lockedIconWrap: {
    backgroundColor: colors.surfaceSoft,
    borderColor: colors.border,
  },
  textWrap: {
    flex: 1,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 4,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: colors.text,
    flex: 1,
  },
  cardDescription: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: 8,
  },
  lockedText: {
    color: colors.textSecondary,
  },
  rarityBadge: {
    alignSelf: "flex-start",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
    marginBottom: 10,
  },
  lockedBadge: {
    backgroundColor: colors.surfaceSoft,
    borderColor: colors.border,
  },
  rarityText: {
    fontSize: 11,
    fontWeight: "800",
  },
  checkWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  lockedProgressWrap: {
    marginTop: 2,
  },
  lockedProgressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  lockedProgressLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.textSecondary,
  },
  lockedProgressCount: {
    fontSize: 12,
    fontWeight: "800",
    color: colors.text,
  },
  lockedProgressBg: {
    height: 8,
    borderRadius: 99,
    backgroundColor: "#E5E7EB",
    overflow: "hidden",
  },
  lockedProgressFill: {
    height: "100%",
    backgroundColor: colors.primary,
  },
  emptyCard: {
    backgroundColor: colors.surface,
    borderRadius: 22,
    padding: 24,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
  },
  emptyIcon: {
    marginBottom: 10,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: colors.text,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: "center",
    lineHeight: 22,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.35)",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalUnlockedCard: {
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 6,
  },
  modalTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.text,
  },
  modalHeroWrap: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
    minHeight: 110,
  },
  glowLayerLarge: {
    position: "absolute",
    width: 116,
    height: 116,
    borderRadius: 58,
    opacity: 0.35,
  },
  glowLayerMedium: {
    position: "absolute",
    width: 94,
    height: 94,
    borderRadius: 47,
    opacity: 0.55,
  },
  modalIconWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    alignSelf: "center",
    zIndex: 2,
  },
  modalLockedIconWrap: {
    backgroundColor: colors.surfaceSoft,
    borderColor: colors.border,
  },
  modalBadgeTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: colors.text,
    textAlign: "center",
    marginBottom: 8,
  },
  modalDescription: {
    fontSize: 14,
    lineHeight: 22,
    color: colors.textSecondary,
    textAlign: "center",
    marginBottom: 12,
  },
  modalRarityBadge: {
    alignSelf: "center",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    marginBottom: 14,
  },
  modalRarityText: {
    fontSize: 12,
    fontWeight: "800",
  },
  unlockBanner: {
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.surfaceSoft,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    marginBottom: 14,
  },
  unlockBannerText: {
    fontSize: 12,
    fontWeight: "800",
  },
  modalStatusBox: {
    backgroundColor: colors.surfaceSoft,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
  },
  modalStatusLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: "700",
    marginBottom: 4,
  },
  modalStatusValue: {
    fontSize: 15,
    fontWeight: "800",
  },
  unlockedStatus: {
    color: colors.success,
  },
  lockedStatus: {
    color: colors.danger,
  },
  modalProgressWrap: {
    marginTop: 2,
  },
});