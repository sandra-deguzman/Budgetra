import React from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { Button } from "react-native-paper";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import ScreenContainer from "../../components/common/ScreenContainer";
import { colors } from "../../constants/colors";
import { getCategoryMeta } from "../../constants/categoryMeta";
import { useBudget } from "../../hooks/useBudget";
import { formatCurrency } from "../../utils/formatCurrency";
import { formatDate } from "../../utils/formatDate";
import { RootStackParamList } from "../../navigation/RootStack";

type Props = NativeStackScreenProps<RootStackParamList, "TransactionDetails">;

export default function TransactionDetailsScreen({ route, navigation }: Props) {
  const { id } = route.params;
  const { getTransactionById, deleteTransaction } = useBudget();

  const transaction = getTransactionById(id);

  if (!transaction) {
    return (
      <ScreenContainer>
        <View style={styles.emptyCard}>
          <MaterialCommunityIcons
            name="file-alert-outline"
            size={34}
            color={colors.textSecondary}
            style={styles.emptyIcon}
          />
          <Text style={styles.emptyTitle}>Transaction not found</Text>
          <Text style={styles.emptyText}>
            The selected record could not be found.
          </Text>
        </View>
      </ScreenContainer>
    );
  }

  const meta = getCategoryMeta(transaction.category);

  const handleDelete = () => {
    Alert.alert(
      "Delete Transaction",
      "Are you sure you want to delete this transaction?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            await deleteTransaction(id);
            navigation.goBack();
          },
        },
      ]
    );
  };

  return (
    <ScreenContainer>
      <View style={styles.heroCard}>
        <View style={[styles.iconWrap, { backgroundColor: meta.background }]}>
          <MaterialCommunityIcons
            name={meta.icon as any}
            size={24}
            color={meta.color}
          />
        </View>

        <View style={[styles.categoryBadge, { backgroundColor: meta.background }]}>
          <Text style={[styles.categoryBadgeText, { color: meta.color }]}>
            {transaction.category}
          </Text>
        </View>

        <Text
          style={[
            styles.heroAmount,
            transaction.type === "income" ? styles.income : styles.expense,
          ]}
        >
          {transaction.type === "income" ? "+ " : "- "}
          {formatCurrency(transaction.amount)}
        </Text>
      </View>

      <View style={styles.card}>
        <View style={styles.detailRow}>
          <Text style={styles.label}>Title</Text>
          <Text style={styles.value}>{transaction.title}</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.detailRow}>
          <Text style={styles.label}>Type</Text>
          <Text style={styles.value}>{transaction.type}</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.detailRow}>
          <Text style={styles.label}>Category</Text>
          <View style={[styles.inlineBadge, { backgroundColor: meta.background }]}>
            <Text style={[styles.inlineBadgeText, { color: meta.color }]}>
              {transaction.category}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.detailRow}>
          <Text style={styles.label}>Amount</Text>
          <Text style={styles.value}>{formatCurrency(transaction.amount)}</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.detailRow}>
          <Text style={styles.label}>Date</Text>
          <Text style={styles.value}>{formatDate(transaction.date)}</Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.noteBlock}>
          <Text style={styles.label}>Note</Text>
          <Text style={styles.noteValue}>
            {transaction.note?.trim() ? transaction.note : "No note provided."}
          </Text>
        </View>
      </View>

      <Button
        mode="contained"
        buttonColor={colors.primary}
        style={styles.button}
        contentStyle={styles.buttonContent}
        onPress={() => navigation.navigate("EditTransaction", { id })}
      >
        Edit Transaction
      </Button>

      <Button
        mode="contained"
        buttonColor={colors.danger}
        style={styles.button}
        contentStyle={styles.buttonContent}
        onPress={handleDelete}
      >
        Delete Transaction
      </Button>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: 22,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 16,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.05,
    shadowRadius: 14,
    elevation: 3,
  },
  iconWrap: {
    width: 62,
    height: 62,
    borderRadius: 31,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  categoryBadge: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginBottom: 12,
  },
  categoryBadgeText: {
    fontSize: 12,
    fontWeight: "800",
  },
  heroAmount: {
    fontSize: 24,
    fontWeight: "800",
  },
  income: {
    color: colors.success,
  },
  expense: {
    color: colors.danger,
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
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.textSecondary,
  },
  value: {
    flex: 1,
    textAlign: "right",
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
    textTransform: "capitalize",
  },
  inlineBadge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  inlineBadgeText: {
    fontSize: 12,
    fontWeight: "800",
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 14,
  },
  noteBlock: {
    gap: 8,
  },
  noteValue: {
    fontSize: 14,
    lineHeight: 22,
    color: colors.text,
  },
  button: {
    borderRadius: 16,
    marginBottom: 12,
  },
  buttonContent: {
    height: 52,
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