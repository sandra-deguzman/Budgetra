import React, { useMemo } from "react";
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Button } from "react-native-paper";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import ScreenContainer from "../../components/common/ScreenContainer";
import { colors } from "../../constants/colors";
import { useNotifications } from "../../hooks/useNotifications";
import { AppNotification } from "../../services/firestore/notificationService";
import { RootStackParamList } from "../../navigation/RootStack";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

type NotificationRow =
  | { kind: "section"; id: string; title: string }
  | { kind: "item"; id: string; notification: AppNotification };

function getRelativeTime(value: string) {
  const now = new Date().getTime();
  const date = new Date(value).getTime();
  const diffMs = Math.max(0, now - date);

  const minute = 60 * 1000;
  const hour = 60 * minute;
  const day = 24 * hour;

  if (diffMs < minute) return "Just now";
  if (diffMs < hour) {
    const minutes = Math.floor(diffMs / minute);
    return `${minutes} minute${minutes > 1 ? "s" : ""} ago`;
  }
  if (diffMs < day) {
    const hours = Math.floor(diffMs / hour);
    return `${hours} hour${hours > 1 ? "s" : ""} ago`;
  }
  if (diffMs < day * 2) return "Yesterday";

  const days = Math.floor(diffMs / day);
  return `${days} days ago`;
}

function getNotificationAppearance(type: AppNotification["type"]) {
  if (type === "reward") {
    return {
      icon: "star-four-points-outline",
      color: "#D97706",
      background: "#FFF7ED",
      label: "Reward",
    };
  }

  if (type === "badge") {
    return {
      icon: "trophy-outline",
      color: "#7C3AED",
      background: "#F5F3FF",
      label: "Badge",
    };
  }

  if (type === "budget") {
    return {
      icon: "wallet-outline",
      color: "#2563EB",
      background: "#EFF6FF",
      label: "Budget",
    };
  }

  if (type === "warning") {
    return {
      icon: "alert-outline",
      color: "#DC2626",
      background: "#FEF2F2",
      label: "Warning",
    };
  }

  return {
    icon: "target",
    color: "#16A34A",
    background: "#F0FDF4",
    label: "Challenge",
  };
}

