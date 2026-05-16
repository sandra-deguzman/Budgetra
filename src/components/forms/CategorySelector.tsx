import React, { useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../../constants/colors";
import { categoryMeta } from "../../constants/categoryMeta";
import { TransactionCategory } from "../../types/transaction";

type Props = {
  value: TransactionCategory;
  onChange: (value: TransactionCategory) => void;
};

export default function CategorySelector({ value, onChange }: Props) {
  const [visible, setVisible] = useState(false);

  const selected = categoryMeta.find((item) => item.label === value);

  return (
    <>
      <Text style={styles.label}>Category</Text>

      <Pressable style={styles.selector} onPress={() => setVisible(true)}>
        <View style={styles.left}>
          <View
            style={[
              styles.iconWrap,
              {
                backgroundColor: selected ? selected.background : colors.surfaceSoft,
              },
            ]}
          >
            <MaterialCommunityIcons
              name={selected ? (selected.icon as any) : "shape-outline"}
              size={20}
              color={selected ? selected.color : colors.textSecondary}
            />
          </View>

          <View>
            <Text
              style={[
                styles.valueText,
                !selected && styles.placeholderText,
              ]}
            >
              {selected ? selected.label : "Select category"}
            </Text>
            <Text style={styles.valueHint}>Tap to choose category</Text>
          </View>
        </View>

        <View style={styles.right}>
          {selected ? (
            <View
              style={[
                styles.selectedChip,
                { backgroundColor: selected.background },
              ]}
            >
              <Text
                style={[
                  styles.selectedChipText,
                  { color: selected.color },
                ]}
              >
                Selected
              </Text>
            </View>
          ) : null}

          <MaterialCommunityIcons
            name="chevron-down"
            size={22}
            color={colors.textSecondary}
          />
        </View>
      </Pressable>

      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={() => setVisible(false)}
      >
        <Pressable style={styles.overlay} onPress={() => setVisible(false)}>
          <Pressable style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Category</Text>
              <Pressable onPress={() => setVisible(false)}>
                <MaterialCommunityIcons
                  name="close"
                  size={22}
                  color={colors.textSecondary}
                />
              </Pressable>
            </View>

            {categoryMeta.map((item) => {
              const active = value === item.label;

              return (
                <Pressable
                  key={item.label}
                  style={[styles.option, active && styles.activeOption]}
                  onPress={() => {
                    onChange(item.label);
                    setVisible(false);
                  }}
                >
                  <View style={styles.left}>
                    <View
                      style={[
                        styles.iconWrap,
                        { backgroundColor: item.background },
                      ]}
                    >
                      <MaterialCommunityIcons
                        name={item.icon as any}
                        size={20}
                        color={item.color}
                      />
                    </View>

                    <View>
                      <Text style={styles.optionText}>{item.label}</Text>
                    </View>
                  </View>

                  {active ? (
                    <View style={styles.checkWrap}>
                      <MaterialCommunityIcons
                        name="check-circle"
                        size={22}
                        color={colors.primary}
                      />
                    </View>
                  ) : null}
                </Pressable>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 8,
  },
  selector: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 14,
    marginBottom: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.03,
    shadowRadius: 10,
    elevation: 1,
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  right: {
    alignItems: "flex-end",
    gap: 6,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  valueText: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.text,
  },
  placeholderText: {
    color: colors.textSecondary,
  },
  valueHint: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 3,
  },
  selectedChip: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: 4,
  },
  selectedChipText: {
    fontSize: 11,
    fontWeight: "800",
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.35)",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: 18,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.text,
  },
  option: {
    paddingVertical: 12,
    paddingHorizontal: 6,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderRadius: 16,
    marginBottom: 4,
  },
  activeOption: {
    backgroundColor: colors.surfaceSoft,
  },
  optionText: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
  },
  checkWrap: {
    marginLeft: 12,
  },
});