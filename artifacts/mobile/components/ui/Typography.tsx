import React from 'react';
import { Text as RNText, TextStyle, StyleSheet, TextProps as RNTextProps } from 'react-native';
import { useColors } from '@/hooks/useColors';

interface TextProps extends RNTextProps {
  variant?: 'h1' | 'h2' | 'h3' | 'body' | 'label' | 'caption' | 'mono';
  weight?: 'regular' | 'medium' | 'semibold' | 'bold';
  color?: string;
  muted?: boolean;
}

export function Text({ variant = 'body', weight = 'regular', color, muted, style, children, ...props }: TextProps) {
  const theme = useColors();

  const getFontSize = () => {
    switch (variant) {
      case 'h1': return 32;
      case 'h2': return 24;
      case 'h3': return 18;
      case 'body': return 16;
      case 'label': return 14;
      case 'caption': return 12;
      case 'mono': return 13;
      default: return 16;
    }
  };

  const getFontFamily = () => {
    if (variant === 'mono') {
      // Fallback for mono if not explicitly loaded, else regular font
      return 'Inter_400Regular';
    }
    switch (weight) {
      case 'medium': return 'Inter_500Medium';
      case 'semibold': return 'Inter_600SemiBold';
      case 'bold': return 'Inter_700Bold';
      default: return 'Inter_400Regular';
    }
  };

  const textColor = color || (muted ? theme.mutedForeground : theme.foreground);

  return (
    <RNText
      style={[
        {
          fontSize: getFontSize(),
          fontFamily: getFontFamily(),
          color: textColor,
          letterSpacing: variant === 'h1' || variant === 'h2' ? -0.5 : variant === 'label' || variant === 'caption' ? 0.5 : 0,
        },
        style,
      ]}
      {...props}
    >
      {children}
    </RNText>
  );
}
