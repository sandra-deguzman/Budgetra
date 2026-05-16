import React from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import MainTabs from "./MainTabs";
import TransactionDetailsScreen from "../screens/public/TransactionDetailsScreen";
import EditTransactionScreen from "../screens/private/EditTransactionScreen";
import LoginScreen from "../screens/auth/LoginScreen";
import RegisterScreen from "../screens/auth/RegisterScreen";
import ForgotPasswordScreen from "../screens/auth/ForgotPasswordScreen";
import NotificationsScreen from "../screens/private/NotificationsScreen";
import EditProfileScreen from "../screens/private/EditProfileScreen";
import BadgesScreen from "../screens/private/BadgesScreen";
import BudgetScreen from "../screens/private/BudgetScreen";
import { useAuth } from "../hooks/useAuth";
import { colors } from "../constants/colors";

export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
  MainTabs: undefined;
  TransactionDetails: { id: string };
  EditTransaction: { id: string };
  Notifications: undefined;
  EditProfile: undefined;
  Badges: undefined;
  BudgetManager: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootStack() {
  const { user, authLoading } = useAuth();

  if (authLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: colors.background,
        },
        headerShadowVisible: true,
        headerTintColor: colors.text,
        headerTitleStyle: {
          fontWeight: "800",
          color: colors.text,
        },
        contentStyle: {
          backgroundColor: colors.background,
        },
      }}
    >
      {user ? (
        <>
          <Stack.Screen
            name="MainTabs"
            component={MainTabs}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="TransactionDetails"
            component={TransactionDetailsScreen}
            options={{ title: "Transaction Details", headerShown: true }}
          />
          <Stack.Screen
            name="EditTransaction"
            component={EditTransactionScreen}
            options={{ title: "Edit Transaction", headerShown: true }}
          />
          <Stack.Screen
            name="Notifications"
            component={NotificationsScreen}
            options={{ title: "Notifications", headerShown: true }}
          />
          <Stack.Screen
            name="EditProfile"
            component={EditProfileScreen}
            options={{ title: "Edit Profile", headerShown: true }}
          />
          <Stack.Screen
            name="Badges"
            component={BadgesScreen}
            options={{ title: "Badges", headerShown: true }}
          />
          <Stack.Screen
            name="BudgetManager"
            component={BudgetScreen}
            options={{ title: "Manage Budgets", headerShown: true }}
          />
        </>
      ) : (
        <>
          <Stack.Screen
            name="Login"
            component={LoginScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Register"
            component={RegisterScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="ForgotPassword"
            component={ForgotPasswordScreen}
            options={{ headerShown: false }}
          />
        </>
      )}
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
  },
});