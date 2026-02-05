import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
    const [isDarkMode, setIsDarkMode] = useState(false);

    useEffect(() => {
        loadTheme();
    }, []);

    const loadTheme = async () => {
        try {
            const savedTheme = await AsyncStorage.getItem('theme');
            if (savedTheme) {
                setIsDarkMode(savedTheme === 'dark');
            }
        } catch (error) {
            console.log('Error loading theme:', error);
        }
    };

    const toggleTheme = async () => {
        try {
            const newMode = !isDarkMode;
            setIsDarkMode(newMode);
            await AsyncStorage.setItem('theme', newMode ? 'dark' : 'light');
        } catch (error) {
            console.log('Error saving theme:', error);
        }
    };

    const theme = {
        isDarkMode,
        colors: {
            background: isDarkMode ? '#121212' : '#f8f9fa',
            card: isDarkMode ? '#1E1E1E' : '#FFFFFF',
            text: isDarkMode ? '#FFFFFF' : '#212121',
            textSecondary: isDarkMode ? '#AAAAAA' : '#666666',
            primary: '#1E88E5',
            border: isDarkMode ? '#333333' : '#f0f0f0',
            notification: isDarkMode ? '#BB86FC' : '#FF9800',
        }
    };

    return (
        <ThemeContext.Provider value={{ isDarkMode, toggleTheme, theme }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => useContext(ThemeContext);
