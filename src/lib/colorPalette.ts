/**
 * Color Palette System
 * Generates consistent colors from text using a hash function
 * Provides 128 distinct, visually appealing colors
 */

/**
 * Calculate the contrast ratio between two colors
 * @param color1 - First color (hex)
 * @param color2 - Second color (hex)
 * @returns Contrast ratio (1-21)
 */
function getContrastRatio(color1: string, color2: string): number {
  const getLuminance = (color: string): number => {
    const hex = color.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16) / 255;
    const g = parseInt(hex.substr(2, 2), 16) / 255;
    const b = parseInt(hex.substr(4, 2), 16) / 255;
    
    const toLinear = (c: number) => c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    
    return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
  };
  
  const lum1 = getLuminance(color1);
  const lum2 = getLuminance(color2);
  
  const brightest = Math.max(lum1, lum2);
  const darkest = Math.min(lum1, lum2);
  
  return (brightest + 0.05) / (darkest + 0.05);
}

/**
 * Check if a color has sufficient contrast with white text
 * @param color - Background color (hex)
 * @returns true if contrast ratio >= 4.5 (WCAG AA standard)
 */
function hasGoodContrastWithWhite(color: string): boolean {
  return getContrastRatio(color, '#FFFFFF') >= 4.5;
}

// All available colors before filtering
const ALL_COLORS = [
  // Blues (16 colors)
  '#1E3A8A', '#1E40AF', '#2563EB', '#3B82F6', '#60A5FA', '#93C5FD', '#DBEAFE', '#EFF6FF',
  '#0F172A', '#1E293B', '#334155', '#475569', '#64748B', '#94A3B8', '#CBD5E1', '#E2E8F0',
  
  // Purples (16 colors)
  '#581C87', '#6B21A8', '#7C3AED', '#8B5CF6', '#A78BFA', '#C4B5FD', '#DDD6FE', '#EDE9FE',
  '#4C1D95', '#5B21B6', '#6D28D9', '#7C2D12', '#92400E', '#B45309', '#D97706', '#F59E0B',
  
  // Greens (16 colors)
  '#14532D', '#166534', '#15803D', '#16A34A', '#22C55E', '#4ADE80', '#86EFAC', '#BBFBBD',
  '#052E16', '#064E3B', '#065F46', '#047857', '#059669', '#10B981', '#34D399', '#6EE7B7',
  
  // Reds/Pinks (16 colors)
  '#7F1D1D', '#991B1B', '#DC2626', '#EF4444', '#F87171', '#FCA5A5', '#FECACA', '#FEF2F2',
  '#831843', '#9D174D', '#BE185D', '#DB2777', '#EC4899', '#F472B6', '#F9A8D4', '#FCE7F3',
  
  // Oranges/Yellows (16 colors)
  '#9A3412', '#C2410C', '#EA580C', '#F97316', '#FB923C', '#FCD34D', '#FEF3C7', '#FFFBEB',
  '#713F12', '#92400E', '#B45309', '#D97706', '#F59E0B', '#FBBF24', '#FCD34D', '#FEF3C7',
  
  // Teals/Cyans (16 colors)
  '#134E4A', '#115E59', '#0F766E', '#0D9488', '#14B8A6', '#5EEAD4', '#99F6E4', '#CCFBF1',
  '#164E63', '#155E75', '#0E7490', '#0891B2', '#06B6D4', '#22D3EE', '#67E8F9', '#A7F3D0',
  
  // Grays/Slates (16 colors)
  '#0F172A', '#1E293B', '#334155', '#475569', '#64748B', '#94A3B8', '#CBD5E1', '#F1F5F9',
  '#111827', '#1F2937', '#374151', '#4B5563', '#6B7280', '#9CA3AF', '#D1D5DB', '#F3F4F6',
  
  // Additional vibrant colors (16 colors)
  '#7E22CE', '#A21CAF', '#BE123C', '#C2410C', '#0891B2', '#059669', '#DC2626', '#EA580C',
  '#6366F1', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981', '#3B82F6', '#EF4444', '#8B5CF6'
];

// Filter colors to only include those with good contrast against white text
const COLOR_PALETTE = ALL_COLORS.filter(hasGoodContrastWithWhite);

/**
 * Simple hash function to convert string to number
 */
function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash);
}

/**
 * Get a color from the palette based on text input
 * @param text - The text to generate color for
 * @returns Hex color string
 */
export function getColorFromText(text: string): string {
  if (!text || text.length === 0) {
    return COLOR_PALETTE[0]; // Default color
  }
  
  const hash = hashString(text.toLowerCase().trim());
  const index = hash % COLOR_PALETTE.length;
  return COLOR_PALETTE[index];
}

/**
 * Get a lighter variant of the color (for backgrounds)
 * @param color - Hex color string
 * @param opacity - Opacity value (0-1)
 * @returns RGBA color string
 */
export function getColorWithOpacity(color: string, opacity: number = 0.2): string {
  // Convert hex to RGB
  const hex = color.replace('#', '');
  const r = parseInt(hex.substr(0, 2), 16);
  const g = parseInt(hex.substr(2, 2), 16);
  const b = parseInt(hex.substr(4, 2), 16);
  
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
}

/**
 * Get a contrasting color for the icon based on background
 * @param backgroundColor - Background hex color
 * @returns Contrasting color (white for dark backgrounds, original color for light backgrounds)
 */
export function getContrastingIconColor(backgroundColor: string): string {
  if (isColorDark(backgroundColor)) {
    return '#FFFFFF'; // White for dark backgrounds
  }
  return backgroundColor; // Original color for light backgrounds
}

/**
 * Get a darker variant of the color for better contrast
 * @param color - Hex color string
 * @param factor - Darkening factor (0-1, where 1 is black)
 * @returns Darker hex color
 */
export function getDarkerColor(color: string, factor: number = 0.3): string {
  const hex = color.replace('#', '');
  const r = parseInt(hex.substr(0, 2), 16);
  const g = parseInt(hex.substr(2, 2), 16);
  const b = parseInt(hex.substr(4, 2), 16);
  
  const darkenedR = Math.round(r * (1 - factor));
  const darkenedG = Math.round(g * (1 - factor));
  const darkenedB = Math.round(b * (1 - factor));
  
  const toHex = (n: number) => n.toString(16).padStart(2, '0');
  return `#${toHex(darkenedR)}${toHex(darkenedG)}${toHex(darkenedB)}`;
}

/**
 * Get multiple colors for a set of texts
 * @param texts - Array of text strings
 * @returns Array of hex colors
 */
export function getColorsFromTexts(texts: string[]): string[] {
  return texts.map(text => getColorFromText(text));
}

/**
 * Check if a color is dark (for determining text color)
 * @param color - Hex color string
 * @returns true if color is dark
 */
export function isColorDark(color: string): boolean {
  const hex = color.replace('#', '');
  const r = parseInt(hex.substr(0, 2), 16);
  const g = parseInt(hex.substr(2, 2), 16);
  const b = parseInt(hex.substr(4, 2), 16);
  
  // Calculate luminance
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.5;
}

export { COLOR_PALETTE };