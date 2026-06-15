export type ThemeName = 'minimal' | 'pear' | 'cheech' | 'chong';
export type ThemeVariant = 'light' | 'dark';

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceLight: string;
  surfaceAlt: string;
  primary: string;
  primaryDark: string;
  primaryLight?: string;
  secondary: string;
  text: string;
  textSecondary: string;
  textTertiary?: string;
  accent: string;
  accentLight?: string;
  success: string;
  warning: string;
  error: string;
  border: string;
  borderLight?: string;
  shadow?: string;
  glass?: string;
  paper?: string;
  burlap?: string;
  sandstone?: string;
  marble?: string;
  glossy?: string;
}

export interface Theme {
  name: ThemeName;
  label: string;
  light: ThemeColors;
  dark: ThemeColors;
  texture?: {
    background?: 'sandstone' | 'marble' | 'paper' | 'burlap' | 'glossy' | 'glass';
    surface?: 'sandstone' | 'marble' | 'paper' | 'burlap' | 'glossy' | 'glass';
    primary?: 'glossy';
  };
  hasSmokeAnimation: boolean;
}

export const themes: Record<ThemeName, Theme> = {
  minimal: {
    name: 'minimal',
    label: 'Warm Minimalism',
    hasSmokeAnimation: false,
    texture: {
      background: 'marble',
      surface: 'sandstone',
      primary: 'glossy',
    },
    light: {
      background: '#FAF7F2',
      surface: '#F5F0E8',
      surfaceLight: '#EBE5DA',
      surfaceAlt: '#E8E0D5',
      primary: '#C4A77D',
      primaryDark: '#A68B5B',
      primaryLight: '#D4BC94',
      secondary: '#8B7355',
      text: '#2D2520',
      textSecondary: '#6B5E52',
      textTertiary: '#9A8A78',
      accent: '#D4A574',
      accentLight: '#E8C9A8',
      success: '#6B8E5A',
      warning: '#D4A020',
      error: '#C75050',
      border: '#D4CCC0',
      borderLight: '#E8E0D5',
      shadow: 'rgba(45, 37, 32, 0.08)',
      sandstone: '#E5DDD0',
      marble: '#F0EBE3',
      glossy: '#D4B888',
    },
    dark: {
      background: '#1D1814',
      surface: '#2D2520',
      surfaceLight: '#3D352C',
      surfaceAlt: '#4A4035',
      primary: '#C4A77D',
      primaryDark: '#A68B5B',
      primaryLight: '#D4BC94',
      secondary: '#B8A080',
      text: '#FAF7F2',
      textSecondary: '#B8A898',
      textTertiary: '#8A7E6E',
      accent: '#C4935A',
      accentLight: '#D4B888',
      success: '#8BA87A',
      warning: '#D4A020',
      error: '#E07070',
      border: '#4A4035',
      borderLight: '#5A5045',
      shadow: 'rgba(0, 0, 0, 0.3)',
      sandstone: '#3D352C',
      marble: '#2D2520',
      glossy: '#A68B5B',
    },
  },

  pear: {
    name: 'pear',
    label: 'Pear',
    hasSmokeAnimation: false,
    texture: {
      background: 'glass',
      surface: 'glass',
    },
    light: {
      background: '#E8EFE9',
      surface: '#F0F5EF',
      surfaceLight: '#E5EBE3',
      surfaceAlt: '#DAE5D8',
      primary: '#7FA86C',
      primaryDark: '#5A8A4C',
      primaryLight: '#A0C88C',
      secondary: '#5A7A5C',
      text: '#1A2B1C',
      textSecondary: '#4A5A4C',
      textTertiary: '#6A7A6C',
      accent: '#9DBF88',
      accentLight: '#B8D4A8',
      success: '#6B8E5A',
      warning: '#C4A020',
      error: '#C45A5A',
      border: '#C5D5C8',
      borderLight: '#DAE5D8',
      shadow: 'rgba(26, 43, 28, 0.1)',
      glass: 'rgba(255, 255, 255, 0.4)',
    },
    dark: {
      background: '#0D1A0F',
      surface: '#152B1A',
      surfaceLight: '#1E3A26',
      surfaceAlt: '#284A32',
      primary: '#9DBF88',
      primaryDark: '#7FA86C',
      primaryLight: '#B8D4A8',
      secondary: '#8AAB8C',
      text: '#E8EFE9',
      textSecondary: '#A8B8A8',
      textTertiary: '#788878',
      accent: '#7FA86C',
      accentLight: '#A0C88C',
      success: '#8BAA7A',
      warning: '#C4A020',
      error: '#E07070',
      border: '#284A32',
      borderLight: '#385A42',
      shadow: 'rgba(0, 0, 0, 0.4)',
      glass: 'rgba(255, 255, 255, 0.05)',
    },
  },

  cheech: {
    name: 'cheech',
    label: 'Cheech',
    hasSmokeAnimation: true,
    texture: {
      background: 'paper',
      surface: 'paper',
    },
    light: {
      background: '#FFF5E0',
      surface: '#FFFAF0',
      surfaceLight: '#FFF0D8',
      surfaceAlt: '#FFE8C8',
      primary: '#FF9F1C',
      primaryDark: '#E88A00',
      primaryLight: '#FFBF4D',
      secondary: '#FF7A2C',
      text: '#2D2000',
      textSecondary: '#5A4800',
      textTertiary: '#807000',
      accent: '#FFD700',
      accentLight: '#FFE44D',
      success: '#8AC44A',
      warning: '#FFBF00',
      error: '#FF5555',
      border: '#E8D8B8',
      borderLight: '#F0E0C8',
      shadow: 'rgba(45, 32, 0, 0.1)',
      paper: '#FFFAE8',
    },
    dark: {
      background: '#2D2000',
      surface: '#3D2A00',
      surfaceLight: '#4D3800',
      surfaceAlt: '#5D4600',
      primary: '#FFBF4D',
      primaryDark: '#FF9F1C',
      primaryLight: '#FFD888',
      secondary: '#FFA040',
      text: '#FFF5E0',
      textSecondary: '#C8B898',
      textTertiary: '#A89850',
      accent: '#FFD700',
      accentLight: '#FFE44D',
      success: '#9AD85A',
      warning: '#FFD700',
      error: '#FF7070',
      border: '#5D4600',
      borderLight: '#6D5400',
      shadow: 'rgba(0, 0, 0, 0.3)',
      paper: '#3D2A00',
    },
  },

  chong: {
    name: 'chong',
    label: 'Chong',
    hasSmokeAnimation: true,
    texture: {
      background: 'burlap',
      surface: 'burlap',
    },
    light: {
      background: '#D4A574',
      surface: '#E0C9A8',
      surfaceLight: '#D0B890',
      surfaceAlt: '#C8B088',
      primary: '#8B5A2B',
      primaryDark: '#6B4020',
      primaryLight: '#A87040',
      secondary: '#B87840',
      text: '#2D1B0A',
      textSecondary: '#5A4030',
      textTertiary: '#806050',
      accent: '#C48040',
      accentLight: '#D8A060',
      success: '#6B8A4A',
      warning: '#C48020',
      error: '#C85050',
      border: '#B8A080',
      borderLight: '#C8B090',
      shadow: 'rgba(45, 27, 10, 0.15)',
      burlap: '#C8A888',
    },
    dark: {
      background: '#2D1B0A',
      surface: '#3D2820',
      surfaceLight: '#4A3528',
      surfaceAlt: '#584030',
      primary: '#C48040',
      primaryDark: '#A86830',
      primaryLight: '#D8A060',
      secondary: '#C87840',
      text: '#D4A574',
      textSecondary: '#A88860',
      textTertiary: '#786848',
      accent: '#C48040',
      accentLight: '#D8A060',
      success: '#8AA86A',
      warning: '#C48020',
      error: '#E06060',
      border: '#584030',
      borderLight: '#685040',
      shadow: 'rgba(0, 0, 0, 0.4)',
      burlap: '#3D2818',
    },
  },
};

