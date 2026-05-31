// Dark "Gangs of MM" palette — see SKILL.md §2. Never hardcode hex in screens.
export const colors = {
  // Canvas
  bg: '#0A0A0C',
  surface: '#16151B',
  surfaceAlt: '#201F27',
  hairline: '#2A2932',

  // Text (silver scale)
  ink: '#F2F3F5',
  silver: '#C8CCD2',
  inkMuted: '#8A8A93',
  inkFaint: '#5A5A63',

  // Brand
  red: '#C8102E',
  redBright: '#E4233C',
  redDeep: '#7A0A1A',

  // Status
  arrived: '#36C26B',
  notComing: '#E4233C',
  pending: '#6E6E78',

  // Card accent fills (dark, desaturated)
  cardRed: '#2A0E13',
  cardSteel: '#1B1E24',
  cardGold: '#241E10',
  cardViolet: '#1E1726',

  white: '#FFFFFF',
  black: '#000000',
} as const;

export const gradients = {
  silver: ['#FFFFFF', '#C8CCD2', '#8A8E96'] as const,
  blood: ['#E4233C', '#C8102E', '#7A0A1A'] as const,
  steel: ['#201F27', '#16151B'] as const,
};

// Rotation for lists so consecutive cards never share a fill.
export const cardRotation = [
  colors.cardSteel,
  colors.cardRed,
  colors.cardGold,
  colors.cardViolet,
] as const;
