import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as ImagePicker from 'expo-image-picker';
import { Camera, Settings, Tags } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AVATAR_PRESETS, AvatarIllustration } from '../components/Assets';
import { FloatingInput } from '../components/CommonUI';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { COLORS, FONTS, RADII } from '../theme/tokens';
import { MainTabParamList, RootStackParamList } from '../types';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Profile'>,
  NativeStackScreenProps<RootStackParamList>
>;

export const ProfileScreen: React.FC<Props> = ({ navigation }) => {
  const { theme } = useTheme();
  const { showToast } = useToast();
  const { profile, user, tasks, categories, updateProfile } = useApp();

  const [fullName, setFullName] = useState(profile?.full_name ?? 'Alex');
  const [avatarId, setAvatarId] = useState(profile?.avatar_id ?? 'avatar-1');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(
    profile?.avatar_url ?? null
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name);
      setAvatarId(profile.avatar_id);
      setAvatarUrl(profile.avatar_url);
    }
  }, [profile]);

  const doneCount = tasks.filter((t) => t.status === 'done').length;

  const handlePickPhoto = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      showToast('Permission to access photos was denied.', 'error');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled && result.assets[0]?.uri) {
      setAvatarUrl(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    if (!fullName.trim()) {
      showToast('Name cannot be empty.', 'error');
      return;
    }
    setSaving(true);
    try {
      const { error } = await updateProfile({
        full_name: fullName.trim(),
        avatar_id: avatarId,
        avatar_url: avatarUrl,
      });
      if (error) showToast(error, 'error');
      else showToast('Profile saved!');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Top bar */}
        <View style={styles.topBar}>
          <Text style={[styles.title, { color: theme.text }]}>
            Pro<Text style={styles.italic}>file</Text>
          </Text>
          <View style={styles.topActions}>
            <TouchableOpacity
              onPress={() => navigation.navigate('Categories')}
              style={[
                styles.iconBtn,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <Tags size={19} color={theme.text} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => navigation.navigate('Settings')}
              style={[
                styles.iconBtn,
                { backgroundColor: COLORS.yellow, borderColor: COLORS.ink },
              ]}
            >
              <Settings size={19} color={COLORS.ink} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Avatar card */}
        <View
          style={[
            styles.avatarCard,
            { backgroundColor: COLORS.lavender },
          ]}
        >
          <View style={styles.avatarCenter}>
            <AvatarIllustration
              avatarId={avatarId}
              avatarUrl={avatarUrl}
              size={88}
            />
            <TouchableOpacity onPress={handlePickPhoto} style={styles.photoBtn}>
              <Camera size={14} color={COLORS.ink} />
              <Text style={styles.photoBtnText}>Change photo</Text>
            </TouchableOpacity>
          </View>

          {/* 6 illustrated avatar presets */}
          <Text style={styles.presetLabel}>Or pick an illustration</Text>
          <View style={styles.presetRow}>
            {AVATAR_PRESETS.map((p) => {
              const selected = !avatarUrl && avatarId === p.id;
              return (
                <TouchableOpacity
                  key={p.id}
                  onPress={() => {
                    setAvatarUrl(null);
                    setAvatarId(p.id);
                  }}
                  style={[
                    styles.presetItem,
                    selected && styles.presetSelected,
                  ]}
                >
                  <AvatarIllustration avatarId={p.id} size={40} />
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Simple stats tiles */}
        <View style={styles.statsRow}>
          <View style={[styles.statBox, { backgroundColor: COLORS.yellow }]}>
            <Text style={styles.statNum}>{tasks.length}</Text>
            <Text style={styles.statLabel}>Tasks</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: COLORS.mint }]}>
            <Text style={styles.statNum}>{doneCount}</Text>
            <Text style={styles.statLabel}>Done</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: COLORS.pink }]}>
            <Text style={styles.statNum}>{categories.length}</Text>
            <Text style={styles.statLabel}>Categories</Text>
          </View>
        </View>

        {/* Editable fields */}
        <View style={styles.form}>
          <FloatingInput
            label="Full Name"
            value={fullName}
            onChangeText={setFullName}
            placeholder="Alex"
          />
          <FloatingInput
            label="Email (read only)"
            value={profile?.email || user?.email || ''}
            onChangeText={() => {}}
            editable={false}
          />
          <TouchableOpacity
            activeOpacity={0.88}
            onPress={handleSave}
            disabled={saving}
            style={styles.saveBtn}
          >
            {saving ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.saveBtnText}>Save Profile</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 120,
    gap: 18,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  topActions: {
    flexDirection: 'row',
    gap: 8,
  },
  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarCard: {
    borderRadius: RADII.card,
    borderWidth: 1.6,
    borderColor: COLORS.ink,
    padding: 18,
    gap: 14,
    alignItems: 'center',
  },
  avatarCenter: {
    alignItems: 'center',
    gap: 10,
  },
  photoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: RADII.pill,
    borderWidth: 1.3,
    borderColor: COLORS.ink,
  },
  photoBtnText: {
    fontFamily: FONTS.bodySemi,
    fontSize: 12,
    color: COLORS.ink,
  },
  presetLabel: {
    fontFamily: FONTS.bodySemi,
    fontSize: 12,
    color: COLORS.ink,
  },
  presetRow: {
    flexDirection: 'row',
    gap: 8,
  },
  presetItem: {
    padding: 2,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  presetSelected: {
    borderColor: COLORS.ink,
    backgroundColor: '#FFFFFF',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statBox: {
    flex: 1,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    paddingVertical: 14,
    alignItems: 'center',
    gap: 2,
  },
  statNum: {
    fontFamily: FONTS.headingBold,
    fontSize: 24,
    color: COLORS.ink,
  },
  statLabel: {
    fontFamily: FONTS.bodySemi,
    fontSize: 12,
    color: COLORS.ink,
  },
  form: {
    gap: 14,
  },
  saveBtn: {
    backgroundColor: COLORS.ink,
    height: 54,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  saveBtnText: {
    fontFamily: FONTS.headingBold,
    fontSize: 15,
    color: '#FFFFFF',
  },
});
