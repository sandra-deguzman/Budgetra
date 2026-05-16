import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Button, TextInput } from "react-native-paper";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import ScreenContainer from "../../components/common/ScreenContainer";
import { colors } from "../../constants/colors";
import { useProfile } from "../../hooks/useProfile";

export default function EditProfileScreen() {
  const { profile, saveProfile, reauthenticateProfileChange } = useProfile();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [saving, setSaving] = useState(false);

  const [reauthVisible, setReauthVisible] = useState(false);
  const [password, setPassword] = useState("");
  const [pendingData, setPendingData] = useState<{
    fullName: string;
    email: string;
  } | null>(null);
  const [reauthLoading, setReauthLoading] = useState(false);
  const [secureText, setSecureText] = useState(true);

  useEffect(() => {
    setFullName(profile.fullName || "");
    setEmail(profile.email || "");
  }, [profile.fullName, profile.email]);

  const emailChanged = useMemo(() => {
    return email.trim().toLowerCase() !== (profile.email || "").trim().toLowerCase();
  }, [email, profile.email]);

  const isValidEmail = (value: string) => {
    return /\S+@\S+\.\S+/.test(value.trim());
  };

  const validateInputs = () => {
    if (!fullName.trim()) {
      Alert.alert("Missing Name", "Please enter your full name.");
      return false;
    }

    if (!email.trim()) {
      Alert.alert("Missing Email", "Please enter your email address.");
      return false;
    }

    if (!isValidEmail(email)) {
      Alert.alert("Invalid Email", "Please enter a valid email address.");
      return false;
    }

    return true;
  };

  const performSave = async (data: { fullName: string; email: string }) => {
    try {
      setSaving(true);
      await saveProfile(data);

      setPendingData(null);
      setPassword("");
      setReauthVisible(false);

      Alert.alert("Success", "Your profile has been updated.");
    } catch (error: any) {
      const code = error?.code || "";
      const message = error?.message || "";

      if (
        code.includes("email-already-in-use") ||
        message.toLowerCase().includes("email-already-in-use")
      ) {
        Alert.alert(
          "Email Already Used",
          "That email address is already being used by another account."
        );
      } else if (
        code.includes("invalid-email") ||
        message.toLowerCase().includes("invalid email")
      ) {
        Alert.alert("Invalid Email", "Please enter a valid email address.");
      } else if (
        code.includes("requires-recent-login") ||
        message.toLowerCase().includes("recent login")
      ) {
        setPendingData(data);
        setReauthVisible(true);
      } else {
        Alert.alert(
          "Error",
          error?.message || "Failed to update your profile."
        );
      }
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async () => {
    if (!validateInputs()) return;

    const data = {
      fullName: fullName.trim(),
      email: email.trim(),
    };

    if (emailChanged) {
      setPendingData(data);
      setPassword("");
      setReauthVisible(true);
      return;
    }

    await performSave(data);
  };

  const handleReauthenticateAndSave = async () => {
    if (!password.trim()) {
      Alert.alert("Missing Password", "Please enter your current password.");
      return;
    }

    if (!pendingData) {
      setReauthVisible(false);
      return;
    }

    try {
      setReauthLoading(true);

      await reauthenticateProfileChange(password);
      await performSave(pendingData);
    } catch (error: any) {
      const code = error?.code || "";
      const message = error?.message || "";

      if (
        code.includes("wrong-password") ||
        code.includes("invalid-credential") ||
        message.toLowerCase().includes("wrong-password") ||
        message.toLowerCase().includes("invalid credential")
      ) {
        Alert.alert(
          "Incorrect Password",
          "The password you entered is incorrect."
        );
      } else {
        Alert.alert(
          "Re-authentication Failed",
          error?.message || "Please try again."
        );
      }
    } finally {
      setReauthLoading(false);
    }
  };

  return (
    <ScreenContainer>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Personal Information</Text>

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
            label="Email Address"
            mode="outlined"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            style={styles.input}
            outlineStyle={styles.outline}
            left={<TextInput.Icon icon="email-outline" />}
          />

          <Text style={styles.helperText}>
            Changing your email updates both your sign-in email and your profile
            information.
          </Text>

          <Button
            mode="contained"
            buttonColor={colors.primary}
            onPress={handleSave}
            loading={saving}
            disabled={saving}
            style={styles.button}
            contentStyle={styles.buttonContent}
          >
            Save Changes
          </Button>
        </View>
      </ScrollView>

      <Modal
        visible={reauthVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setReauthVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => {
            if (!reauthLoading) {
              setReauthVisible(false);
            }
          }}
        >
          <Pressable style={styles.modalCard}>
            <View style={styles.modalTopRow}>
              <Text style={styles.modalTitle}>Confirm Your Password</Text>
              <Pressable
                onPress={() => {
                  if (!reauthLoading) {
                    setReauthVisible(false);
                  }
                }}
              >
                <MaterialCommunityIcons
                  name="close"
                  size={22}
                  color={colors.textSecondary}
                />
              </Pressable>
            </View>

            <Text style={styles.modalText}>
              For security, please enter your current password before changing
              your email.
            </Text>

            <TextInput
              label="Current Password"
              mode="outlined"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={secureText}
              style={styles.input}
              outlineStyle={styles.outline}
              left={<TextInput.Icon icon="lock-outline" />}
              right={
                <TextInput.Icon
                  icon={secureText ? "eye-off-outline" : "eye-outline"}
                  onPress={() => setSecureText((prev) => !prev)}
                />
              }
            />

            <Button
              mode="contained"
              buttonColor={colors.primary}
              onPress={handleReauthenticateAndSave}
              loading={reauthLoading}
              disabled={reauthLoading}
              style={styles.button}
              contentStyle={styles.buttonContent}
            >
              Confirm and Save
            </Button>
          </Pressable>
        </Pressable>
      </Modal>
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
  helperText: {
    fontSize: 13,
    lineHeight: 20,
    color: colors.textSecondary,
    marginBottom: 16,
  },
  button: {
    borderRadius: 16,
  },
  buttonContent: {
    height: 52,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.35)",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.text,
  },
  modalText: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 22,
    marginBottom: 14,
  },
});