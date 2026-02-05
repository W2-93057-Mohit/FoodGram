import React, { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Image, Alert } from "react-native";
import { registerUser, loginUser } from '../services/userService'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { useTheme } from '../context/ThemeContext';
import { LinearGradient } from 'expo-linear-gradient';

export default function RegisterScreen({ navigation }) {
  const { theme, isDarkMode } = useTheme();
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [phone, setPhone] = useState('')

  const handleRegister = async () => {
    if (!fullName || !email || !password || !phone) {
      Alert.alert('Error', 'Please fill all fields')
      return
    }

    try {
      const response = await registerUser({ full_name: fullName, email, password, phone, status: 'active' })
      if (response.data) { // Assuming response.data.status === 'success' or similar check
        Alert.alert('Success', 'Registration successful')

        // Automatically login after registration
        const loginRes = await loginUser({ email, password })
        if (loginRes.data && loginRes.data.data && loginRes.data.data.token) {
          await AsyncStorage.setItem('token', loginRes.data.data.token)
          navigation.replace('MainApp') // go to main app
        } else {
          navigation.navigate('Login'); // Fallback
        }
      } else {
        Alert.alert('Error', 'Registration failed')
      }
    } catch (error) {
      console.log('Registration error:', error)
      Alert.alert('Error', 'Something went wrong during registration')
    }
  }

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
        <Text style={[styles.title, { color: theme.colors.text }]}>Create Account</Text>

        <TextInput
          placeholder="Full Name"
          placeholderTextColor={theme.colors.textSeconday}
          style={[styles.input, {
            backgroundColor: isDarkMode ? '#333' : '#F3F4F6',
            color: theme.colors.text,
            borderColor: isDarkMode ? '#444' : '#E5E7EB'
          }]}
          value={fullName}
          onChangeText={setFullName}
        />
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
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <TextInput
          placeholder="Phone Number"
          placeholderTextColor={theme.colors.textSeconday}
          style={[styles.input, {
            backgroundColor: isDarkMode ? '#333' : '#F3F4F6',
            color: theme.colors.text,
            borderColor: isDarkMode ? '#444' : '#E5E7EB'
          }]}
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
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
          onPress={handleRegister}
        >
          <Text style={styles.buttonText}>Register</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={[styles.linkText, { color: isDarkMode ? '#90CAF9' : '#1E3A8A' }]}>Already have an account?</Text>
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