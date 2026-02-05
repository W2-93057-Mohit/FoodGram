import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Animated,
  TextInput,
  Modal
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { getCartItems, deleteCartItem, updateCartItem } from '../services/userService';
import { useTheme } from '../context/ThemeContext';

export default function CartScreen({ navigation }) {
  const { theme, isDarkMode } = useTheme();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [showPromoModal, setShowPromoModal] = useState(false);
  const [updatingItems, setUpdatingItems] = useState({});

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchCart();
    });
    return unsubscribe;
  }, [navigation]);

  const fetchCart = async () => {
    try {
      setLoading(true);
      const response = await getCartItems();
      console.log('Cart response:', response.data);

      if (response.data.status === 'success') {
        setCartItems(response.data.data || []);
      }
    } catch (error) {
      console.log('Error fetching cart:', error);
      Alert.alert('Error', 'Failed to fetch cart items');
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (cart_item_id, newQuantity) => {
    if (newQuantity < 1) return;

    setUpdatingItems(prev => ({ ...prev, [cart_item_id]: true }));

    try {
      const response = await updateCartItem({ cart_item_id, quantity: newQuantity });
      console.log('Update response:', response.data);

      if (response.data.status === 'success') {
        fetchCart();
      } else {
        Alert.alert('Error', response.data.message || 'Failed to update quantity');
      }
    } catch (error) {
      console.log('Error updating quantity:', error);
      Alert.alert('Error', 'Failed to update quantity');
    } finally {
      setUpdatingItems(prev => ({ ...prev, [cart_item_id]: false }));
    }
  };

  const removeItem = async (cart_item_id) => {
    Alert.alert(
      'Remove Item',
      'Are you sure you want to remove this item from cart?',
      [
        {
          text: 'Cancel',
          style: 'cancel'
        },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              console.log('Removing cart item:', cart_item_id);
              const response = await deleteCartItem(cart_item_id);
              console.log('Delete response:', response.data);

              if (response.data.status === 'success') {
                Alert.alert('Success', 'Item removed from cart');
                fetchCart();
              } else {
                Alert.alert('Error', response.data.message || 'Failed to remove item');
              }
            } catch (error) {
              console.log('Error removing item:', error);
              Alert.alert('Error', 'Failed to remove item. Please try again.');
            }
          }
        }
      ]
    );
  };

  const calculateSubtotal = () => {
    return cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };

  const calculateDeliveryFee = () => {
    const subtotal = calculateSubtotal();
    return subtotal > 500 ? 0 : 40; // Free delivery over ₹500
  };

  const calculateDiscount = () => {
    if (!appliedPromo) return 0;
    const subtotal = calculateSubtotal();
    return Math.floor(subtotal * 0.1); // 10% discount example
  };

  const calculateTotal = () => {
    return calculateSubtotal() + calculateDeliveryFee() - calculateDiscount();
  };

  const applyPromoCode = () => {
    if (promoCode.toUpperCase() === 'SAVE10') {
      setAppliedPromo({ code: 'SAVE10', discount: 10 });
      setShowPromoModal(false);
      Alert.alert('Success! 🎉', '10% discount applied');
    } else {
      Alert.alert('Invalid Code', 'Please enter a valid promo code');
    }
  };

  const handleCheckout = () => {
    if (cartItems.length === 0) {
      Alert.alert('Empty Cart', 'Add items to cart before checkout');
      return;
    }

    const restaurantId = cartItems[0]?.restaurant_id;

    navigation.navigate('AddressSelection', {
      cartItems,
      restaurantId,
      totalAmount: calculateTotal()
    });
  };

  const renderItem = ({ item, index }) => (
    <Animated.View style={styles.cartItemWrapper}>
      <LinearGradient
        colors={isDarkMode ? [theme.colors.card, theme.colors.card] : ['#fff', '#f8f9fa']}
        style={[styles.cartItem, isDarkMode && { borderWidth: 1, borderColor: theme.colors.border }]}
      >
        <View style={styles.itemHeader}>
          <View style={[styles.itemIconContainer, { backgroundColor: isDarkMode ? '#333' : '#FFEBEE' }]}>
            <Ionicons name="fast-food" size={24} color="#E53935" />
          </View>
          <View style={styles.itemInfo}>
            <Text style={[styles.itemName, { color: theme.colors.text }]} numberOfLines={2}>{item.name}</Text>
            <View style={styles.priceRow}>
              <Ionicons name="pricetag" size={14} color={theme.colors.primary} />
              <Text style={[styles.itemPrice, { color: theme.colors.textSecondary }]}>₹{item.price} each</Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.removeButton}
            onPress={() => removeItem(item.cart_item_id)}
          >
            <Ionicons name="trash-outline" size={22} color="#E53935" />
          </TouchableOpacity>
        </View>

        <View style={styles.itemFooter}>
          <View style={[styles.quantityContainer, { backgroundColor: isDarkMode ? '#333' : '#E3F2FD' }]}>
            <TouchableOpacity
              style={[
                styles.quantityButton,
                item.quantity <= 1 && styles.quantityButtonDisabled
              ]}
              onPress={() => updateQuantity(item.cart_item_id, item.quantity - 1)}
              disabled={item.quantity <= 1 || updatingItems[item.cart_item_id]}
            >
              <Ionicons
                name="remove"
                size={18}
                color={item.quantity <= 1 ? '#ccc' : '#fff'}
              />
            </TouchableOpacity>

            {updatingItems[item.cart_item_id] ? (
              <ActivityIndicator size="small" color="#1E88E5" />
            ) : (
              <Text style={[styles.quantity, { color: theme.colors.text }]}>{item.quantity}</Text>
            )}

            <TouchableOpacity
              style={styles.quantityButton}
              onPress={() => updateQuantity(item.cart_item_id, item.quantity + 1)}
              disabled={updatingItems[item.cart_item_id]}
            >
              <Ionicons name="add" size={18} color="#fff" />
            </TouchableOpacity>
          </View>

          <View style={styles.itemTotalContainer}>
            <Text style={[styles.itemTotalLabel, { color: theme.colors.textSecondary }]}>Total</Text>
            <Text style={styles.itemTotal}>₹{item.price * item.quantity}</Text>
          </View>
        </View>
      </LinearGradient>
    </Animated.View>
  );

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <LinearGradient
          colors={['#1E88E5', '#E53935']}
          style={styles.loadingGradient}
        >
          <ActivityIndicator size="large" color="#fff" />
          <Text style={styles.loadingText}>Loading your cart...</Text>
        </LinearGradient>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <LinearGradient
        colors={isDarkMode ? ['#000000', '#121212'] : ['#E53935', '#C62828']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.headerTitle}>🛒 My Cart</Text>
            <Text style={styles.headerSubtitle}>
              {cartItems.length} {cartItems.length === 1 ? 'item' : 'items'}
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.orderHistoryButton, { backgroundColor: 'rgba(255,255,255,0.2)' }]}
            onPress={() => navigation.navigate('OrderHistory')}
          >
            <Ionicons name="receipt-outline" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {cartItems.length === 0 ? (
        <View style={styles.emptyCart}>
          <View style={styles.emptyIconContainer}>
            <Ionicons name="cart-outline" size={100} color={isDarkMode ? '#333' : '#E3F2FD'} />
          </View>
          <Text style={[styles.emptyText, { color: theme.colors.text }]}>Your cart is empty</Text>
          <Text style={[styles.emptySubtext, { color: theme.colors.textSecondary }]}>Add delicious items to get started!</Text>

          <TouchableOpacity
            style={styles.shopButton}
            onPress={() => navigation.navigate('Home')}
          >
            <LinearGradient
              colors={['#1E88E5', '#1565C0']}
              style={styles.shopButtonGradient}
            >
              <Ionicons name="restaurant" size={20} color="#fff" />
              <Text style={styles.shopButtonText}>Browse Restaurants</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.viewOrdersButton}
            onPress={() => navigation.navigate('OrderHistory')}
          >
            <Ionicons name="time-outline" size={20} color={theme.colors.primary} />
            <Text style={[styles.viewOrdersText, { color: theme.colors.primary }]}>View Order History</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <FlatList
            data={cartItems}
            keyExtractor={(item) => item.cart_item_id.toString()}
            renderItem={renderItem}
            contentContainerStyle={styles.listContainer}
            showsVerticalScrollIndicator={false}
          />

          <View style={[styles.billContainer, { backgroundColor: theme.colors.card }]}>
            <Text style={[styles.billTitle, { color: theme.colors.text }]}>Bill Details</Text>

            <View style={styles.billRow}>
              <Text style={[styles.billLabel, { color: theme.colors.textSecondary }]}>Subtotal</Text>
              <Text style={[styles.billValue, { color: theme.colors.text }]}>₹{calculateSubtotal()}</Text>
            </View>

            <View style={styles.billRow}>
              <View style={styles.deliveryRow}>
                <Text style={[styles.billLabel, { color: theme.colors.textSecondary }]}>Delivery Fee</Text>
                {calculateDeliveryFee() === 0 && (
                  <View style={styles.freeBadge}>
                    <Text style={styles.freeText}>FREE</Text>
                  </View>
                )}
              </View>
              <Text style={[
                styles.billValue,
                { color: theme.colors.text },
                calculateDeliveryFee() === 0 && styles.strikethrough
              ]}>
                ₹{calculateDeliveryFee() === 0 ? 40 : calculateDeliveryFee()}
              </Text>
            </View>

            {appliedPromo && (
              <View style={styles.billRow}>
                <View style={styles.promoRow}>
                  <Text style={[styles.billLabel, { color: theme.colors.textSecondary }]}>Promo Discount</Text>
                  <TouchableOpacity onPress={() => setAppliedPromo(null)}>
                    <Ionicons name="close-circle" size={18} color="#E53935" />
                  </TouchableOpacity>
                </View>
                <Text style={styles.discountValue}>-₹{calculateDiscount()}</Text>
              </View>
            )}

            <TouchableOpacity
              style={[styles.promoButton, { backgroundColor: isDarkMode ? '#333' : '#E3F2FD' }]}
              onPress={() => setShowPromoModal(true)}
            >
              <Ionicons name="pricetag" size={18} color={theme.colors.primary} />
              <Text style={[styles.promoButtonText, { color: theme.colors.primary }]}>
                {appliedPromo ? `${appliedPromo.code} Applied` : 'Apply Promo Code'}
              </Text>
              <Ionicons name="chevron-forward" size={18} color={theme.colors.primary} />
            </TouchableOpacity>

            <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />

            <View style={styles.totalRow}>
              <Text style={[styles.totalLabel, { color: theme.colors.text }]}>Total Amount</Text>
              <Text style={styles.totalAmount}>₹{calculateTotal()}</Text>
            </View>

            {calculateDiscount() > 0 && (
              <View style={[styles.savingsContainer, { backgroundColor: isDarkMode ? 'rgba(76, 175, 80, 0.2)' : '#E8F5E9' }]}>
                <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
                <Text style={styles.savingsText}>
                  You're saving ₹{calculateDiscount()} on this order!
                </Text>
              </View>
            )}
          </View>

          <TouchableOpacity
            style={styles.checkoutButton}
            onPress={handleCheckout}
          >
            <LinearGradient
              colors={['#1E88E5', '#1565C0']}
              style={styles.checkoutGradient}
            >
              <Ionicons name="location" size={20} color="#fff" />
              <Text style={styles.checkoutText}>Select Delivery Address</Text>
              <Ionicons name="arrow-forward" size={20} color="#fff" />
            </LinearGradient>
          </TouchableOpacity>
        </>
      )}

      {/* Promo Code Modal */}
      <Modal
        visible={showPromoModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowPromoModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.colors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.colors.text }]}>Apply Promo Code</Text>
              <TouchableOpacity onPress={() => setShowPromoModal(false)}>
                <Ionicons name="close" size={24} color={theme.colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <TextInput
              style={[styles.promoInput, {
                backgroundColor: isDarkMode ? '#333' : '#f5f5f5',
                color: theme.colors.text,
                borderColor: theme.colors.border
              }]}
              placeholder="Enter promo code"
              placeholderTextColor={theme.colors.textSecondary}
              value={promoCode}
              onChangeText={setPromoCode}
              autoCapitalize="characters"
            />

            <TouchableOpacity
              style={styles.applyButton}
              onPress={applyPromoCode}
            >
              <LinearGradient
                colors={['#E53935', '#C62828']}
                style={styles.applyButtonGradient}
              >
                <Text style={styles.applyButtonText}>Apply Code</Text>
              </LinearGradient>
            </TouchableOpacity>

            <View style={styles.availablePromosContainer}>
              <Text style={[styles.availablePromosTitle, { color: theme.colors.text }]}>Available Offers</Text>

              <TouchableOpacity
                style={[styles.promoCard, { backgroundColor: isDarkMode ? '#333' : '#f8f9fa', borderColor: theme.colors.border }]}
                onPress={() => {
                  setPromoCode('SAVE10');
                  applyPromoCode();
                }}
              >
                <View style={styles.promoCardLeft}>
                  <Ionicons name="pricetag" size={24} color="#E53935" />
                  <View style={styles.promoCardInfo}>
                    <Text style={styles.promoCardCode}>SAVE10</Text>
                    <Text style={[styles.promoCardDesc, { color: theme.colors.textSecondary }]}>Get 10% off on your order</Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#999" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 60,
    paddingBottom: 25,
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
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.9,
  },
  orderHistoryButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 18,
    color: '#fff',
    fontWeight: '600',
  },
  listContainer: {
    padding: 15,
    paddingBottom: 20,
  },
  cartItemWrapper: {
    marginBottom: 15,
  },
  cartItem: {
    borderRadius: 16,
    padding: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  itemHeader: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  itemIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FFEBEE',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemPrice: {
    fontSize: 14,
    marginLeft: 4,
  },
  removeButton: {
    padding: 4,
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 25,
    padding: 4,
  },
  quantityButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#1E88E5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityButtonDisabled: {
    backgroundColor: '#ccc',
  },
  quantity: {
    fontSize: 16,
    fontWeight: 'bold',
    marginHorizontal: 16,
    minWidth: 30,
    textAlign: 'center',
  },
  itemTotalContainer: {
    alignItems: 'flex-end',
  },
  itemTotalLabel: {
    fontSize: 12,
    marginBottom: 2,
  },
  itemTotal: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#E53935',
  },
  billContainer: {
    margin: 15,
    marginTop: 0,
    padding: 16,
    borderRadius: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  billTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  billLabel: {
    fontSize: 14,
  },
  billValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  deliveryRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  freeBadge: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    marginLeft: 8,
  },
  freeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  strikethrough: {
    textDecorationLine: 'line-through',
    color: '#999',
  },
  promoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  discountValue: {
    fontSize: 14,
    color: '#4CAF50',
    fontWeight: 'bold',
  },
  promoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    marginVertical: 10,
  },
  promoButtonText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  divider: {
    height: 1,
    marginVertical: 12,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  totalAmount: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#E53935',
  },
  savingsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    borderRadius: 8,
    marginTop: 10,
  },
  savingsText: {
    fontSize: 12,
    color: '#4CAF50',
    fontWeight: '600',
    marginLeft: 6,
  },
  checkoutButton: {
    margin: 15,
    marginTop: 0,
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  checkoutGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
  },
  checkoutText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginHorizontal: 10,
  },
  emptyCart: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyIconContainer: {
    marginBottom: 20,
  },
  emptyText: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    marginBottom: 40,
  },
  shopButton: {
    width: '100%',
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 15,
  },
  shopButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
  },
  shopButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  viewOrdersButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  viewOrdersText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 20,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  promoInput: {
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    marginBottom: 15,
    borderWidth: 1,
  },
  applyButton: {
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 25,
  },
  applyButtonGradient: {
    padding: 16,
    alignItems: 'center',
  },
  applyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  availablePromosContainer: {
    marginTop: 10,
  },
  availablePromosTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  promoCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  promoCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  promoCardInfo: {
    marginLeft: 12,
    flex: 1,
  },
  promoCardCode: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#E53935',
    marginBottom: 4,
  },
  promoCardDesc: {
    fontSize: 12,
  },
});