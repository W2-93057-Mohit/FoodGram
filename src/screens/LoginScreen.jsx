import React, { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Image, Alert } from "react-native";
import { loginUser } from '../services/userService'
import { useTheme } from '../context/ThemeContext';
import { LinearGradient } from 'expo-linear-gradient';

export default function LoginScreen({ navigation }) {
  const { theme, isDarkMode } = useTheme();
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleLogin = async () => {

    if (!email || !password) {
      Alert.alert('Error', 'Enter email and password');
      return;
    }

    try {
      const response = await loginUser({ email, password });

      if (response.data.status === 'success') {
        navigation.replace('MainApp');
      } else {
        Alert.alert('Error', response.data.message || 'Login failed');
      }
    } catch (error) {
      console.log('Login error:', error.response?.data || error.message);
      Alert.alert('Error', error.response?.data?.message || 'Something went wrong during login');
    }
  };

  return (
    <LinearGradient
      colors={isDarkMode ? ['#000000', '#121212'] : ['#1E3A8A', '#2563EB']}
      style={styles.container}
    >
      {/* LOGO */}
      <View style={styles.logoContainer}>
        <Image
          source={require("../../assets/logo-light-transparent.png")}
          style={styles.logo}
          resizeMode="contain"
        />
      </View>
      <View style={[styles.card, { backgroundColor: theme.colors.card }]}>
        <Text style={[styles.title, { color: theme.colors.text }]}>Welcome Back</Text>

        <TextInput
          placeholder="Email"
          placeholderTextColor={theme.colors.textSeconday}
          style={[styles.input, {
            backgroundColor: isDarkMode ? '#333' : '#F3F4F6',
            color: theme.colors.text,
            borderColor: isDarkMode ? '#444' : '#E5E7EB'
          }]}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <TextInput
          placeholder="Password"
          placeholderTextColor={theme.colors.textSeconday}
          secureTextEntry
          style={[styles.input, {
            backgroundColor: isDarkMode ? '#333' : '#F3F4F6',
            color: theme.colors.text,
            borderColor: isDarkMode ? '#444' : '#E5E7EB'
          }]}
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity
          style={[styles.primaryButton, { backgroundColor: isDarkMode ? theme.colors.primary : '#1E3A8A' }]}
          onPress={handleLogin}
        >
          <Text style={styles.buttonText}>Login</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate("Register")}>
          <Text style={[styles.linkText, { color: isDarkMode ? '#90CAF9' : '#1E3A8A' }]}>Create new account</Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
  },
  logoContainer: {
    marginBottom: 20,
  },
  logo: {
    width: "100%",
    height: 90,
    alignSelf: "center",
  },
  card: {
    borderRadius: 16,
    padding: 24,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 20,
  },
  input: {
    width: "100%",
    padding: 14,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 16,
    fontSize: 16,
  },
  primaryButton: {
    width: "100%",
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 8,
    marginBottom: 16,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  linkText: {
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
  },
});