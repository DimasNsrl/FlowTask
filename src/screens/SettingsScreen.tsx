import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ArrowLeft, LogOut, Moon, Smartphone, Sun } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ConfirmDialog, FloatingInput } from '../components/CommonUI';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { COLORS, FONTS, RADII } from '../theme/tokens';
import { RootStackParamList, ThemeMode } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;

export const SettingsScreen: React.FC<Props> = ({ navigation }) => {
  const { theme, themeMode, setThemeMode } = useTheme();
  const { showToast } = useToast();
  const { updateProfile, updatePassword, signOut } = useApp();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [passError, setPassError] = useState<string | null>(null);
  const [updatingPass, setUpdatingPass] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);

  const handleSelectTheme = async (mode: ThemeMode) => {
    setThemeMode(mode);
    await updateProfile({ theme_preference: mode });
    showToast(`Theme set to ${mode}`, 'info');
  };

  const handleChangePassword = async () => {
    if (newPassword.length < 6) {
      setPassError('Password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPass) {
      setPassError('Passwords do not match.');
      return;
    }
    setPassError(null);
    setUpdatingPass(true);
    try {
      const { error } = await updatePassword(newPassword);
      if (error) showToast(error, 'error');
      else {
        showToast('Password updated!');
        setNewPassword('');
        setConfirmPass('');
      }
    } finally {
      setUpdatingPass(false);
    }
  };

  const handleLogout = async () => {
    setLogoutOpen(false);
    await signOut();
  };

  const themes: { key: ThemeMode; label: string; icon: React.ReactNode }[] = [
    { key: 'light', label: 'Light', icon: <Sun size={16} color={COLORS.ink} /> },
    { key: 'dark', label: 'Dark', icon: <Moon size={16} color={COLORS.ink} /> },
    {
      key: 'system',
      label: 'System',
      icon: <Smartphone size={16} color={COLORS.ink} />,
    },
  ];

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topBar}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={[
              styles.iconBtn,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <ArrowLeft size={20} color={theme.text} />
          </TouchableOpacity>
        </View>

        <Text style={[styles.title, { color: theme.text }]}>
          Set<Text style={styles.italic}>tings</Text>
        </Text>

        {/* Theme card */}
        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.cardTitle, { color: theme.text }]}>
            Appearance
          </Text>
          <View style={styles.themeRow}>
            {themes.map((t) => {
              const active = themeMode === t.key;
              return (
                <TouchableOpacity
                  key={t.key}
                  onPress={() => handleSelectTheme(t.key)}
                  style={[
                    styles.themeChip,
                    {
                      backgroundColor: active ? COLORS.yellow : theme.bg,
                      borderColor: active ? COLORS.ink : theme.border,
                    },
                  ]}
                >
                  {t.icon}
                  <Text
                    style={[
                      styles.themeText,
                      { color: active ? COLORS.ink : theme.text },
                    ]}
                  >
                    {t.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Change password */}
        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.cardTitle, { color: theme.text }]}>
            Change Password
          </Text>
          <FloatingInput
            label="New Password"
            value={newPassword}
            onChangeText={setNewPassword}
            placeholder="••••••••"
            secureTextEntry
            autoCapitalize="none"
          />
          <FloatingInput
            label="Confirm New Password"
            value={confirmPass}
            onChangeText={setConfirmPass}
            placeholder="••••••••"
            secureTextEntry
            autoCapitalize="none"
            error={passError}
          />
          <TouchableOpacity
            onPress={handleChangePassword}
            disabled={updatingPass}
            style={styles.updatePassBtn}
          >
            {updatingPass ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.updatePassText}>Update Password</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* App info */}
        <View
          style={[
            styles.card,
            { backgroundColor: COLORS.mint, borderColor: COLORS.ink },
          ]}
        >
          <Text style={styles.infoTitle}>TaskFlow Mobile</Text>
          <Text style={styles.infoSub}>
            Version 1.0.0 · Powered by Expo + Supabase
          </Text>
        </View>

        {/* Logout */}
        <TouchableOpacity
          onPress={() => setLogoutOpen(true)}
          style={styles.logoutBtn}
        >
          <LogOut size={18} color={COLORS.ink} />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>

      <ConfirmDialog
        visible={logoutOpen}
        title="Logout of TaskFlow?"
        message="You can sign back in anytime with your email and password."
        confirmLabel="Logout"
        destructive
        onCancel={() => setLogoutOpen(false)}
        onConfirm={handleLogout}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 40,
    gap: 16,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: FONTS.headingBold,
    fontSize: 36,
  },
  italic: {
    fontFamily: FONTS.italicSerif,
    fontSize: 40,
    fontStyle: 'italic',
  },
  card: {
    borderRadius: RADII.card,
    borderWidth: 1.5,
    padding: 18,
    gap: 12,
  },
  cardTitle: {
    fontFamily: FONTS.headingBold,
    fontSize: 18,
  },
  themeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  themeChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: RADII.pill,
    borderWidth: 1.4,
  },
  themeText: {
    fontFamily: FONTS.bodySemi,
    fontSize: 13,
  },
  updatePassBtn: {
    backgroundColor: COLORS.ink,
    height: 48,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  updatePassText: {
    fontFamily: FONTS.bodySemi,
    fontSize: 14,
    color: '#FFFFFF',
  },
  infoTitle: {
    fontFamily: FONTS.headingBold,
    fontSize: 17,
    color: COLORS.ink,
  },
  infoSub: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.ink,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.coral,
    borderRadius: RADII.pill,
    borderWidth: 1.6,
    borderColor: COLORS.ink,
    height: 54,
    marginTop: 6,
  },
  logoutText: {
    fontFamily: FONTS.headingBold,
    fontSize: 15,
    color: COLORS.ink,
  },
});
