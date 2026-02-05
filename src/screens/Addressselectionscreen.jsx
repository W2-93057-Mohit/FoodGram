import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { getAddress } from '../services/userService';
import { useTheme } from '../context/ThemeContext';
import { LinearGradient } from 'expo-linear-gradient';

export default function AddressSelectionScreen({ navigation, route }) {
  const { theme, isDarkMode } = useTheme();
  const { cartItems, restaurantId, totalAmount } = route.params || {}; // Default empty object if accessed from Profile

  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAddresses();
  }, []);

  const fetchAddresses = async () => {
    try {
      setLoading(true);
      const response = await getAddress();
      console.log('Addresses response:', response.data);

      if (response.data.status === 'success') {
        const addressList = response.data.data || [];
        setAddresses(addressList);

        if (addressList.length === 0) {
          Alert.alert(
            'No Address Found',
            'Please add a delivery address to continue',
            [
              {
                text: 'Add Address',
                onPress: () => navigation.navigate('AddAddress', {
                  cartItems,
                  restaurantId,
                  totalAmount
                })
              },
              {
                text: 'Cancel',
                onPress: () => navigation.goBack(),
                style: 'cancel'
              }
            ]
          );
        }
      } else {
        Alert.alert('Error', 'Failed to load addresses');
      }
    } catch (error) {
      console.log('Error fetching addresses:', error);
      Alert.alert(
        'Error',
        'Failed to load addresses. Would you like to add a new address?',
        [
          {
            text: 'Add Address',
            onPress: () => navigation.navigate('AddAddress', {
              cartItems,
              restaurantId,
              totalAmount
            })
          },
          {
            text: 'Cancel',
            onPress: () => navigation.goBack(),
            style: 'cancel'
          }
        ]
      );
    } finally {
      setLoading(false);
    }
  };

  const handleProceed = () => {
    if (!selectedAddress) {
      Alert.alert('Error', 'Please select a delivery address');
      return;
    }

    navigation.navigate('Payment', {
      cartItems,
      restaurantId,
      addressId: selectedAddress.address_id,
      totalAmount
    });
  };

  const renderAddress = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.addressCard,
        { backgroundColor: theme.colors.card, borderColor: theme.colors.border },
        selectedAddress?.address_id === item.address_id && styles.selectedCard,
        isDarkMode && selectedAddress?.address_id === item.address_id && { borderColor: '#4CAF50', backgroundColor: '#1B5E20' }
      ]}
      onPress={() => setSelectedAddress(item)}
    >
      <View style={styles.addressHeader}>
        <View style={styles.labelContainer}>
          <Ionicons
            name={
              item.label === 'home' ? 'home' :
                item.label === 'work' ? 'briefcase' :
                  'location'
            }
            size={20}
            color={selectedAddress?.address_id === item.address_id ? '#4CAF50' : theme.colors.textSecondary}
          />
          <Text style={[
            styles.label,
            { color: theme.colors.textSecondary },
            selectedAddress?.address_id === item.address_id && { color: '#4CAF50' }
          ]}>
            {item.label?.toUpperCase() || 'OTHER'}
          </Text>
        </View>
        {selectedAddress?.address_id === item.address_id && (
          <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />
        )}
      </View>

      <Text style={[styles.addressLine, { color: theme.colors.text }]}>{item.address_line}</Text>
      <Text style={[styles.cityState, { color: theme.colors.textSecondary }]}>
        {item.city}, {item.state} - {item.pincode}
      </Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={[styles.centered, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text style={[styles.loadingText, { color: theme.colors.text }]}>Loading addresses...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: isDarkMode ? '#121212' : '#fff' }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.colors.text }]}>Select Address</Text>
        <TouchableOpacity
          onPress={() => navigation.navigate('AddAddress', {
            // If we are in checkout flow (cartItems exist), pass them. 
            // Otherwise just navigate without params for managemnet mode.
            ...(cartItems ? { cartItems, restaurantId, totalAmount } : {})
          })}
        >
          <Ionicons name="add-circle-outline" size={28} color="#4CAF50" />
        </TouchableOpacity>
      </View>

      {addresses.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="location-outline" size={80} color={theme.colors.textSecondary} />
          <Text style={[styles.emptyTitle, { color: theme.colors.text }]}>No addresses saved</Text>
          <Text style={[styles.emptySubtitle, { color: theme.colors.textSecondary }]}>Add a delivery address to continue</Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => navigation.navigate('AddAddress', {
              ...(cartItems ? { cartItems, restaurantId, totalAmount } : {})
            })}
          >
            <Ionicons name="add" size={20} color="#fff" />
            <Text style={styles.addButtonText}>Add New Address</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <FlatList
            data={addresses}
            keyExtractor={(item) => item.address_id.toString()}
            renderItem={renderAddress}
            contentContainerStyle={styles.listContainer}
          />

          {cartItems && (
            <View style={[styles.footer, { backgroundColor: theme.colors.card }]}>
              <TouchableOpacity
                style={[styles.proceedButton, !selectedAddress && styles.buttonDisabled]}
                onPress={handleProceed}
                disabled={!selectedAddress}
              >
                <Text style={styles.proceedButtonText}>
                  Proceed to Payment
                </Text>
                <Text style={styles.amountText}>₹{totalAmount}</Text>
              </TouchableOpacity>
            </View>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingVertical: 15,
    paddingTop: 50,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  listContainer: {
    padding: 15,
  },
  addressCard: {
    borderRadius: 12,
    padding: 15,
    marginBottom: 12,
    borderWidth: 2,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  selectedCard: {
    borderColor: '#4CAF50',
    backgroundColor: '#F1F8F4',
  },
  addressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  labelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  addressLine: {
    fontSize: 16,
    marginBottom: 5,
  },
  cityState: {
    fontSize: 14,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 20,
  },
  emptySubtitle: {
    fontSize: 15,
    marginTop: 8,
    marginBottom: 30,
  },
  addButton: {
    flexDirection: 'row',
    backgroundColor: '#4CAF50',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  footer: {
    padding: 15,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  proceedButton: {
    backgroundColor: '#4CAF50',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 10,
  },
  buttonDisabled: {
    backgroundColor: '#9E9E9E',
  },
  proceedButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  amountText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});