export default function NotificationsScreen() {
  const navigation = useNavigation<NavigationProp>();
  const {
    notifications,
    loading,
    refreshNotifications,
    readNotification,
    readAllNotifications,
    removeNotification,
    unreadCount,
  } = useNotifications();

  const unreadNotifications = useMemo(
    () => notifications.filter((item) => !item.isRead),
    [notifications]
  );

  const earlierNotifications = useMemo(
    () => notifications.filter((item) => item.isRead),
    [notifications]
  );

  const rows = useMemo<NotificationRow[]>(() => {
    const data: NotificationRow[] = [];

    if (unreadNotifications.length > 0) {
      data.push({
        kind: "section",
        id: "section-unread",
        title: "Unread",
      });

      unreadNotifications.forEach((item) => {
        data.push({
          kind: "item",
          id: item.id,
          notification: item,
        });
      });
    }

    if (earlierNotifications.length > 0) {
      data.push({
        kind: "section",
        id: "section-earlier",
        title: "Earlier",
      });

      earlierNotifications.forEach((item) => {
        data.push({
          kind: "item",
          id: item.id,
          notification: item,
        });
      });
    }

    return data;
  }, [unreadNotifications, earlierNotifications]);

  const openRelatedScreen = async (notification: AppNotification) => {
    if (!notification.isRead) {
      await readNotification(notification.id);
    }

    if (notification.type === "badge") {
      navigation.navigate("Badges");
      return;
    }

    if (notification.type === "budget" || notification.type === "warning") {
      navigation.navigate("BudgetManager");
      return;
    }

    if (notification.type === "challenge") {
      navigation.navigate("MainTabs");
      return;
    }
  };

  return (
    <ScreenContainer>
      <View style={styles.topActions}>
        <View>
          <Text style={styles.topTitle}>Notifications</Text>
          <Text style={styles.topSubtitle}>
            {unreadCount > 0
              ? `${unreadCount} unread notification${unreadCount > 1 ? "s" : ""}`
              : "All caught up"}
          </Text>
        </View>

        {unreadCount > 0 ? (
          <Button
            mode="text"
            textColor={colors.primary}
            onPress={readAllNotifications}
          >
            Mark all as read
          </Button>
        ) : null}
      </View>

      <FlatList
        data={rows}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={refreshNotifications}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyCard}>
            <MaterialCommunityIcons
              name="bell-outline"
              size={38}
              color={colors.textSecondary}
              style={styles.emptyIcon}
            />
            <Text style={styles.emptyTitle}>No notifications yet</Text>
            <Text style={styles.emptyText}>
              Rewards, badges, and budget updates will appear here as you use
              Budgetra.
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          if (item.kind === "section") {
            return <Text style={styles.sectionTitle}>{item.title}</Text>;
          }

          const notification = item.notification;
          const appearance = getNotificationAppearance(notification.type);

          return (
            <View
              style={[
                styles.card,
                !notification.isRead && styles.unreadCard,
              ]}
            >
              <View style={styles.cardTop}>
                <View style={styles.cardLeft}>
                  <View
                    style={[
                      styles.iconWrap,
                      { backgroundColor: appearance.background },
                    ]}
                  >
                    <MaterialCommunityIcons
                      name={appearance.icon as any}
                      size={20}
                      color={appearance.color}
                    />
                  </View>

                  <View style={styles.textWrap}>
                    <View style={styles.titleRow}>
                      <Text style={styles.cardTitle}>{notification.title}</Text>
                      {!notification.isRead ? <View style={styles.unreadDot} /> : null}
                    </View>

                    <Text style={styles.cardMessage}>{notification.message}</Text>

                    <View style={styles.metaRow}>
                      <View
                        style={[
                          styles.typeBadge,
                          { backgroundColor: appearance.background },
                        ]}
                      >
                        <Text
                          style={[
                            styles.typeText,
                            { color: appearance.color },
                          ]}
                        >
                          {appearance.label}
                        </Text>
                      </View>

                      <Text style={styles.timeText}>
                        {getRelativeTime(notification.createdAt)}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>

              <View style={styles.actionsRow}>
                {!notification.isRead ? (
                  <Button
                    mode="outlined"
                    textColor={colors.primary}
                    style={styles.actionButton}
                    onPress={() => readNotification(notification.id)}
                  >
                    Mark as read
                  </Button>
                ) : null}

                {(notification.type === "badge" ||
                  notification.type === "budget" ||
                  notification.type === "warning" ||
                  notification.type === "challenge") ? (
                  <Button
                    mode="outlined"
                    textColor={colors.text}
                    style={styles.actionButton}
                    onPress={() => openRelatedScreen(notification)}
                  >
                    Open
                  </Button>
                ) : null}

                <Button
                  mode="outlined"
                  textColor={colors.danger}
                  style={styles.actionButton}
                  onPress={() => removeNotification(notification.id)}
                >
                  Delete
                </Button>
              </View>
            </View>
          );
        }}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  topActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  topTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: colors.text,
  },
  topSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 4,
  },
  listContent: {
    paddingBottom: 24,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: colors.text,
    marginTop: 6,
    marginBottom: 10,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 12,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
  },
  unreadCard: {
    borderColor: colors.primary,
    backgroundColor: "#F8FFFD",
  },
  cardTop: {
    marginBottom: 12,
  },
  cardLeft: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  textWrap: {
    flex: 1,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
    gap: 8,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: colors.text,
    flexShrink: 1,
  },
  cardMessage: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: 10,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  typeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    alignSelf: "flex-start",
  },
  typeText: {
    fontSize: 11,
    fontWeight: "800",
  },
  timeText: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: "700",
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  actionsRow: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap",
  },
  actionButton: {
    borderRadius: 12,
  },
  emptyCard: {
    backgroundColor: colors.surface,
    borderRadius: 22,
    padding: 24,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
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