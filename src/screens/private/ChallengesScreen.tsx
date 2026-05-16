import React, { useEffect, useMemo, useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Button } from "react-native-paper";
import ScreenContainer from "../../components/common/ScreenContainer";
import { colors } from "../../constants/colors";
import { useBudget } from "../../hooks/useBudget";
import {
  claimChallengeReward,
  fetchClaimedChallenges,
} from "../../services/firestore/challengeService";
import { createUserNotification } from "../../services/firestore/notificationService";
import { addUserRewards } from "../../services/firestore/rewardService";
import { useAuth } from "../../hooks/useAuth";

type ChallengeReward = {
  xp: number;
  coins: number;
};

type ChallengeItem = {
  id: string;
  title: string;
  description: string;
  progress: number;
  total: number;
  icon: string;
  color: string;
  rewardLabel: string;
  reward: ChallengeReward;
};

export default function ChallengesScreen() {
  const { user } = useAuth();
  const { transactions, badges, xp, coins, currentStreak } = useBudget();
  const [claimedMap, setClaimedMap] = useState<Record<string, boolean>>({});
  const [claimingId, setClaimingId] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    const loadClaims = async () => {
      if (!user) return;

      try {
        const claimed = await fetchClaimedChallenges(user.uid);
        setClaimedMap(claimed);
      } catch (error) {
        console.log("Failed to fetch claimed challenges:", error);
      }
    };

    loadClaims();
  }, [user]);

  const allChallenges: ChallengeItem[] = useMemo(
    () => [
      {
        id: "weekly_5_logs",
        title: "Log 5 transactions this week",
        description: "Stay consistent by recording your daily spending.",
        progress: Math.min(transactions.length, 5),
        total: 5,
        icon: "clipboard-text-outline",
        color: colors.primary,
        rewardLabel: "+20 XP",
        reward: { xp: 20, coins: 0 },
      },
      {
        id: "unlock_2_badges",
        title: "Unlock 2 badges",
        description: "Complete more goals to unlock achievements.",
        progress: Math.min(badges.length, 2),
        total: 2,
        icon: "trophy-outline",
        color: colors.gold,
        rewardLabel: "+10 Coins",
        reward: { xp: 0, coins: 10 },
      },
      {
        id: "earn_100_xp",
        title: "Earn 100 XP",
        description: "Keep using Budgetra and grow your progress.",
        progress: Math.min(xp, 100),
        total: 100,
        icon: "star-four-points-outline",
        color: colors.info,
        rewardLabel: "+15 Coins",
        reward: { xp: 0, coins: 15 },
      },
      {
        id: "collect_50_coins",
        title: "Collect 50 coins",
        description: "Collect more coins through consistent activity.",
        progress: Math.min(coins, 50),
        total: 50,
        icon: "cash-multiple",
        color: colors.success,
        rewardLabel: "+30 XP",
        reward: { xp: 30, coins: 0 },
      },
      {
        id: "streak_3_days",
        title: "Reach a 3-day streak",
        description: "Keep logging daily to build a strong habit.",
        progress: Math.min(currentStreak, 3),
        total: 3,
        icon: "fire",
        color: colors.warning,
        rewardLabel: "+15 XP",
        reward: { xp: 15, coins: 0 },
      },
    ],
    [transactions.length, badges.length, xp, coins, currentStreak]
  );

  const getStatus = (challenge: ChallengeItem) => {
    const completed = challenge.progress >= challenge.total;
    const claimed = !!claimedMap[challenge.id];

    if (claimed) return "claimed";
    if (completed) return "completed";
    return "active";
  };

  const visibleChallenges = useMemo(() => {
    return allChallenges.filter((challenge) => !claimedMap[challenge.id]);
  }, [allChallenges, claimedMap]);

  const activeCount = visibleChallenges.filter(
    (challenge) => getStatus(challenge) === "active"
  ).length;

  const completedCount = visibleChallenges.filter(
    (challenge) => getStatus(challenge) === "completed"
  ).length;

  const handleClaim = async (challenge: ChallengeItem) => {
    if (!user) return;

    try {
      setClaimingId(challenge.id);

      await claimChallengeReward(user.uid, challenge.id);

      const updatedRewards = await addUserRewards(
        user.uid,
        challenge.reward.xp,
        challenge.reward.coins
      );

      await createUserNotification(user.uid, {
        title: "Challenge Reward Claimed",
        message: `You claimed ${challenge.rewardLabel} from "${challenge.title}".`,
        type: "challenge",
      });

      setClaimedMap((prev) => ({
        ...prev,
        [challenge.id]: true,
      }));

      setSuccessMessage(
        `Reward claimed! You received ${challenge.rewardLabel}. XP: ${updatedRewards.xp} • Coins: ${updatedRewards.coins}`
      );

      setTimeout(() => {
        setSuccessMessage("");
      }, 3000);
    } catch (error: any) {
      Alert.alert("Error", error?.message || "Failed to claim reward.");
    } finally {
      setClaimingId(null);
    }
  };

  return (
    <ScreenContainer style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Challenges</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {successMessage ? (
          <View style={styles.successBanner}>
            <MaterialCommunityIcons
              name="check-circle"
              size={20}
              color={colors.success}
            />
            <Text style={styles.successText}>{successMessage}</Text>
          </View>
        ) : null}

        <View style={styles.summaryCard}>
          <View style={styles.summaryIconWrap}>
            <MaterialCommunityIcons
              name="target"
              size={28}
              color={colors.white}
            />
          </View>

          <Text style={styles.summaryTitle}>Challenge Summary</Text>
          <Text style={styles.summaryValue}>
            {visibleChallenges.length} Active Challenges
          </Text>

          <View style={styles.summaryStatsRow}>
            <View style={styles.summaryMiniCard}>
              <Text style={styles.summaryMiniLabel}>In Progress</Text>
              <Text style={styles.summaryMiniValue}>{activeCount}</Text>
            </View>

            <View style={styles.summaryMiniCard}>
              <Text style={styles.summaryMiniLabel}>Ready to Claim</Text>
              <Text style={styles.summaryMiniValue}>{completedCount}</Text>
            </View>
          </View>

          <Text style={styles.summaryText}>
            Claimed challenges are automatically removed from this screen.
          </Text>
        </View>

        {visibleChallenges.length === 0 ? (
          <View style={styles.emptyCard}>
            <MaterialCommunityIcons
              name="check-decagram-outline"
              size={36}
              color={colors.success}
              style={styles.emptyIcon}
            />
            <Text style={styles.emptyTitle}>No active challenges</Text>
            <Text style={styles.emptyText}>
              You already claimed all available challenge rewards. New progress
              will appear here as you continue using Budgetra.
            </Text>
          </View>
        ) : (
          visibleChallenges.map((challenge) => {
            const percent = (challenge.progress / challenge.total) * 100;
            const status = getStatus(challenge);

            return (
              <View key={challenge.id} style={styles.card}>
                <View style={styles.cardTopRow}>
                  <View
                    style={[
                      styles.iconWrap,
                      { backgroundColor: `${challenge.color}18` },
                    ]}
                  >
                    <MaterialCommunityIcons
                      name={challenge.icon as any}
                      size={22}
                      color={challenge.color}
                    />
                  </View>

                  <View style={styles.rewardBadge}>
                    <Text style={styles.rewardText}>{challenge.rewardLabel}</Text>
                  </View>
                </View>

                <Text style={styles.cardTitle}>{challenge.title}</Text>
                <Text style={styles.cardDescription}>{challenge.description}</Text>

                <View style={styles.progressHeader}>
                  <Text style={styles.progressLabel}>Progress</Text>
                  <Text style={styles.progressCount}>
                    {challenge.progress} / {challenge.total}
                  </Text>
                </View>

                <View style={styles.progressBg}>
                  <View
                    style={[styles.progressFill, { width: `${percent}%` }]}
                  />
                </View>

                <View style={styles.statusWrap}>
                  {status === "active" ? (
                    <View style={styles.activeState}>
                      <MaterialCommunityIcons
                        name="clock-outline"
                        size={18}
                        color={colors.textSecondary}
                      />
                      <Text style={styles.activeText}>In Progress</Text>
                    </View>
                  ) : (
                    <Button
                      mode="contained"
                      buttonColor={colors.primary}
                      onPress={() => handleClaim(challenge)}
                      loading={claimingId === challenge.id}
                      disabled={claimingId === challenge.id}
                      style={styles.claimButton}
                      contentStyle={styles.claimButtonContent}
                    >
                      Claim Reward
                    </Button>
                  )}
                </View>
              </View>
            );
          })
        )}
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
  successBanner: {
    backgroundColor: "#F0FDF4",
    borderWidth: 1,
    borderColor: "#86EFAC",
    borderRadius: 16,
    padding: 14,
    marginBottom: 16,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  successText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 20,
    color: colors.success,
    fontWeight: "700",
  },
  summaryCard: {
    backgroundColor: colors.primary,
    borderRadius: 24,
    padding: 22,
    marginBottom: 16,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
  },
  summaryIconWrap: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  summaryTitle: {
    color: colors.white,
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 8,
  },
  summaryValue: {
    color: colors.white,
    fontSize: 24,
    fontWeight: "800",
    marginBottom: 12,
  },
  summaryStatsRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 12,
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
    fontSize: 13,
    lineHeight: 20,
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
  cardTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  iconWrap: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
  },
  rewardBadge: {
    backgroundColor: colors.surfaceSoft,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  rewardText: {
    fontSize: 12,
    fontWeight: "800",
    color: colors.primary,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.text,
    marginBottom: 6,
  },
  cardDescription: {
    fontSize: 13,
    lineHeight: 20,
    color: colors.textSecondary,
    marginBottom: 14,
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: "700",
  },
  progressCount: {
    fontSize: 13,
    color: colors.text,
    fontWeight: "800",
  },
  progressBg: {
    height: 10,
    borderRadius: 99,
    backgroundColor: "#E6EEF5",
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: colors.primary,
  },
  statusWrap: {
    marginTop: 14,
  },
  activeState: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  activeText: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.textSecondary,
  },
  claimButton: {
    borderRadius: 14,
  },
  claimButtonContent: {
    height: 44,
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
});