export const getTheme = (name: ThemeName): Theme => themes[name];

export const getThemeColors = (name: ThemeName, variant: ThemeVariant): ThemeColors => {
  return variant === 'light' ? themes[name].light : themes[name].dark;
};

export const getStrainColors = (): Record<StrainType, string> => ({
  sativa: '#f4a261',
  indica: '#9c4a7d',
  hybrid: '#4a9c6d',
  ruderalis: '#607d8b',
});

export const strainColors = getStrainColors();

export const getConsumptionMethods = () => [
  { value: 'joint', label: 'Joint', icon: 'JointIcon' },
  { value: 'loose_leaf', label: 'Loose Leaf', icon: 'LooseLeafIcon' },
  { value: 'edible', label: 'Edible', icon: 'EdiblesIcon' },
  { value: 'drink', label: 'Drink', icon: 'DrinksIcon' },
  { value: 'tincture', label: 'Tincture', icon: 'TinctureIcon' },
  { value: 'vape', label: 'Vape', icon: 'TinctureIcon' },
  { value: 'other', label: 'Other', icon: 'EyedropperIcon' },
];

export const getEffects = () => [
  'Relaxed', 'Happy', 'Euphoric', 'Creative', 'Energetic',
  'Sleepy', 'Hungry', 'Talkative', 'Focused', 'Uplifted',
  'Anxious', 'Paranoid', 'Dry mouth', 'Red eyes', 'Dizzy'
];

export const getFlavors = () => [
  'Earthy', 'Citrus', 'Sweet', 'Berry', 'Pine', 'Skunky',
  'Spicy', 'Woody', 'Flowery', 'Tropical', 'Lemon', 'Grape'
];

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const borderRadius = {
  sm: 4,
  md: 8,
  lg: 16,
  xl: 24,
  full: 9999,
};

export type StrainType = 'sativa' | 'indica' | 'hybrid' | 'ruderalis';

export const getStrainTypes = () => strainColors
  ? Object.entries(strainColors).map(([value, color]) => ({ value, label: value.charAt(0).toUpperCase() + value.slice(1), color }))
  : [];

export const strainTypes = getStrainTypes();

export const consumptionMethods = getConsumptionMethods();

export const effects = getEffects();

export const flavors = getFlavors();