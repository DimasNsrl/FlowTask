import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ArrowLeft } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlobShape, StarburstShape } from '../components/Assets';
import { FloatingInput } from '../components/CommonUI';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { COLORS, FONTS, RADII } from '../theme/tokens';
import { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Auth'>;
type AuthMode = 'login' | 'register' | 'forgot';

export const AuthScreen: React.FC<Props> = ({ navigation, route }) => {
  const { theme } = useTheme();
  const { showToast } = useToast();
  const { signIn, signUp, resetPassword } = useApp();

  const [mode, setMode] = useState<AuthMode>(route.params?.initialMode ?? 'login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [errors, setErrors] = useState<{
    fullName?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
    general?: string;
  }>({});

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setErrors({});
  };

  const validate = () => {
    const nextErrors: typeof errors = {};
    const emailTrimmed = email.trim();

    if (!emailTrimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
      nextErrors.email = 'Please enter a valid email address.';
    }

    if (mode !== 'forgot') {
      if (!password || password.length < 6) {
        nextErrors.password = 'Password must be at least 6 characters.';
      }
    }

    if (mode === 'register') {
      if (!fullName.trim()) {
        nextErrors.fullName = 'Please enter your name.';
      }
      if (confirmPassword !== password) {
        nextErrors.confirmPassword = 'Passwords do not match.';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSubmitting(true);
    setErrors({});

    try {
      if (mode === 'login') {
        const { error } = await signIn(email.trim(), password);
        if (error) {
          setErrors({ general: error });
        } else {
          showToast('Welcome back!');
        }
      } else if (mode === 'register') {
        const { error, needsConfirmation } = await signUp(
          fullName.trim(),
          email.trim(),
          password
        );
        if (error) {
          setErrors({ general: error });
        } else if (needsConfirmation) {
          showToast('Check your email to confirm your account.', 'info');
          setMode('login');
        } else {
          showToast('Account created!');
        }
      } else {
        const { error } = await resetPassword(email.trim());
        if (error) {
          setErrors({ general: error });
        } else {
          showToast('Reset link sent to your email.', 'info');
          setMode('login');
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Decorative shapes */}
          <View style={styles.decoRight} pointerEvents="none">
            <BlobShape size={105} color={COLORS.lavender} stroke />
          </View>
          <View style={styles.decoStar} pointerEvents="none">
            <StarburstShape size={46} color={COLORS.yellow} />
          </View>

          <TouchableOpacity
            onPress={() =>
              mode === 'forgot'
                ? switchMode('login')
                : navigation.goBack()
            }
            style={[
              styles.backBtn,
              { backgroundColor: theme.surface, borderColor: theme.border },
            ]}
          >
            <ArrowLeft size={20} color={theme.text} />
          </TouchableOpacity>

          {/* Headline */}
          <View style={styles.headerBlock}>
            <Text style={[styles.title, { color: theme.text }]}>
              {mode === 'login' && (
                <>
                  Welcome <Text style={styles.italic}>back.</Text>
                </>
              )}
              {mode === 'register' && (
                <>
                  Join <Text style={styles.italic}>TaskFlow.</Text>
                </>
              )}
              {mode === 'forgot' && (
                <>
                  Reset <Text style={styles.italic}>password.</Text>
                </>
              )}
            </Text>
            <Text style={[styles.subtitle, { color: theme.textMuted }]}>
              {mode === 'login' && 'Sign in to sync your tasks across devices.'}
              {mode === 'register' && 'Create your account to start organizing.'}
              {mode === 'forgot' && 'Enter your email and we will send a reset link.'}
            </Text>
          </View>

          {!!errors.general && (
            <View style={styles.errorBanner}>
              <Text style={styles.errorBannerText}>{errors.general}</Text>
            </View>
          )}

          {/* Form */}
          <View style={styles.form}>
            {mode === 'register' && (
              <FloatingInput
                label="Full Name"
                value={fullName}
                onChangeText={setFullName}
                placeholder="Alex Morgan"
                autoCapitalize="words"
                error={errors.fullName}
              />
            )}

            <FloatingInput
              label="Email"
              value={email}
              onChangeText={setEmail}
              placeholder="alex@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              error={errors.email}
            />

            {mode !== 'forgot' && (
              <FloatingInput
                label="Password"
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                secureTextEntry
                autoCapitalize="none"
                error={errors.password}
              />
            )}

            {mode === 'register' && (
              <FloatingInput
                label="Confirm Password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="••••••••"
                secureTextEntry
                autoCapitalize="none"
                error={errors.confirmPassword}
              />
            )}

            {mode === 'login' && (
              <TouchableOpacity
                onPress={() => switchMode('forgot')}
                style={styles.forgotLink}
              >
                <Text style={[styles.forgotText, { color: theme.text }]}>
                  Forgot password?
                </Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              activeOpacity={0.88}
              onPress={handleSubmit}
              disabled={submitting}
              style={styles.submitBtn}
            >
              {submitting ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.submitText}>
                  {mode === 'login'
                    ? 'Login'
                    : mode === 'register'
                    ? 'Create Account'
                    : 'Send reset link'}
                </Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Footer switcher */}
          <View style={styles.footer}>
            {mode === 'login' ? (
              <TouchableOpacity onPress={() => switchMode('register')}>
                <Text style={[styles.footerText, { color: theme.textMuted }]}>
                  Don&apos;t have an account?{' '}
                  <Text style={[styles.footerLink, { color: theme.text }]}>
                    Register
                  </Text>
                </Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity onPress={() => switchMode('login')}>
                <Text style={[styles.footerText, { color: theme.textMuted }]}>
                  Already have an account?{' '}
                  <Text style={[styles.footerLink, { color: theme.text }]}>
                    Login
                  </Text>
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 14,
    paddingBottom: 32,
    gap: 22,
  },
  decoRight: {
    position: 'absolute',
    top: 10,
    right: -12,
    opacity: 0.9,
  },
  decoStar: {
    position: 'absolute',
    top: 78,
    right: 64,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerBlock: {
    marginTop: 8,
    gap: 8,
  },
  title: {
    fontFamily: FONTS.headingBold,
    fontSize: 38,
    lineHeight: 42,
  },
  italic: {
    fontFamily: FONTS.italicSerif,
    fontSize: 42,
    fontStyle: 'italic',
  },
  subtitle: {
    fontFamily: FONTS.body,
    fontSize: 15,
    lineHeight: 22,
  },
  errorBanner: {
    backgroundColor: COLORS.coral,
    borderRadius: RADII.input,
    borderWidth: 1.5,
    borderColor: COLORS.ink,
    padding: 14,
  },
  errorBannerText: {
    fontFamily: FONTS.bodySemi,
    fontSize: 13,
    color: COLORS.ink,
  },
  form: {
    gap: 14,
  },
  forgotLink: {
    alignSelf: 'flex-end',
  },
  forgotText: {
    fontFamily: FONTS.bodySemi,
    fontSize: 13,
    textDecorationLine: 'underline',
  },
  submitBtn: {
    marginTop: 6,
    backgroundColor: COLORS.ink,
    borderRadius: RADII.pill,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitText: {
    fontFamily: FONTS.headingBold,
    fontSize: 16,
    color: '#FFFFFF',
  },
  footer: {
    marginTop: 'auto',
    alignItems: 'center',
    paddingTop: 12,
  },
  footerText: {
    fontFamily: FONTS.body,
    fontSize: 14,
  },
  footerLink: {
    fontFamily: FONTS.bodySemi,
    textDecorationLine: 'underline',
  },
});
