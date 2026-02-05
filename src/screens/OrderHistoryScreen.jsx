import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  RefreshControl,
  Animated
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { getMyOrders } from '../services/userService';
import { useTheme } from '../context/ThemeContext';

export default function OrderHistoryScreen({ navigation }) {
  const { theme, isDarkMode } = useTheme();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('all'); // all, active, completed

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await getMyOrders();
      console.log('Orders response:', response.data);

      if (response.data.status === 'success') {
        setOrders(response.data.data || []);
      }
    } catch (error) {
      console.log('Error fetching orders:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchOrders();
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'pending': return '#FF9800';
      case 'confirmed': return '#2196F3';
      case 'preparing': return '#9C27B0';
      case 'out_for_delivery': return '#00BCD4';
      case 'delivered': return '#4CAF50';
      case 'cancelled': return '#F44336';
      default: return '#757575';
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'pending': return 'time-outline';
      case 'confirmed': return 'checkmark-circle-outline';
      case 'preparing': return 'restaurant-outline';
      case 'out_for_delivery': return 'bicycle-outline';
      case 'delivered': return 'checkmark-done-circle';
      case 'cancelled': return 'close-circle-outline';
      default: return 'ellipse-outline';
    }
  };

  const formatStatus = (status) => {
    return status?.replace(/_/g, ' ').toUpperCase() || 'PENDING';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getFilteredOrders = () => {
    if (filter === 'all') return orders;
    if (filter === 'active') {
      return orders.filter(order =>
        !['delivered', 'cancelled'].includes(order.order_status?.toLowerCase())
      );
    }
    if (filter === 'completed') {
      return orders.filter(order =>
        ['delivered', 'cancelled'].includes(order.order_status?.toLowerCase())
      );
    }
    return orders;
  };

  const renderOrder = ({ item, index }) => (
    <Animated.View style={styles.orderCardWrapper}>
      <LinearGradient
        colors={isDarkMode ? [theme.colors.card, theme.colors.card] : ['#fff', '#f8f9fa']}
        style={[styles.orderCard, isDarkMode && { borderWidth: 1, borderColor: theme.colors.border }]}
      >
        {/* Order Header */}
        <View style={styles.orderHeader}>
          <View style={styles.orderIdContainer}>
            <View style={[styles.orderIconContainer, { backgroundColor: getStatusColor(item.order_status) + '20' }]}>
              <Ionicons
                name={getStatusIcon(item.order_status)}
                size={24}
                color={getStatusColor(item.order_status)}
              />
            </View>
            <View>
              <Text style={[styles.orderId, { color: theme.colors.text }]}>Order #{item.order_id}</Text>
              <Text style={[styles.orderDate, { color: theme.colors.textSecondary }]}>{formatDate(item.order_date || item.created_at)}</Text>
            </View>
          </View>
          <View style={styles.orderAmountContainer}>
            <Text style={[styles.orderAmountLabel, { color: theme.colors.textSecondary }]}>Total</Text>
            <Text style={styles.orderAmount}>₹{item.total_amount}</Text>
          </View>
        </View>

        {/* Restaurant Info */}
        {item.restaurant_name && (
          <View style={styles.restaurantInfo}>
            <Ionicons name="restaurant" size={16} color={theme.colors.text} />
            <Text style={[styles.restaurantName, { color: theme.colors.text }]}>{item.restaurant_name}</Text>
          </View>
        )}

        {/* Delivery Address */}
        {item.address_line && (
          <View style={styles.addressInfo}>
            <Ionicons name="location" size={16} color={theme.colors.textSecondary} />
            <Text style={[styles.addressText, { color: theme.colors.textSecondary }]} numberOfLines={1}>
              {item.address_line}, {item.city}
            </Text>
          </View>
        )}

        <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />

        {/* Status Badge */}
        <View style={styles.orderFooter}>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.order_status) }]}>
            <Ionicons name={getStatusIcon(item.order_status)} size={14} color="#fff" />
            <Text style={styles.statusText}>{formatStatus(item.order_status)}</Text>
          </View>
          <TouchableOpacity
            style={styles.detailsButton}
            onPress={() => navigation.navigate('OrderDetails', {
              orderId: item.order_id
            })}
          >
            <Text style={styles.detailsText}>View Details</Text>
            <Ionicons name="chevron-forward" size={18} color="#1E88E5" />
          </TouchableOpacity>
        </View>

        {/* Action Buttons */}
        {item.order_status?.toLowerCase() === 'delivered' && (
          <View style={styles.actionButtonsContainer}>
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: isDarkMode ? '#333' : '#FFF3E0', borderColor: isDarkMode ? '#555' : '#FF9800' }]}
              onPress={() => navigation.navigate('AddReview', {
                orderId: item.order_id,
                restaurantId: item.restaurant_id
              })}
            >
              <Ionicons name="star" size={18} color="#FF9800" />
              <Text style={styles.actionButtonText}>Rate Order</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.reorderButton, { backgroundColor: isDarkMode ? '#1B5E20' : '#E8F5E9', borderColor: '#4CAF50' }]}
              onPress={() => {
                // Navigate to restaurant menu for reorder
                navigation.navigate('RestaurantMenu', {
                  restaurantId: item.restaurant_id,
                  name: item.restaurant_name
                });
              }}
            >
              <Ionicons name="refresh" size={18} color="#4CAF50" />
              <Text style={[styles.actionButtonText, styles.reorderText]}>Reorder</Text>
            </TouchableOpacity>
          </View>
        )}
      </LinearGradient>
    </Animated.View>
  );

  if (loading && !refreshing) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <LinearGradient
          colors={['#E53935', '#1E88E5']}
          style={styles.loadingGradient}
        >
          <ActivityIndicator size="large" color="#fff" />
          <Text style={styles.loadingText}>Loading your orders...</Text>
        </LinearGradient>
      </View>
    );
  }

  const filteredOrders = getFilteredOrders();

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {/* Header */}
      <LinearGradient
        colors={isDarkMode ? ['#000000', '#121212'] : ['#1E88E5', '#1565C0']}
        style={styles.header}
      >
        <View style={styles.headerTop}>
          <TouchableOpacity
            style={[styles.backButton, { backgroundColor: 'rgba(255,255,255,0.2)' }]}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>My Orders</Text>
          <TouchableOpacity
            style={styles.refreshButton}
            onPress={onRefresh}
          >
            <Ionicons name="refresh" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Filter Tabs */}
        <View style={[styles.filterContainer, { backgroundColor: isDarkMode ? '#333' : 'rgba(255, 255, 255, 0.2)' }]}>
          <TouchableOpacity
            style={[styles.filterTab, filter === 'all' && (isDarkMode ? { backgroundColor: '#555' } : styles.filterTabActive)]}
            onPress={() => setFilter('all')}
          >
            <Text style={[styles.filterText, filter === 'all' && (isDarkMode ? { color: '#fff' } : styles.filterTextActive)]}>
              All ({orders.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterTab, filter === 'active' && (isDarkMode ? { backgroundColor: '#555' } : styles.filterTabActive)]}
            onPress={() => setFilter('active')}
          >
            <Text style={[styles.filterText, filter === 'active' && (isDarkMode ? { color: '#fff' } : styles.filterTextActive)]}>
              Active
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterTab, filter === 'completed' && (isDarkMode ? { backgroundColor: '#555' } : styles.filterTabActive)]}
            onPress={() => setFilter('completed')}
          >
            <Text style={[styles.filterText, filter === 'completed' && (isDarkMode ? { color: '#fff' } : styles.filterTextActive)]}>
              Completed
            </Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconContainer}>
            <Ionicons name="receipt-outline" size={100} color={isDarkMode ? '#333' : '#E3F2FD'} />
          </View>
          <Text style={[styles.emptyTitle, { color: theme.colors.text }]}>
            {filter === 'all' ? 'No orders yet' :
              filter === 'active' ? 'No active orders' :
                'No completed orders'}
          </Text>
          <Text style={[styles.emptySubtitle, { color: theme.colors.textSecondary }]}>
            {filter === 'all' ?
              'Your order history will appear here' :
              'Orders will show up here when available'}
          </Text>
          <TouchableOpacity
            style={styles.shopButton}
            onPress={() => navigation.navigate('HomeMain')}
          >
            <LinearGradient
              colors={['#E53935', '#C62828']}
              style={styles.shopButtonGradient}
            >
              <Ionicons name="restaurant" size={20} color="#fff" />
              <Text style={styles.shopButtonText}>Browse Restaurants</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filteredOrders}
          keyExtractor={(item) => item.order_id.toString()}
          renderItem={renderOrder}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#1E88E5']}
              tintColor={theme.colors.text}
            />
          }
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  refreshButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  filterContainer: {
    flexDirection: 'row',
    borderRadius: 25,
    padding: 4,
  },
  filterTab: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    alignItems: 'center',
  },
  filterTabActive: {
    backgroundColor: '#fff',
  },
  filterText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#fff',
  },
  filterTextActive: {
    color: '#1E88E5',
  },
  listContainer: {
    padding: 15,
  },
  orderCardWrapper: {
    marginBottom: 15,
  },
  orderCard: {
    borderRadius: 16,
    padding: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  orderIdContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  orderIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  orderId: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  orderDate: {
    fontSize: 12,
  },
  orderAmountContainer: {
    alignItems: 'flex-end',
  },
  orderAmountLabel: {
    fontSize: 11,
    marginBottom: 2,
  },
  orderAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#E53935',
  },
  restaurantInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  restaurantName: {
    fontSize: 14,
    marginLeft: 6,
    fontWeight: '500',
  },
  addressInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  addressText: {
    fontSize: 13,
    marginLeft: 6,
    flex: 1,
  },
  divider: {
    height: 1,
    marginBottom: 12,
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  detailsButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailsText: {
    color: '#1E88E5',
    fontSize: 14,
    fontWeight: '600',
    marginRight: 4,
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    marginTop: 12,
    gap: 10,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  actionButtonText: {
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 6,
  },
  reorderButton: {
    // Styles handled inline for theme support
  },
  reorderText: {
    color: '#4CAF50',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyIconContainer: {
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    marginBottom: 40,
    textAlign: 'center',
  },
  shopButton: {
    width: '100%',
    borderRadius: 16,
    overflow: 'hidden',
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
});