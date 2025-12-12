// Цветовая схема приложения
export const colors = {
  bg: '#0B0F0D',
  surface: '#121816',
  border: '#1B2A24',
  text: '#C9D2CD',
  textStrong: '#F2F6F4',
  primary: '#27E08A',
  primaryDark: '#1FBF75',
  danger: '#FF5A4E',
} as const

// Градиенты
export const gradients = {
  bg: 'linear-gradient(180deg, #0B0F0D 0%, #121816 100%)',
  primary: 'linear-gradient(135deg, #27E08A 0%, #1FBF75 100%)',
} as const

// Эффекты и тени
export const effects = {
  primaryGlow: '0 0 0 1px rgba(39,224,138,0.25), 0 0 12px rgba(39,224,138,0.35)',
  primaryGlowSubtle: '0 0 0 1px rgba(39,224,138,0.25)',
  overlayDark: 'rgba(0,0,0,0.8)',
} as const

// Вспомогательные стили для часто используемых комбинаций
export const commonStyles = {
  card: {
    background: colors.surface,
    border: `1px solid ${colors.border}`,
  },
  cardDark: {
    background: colors.bg,
    border: `1px solid ${colors.border}`,
  },
  primaryButton: {
    background: gradients.primary,
    color: colors.bg,
    fontWeight: 600,
    boxShadow: effects.primaryGlow,
  },
  secondaryButton: {
    background: colors.surface,
    color: colors.text,
    border: `1px solid ${colors.border}`,
  },
  dangerButton: {
    background: colors.danger,
    color: colors.textStrong,
  },
  input: {
    border: `1px solid ${colors.border}`,
    background: colors.bg,
    color: colors.textStrong,
  },
  selectedOption: {
    border: `2px solid ${colors.primary}`,
    background: 'rgba(39,224,138,0.1)',
    boxShadow: effects.primaryGlowSubtle,
  },
  unselectedOption: {
    border: `1px solid ${colors.border}`,
    background: colors.bg,
  },
} as const