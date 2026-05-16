import React, { useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { Button, TextInput } from "react-native-paper";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import ScreenContainer from "../../components/common/ScreenContainer";
import { colors } from "../../constants/colors";
import { RootStackParamList } from "../../navigation/RootStack";
import { useAuth } from "../../hooks/useAuth";

type Props = NativeStackScreenProps<RootStackParamList, "Register">;

export default function RegisterScreen({ navigation }: Props) {
  const { register } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [secureOne, setSecureOne] = useState(true);
  const [secureTwo, setSecureTwo] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!fullName.trim() || !email.trim() || !password.trim() || !confirmPassword.trim()) {
      Alert.alert("Missing fields", "Please complete all fields.");
      return;
    }

    if (password.length < 6) {
      Alert.alert("Weak password", "Password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("Password mismatch", "Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      await register(fullName.trim(), email.trim(), password);
    } catch (error: any) {
      Alert.alert("Registration failed", error?.message || "Unable to create account.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <View style={styles.iconWrap}>
          <MaterialCommunityIcons
            name="account-plus-outline"
            size={30}
            color={colors.white}
          />
        </View>

        <Text style={styles.title}>Create Account</Text>
        <Text style={styles.subtitle}>
          Start your Budgetra journey and build smarter money habits.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Account Details</Text>

        <TextInput
          label="Full Name"
          mode="outlined"
          value={fullName}
          onChangeText={setFullName}
          style={styles.input}
          outlineStyle={styles.outline}
          left={<TextInput.Icon icon="account-outline" />}
        />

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

        <TextInput
          label="Password"
          mode="outlined"
          secureTextEntry={secureOne}
          value={password}
          onChangeText={setPassword}
          style={styles.input}
          outlineStyle={styles.outline}
          left={<TextInput.Icon icon="lock-outline" />}
          right={
            <TextInput.Icon
              icon={secureOne ? "eye-off" : "eye"}
              onPress={() => setSecureOne(!secureOne)}
            />
          }
        />

        <TextInput
          label="Confirm Password"
          mode="outlined"
          secureTextEntry={secureTwo}
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          style={styles.input}
          outlineStyle={styles.outline}
          left={<TextInput.Icon icon="lock-check-outline" />}
          right={
            <TextInput.Icon
              icon={secureTwo ? "eye-off" : "eye"}
              onPress={() => setSecureTwo(!secureTwo)}
            />
          }
        />

        <Button
          mode="contained"
          buttonColor={colors.primary}
          contentStyle={styles.buttonContent}
          style={styles.button}
          onPress={handleRegister}
          loading={loading}
          disabled={loading}
        >
          Create Account
        </Button>

        <Text style={styles.footerText}>
          Already have an account?{" "}
          <Text style={styles.link} onPress={() => navigation.navigate("Login")}>
            Login
          </Text>
        </Text>
      </View>

      <View style={styles.tipCard}>
        <MaterialCommunityIcons
          name="shield-lock-outline"
          size={20}
          color={colors.info}
          style={styles.tipIcon}
        />
        <View style={styles.tipTextWrap}>
          <Text style={styles.tipTitle}>Security Tip</Text>
          <Text style={styles.tipText}>
            Use a strong password that is easy for you to remember and hard for others to guess.
          </Text>
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: "center",
    marginTop: 34,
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
    marginBottom: 14,
    backgroundColor: colors.surface,
  },
  outline: {
    borderRadius: 16,
    borderColor: colors.border,
  },
  button: {
    borderRadius: 16,
    marginTop: 6,
    marginBottom: 16,
  },
  buttonContent: {
    height: 52,
  },
  footerText: {
    textAlign: "center",
    fontSize: 14,
    color: colors.textSecondary,
  },
  link: {
    color: colors.primary,
    fontWeight: "800",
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