import React, { createContext, useContext, useEffect, useState } from "react";
import {
  fetchUserProfile,
  reauthenticateCurrentUser,
  updateUserProfileWithEmailSync,
  UserProfile,
} from "../services/firestore/profileService";
import { useAuth } from "./useAuth";

type ProfileContextType = {
  profile: UserProfile;
  loading: boolean;
  refreshProfile: () => Promise<void>;
  saveProfile: (data: { fullName: string; email: string }) => Promise<void>;
  reauthenticateProfileChange: (password: string) => Promise<void>;
};

const emptyProfile: UserProfile = {
  uid: "",
  fullName: "",
  email: "",
};

const ProfileContext = createContext<ProfileContextType | undefined>(undefined);

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile>(emptyProfile);
  const [loading, setLoading] = useState(true);

  const refreshProfile = async () => {
    if (!user) {
      setProfile(emptyProfile);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const data = await fetchUserProfile(user.uid);

      if (data) {
        setProfile(data);
      } else {
        setProfile({
          uid: user.uid,
          fullName: user.displayName || "",
          email: user.email || "",
        });
      }
    } catch (error) {
      console.log("Failed to fetch profile:", error);
      setProfile({
        uid: user.uid,
        fullName: user.displayName || "",
        email: user.email || "",
      });
    } finally {
      setLoading(false);
    }
  };

  const saveProfile = async (data: { fullName: string; email: string }) => {
    if (!user) {
      throw new Error("User not authenticated.");
    }

    await updateUserProfileWithEmailSync({
      userId: user.uid,
      fullName: data.fullName,
      email: data.email,
    });

    setProfile((prev) => ({
      ...prev,
      uid: user.uid,
      fullName: data.fullName.trim(),
      email: data.email.trim(),
    }));
  };

  const reauthenticateProfileChange = async (password: string) => {
    await reauthenticateCurrentUser(password);
  };

  useEffect(() => {
    refreshProfile();
  }, [user]);

  return (
    <ProfileContext.Provider
      value={{
        profile,
        loading,
        refreshProfile,
        saveProfile,
        reauthenticateProfileChange,
      }}
    >
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const context = useContext(ProfileContext);

  if (!context) {
    throw new Error("useProfile must be used inside ProfileProvider");
  }

  return context;
}