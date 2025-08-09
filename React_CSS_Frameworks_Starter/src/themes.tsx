export const themes = {
  dark_mode: {
    '--bg-primary': '#111827',
    '--bg-secondary': '#1F2937',
    '--bg-tertiary': '#374151',
    '--text-primary': '#F9FAFB',
    '--text-secondary': '#D1D5DB',
    '--accent-color': '#2563EB',
    '--accent-hover': '#1D4ED8',
    '--border-color': '#374151',
  },
  light_mode: {
    '--bg-primary': '#F9FAFB',
    '--bg-secondary': '#FFFFFF',
    '--bg-tertiary': '#E5E7EB',
    '--text-primary': '#111827',
    '--text-secondary': '#4B5563',
    '--accent-color': '#3B82F6',
    '--accent-hover': '#2563EB',
    '--border-color': '#E5E7EB',
  },
  ocean_breeze: {
    '--bg-primary': '#0f172a',
    '--bg-secondary': '#1e293b',
    '--bg-tertiary': '#334155',
    '--text-primary': '#e2e8f0',
    '--text-secondary': '#94a3b8',
    '--accent-color': '#0ea5e9',
    '--accent-hover': '#0284c7',
    '--border-color': '#334155',
  },
};

export type ThemeName = keyof typeof themes;

export const applyTheme = (themeName: ThemeName) => {
  const theme = themes[themeName];
  const root = document.documentElement;
  Object.keys(theme).forEach((cssVar) => {
    root.style.setProperty(cssVar, theme[cssVar as keyof typeof theme]);
  });
};