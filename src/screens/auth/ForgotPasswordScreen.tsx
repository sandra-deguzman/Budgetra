import React, { useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { Button, TextInput } from "react-native-paper";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import ScreenContainer from "../../components/common/ScreenContainer";
import { colors } from "../../constants/colors";
import { RootStackParamList } from "../../navigation/RootStack";
import { useAuth } from "../../hooks/useAuth";

type Props = NativeStackScreenProps<RootStackParamList, "ForgotPassword">;

export default function ForgotPasswordScreen({ navigation }: Props) {
  const { resetPassword } = useAuth();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleResetPassword = async () => {
    if (!email.trim()) {
      Alert.alert("Missing email", "Please enter your email address.");
      return;
    }

    try {
      setLoading(true);
      await resetPassword(email.trim());
      Alert.alert(
        "Reset email sent",
        "Please check your email for password reset instructions."
      );
      navigation.goBack();
    } catch (error: any) {
      Alert.alert(
        "Reset failed",
        error?.message || "Unable to send password reset email."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <View style={styles.iconWrap}>
          <MaterialCommunityIcons
            name="lock-reset"
            size={30}
            color={colors.white}
          />
        </View>

        <Text style={styles.title}>Forgot Password</Text>
        <Text style={styles.subtitle}>
          Enter your email and we will send a reset link to help you access your account again.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Reset Password</Text>

        <TextInput
          label="Email"
          mode="outlined"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
          style={styles.input}
          outlineStyle={styles.outline}
          left={<TextInput.Icon icon="email-outline" />}
        />

        <Button
          mode="contained"
          buttonColor={colors.primary}
          contentStyle={styles.buttonContent}
          style={styles.button}
          onPress={handleResetPassword}
          loading={loading}
          disabled={loading}
        >
          Send Reset Email
        </Button>

        <Button
          mode="text"
          textColor={colors.primary}
          onPress={() => navigation.goBack()}
        >
          Back to Login
        </Button>
      </View>

      <View style={styles.tipCard}>
        <MaterialCommunityIcons
          name="email-check-outline"
          size={20}
          color={colors.success}
          style={styles.tipIcon}
        />
        <View style={styles.tipTextWrap}>
          <Text style={styles.tipTitle}>Reminder</Text>
          <Text style={styles.tipText}>
            Use the same email address connected to your Budgetra account so the reset link will work properly.
          </Text>
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: "center",
    marginTop: 42,
    marginBottom: 18,
  },
  iconWrap: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: colors.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: "center",
    lineHeight: 22,
    paddingHorizontal: 8,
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
    marginBottom: 16,
    backgroundColor: colors.surface,
  },
  outline: {
    borderRadius: 16,
    borderColor: colors.border,
  },
  button: {
    borderRadius: 16,
    marginBottom: 8,
  },
  buttonContent: {
    height: 52,
  },
  tipCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: "row",
    alignItems: "flex-start",
  },
  tipIcon: {
    marginRight: 10,
    marginTop: 2,
  },
  tipTextWrap: {
    flex: 1,
  },
  tipTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: colors.text,
    marginBottom: 4,
  },
  tipText: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 20,
  },
});