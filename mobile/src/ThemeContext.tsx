import React, { createContext, useContext, useState, ReactNode } from 'react';

// Наші 4 улюблені теми
const themes = {
  light: { 
    bgMain: '#e0e5ec', textPrimary: '#3d4468', textSecondary: '#9499b7', 
    shadowDark: '#bec3cf', shadowLight: '#ffffff', accent: '#00c896', accentRed: '#ff3b5c' 
  },
  dark: { 
    bgMain: '#1a1d24', textPrimary: '#ffffff', textSecondary: '#a3aab5', 
    shadowDark: '#111318', shadowLight: '#262a32', accent: '#00e6ac', accentRed: '#ff5c77' 
  },
  pink: { 
    bgMain: '#fce4ec', textPrimary: '#5c4048', textSecondary: '#9c7b85', 
    shadowDark: '#dfc2cb', shadowLight: '#ffffff', accent: '#2bc48a', accentRed: '#ff6b81' 
  },
  blue: { 
    bgMain: '#e3f2fd', textPrimary: '#1e3a5f', textSecondary: '#5b7a99', 
    shadowDark: '#c1d6e8', shadowLight: '#ffffff', accent: '#007aff', accentRed: '#ff3b30' 
  }
};

// Типізуємо контекст, щоб TS не сварився
const ThemeContext = createContext<any>(null);

// Типізуємо пропси для ThemeProvider
export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [themeName, setThemeName] = useState('light');

  const toggleTheme = () => {
    setThemeName((prev) => {
      if (prev === 'light') return 'dark';
      if (prev === 'dark') return 'pink';
      if (prev === 'pink') return 'blue';
      return 'light';
    });
  };

  return (
    <ThemeContext.Provider value={{ themeName, theme: (themes as any)[themeName], toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);