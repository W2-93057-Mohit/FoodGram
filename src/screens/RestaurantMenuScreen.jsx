import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { getMenuItems, addItemToCart, createCart } from '../services/userService';
import { useTheme } from '../context/ThemeContext';

export default function RestaurantMenuScreen({ route, navigation }) {
  const { theme, isDarkMode } = useTheme();
  const { restaurantId, name } = route.params;

  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addingItems, setAddingItems] = useState({});

  useEffect(() => {
    initScreen();
  }, []);

  const initScreen = async () => {
    try {
      // Ensure cart exists
      await createCart();
      await fetchMenu();
    } catch (err) {
      console.log('Init error:', err);
      Alert.alert('Error', 'Unable to initialize');
    }
  };

  const fetchMenu = async () => {
    try {
      const response = await getMenuItems(restaurantId);
      console.log('Menu response:', response.data);
      setMenuItems(response.data.data || []);
    } catch (error) {
      console.log('Menu fetch error:', error);
      Alert.alert('Error', 'Failed to load menu');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async (item) => {
    setAddingItems(prev => ({ ...prev, [item.item_id]: true }));

    try {
      // Ensure cart exists
      await createCart();

      // Add item to cart
      const response = await addItemToCart({
        item_id: item.item_id,
        quantity: 1
      });

      console.log('Add to cart response:', response.data);

      if (response.data?.status === 'success') {
        Alert.alert(
          'Added to Cart! 🎉',
          `${item.name} has been added to your cart`,
          [
            {
              text: 'Continue Shopping',
              style: 'cancel'
            },
            {
              text: 'Go to Cart',
              onPress: () => navigation.navigate('Cart')
            }
          ]
        );
      } else {
        Alert.alert('Error', 'Failed to add item to cart');
      }
    } catch (err) {
      console.log('Add to cart error:', err);
      Alert.alert('Error', 'Failed to add item. Please try again.');
    } finally {
      setAddingItems(prev => ({ ...prev, [item.item_id]: false }));
    }
  };

  const renderItem = ({ item, index }) => {
    // Adjust colors for dark mode
    const isSpecialCard = index % 3 !== 2; // 0 and 1 are white/blue, 2 is red-ish in original?
    // Original: 
    // 0: ['#fff', '#f8f9fa'] (White)
    // 1: ['#E3F2FD', '#BBDEFB'] (Light Blue)
    // 2: ['#FFEBEE', '#FFCDD2'] (Light Red)

    // Icon BG:
    // 0: #E53935 (Red)
    // 1: #1E88E5 (Blue)
    // 2: #E53935 (Red)

    return (
      <View style={styles.gridItem}>
        <LinearGradient
          colors={
            isDarkMode ?
              [theme.colors.card, theme.colors.card] : // All dark cards in dark mode
              index % 3 === 0 ? ['#fff', '#f8f9fa'] :
                index % 3 === 1 ? ['#E3F2FD', '#BBDEFB'] :
                  ['#FFEBEE', '#FFCDD2']
          }
          style={[styles.card, isDarkMode && { borderWidth: 1, borderColor: theme.colors.border }]}
        >
          <View style={[
            styles.itemIconContainer,
            { backgroundColor: index % 3 === 0 ? '#E53935' : index % 3 === 1 ? '#1E88E5' : '#E53935' }
          ]}>
            <Ionicons name="fast-food" size={32} color="#fff" />
          </View>

          <View style={styles.itemContent}>
            <Text style={[styles.itemName, { color: theme.colors.text }]} numberOfLines={2}>
              {item.name}
            </Text>

            {item.description && (
              <Text style={[styles.itemDescription, { color: theme.colors.textSecondary }]} numberOfLines={2}>
                {item.description}
              </Text>
            )}

            <View style={styles.priceContainer}>
              <Ionicons name="pricetag" size={16} color="#E53935" />
              <Text style={styles.itemPrice}>₹{item.price}</Text>
            </View>

            {item.is_veg !== undefined && (
              <View style={[
                styles.vegBadge,
                { borderColor: item.is_veg ? '#4CAF50' : '#E53935' }
              ]}>
                <View style={[
                  styles.vegDot,
                  { backgroundColor: item.is_veg ? '#4CAF50' : '#E53935' }
                ]} />
              </View>
            )}
          </View>

          <TouchableOpacity
            style={[
              styles.addButton,
              addingItems[item.item_id] && styles.addButtonDisabled
            ]}
            onPress={() => handleAddToCart(item)}
            disabled={addingItems[item.item_id]}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={addingItems[item.item_id] ? ['#999', '#777'] : ['#1E88E5', '#1565C0']}
              style={styles.addButtonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              {addingItems[item.item_id] ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <>
                  <Ionicons name="cart" size={18} color="#fff" />
                  <Text style={styles.addButtonText}>Add</Text>
                </>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </LinearGradient>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <LinearGradient
          colors={['#1E88E5', '#E53935']}
          style={styles.loadingGradient}
        >
          <ActivityIndicator size="large" color="#fff" />
          <Text style={styles.loadingText}>Loading delicious menu...</Text>
        </LinearGradient>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <LinearGradient
        colors={isDarkMode ? ['#000000', '#121212'] : ['#1E88E5', '#1565C0']}
        style={styles.header}
      >
        <View style={styles.headerTop}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.restaurantName}>{name}</Text>
            <Text style={styles.menuTitle}>Menu</Text>
          </View>
          <TouchableOpacity
            style={styles.cartButton}
            onPress={() => navigation.navigate('Cart')}
          >
            <Ionicons name="cart-outline" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
        <View style={styles.headerDecoration}>
          <Ionicons name="restaurant" size={24} color="rgba(255,255,255,0.3)" />
          <Ionicons name="pizza" size={24} color="rgba(255,255,255,0.3)" style={{ marginLeft: 10 }} />
          <Ionicons name="ice-cream" size={24} color="rgba(255,255,255,0.3)" style={{ marginLeft: 10 }} />
        </View>
      </LinearGradient>

      {menuItems.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="fast-food-outline" size={80} color={theme.colors.textSecondary} />
          <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>No menu items available</Text>
        </View>
      ) : (
        <FlatList
          data={menuItems}
          keyExtractor={(item) => item.item_id.toString()}
          renderItem={renderItem}
          numColumns={2}
          contentContainerStyle={styles.grid}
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
  header: {
    paddingTop: 50,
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
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cartButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  restaurantName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  menuTitle: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.9,
  },
  headerDecoration: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 10,
  },
  grid: {
    padding: 12,
  },
  gridItem: {
    flex: 1,
    margin: 8,
    maxWidth: '47%',
  },
  card: {
    borderRadius: 20,
    padding: 16,
    minHeight: 240,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    position: 'relative',
  },
  itemIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  itemContent: {
    flex: 1,
  },
  itemName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  itemDescription: {
    fontSize: 12,
    marginBottom: 8,
    lineHeight: 16,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  itemPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#E53935',
    marginLeft: 6,
  },
  vegBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 20,
    height: 20,
    borderWidth: 2,
    borderRadius: 3,
    justifyContent: 'center',
    alignItems: 'center',
  },
  vegDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  addButton: {
    marginTop: 'auto',
  },
  addButtonDisabled: {
    opacity: 0.7,
  },
  addButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
    marginLeft: 6,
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 18,
    marginTop: 20,
  },
});