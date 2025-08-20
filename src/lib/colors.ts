/**
 * Design System Color Palette
 * Based on the project's existing design tokens and color scheme
 */

export const colors = {
  // Primary Brand Colors
  primary: {
    50: '#EBF4FF',
    100: '#D1E7FF', 
    200: '#A6D0FF',
    300: '#7AB8FF',
    400: '#4EA0FF',
    500: '#2F7BFF', // Main primary from design system
    600: '#1F64E6', // Primary hover from design system
    700: '#1850CC',
    800: '#143DB3',
    900: '#0F2A80'
  },

  // Success Green
  success: {
    50: '#ECFDF5',
    100: '#D1FAE5',
    200: '#A7F3D0',
    300: '#6EE7B7',
    400: '#34D399',
    500: '#1FBF74', // Accent success from design system
    600: '#059669',
    700: '#047857',
    800: '#065F46',
    900: '#064E3B'
  },

  // Warning Orange/Yellow
  warning: {
    50: '#FFFBEB',
    100: '#FEF3C7',
    200: '#FDE68A',
    300: '#FCD34D',
    400: '#FBBF24',
    500: '#FFB020', // Accent warning from design system
    600: '#D97706',
    700: '#B45309',
    800: '#92400E',
    900: '#78350F'
  },

  // Danger Red
  danger: {
    50: '#FEF2F2',
    100: '#FEE2E2',
    200: '#FECACA',
    300: '#FCA5A5',
    400: '#F87171',
    500: '#E04646', // Accent danger from design system
    600: '#DC2626',
    700: '#B91C1C',
    800: '#991B1B',
    900: '#7F1D1D'
  },

  // Purple for Admin roles
  purple: {
    50: '#FAF5FF',
    100: '#F3E8FF',
    200: '#E9D5FF',
    300: '#D8B4FE',
    400: '#C084FC',
    500: '#7B61FF', // From chart colors
    600: '#9333EA',
    700: '#7C3AED',
    800: '#6B21A8',
    900: '#581C87'
  },

  // Teal for special roles
  teal: {
    50: '#F0FDFA',
    100: '#CCFBF1',
    200: '#99F6E4',
    300: '#5EEAD4',
    400: '#2DD4BF',
    500: '#14B8A6',
    600: '#0D9488',
    700: '#0F766E',
    800: '#115E59',
    900: '#134E4A'
  },

  // Pink for special statuses
  pink: {
    50: '#FDF2F8',
    100: '#FCE7F3',
    200: '#FBCFE8',
    300: '#F9A8D4',
    400: '#F472B6',
    500: '#F15BB5', // From chart colors
    600: '#EC4899',
    700: '#DB2777',
    800: '#BE185D',
    900: '#9D174D'
  },

  // Gray Scale (from design system)
  gray: {
    50: '#F5F6F7', // bg-subtle from design system
    100: '#E3E6EA', // border from design system  
    200: '#D1D5DB',
    300: '#98A2B3', // muted from design system
    400: '#6B7280',
    500: '#4A4F57', // text-secondary from design system
    600: '#374151',
    700: '#1F2937',
    800: '#111418', // dark bg-surface
    900: '#111111'  // text-primary from design system
  }
} as const;

/**
 * Semantic color mappings for user interface elements
 */
export const semanticColors = {
  // Status Colors
  status: {
    active: colors.success[500],
    inactive: colors.gray[400], 
    blocked: colors.danger[500],
    suspended: colors.warning[500],
    invited: colors.primary[500],
  },
  
  // Role Colors
  role: {
    admin: colors.danger[500],      // Red for high privilege
    superadmin: colors.purple[500], // Purple for highest privilege
    manager: colors.primary[500],   // Blue for management
    agent: colors.teal[500],        // Teal for agents
    user: colors.gray[500],         // Gray for regular users
    customer: colors.gray[400],     // Light gray for customers
    cashier: colors.warning[500],   // Orange for cashier
  }
} as const;

/**
 * Badge color variants based on the semantic colors
 */
export const badgeVariants = {
  // Status badge styles
  status: {
    active: {
      bg: colors.success[50],
      text: colors.success[700],
      border: colors.success[200]
    },
    inactive: {
      bg: colors.gray[50],
      text: colors.gray[700],
      border: colors.gray[200]
    },
    blocked: {
      bg: colors.danger[50],
      text: colors.danger[700],
      border: colors.danger[200]
    },
    suspended: {
      bg: colors.warning[50],
      text: colors.warning[700],
      border: colors.warning[200]
    },
    invited: {
      bg: colors.primary[50],
      text: colors.primary[700],
      border: colors.primary[200]
    }
  },
  
  // Role badge styles
  role: {
    admin: {
      bg: colors.danger[50],
      text: colors.danger[700],
      border: colors.danger[200]
    },
    superadmin: {
      bg: colors.purple[50],
      text: colors.purple[700], 
      border: colors.purple[200]
    },
    manager: {
      bg: colors.primary[50],
      text: colors.primary[700],
      border: colors.primary[200]
    },
    agent: {
      bg: colors.teal[50],
      text: colors.teal[700],
      border: colors.teal[200]
    },
    user: {
      bg: colors.gray[50],
      text: colors.gray[700],
      border: colors.gray[200]
    },
    customer: {
      bg: colors.gray[50],
      text: colors.gray[600],
      border: colors.gray[200]
    },
    cashier: {
      bg: colors.warning[50],
      text: colors.warning[700],
      border: colors.warning[200]
    }
  }
} as const;