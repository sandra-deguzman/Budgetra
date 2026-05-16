import React, { useMemo, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Button, SegmentedButtons, TextInput } from "react-native-paper";
import { useNavigation } from "@react-navigation/native";
import { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import ScreenContainer from "../../components/common/ScreenContainer";
import CategorySelector from "../../components/forms/CategorySelector";
import { colors } from "../../constants/colors";
import { getCategoryMeta } from "../../constants/categoryMeta";
import { useBudget } from "../../hooks/useBudget";
import { TransactionCategory, TransactionType } from "../../types/transaction";
import { validateTransaction } from "../../utils/validators";
import { MainTabParamList } from "../../navigation/MainTabs";
import { RootStackParamList } from "../../navigation/RootStack";
import { CompositeNavigationProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";

type AddTabNavigationProp = BottomTabNavigationProp<MainTabParamList, "Add">;
type RootNavigationProp = NativeStackNavigationProp<RootStackParamList>;

type AddTransactionNavigationProp = CompositeNavigationProp<
  AddTabNavigationProp,
  RootNavigationProp
>;

export default function AddTransactionScreen() {
  const navigation = useNavigation<AddTransactionNavigationProp>();
  const {
    addTransaction,
    getBudgetForCategory,
    getSpentForCategory,
    hasBudgetForCategory,
  } = useBudget();

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState<TransactionType>("expense");
  const [category, setCategory] = useState<TransactionCategory>("");
  const [customCategory, setCustomCategory] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);

  const finalCategory = useMemo(() => {
    if (category !== "Other") {
      return category.trim();
    }
    return customCategory.trim();
  }, [category, customCategory]);

  const categoryMeta = getCategoryMeta(
    category === "Other" ? "Other" : finalCategory || "Other"
  );

  const categoryBudget = finalCategory
    ? getBudgetForCategory(finalCategory)
    : undefined;

  const spent =
    categoryBudget && finalCategory
      ? getSpentForCategory(finalCategory, categoryBudget.cycle)
      : 0;

  const remaining = useMemo(() => {
    if (!categoryBudget) return 0;
    return Math.max(categoryBudget.amount - spent, 0);
  }, [categoryBudget, spent]);

  const budgetUsagePercent = useMemo(() => {
    if (!categoryBudget || categoryBudget.amount <= 0) return 0;
    return (spent / categoryBudget.amount) * 100;
  }, [categoryBudget, spent]);

  const enteredExpenseAmount = Number(amount);
  const projectedSpent =
    type === "expense" && !Number.isNaN(enteredExpenseAmount)
      ? spent + enteredExpenseAmount
      : spent;

  const projectedRemaining = categoryBudget
    ? categoryBudget.amount - projectedSpent
    : 0;

  const projectedPercent = useMemo(() => {
    if (!categoryBudget || categoryBudget.amount <= 0) return 0;
    return (projectedSpent / categoryBudget.amount) * 100;
  }, [categoryBudget, projectedSpent]);

  const budgetStatus = useMemo(() => {
    if (!categoryBudget) return "missing";
    if (projectedPercent > 100) return "over";
    if (projectedPercent >= 80) return "near";
    return "safe";
  }, [categoryBudget, projectedPercent]);

  const openBudgetManager = () => {
    navigation.navigate("BudgetManager");
  };

  const handleSave = async () => {
    const error = validateTransaction(title, amount);

    if (error) {
      Alert.alert("Validation Error", error);
      return;
    }

    if (!category.trim()) {
      Alert.alert("Missing Category", "Please select a category.");
      return;
    }

    if (category === "Other" && !customCategory.trim()) {
      Alert.alert("Missing Category", "Please enter a custom category name.");
      return;
    }

    if (type === "expense" && !hasBudgetForCategory(finalCategory)) {
      Alert.alert(
        "Budget Required",
        `Please set a budget for ${finalCategory} first in Manage Budgets before adding an expense.`,
        [
          { text: "Cancel", style: "cancel" },
          { text: "Open Budget Manager", onPress: openBudgetManager },
        ]
      );
      return;
    }

    if (
      type === "expense" &&
      categoryBudget &&
      !Number.isNaN(enteredExpenseAmount) &&
      projectedSpent > categoryBudget.amount
    ) {
      Alert.alert(
        "Budget Limit Warning",
        `This expense will go over your ${categoryBudget.cycle} budget for ${finalCategory}.`
      );
      return;
    }

    try {
      setLoading(true);

      await addTransaction({
        title: title.trim(),
        amount: Number(amount),
        category: finalCategory,
        type,
        note: note.trim(),
      });

      setTitle("");
      setAmount("");
      setType("expense");
      setCategory("");
      setCustomCategory("");
      setNote("");

      Alert.alert("Success", "Transaction added successfully.");
      navigation.navigate("Transactions");
    } catch (error: any) {
      Alert.alert("Error", error?.message || "Failed to save transaction.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Add Transaction</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Transaction Type</Text>

          <SegmentedButtons
            value={type}
            onValueChange={(value) => setType(value as TransactionType)}
            buttons={[
              { value: "expense", label: "Expense" },
              { value: "income", label: "Income" },
            ]}
            style={styles.segment}
          />

          <Text style={styles.sectionTitle}>Details</Text>

          <TextInput
            label="Title"
            mode="outlined"
            value={title}
            onChangeText={setTitle}
            style={styles.input}
            outlineStyle={styles.outline}
            left={<TextInput.Icon icon="text-box-outline" />}
          />

          <TextInput
            label="Amount"
            mode="outlined"
            keyboardType="numeric"
            value={amount}
            onChangeText={setAmount}
            style={styles.input}
            outlineStyle={styles.outline}
            left={<TextInput.Icon icon="cash" />}
          />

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

          {category ? (
            <View
              style={[
                styles.selectedCategoryCard,
                { backgroundColor: categoryMeta.background },
              ]}
            >
              <View style={styles.selectedCategoryLeft}>
                <MaterialCommunityIcons
                  name={categoryMeta.icon as any}
                  size={20}
                  color={categoryMeta.color}
                />
                <Text
                  style={[
                    styles.selectedCategoryText,
                    { color: categoryMeta.color },
                  ]}
                >
                  Selected: {finalCategory || category}
                </Text>
              </View>
            </View>
          ) : null}

          {type === "expense" && categoryBudget ? (
            <View
              style={[
                styles.statusBox,
                budgetStatus === "safe" && styles.safeBox,
                budgetStatus === "near" && styles.nearBox,
                budgetStatus === "over" && styles.overBox,
              ]}
            >
              <Text style={styles.statusTitle}>
                {budgetStatus === "safe" && "Budget Status: Safe"}
                {budgetStatus === "near" && "Budget Status: Near Limit"}
                {budgetStatus === "over" && "Budget Status: Over Budget"}
              </Text>

              <Text style={styles.statusText}>
                Current spent: ₱{spent.toFixed(2)} / ₱{categoryBudget.amount.toFixed(2)}
              </Text>

              {!Number.isNaN(enteredExpenseAmount) && amount.trim() ? (
                <>
                  <Text style={styles.statusText}>
                    After this expense: ₱{projectedSpent.toFixed(2)} / ₱{categoryBudget.amount.toFixed(2)}
                  </Text>
                  <Text style={styles.statusText}>
                    Remaining after save: ₱{projectedRemaining.toFixed(2)}
                  </Text>
                </>
              ) : (
                <Text style={styles.statusText}>
                  Remaining: ₱{remaining.toFixed(2)}
                </Text>
              )}

              <View style={styles.progressBg}>
                <View
                  style={[
                    styles.progressFill,
                    budgetStatus === "safe" && styles.safeFill,
                    budgetStatus === "near" && styles.nearFill,
                    budgetStatus === "over" && styles.overFill,
                    { width: `${Math.min(projectedPercent, 100)}%` },
                  ]}
                />
              </View>

              <Text style={styles.percentText}>
                {Math.round(
                  amount.trim() ? projectedPercent : budgetUsagePercent
                )}
                % used
              </Text>
            </View>
          ) : null}

          {type === "expense" && category && !categoryBudget ? (
            <View style={styles.noBudgetBox}>
              <Text style={styles.warningText}>
                No budget found for this category. Set a budget first in Manage Budgets.
              </Text>

              <Button
                mode="outlined"
                textColor={colors.primary}
                style={styles.openBudgetButton}
                onPress={openBudgetManager}
              >
                Open Budget Manager
              </Button>
            </View>
          ) : null}

          <TextInput
            label="Note"
            mode="outlined"
            value={note}
            onChangeText={setNote}
            multiline
            numberOfLines={4}
            style={styles.input}
            outlineStyle={styles.outline}
            left={<TextInput.Icon icon="note-text-outline" />}
          />

          <Button
            mode="contained"
            buttonColor={colors.primary}
            onPress={handleSave}
            loading={loading}
            disabled={loading}
            style={styles.button}
            contentStyle={styles.buttonContent}
          >
            Save Transaction
          </Button>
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
  segment: {
    marginBottom: 18,
  },
  input: {
    marginBottom: 14,
    backgroundColor: colors.surface,
  },
  outline: {
    borderRadius: 16,
    borderColor: colors.border,
  },
  selectedCategoryCard: {
    borderRadius: 16,
    padding: 14,
    marginBottom: 14,
  },
  selectedCategoryLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  selectedCategoryText: {
    fontSize: 14,
    fontWeight: "700",
  },
  statusBox: {
    borderRadius: 16,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
  },
  safeBox: {
    backgroundColor: "#F0FDF4",
    borderColor: "#86EFAC",
  },
  nearBox: {
    backgroundColor: "#FFF7ED",
    borderColor: "#FDBA74",
  },
  overBox: {
    backgroundColor: "#FEF2F2",
    borderColor: "#FCA5A5",
  },
  statusTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: colors.text,
    marginBottom: 8,
  },
  statusText: {
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  progressBg: {
    height: 10,
    borderRadius: 99,
    backgroundColor: "#E5E7EB",
    overflow: "hidden",
    marginTop: 8,
    marginBottom: 8,
  },
  progressFill: {
    height: "100%",
  },
  safeFill: {
    backgroundColor: "#16A34A",
  },
  nearFill: {
    backgroundColor: "#F59E0B",
  },
  overFill: {
    backgroundColor: "#DC2626",
  },
  percentText: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.textSecondary,
  },
  noBudgetBox: {
    marginBottom: 14,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#FCA5A5",
    backgroundColor: "#FEF2F2",
  },
  warningText: {
    fontSize: 13,
    color: colors.danger,
    lineHeight: 20,
    marginBottom: 10,
  },
  openBudgetButton: {
    borderRadius: 12,
    alignSelf: "flex-start",
  },
  button: {
    borderRadius: 16,
    marginTop: 8,
  },
  buttonContent: {
    height: 52,
  },
});