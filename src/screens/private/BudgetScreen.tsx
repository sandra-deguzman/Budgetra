import React, { useMemo, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Button, SegmentedButtons, TextInput } from "react-native-paper";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import ScreenContainer from "../../components/common/ScreenContainer";
import CategorySelector from "../../components/forms/CategorySelector";
import { colors } from "../../constants/colors";
import { categoryMeta, getCategoryMeta } from "../../constants/categoryMeta";
import { useBudget } from "../../hooks/useBudget";
import { BudgetCycle } from "../../types/budget";
import { TransactionCategory } from "../../types/transaction";
import { formatCurrency } from "../../utils/formatCurrency";

export default function BudgetScreen() {
  const {
    categoryBudgets,
    saveBudgetForCategory,
    removeBudgetById,
    getSpentForCategory,
  } = useBudget();

  const [category, setCategory] = useState<TransactionCategory>("");
  const [customCategory, setCustomCategory] = useState("");
  const [amount, setAmount] = useState("");
  const [cycle, setCycle] = useState<BudgetCycle>("monthly");
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const finalCategory = useMemo(() => {
    if (category !== "Other") return category.trim();
    return customCategory.trim();
  }, [category, customCategory]);

  const sortedBudgets = useMemo(() => {
    return [...categoryBudgets].sort((a, b) =>
      a.category.localeCompare(b.category)
    );
  }, [categoryBudgets]);

  const resetForm = () => {
    setCategory("");
    setCustomCategory("");
    setAmount("");
    setCycle("monthly");
    setEditingId(null);
  };

  const handleSaveBudget = async () => {
    const parsed = Number(amount);

    if (!category.trim()) {
      Alert.alert("Missing Category", "Please select a category.");
      return;
    }

    if (category === "Other" && !customCategory.trim()) {
      Alert.alert("Missing Category", "Please enter a custom category name.");
      return;
    }

    if (!amount.trim() || Number.isNaN(parsed) || parsed <= 0) {
      Alert.alert("Invalid Budget", "Please enter a valid budget amount.");
      return;
    }

    try {
      setSaving(true);
      await saveBudgetForCategory(finalCategory, parsed, cycle);
      Alert.alert(
        "Success",
        editingId ? `Budget updated for ${finalCategory}.` : `Budget saved for ${finalCategory}.`
      );
      resetForm();
    } catch (error: any) {
      Alert.alert("Error", error?.message || "Failed to save budget.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (budgetId: string) => {
    const budget = categoryBudgets.find((item) => item.id === budgetId);
    if (!budget) return;

    const isBuiltIn = categoryMeta.some((item) => item.label === budget.category);

    setEditingId(budget.id);
    setCategory(isBuiltIn ? budget.category : "Other");
    setCustomCategory(isBuiltIn ? "" : budget.category);
    setAmount(String(budget.amount));
    setCycle(budget.cycle);
  };

  const handleDelete = (budgetId: string, categoryName: string) => {
    Alert.alert(
      "Delete Budget",
      `Are you sure you want to delete the budget for ${categoryName}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await removeBudgetById(budgetId);
              if (editingId === budgetId) {
                resetForm();
              }
              Alert.alert("Deleted", `Budget for ${categoryName} was deleted.`);
            } catch (error: any) {
              Alert.alert("Error", error?.message || "Failed to delete budget.");
            }
          },
        },
      ]
    );
  };

  return (
    <ScreenContainer>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>
            {editingId ? "Edit Category Budget" : "Set Category Budget"}
          </Text>

          <CategorySelector value={category} onChange={setCategory} />

          {category === "Other" && (
            <TextInput
              label="Custom Category"
              mode="outlined"
              value={customCategory}
              onChangeText={setCustomCategory}
              style={styles.input}
              outlineStyle={styles.outline}
              left={<TextInput.Icon icon="shape-outline" />}
            />
          )}

          <TextInput
            label={`Budget Amount${finalCategory ? ` for ${finalCategory}` : ""}`}
            mode="outlined"
            keyboardType="numeric"
            value={amount}
            onChangeText={setAmount}
            style={styles.input}
            outlineStyle={styles.outline}
            left={<TextInput.Icon icon="wallet-outline" />}
          />

          <SegmentedButtons
            value={cycle}
            onValueChange={(value) => setCycle(value as BudgetCycle)}
            buttons={[
              { value: "weekly", label: "Weekly" },
              { value: "monthly", label: "Monthly" },
            ]}
            style={styles.segment}
          />

          <Button
            mode="contained"
            buttonColor={colors.primary}
            onPress={handleSaveBudget}
            loading={saving}
            disabled={saving}
            style={styles.button}
            contentStyle={styles.buttonContent}
          >
            {editingId ? "Update Budget" : "Save Budget"}
          </Button>

          {editingId ? (
            <Button
              mode="text"
              textColor={colors.textSecondary}
              onPress={resetForm}
            >
              Cancel Editing
            </Button>
          ) : null}
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Category Budget List</Text>

          {sortedBudgets.length === 0 ? (
            <Text style={styles.infoText}>
              No budgets saved yet. Add a budget above to get started.
            </Text>
          ) : (
            sortedBudgets.map((item) => {
              const meta = getCategoryMeta(
                categoryMeta.some((c) => c.label === item.category)
                  ? item.category
                  : "Other"
              );

              const spent = getSpentForCategory(item.category, item.cycle);
              const remaining = Math.max(item.amount - spent, 0);
              const isOver = spent > item.amount;

              return (
                <View key={item.id} style={styles.budgetItem}>
                  <View style={styles.budgetTopRow}>
                    <View style={styles.budgetLeft}>
                      <View
                        style={[
                          styles.budgetIconWrap,
                          { backgroundColor: meta.background },
                        ]}
                      >
                        <MaterialCommunityIcons
                          name={meta.icon as any}
                          size={18}
                          color={meta.color}
                        />
                      </View>

                      <View>
                        <Text style={styles.budgetCategory}>{item.category}</Text>
                        <Text style={styles.budgetCycle}>
                          {item.cycle === "weekly" ? "Weekly Budget" : "Monthly Budget"}
                        </Text>
                      </View>
                    </View>

                    <View
                      style={[
                        styles.cycleBadge,
                        {
                          backgroundColor:
                            item.cycle === "weekly" ? "#EFF6FF" : "#F0FDF4",
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.cycleBadgeText,
                          {
                            color:
                              item.cycle === "weekly" ? "#2563EB" : "#16A34A",
                          },
                        ]}
                      >
                        {item.cycle}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.budgetStats}>
                    <View style={styles.budgetStatBox}>
                      <Text style={styles.statLabel}>Budget</Text>
                      <Text style={styles.statValue}>
                        {formatCurrency(item.amount)}
                      </Text>
                    </View>

                    <View style={styles.budgetStatBox}>
                      <Text style={styles.statLabel}>Spent</Text>
                      <Text style={styles.statValue}>
                        {formatCurrency(spent)}
                      </Text>
                    </View>

                    <View style={styles.budgetStatBox}>
                      <Text style={styles.statLabel}>Remaining</Text>
                      <Text
                        style={[
                          styles.statValue,
                          isOver && { color: colors.danger },
                        ]}
                      >
                        {formatCurrency(remaining)}
                      </Text>
                    </View>
                  </View>

                  {isOver ? (
                    <Text style={styles.overText}>
                      This category is over budget.
                    </Text>
                  ) : (
                    <Text style={styles.goodText}>
                      This category is within budget.
                    </Text>
                  )}

                  <View style={styles.actionsRow}>
                    <Button
                      mode="outlined"
                      textColor={colors.primary}
                      style={styles.actionButton}
                      onPress={() => handleEdit(item.id)}
                    >
                      Edit
                    </Button>

                    <Button
                      mode="outlined"
                      textColor={colors.danger}
                      style={styles.actionButton}
                      onPress={() => handleDelete(item.id, item.category)}
                    >
                      Delete
                    </Button>
                  </View>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 24,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: 20,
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
    fontSize: 16,
    fontWeight: "800",
    color: colors.text,
    marginBottom: 12,
  },
  input: {
    marginBottom: 14,
    backgroundColor: colors.surface,
  },
  outline: {
    borderRadius: 16,
    borderColor: colors.border,
  },
  segment: {
    marginBottom: 18,
  },
  button: {
    borderRadius: 16,
    marginTop: 8,
  },
  buttonContent: {
    height: 52,
  },
  infoText: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  budgetItem: {
    backgroundColor: colors.surfaceSoft,
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
  },
  budgetTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  budgetLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 12,
  },
  budgetIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  budgetCategory: {
    fontSize: 15,
    fontWeight: "800",
    color: colors.text,
  },
  budgetCycle: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 3,
  },
  cycleBadge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  cycleBadgeText: {
    fontSize: 11,
    fontWeight: "800",
    textTransform: "capitalize",
  },
  budgetStats: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
    marginBottom: 12,
  },
  budgetStatBox: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 12,
  },
  statLabel: {
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: "700",
    marginBottom: 4,
  },
  statValue: {
    fontSize: 13,
    fontWeight: "800",
    color: colors.text,
  },
  overText: {
    fontSize: 12,
    color: colors.danger,
    fontWeight: "700",
    marginBottom: 12,
  },
  goodText: {
    fontSize: 12,
    color: colors.success,
    fontWeight: "700",
    marginBottom: 12,
  },
  actionsRow: {
    flexDirection: "row",
    gap: 10,
  },
  actionButton: {
    flex: 1,
    borderRadius: 12,
  },
});