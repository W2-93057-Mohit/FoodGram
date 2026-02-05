import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { addAddress } from '../services/userService';
import { useTheme } from '../context/ThemeContext';

export default function AddAddressScreen({ navigation, route }) {
  const { theme, isDarkMode } = useTheme();
  const { cartItems, restaurantId, totalAmount } = route.params || {};

  const [addressLine, setAddressLine] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');
  const [label, setLabel] = useState('home');
  const [loading, setLoading] = useState(false);

  const addressLabels = [
    { id: 'home', name: 'Home', icon: 'home', color: '#E53935' },
    { id: 'work', name: 'Work', icon: 'briefcase', color: '#1E88E5' },
    { id: 'other', name: 'Other', icon: 'location', color: '#FF9800' },
  ];

  const handleSaveAddress = async () => {
    // Validation
    if (!addressLine.trim()) {
      Alert.alert('Error', 'Please enter address');
      return;
    }
    if (!city.trim()) {
      Alert.alert('Error', 'Please enter city');
      return;
    }
    if (!state.trim()) {
      Alert.alert('Error', 'Please enter state');
      return;
    }
    if (!pincode.trim() || pincode.length !== 6) {
      Alert.alert('Error', 'Please enter valid 6-digit pincode');
      return;
    }

    try {
      setLoading(true);

      const addressData = {
        address_line: addressLine.trim(),
        city: city.trim(),
        state: state.trim(),
        pincode: pincode.trim(),
        label: label
      };

      console.log('Saving address:', addressData);

      const response = await addAddress(addressData);
      console.log('Address response:', response.data);

      if (response.data.status === 'success') {
        Alert.alert(
          'Success! 🎉',
          'Address saved successfully',
          [
            {
              text: 'OK',
              onPress: () => {
                if (cartItems) {
                  // Coming from checkout flow, go back to address selection
                  navigation.navigate('AddressSelection', {
                    cartItems,
                    restaurantId,
                    totalAmount
                  });
                } else {
                  // Just adding address, go back
                  navigation.goBack();
                }
              }
            }
          ]
        );
      } else {
        Alert.alert('Error', response.data.message || 'Failed to save address');
      }
    } catch (error) {
      console.log('Error saving address:', error);
      Alert.alert('Error', 'Failed to save address. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const selectedLabelData = addressLabels.find(l => l.id === label);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <LinearGradient
        colors={isDarkMode ? ['#000000', '#121212'] : ['#1E88E5', '#1565C0']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Add New Address</Text>
          <View style={{ width: 40 }} />
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Address Type Selection */}
        <View style={styles.section}>
          <Text style={[styles.label, { color: theme.colors.text }]}>
            <Ionicons name="pricetag" size={16} color={theme.colors.textSecondary} /> Address Type
          </Text>
          <View style={styles.labelButtons}>
            {addressLabels.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.labelButton,
                  label === item.id && styles.labelButtonSelected
                ]}
                onPress={() => setLabel(item.id)}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={label === item.id ? [item.color, item.color] : (isDarkMode ? ['#333', '#333'] : ['#fff', '#fff'])}
                  style={styles.labelButtonGradient}
                >
                  <Ionicons
                    name={item.icon}
                    size={22}
                    color={label === item.id ? '#fff' : item.color}
                  />
                  <Text
                    style={[
                      styles.labelButtonText,
                      label === item.id && styles.labelButtonTextSelected,
                      isDarkMode && label !== item.id && { color: '#bbb' }
                    ]}
                  >
                    {item.name}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Address Form */}
        <View style={styles.formCard}>
          <LinearGradient
            colors={isDarkMode ? [theme.colors.card, theme.colors.card] : ['#fff', '#f8f9fa']}
            style={styles.formCardGradient}
          >
            <View style={styles.inputContainer}>
              <View style={styles.inputLabel}>
                <Ionicons name="home" size={18} color={selectedLabelData.color} />
                <Text style={[styles.inputLabelText, { color: theme.colors.text }]}>Complete Address *</Text>
              </View>
              <TextInput
                style={[styles.textArea, { backgroundColor: isDarkMode ? '#333' : '#fff', color: theme.colors.text, borderColor: theme.colors.border }]}
                placeholder="House no., Building name, Street, Landmark"
                placeholderTextColor={theme.colors.textSecondary}
                value={addressLine}
                onChangeText={setAddressLine}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </View>

            <View style={styles.inputRow}>
              <View style={[styles.inputContainer, { flex: 1, marginRight: 8 }]}>
                <View style={styles.inputLabel}>
                  <Ionicons name="business" size={18} color={selectedLabelData.color} />
                  <Text style={[styles.inputLabelText, { color: theme.colors.text }]}>City *</Text>
                </View>
                <TextInput
                  style={[styles.input, { backgroundColor: isDarkMode ? '#333' : '#fff', color: theme.colors.text, borderColor: theme.colors.border }]}
                  placeholder="Enter city"
                  placeholderTextColor={theme.colors.textSecondary}
                  value={city}
                  onChangeText={setCity}
                />
              </View>

              <View style={[styles.inputContainer, { flex: 1, marginLeft: 8 }]}>
                <View style={styles.inputLabel}>
                  <Ionicons name="map" size={18} color={selectedLabelData.color} />
                  <Text style={[styles.inputLabelText, { color: theme.colors.text }]}>State *</Text>
                </View>
                <TextInput
                  style={[styles.input, { backgroundColor: isDarkMode ? '#333' : '#fff', color: theme.colors.text, borderColor: theme.colors.border }]}
                  placeholder="Enter state"
                  placeholderTextColor={theme.colors.textSecondary}
                  value={state}
                  onChangeText={setState}
                />
              </View>
            </View>

            <View style={styles.inputContainer}>
              <View style={styles.inputLabel}>
                <Ionicons name="pin" size={18} color={selectedLabelData.color} />
                <Text style={[styles.inputLabelText, { color: theme.colors.text }]}>Pincode *</Text>
              </View>
              <TextInput
                style={[styles.input, { backgroundColor: isDarkMode ? '#333' : '#fff', color: theme.colors.text, borderColor: theme.colors.border }]}
                placeholder="Enter 6-digit pincode"
                placeholderTextColor={theme.colors.textSecondary}
                value={pincode}
                onChangeText={setPincode}
                keyboardType="number-pad"
                maxLength={6}
              />
            </View>
          </LinearGradient>
        </View>

        {/* Info Card */}
        <View style={[styles.infoCard, { backgroundColor: isDarkMode ? '#1A237E' : '#E3F2FD' }]}>
          <Ionicons name="information-circle" size={20} color={isDarkMode ? '#90CAF9' : '#1E88E5'} />
          <Text style={[styles.infoText, { color: isDarkMode ? '#E3F2FD' : '#1565C0' }]}>
            This address will be used for delivery. Make sure all details are correct.
          </Text>
        </View>
      </ScrollView>

      {/* Save Button */}
      <View style={[styles.footer, { backgroundColor: theme.colors.card }]}>
        <TouchableOpacity
          style={styles.saveButton}
          onPress={handleSaveAddress}
          disabled={loading}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={loading ? ['#999', '#777'] : ['#4CAF50', '#388E3C']}
            style={styles.saveButtonGradient}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Ionicons name="checkmark-circle" size={22} color="#fff" />
                <Text style={styles.saveButtonText}>Save Address</Text>
              </>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 25,
  },
  label: {
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  labelButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  labelButton: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  labelButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    gap: 8,
  },
  labelButtonSelected: {
    elevation: 4,
  },
  labelButtonText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
  },
  labelButtonTextSelected: {
    color: '#fff',
  },
  formCard: {
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    marginBottom: 20,
  },
  formCardGradient: {
    padding: 20,
  },
  inputContainer: {
    marginBottom: 20,
  },
  inputRow: {
    flexDirection: 'row',
  },
  inputLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 6,
  },
  inputLabelText: {
    fontSize: 14,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 14,
    fontSize: 15,
  },
  textArea: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 14,
    fontSize: 15,
    minHeight: 100,
  },
  infoCard: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 12,
    alignItems: 'flex-start',
    gap: 10,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
  },
  footer: {
    padding: 20,
    paddingBottom: 30,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  saveButton: {
    borderRadius: 14,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  saveButtonGradient: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 18,
    gap: 10,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: 'bold',
  },
});