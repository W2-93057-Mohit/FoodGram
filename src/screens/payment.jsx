import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { placeOrder, makePayment } from '../services/userService';
import { useTheme } from '../context/ThemeContext';
import { LinearGradient } from 'expo-linear-gradient';

export default function PaymentScreen({ navigation, route }) {
  const { theme, isDarkMode } = useTheme();
  const { cartItems, restaurantId, addressId, totalAmount } = route.params;

  const [selectedPayment, setSelectedPayment] = useState('');
  const [loading, setLoading] = useState(false);

  // ✅ Match your database ENUM values exactly
  const paymentMethods = [
    { id: 'cash_on_delivery', name: 'Cash on Delivery', icon: 'cash-outline' },
    { id: 'credit_card', name: 'Credit/Debit Card', icon: 'card-outline' },
    { id: 'upi', name: 'UPI', icon: 'phone-portrait-outline' },
    { id: 'wallet', name: 'Wallet', icon: 'wallet-outline' },
  ];

  const handlePaymentSelect = (methodId) => {
    console.log('🔘 Payment method selected:', methodId);
    setSelectedPayment(methodId);
  };

  const handlePlaceOrder = async () => {
    if (!selectedPayment || selectedPayment === '') {
      Alert.alert('Error', 'Please select a payment method');
      return;
    }

    try {
      setLoading(true);

      // 1️⃣ Prepare order data
      const orderData = {
        restaurant_id: restaurantId,
        address_id: addressId,
        items: cartItems.map(item => ({
          item_id: item.item_id,
          quantity: item.quantity,
          price: item.price
        }))
      };

      console.log('📦 Order data:', JSON.stringify(orderData, null, 2));

      // 2️⃣ Place the order
      const orderResponse = await placeOrder(orderData);
      console.log('✅ Order response:', JSON.stringify(orderResponse.data, null, 2));

      if (orderResponse.data.status === 'success') {
        const order_id = orderResponse.data.data.order_id;

        // 3️⃣ Process payment
        const paymentData = {
          order_id: order_id,
          payment_method: selectedPayment,
          amount: totalAmount
        };

        const paymentResponse = await makePayment(paymentData);

        if (paymentResponse.data.status === 'success') {
          // 4️⃣ Success! Navigate to Order History
          Alert.alert(
            'Success! 🎉',
            `Order placed successfully!\nOrder #${order_id}\nAmount: ₹${totalAmount}`,
            [
              {
                text: 'View Orders',
                onPress: () => {
                  navigation.reset({
                    index: 0,
                    routes: [
                      {
                        name: 'Home',
                        state: {
                          routes: [{ name: 'Orders' }],
                          index: 0,
                        },
                      },
                    ],
                  });
                }
              }
            ],
            { cancelable: false }
          );
        } else {
          Alert.alert('Payment Error', paymentResponse.data.error || 'Payment failed');
        }
      } else {
        Alert.alert('Order Error', orderResponse.data.error || 'Failed to place order');
      }
    } catch (error) {
      console.log('❌ Full error:', error);
      Alert.alert('Error', 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <LinearGradient
        colors={isDarkMode ? ['#000000', '#121212'] : ['#fff', '#fff']}
        style={[styles.header, { borderBottomColor: theme.colors.border }]}
      >
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={theme.colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: theme.colors.text }]}>Payment</Text>
        <View style={{ width: 24 }} />
      </LinearGradient>

      <ScrollView style={styles.content}>
        {/* Order Summary */}
        <View style={[styles.summaryCard, { backgroundColor: theme.colors.card }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Order Summary</Text>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: theme.colors.textSecondary }]}>Items:</Text>
            <Text style={[styles.summaryValue, { color: theme.colors.text }]}>{cartItems.length}</Text>
          </View>
          <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />
          <View style={styles.summaryRow}>
            <Text style={[styles.totalLabel, { color: theme.colors.text }]}>Total Amount:</Text>
            <Text style={styles.summaryAmount}>₹{totalAmount.toFixed(2)}</Text>
          </View>
        </View>

        {/* Debug Info */}
        {/* {selectedPayment && (
          <View style={styles.debugCard}>
            <Text style={styles.debugText}>Selected: {selectedPayment}</Text>
          </View>
        )} */}

        {/* Payment Methods */}
        <View style={[styles.paymentSection, { backgroundColor: theme.colors.card }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Select Payment Method</Text>
          {paymentMethods.map((method) => (
            <TouchableOpacity
              key={method.id}
              style={[
                styles.paymentMethod,
                { borderColor: theme.colors.border },
                selectedPayment === method.id && styles.paymentMethodSelected,
                isDarkMode && selectedPayment === method.id && { backgroundColor: '#1B5E20' }
              ]}
              onPress={() => handlePaymentSelect(method.id)}
            >
              <View style={styles.paymentMethodLeft}>
                <Ionicons
                  name={method.icon}
                  size={24}
                  color={selectedPayment === method.id ? '#4CAF50' : theme.colors.textSecondary}
                />
                <View>
                  <Text
                    style={[
                      styles.paymentMethodText,
                      { color: theme.colors.textSecondary },
                      selectedPayment === method.id && styles.paymentMethodTextSelected
                    ]}
                  >
                    {method.name}
                  </Text>
                  <Text style={styles.paymentMethodId}>({method.id})</Text>
                </View>
              </View>
              {selectedPayment === method.id && (
                <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />
              )}
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Place Order Button */}
      <View style={[styles.footer, { backgroundColor: theme.colors.card }]}>
        <TouchableOpacity
          style={[
            styles.placeOrderButton,
            loading && styles.buttonDisabled,
            !selectedPayment && styles.buttonDisabled
          ]}
          onPress={handlePlaceOrder}
          disabled={loading || !selectedPayment}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Text style={styles.placeOrderText}>
                {selectedPayment ? 'Place Order' : 'Select Payment First'}
              </Text>
              <Text style={styles.placeOrderAmount}>₹{totalAmount.toFixed(2)}</Text>
            </>
          )}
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
    borderBottomWidth: 1,
    borderColor: 'transparent'
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    padding: 15,
  },
  summaryCard: {
    borderRadius: 12,
    padding: 15,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  summaryLabel: {
    fontSize: 15,
  },
  summaryValue: {
    fontSize: 15,
    fontWeight: '500',
  },
  divider: {
    height: 1,
    marginVertical: 10,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  summaryAmount: {
    fontSize: 20,
    color: '#4CAF50',
    fontWeight: 'bold',
  },
  debugCard: {
    backgroundColor: '#FFF9C4',
    padding: 10,
    borderRadius: 8,
    marginBottom: 15,
  },
  debugText: {
    fontSize: 12,
    color: '#F57F17',
    fontFamily: 'monospace',
  },
  paymentSection: {
    borderRadius: 12,
    padding: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  paymentMethod: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 15,
    borderRadius: 8,
    borderWidth: 2,
    marginBottom: 10,
  },
  paymentMethodSelected: {
    borderColor: '#4CAF50',
    backgroundColor: '#f1f8f4',
  },
  paymentMethodLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  paymentMethodText: {
    fontSize: 16,
    marginLeft: 12,
  },
  paymentMethodTextSelected: {
    color: '#4CAF50',
    fontWeight: '600',
  },
  paymentMethodId: {
    fontSize: 11,
    color: '#999',
    marginLeft: 12,
    marginTop: 2,
  },
  footer: {
    padding: 15,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  placeOrderButton: {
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
  placeOrderText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  placeOrderAmount: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});