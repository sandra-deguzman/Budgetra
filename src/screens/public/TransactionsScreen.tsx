import React, { useMemo, useState } from "react";
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useNavigation } from "@react-navigation/native";
import { SegmentedButtons } from "react-native-paper";
import ScreenContainer from "../../components/common/ScreenContainer";
import { colors } from "../../constants/colors";
import { getCategoryMeta } from "../../constants/categoryMeta";
import { useBudget } from "../../hooks/useBudget";
import { formatCurrency } from "../../utils/formatCurrency";
import { formatDate } from "../../utils/formatDate";
import { RootStackParamList } from "../../navigation/RootStack";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type FilterType = "all" | "income" | "expense";
type SortType = "latest" | "oldest";

export default function TransactionsScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { transactions, loading, refreshTransactions } = useBudget();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterType>("all");
  const [sort, setSort] = useState<SortType>("latest");

  const filteredTransactions = useMemo(() => {
    let data = [...transactions];

    if (search.trim()) {
      const keyword = search.toLowerCase();
      data = data.filter((item) =>
        item.title.toLowerCase().includes(keyword)
      );
    }

    if (filter !== "all") {
      data = data.filter((item) => item.type === filter);
    }

    data.sort((a, b) => {
      const first = new Date(a.createdAt).getTime();
      const second = new Date(b.createdAt).getTime();
      return sort === "latest" ? second - first : first - second;
    });

    return data;
  }, [transactions, search, filter, sort]);

  return (
    <ScreenContainer style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Transactions</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.searchWrap}>
          <MaterialCommunityIcons
            name="magnify"
            size={20}
            color={colors.textSecondary}
            style={styles.searchIcon}
          />
          <TextInput
            placeholder="Search transaction title"
            placeholderTextColor={colors.textSecondary}
            value={search}
            onChangeText={setSearch}
            style={styles.searchInput}
          />
        </View>

        <Text style={styles.filterLabel}>Filter by Type</Text>
        <SegmentedButtons
          value={filter}
          onValueChange={(value) => setFilter(value as FilterType)}
          buttons={[
            { value: "all", label: "All" },
            { value: "income", label: "Income" },
            { value: "expense", label: "Expense" },
          ]}
          style={styles.segment}
        />

        <Text style={styles.filterLabel}>Sort by Date</Text>
        <SegmentedButtons
          value={sort}
          onValueChange={(value) => setSort(value as SortType)}
          buttons={[
            { value: "latest", label: "Latest" },
            { value: "oldest", label: "Oldest" },
          ]}
          style={styles.segment}
        />

        {loading ? (
          <View style={styles.stateCard}>
            <MaterialCommunityIcons
              name="progress-clock"
              size={30}
              color={colors.primary}
              style={styles.stateIcon}
            />
            <Text style={styles.stateTitle}>Loading transactions...</Text>
            <Text style={styles.stateText}>
              Please wait while Budgetra loads your records.
            </Text>
          </View>
        ) : (
          <FlatList
            data={filteredTransactions}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            refreshControl={
              <RefreshControl
                refreshing={loading}
                onRefresh={refreshTransactions}
                colors={[colors.primary]}
                tintColor={colors.primary}
              />
            }
            ListEmptyComponent={
              <View style={styles.stateCard}>
                <MaterialCommunityIcons
                  name="file-search-outline"
                  size={30}
                  color={colors.textSecondary}
                  style={styles.stateIcon}
                />
                <Text style={styles.stateTitle}>No matching transactions</Text>
                <Text style={styles.stateText}>
                  Try changing your search, filter, or sort options.
                </Text>
              </View>
            }
            renderItem={({ item }) => {
              const meta = getCategoryMeta(item.category);

              return (
                <Pressable
                  style={styles.card}
                  onPress={() =>
                    navigation.navigate("TransactionDetails", { id: item.id })
                  }
                >
                  <View style={styles.leftSection}>
                    <View
                      style={[
                        styles.iconWrap,
                        { backgroundColor: meta.background },
                      ]}
                    >
                      <MaterialCommunityIcons
                        name={meta.icon as any}
                        size={18}
                        color={meta.color}
                      />
                    </View>

                    <View style={styles.textWrap}>
                      <Text style={styles.cardTitle}>{item.title}</Text>
                      <Text style={styles.cardSubtitle}>
                        {item.category} • {formatDate(item.date)}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.rightSection}>
                    <Text
                      style={[
                        styles.amount,
                        item.type === "income" ? styles.income : styles.expense,
                      ]}
                    >
                      {item.type === "income" ? "+ " : "- "}
                      {formatCurrency(item.amount)}
                    </Text>
                    <MaterialCommunityIcons
                      name="chevron-right"
                      size={20}
                      color={colors.textSecondary}
                    />
                  </View>
                </Pressable>
              );
            }}
          />
        )}
      </View>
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
  content: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 16,
  },
  searchWrap: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 13,
    fontSize: 14,
    color: colors.text,
  },
  filterLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.textSecondary,
    marginBottom: 8,
  },
  segment: {
    marginBottom: 14,
  },
  listContent: {
    paddingBottom: 24,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
  },
  leftSection: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 12,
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
  cardTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: colors.text,
  },
  cardSubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 5,
  },
  rightSection: {
    alignItems: "flex-end",
  },
  amount: {
    fontSize: 15,
    fontWeight: "800",
    marginBottom: 6,
  },
  income: {
    color: colors.success,
  },
  expense: {
    color: colors.danger,
  },
  stateCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 22,
    padding: 24,
    alignItems: "center",
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
  },
  stateIcon: {
    marginBottom: 10,
  },
  stateTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 8,
    textAlign: "center",
  },
  stateText: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 22,
    textAlign: "center",
  },
});