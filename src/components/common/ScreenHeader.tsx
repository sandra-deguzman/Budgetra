import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../../constants/colors";

type Props = {
  title?: string;
  subtitle?: string;
  leftContent?: React.ReactNode;
  rightIconName?: keyof typeof MaterialCommunityIcons.glyphMap;
  onRightPress?: () => void;
  rightBadgeCount?: number;
  rightContent?: React.ReactNode;
  style?: any;
};

export default function ScreenHeader({
  title,
  subtitle,
  leftContent,
  rightIconName,
  onRightPress,
  rightBadgeCount = 0,
  rightContent,
  style,
}: Props) {
  return (
    <View style={[styles.header, style]}>
      <View style={styles.leftWrap}>
        {leftContent ? (
          leftContent
        ) : (
          <View>
            {!!title && <Text style={styles.title}>{title}</Text>}
            {!!subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
          </View>
        )}
      </View>

      {rightContent ? (
        rightContent
      ) : rightIconName ? (
        <Pressable style={styles.iconButton} onPress={onRightPress}>
          <MaterialCommunityIcons
            name={rightIconName}
            size={22}
            color={colors.text}
          />
          {rightBadgeCount > 0 ? (
            <View style={styles.badgeCount}>
              <Text style={styles.badgeCountText}>{rightBadgeCount}</Text>
            </View>
          ) : null}
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    minHeight: 58,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.background,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  leftWrap: {
    flex: 1,
    marginRight: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: "800",
    color: colors.text,
  },
  subtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
    marginTop: 2,
  },
  iconButton: {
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
});