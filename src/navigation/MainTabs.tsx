import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import HomeScreen from "../screens/public/HomeScreen";
import TransactionsScreen from "../screens/public/TransactionsScreen";
import AddTransactionScreen from "../screens/private/AddTransactionScreen";
import ChallengesScreen from "../screens/private/ChallengesScreen";
import ProfileScreen from "../screens/private/ProfileScreen";
import { colors } from "../constants/colors";

export type MainTabParamList = {
  Home: undefined;
  Transactions: undefined;
  Add: undefined;
  Challenges: undefined;
  Profile: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();

function getIcon(name: keyof MainTabParamList) {
  switch (name) {
    case "Home":
      return "view-dashboard-outline";
    case "Transactions":
      return "swap-horizontal";
    case "Add":
      return "plus";
    case "Challenges":
      return "trophy-outline";
    case "Profile":
      return "account-outline";
    default:
      return "circle-outline";
  }
}

function getLabel(name: keyof MainTabParamList) {
  switch (name) {
    case "Home":
      return "Home";
    case "Transactions":
      return "Transactions";
    case "Add":
      return "Add";
    case "Challenges":
      return "Challenges";
    case "Profile":
      return "Profile";
    default:
      return name;
  }
}

export default function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => {
        const isAdd = route.name === "Add";

        return {
          headerShown: false,
          tabBarShowLabel: false,
          tabBarHideOnKeyboard: true,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.textSecondary,
          tabBarStyle: styles.tabBar,
          tabBarIcon: ({ focused, color }) => {
            const iconName = getIcon(route.name as keyof MainTabParamList);
            const label = getLabel(route.name as keyof MainTabParamList);

            if (isAdd) {
              return (
                <View style={styles.addButtonWrap}>
                  <View style={styles.addButton}>
                    <MaterialCommunityIcons
                      name={iconName as any}
                      size={24}
                      color={colors.white}
                    />
                  </View>
                  <Text style={styles.addLabel}>{label}</Text>
                </View>
              );
            }

            return (
              <View style={focused ? styles.activeTabItem : styles.tabItem}>
                {focused ? <View style={styles.activeIndicator} /> : null}

                <View style={focused ? styles.activeIconWrap : styles.iconWrap}>
                  <MaterialCommunityIcons
                    name={iconName as any}
                    size={22}
                    color={focused ? colors.primary : color}
                  />
                </View>

                <Text
                  style={[
                    styles.tabText,
                    focused ? styles.activeTabText : null,
                  ]}
                >
                  {label}
                </Text>
              </View>
            );
          },
        };
      }}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Transactions" component={TransactionsScreen} />
      <Tab.Screen name="Add" component={AddTransactionScreen} />
      <Tab.Screen name="Challenges" component={ChallengesScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    height: 110,
    paddingTop: 4,
    paddingBottom: 4,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 10,
  },
  tabItem: {
    alignItems: "center",
    justifyContent: "center",
    minWidth: 60,
  },
  activeTabItem: {
    alignItems: "center",
    justifyContent: "center",
    minWidth: 60,
  },
  activeIndicator: {
    width: 20,
    height: 3,
    borderRadius: 999,
    backgroundColor: colors.primary,
    marginBottom: 3,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  activeIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surfaceSoft,
  },
  tabText: {
    fontSize: 10,
    fontWeight: "700",
    color: colors.textSecondary,
    marginTop: 1,
  },
  activeTabText: {
    color: colors.primary,
    fontWeight: "800",
  },
  addButtonWrap: {
    alignItems: "center",
    marginTop: -6,
  },
  addButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.14,
    shadowRadius: 12,
    elevation: 8,
    marginBottom: 1,
  },
  addLabel: {
    fontSize: 10,
    fontWeight: "800",
    color: colors.primary,
  },
});