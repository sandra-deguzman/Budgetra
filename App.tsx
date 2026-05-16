import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { PaperProvider } from "react-native-paper";
import { SafeAreaProvider } from "react-native-safe-area-context";

import RootStack from "./src/navigation/RootStack";
import { AuthProvider } from "./src/hooks/useAuth";
import { BudgetProvider } from "./src/hooks/useBudget";
import { ProfileProvider } from "./src/hooks/useProfile";
import { NotificationsProvider } from "./src/hooks/useNotifications";

export default function App() {
  return (
    <SafeAreaProvider>
      <PaperProvider>
        <AuthProvider>
          <ProfileProvider>
            <BudgetProvider>
              <NotificationsProvider>
                <NavigationContainer>
                  <RootStack />
                </NavigationContainer>
              </NotificationsProvider>
            </BudgetProvider>
          </ProfileProvider>
        </AuthProvider>
      </PaperProvider>
    </SafeAreaProvider>
  );
}