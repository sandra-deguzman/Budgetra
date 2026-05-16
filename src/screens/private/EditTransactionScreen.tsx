import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Button, SegmentedButtons, TextInput } from "react-native-paper";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import ScreenContainer from "../../components/common/ScreenContainer";
import CategorySelector from "../../components/forms/CategorySelector";
import { colors } from "../../constants/colors";
import { categoryMeta, getCategoryMeta } from "../../constants/categoryMeta";
import { TransactionCategory, TransactionType } from "../../types/transaction";
import { useBudget } from "../../hooks/useBudget";
import { validateTransaction } from "../../utils/validators";
import { RootStackParamList } from "../../navigation/RootStack";

type Props = NativeStackScreenProps<RootStackParamList, "EditTransaction">;

export default function EditTransactionScreen({ route, navigation }: Props) {
  const { id } = route.params;
  const { getTransactionById, updateTransaction, hasBudgetForCategory } = useBudget();

  const transaction = getTransactionById(id);

  const isBuiltInCategory = (value: string) =>
    categoryMeta.some((item) => item.label === value);

  const initialCategory =
    transaction && isBuiltInCategory(transaction.category)
      ? transaction.category
      : "Other";

  const initialCustomCategory =
    transaction && !isBuiltInCategory(transaction.category)
      ? transaction.category
      : "";

  const [title, setTitle] = useState(transaction?.title || "");
  const [amount, setAmount] = useState(transaction ? String(transaction.amount) : "");
  const [type, setType] = useState<TransactionType>(transaction?.type || "expense");
  const [category, setCategory] = useState<TransactionCategory>(initialCategory);
  const [customCategory, setCustomCategory] = useState(initialCustomCategory);
  const [note, setNote] = useState(transaction?.note || "");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (category !== "Other") {
      setCustomCategory("");
    }
  }, [category]);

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
            The record you want to edit could not be found.
          </Text>
        </View>
      </ScreenContainer>
    );
  }

  const finalCategory = useMemo(() => {
    if (category !== "Other") return category.trim();
    return customCategory.trim();
  }, [category, customCategory]);

  const categoryMetaData = getCategoryMeta(category === "Other" ? "Other" : finalCategory || category);

  const handleUpdate = async () => {
    const error = validateTransaction(title, amount);

    if (error) {
      Alert.alert("Validation Error", error);
      return;
    }

    if (category === "Other" && !customCategory.trim()) {
      Alert.alert("Missing Category", "Please enter a custom category name.");
      return;
    }

    if (type === "expense" && !hasBudgetForCategory(finalCategory)) {
      Alert.alert(
        "Budget Required",
        `Please set a budget for ${finalCategory} before saving this expense.`
      );
      return;
    }

    try {
      setLoading(true);

      await updateTransaction(id, {
        title: title.trim(),
        amount: Number(amount),
        category: finalCategory,
        type,
        note: note.trim(),
      });

      Alert.alert("Success", "Transaction updated successfully.");
      navigation.goBack();
    } catch (error: any) {
      Alert.alert("Error", error?.message || "Failed to update transaction.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer>
      <ScrollView showsVerticalScrollIndicator={false}>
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

          <View
            style={[
              styles.selectedCategoryCard,
              { backgroundColor: categoryMetaData.background },
            ]}
          >
            <View style={styles.selectedCategoryLeft}>
              <MaterialCommunityIcons
                name={categoryMetaData.icon as any}
                size={20}
                color={categoryMetaData.color}
              />
              <Text
                style={[
                  styles.selectedCategoryText,
                  { color: categoryMetaData.color },
                ]}
              >
                Selected: {finalCategory || category}
              </Text>
            </View>
          </View>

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
            onPress={handleUpdate}
            loading={loading}
            disabled={loading}
            style={styles.button}
            contentStyle={styles.buttonContent}
          >
            Update Transaction
          </Button>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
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
  button: {
    borderRadius: 16,
    marginTop: 8,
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