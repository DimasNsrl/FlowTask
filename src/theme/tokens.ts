export const PASTEL_COLORS = [
  { name: 'Butter Yellow', hex: '#FFD966' },
  { name: 'Bubblegum Pink', hex: '#F6B8DD' },
  { name: 'Sage Green', hex: '#A8B77A' },
  { name: 'Lavender', hex: '#B9B2F0' },
  { name: 'Coral', hex: '#F4958C' },
  { name: 'Mint', hex: '#A7E3D6' },
  { name: 'Sky Blue', hex: '#B7C9F2' },
] as const;

export const COLORS = {
  cream: '#FBF5E9',
  ink: '#1B1B1F',
  darkBg: '#121216',
  darkSurface: '#1D1D23',
  lightSurface: '#FFFDF8',
  yellow: '#FFD966',
  pink: '#F6B8DD',
  sage: '#A8B77A',
  lavender: '#B9B2F0',
  coral: '#F4958C',
  mint: '#A7E3D6',
  sky: '#B7C9F2',
  danger: '#E05252',
  success: '#3FA76C',
};

export interface AppTheme {
  isDark: boolean;
  bg: string;
  surface: string;
  surfaceAlt: string;
  text: string;
  textMuted: string;
  border: string;
  ink: string;
  tabBarBg: string;
  tabBarIcon: string;
  tabBarActiveCircle: string;
  tabBarActiveIcon: string;
  centerBtnBg: string;
  centerBtnIcon: string;
  inputBg: string;
}

export const lightTheme: AppTheme = {
  isDark: false,
  bg: COLORS.cream,
  surface: COLORS.lightSurface,
  surfaceAlt: '#F3EBDC',
  text: COLORS.ink,
  textMuted: '#63626C',
  border: COLORS.ink,
  ink: COLORS.ink,
  tabBarBg: COLORS.ink,
  tabBarIcon: '#FFFFFF',
  tabBarActiveCircle: COLORS.yellow,
  tabBarActiveIcon: COLORS.ink,
  centerBtnBg: '#FFFFFF',
  centerBtnIcon: COLORS.ink,
  inputBg: '#FFFDF8',
};

export const darkTheme: AppTheme = {
  isDark: true,
  bg: COLORS.darkBg,
  surface: COLORS.darkSurface,
  surfaceAlt: '#26262E',
  text: COLORS.cream,
  textMuted: '#A7A6B2',
  border: '#34343F',
  ink: COLORS.ink,
  tabBarBg: COLORS.cream,
  tabBarIcon: COLORS.ink,
  tabBarActiveCircle: COLORS.pink,
  tabBarActiveIcon: COLORS.ink,
  centerBtnBg: COLORS.ink,
  centerBtnIcon: '#FFFFFF',
  inputBg: '#1D1D23',
};

export const FONTS = {
  headingBold: 'SpaceGrotesk_700Bold',
  headingSemi: 'SpaceGrotesk_600SemiBold',
  headingMedium: 'SpaceGrotesk_500Medium',
  italicSerif: 'InstrumentSerif_400Regular_Italic',
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  bodySemi: 'Inter_600SemiBold',
  bodyBold: 'Inter_700Bold',
};

export const RADII = {
  card: 28,
  input: 20,
  pill: 999,
  tile: 24,
};

export const MOTION = {
  fast: 120,
  base: 220,
  slow: 360,
};
