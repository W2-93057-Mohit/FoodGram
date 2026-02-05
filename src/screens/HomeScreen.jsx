import React, { useEffect, useState } from 'react'
import { View, Text, FlatList, StyleSheet, ActivityIndicator, Alert, TouchableOpacity, Image } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { Ionicons } from '@expo/vector-icons'
import { getRestaurants } from '../services/userService'
import { useTheme } from '../context/ThemeContext'

export default function HomeScreen({ navigation }) {
  const { theme, isDarkMode } = useTheme();
  const [restaurants, setRestaurants] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchRestaurants()
  }, [])

  const fetchRestaurants = async () => {
    try {
      console.log('🔍 Starting to fetch restaurants...')
      const response = await getRestaurants()

      if (response.data && response.data.status === 'success') {
        setRestaurants(response.data.data || [])
      } else {
        Alert.alert('Error', response.data?.message || 'Unexpected response from server')
      }
    } catch (error) {
      console.log('Error fetching restaurants:', error);
      Alert.alert('Error', `Failed to load restaurants: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const renderItem = ({ item, index }) => {
    // Determine card style based on index
    // 0: Red Gradient, 1: Blue Gradient, 2: Theme Card (White/Dark)
    const isThemeCard = index % 3 === 2;

    return (
      <TouchableOpacity
        style={styles.gridItem}
        onPress={() =>
          navigation.navigate('RestaurantMenu', {
            restaurantId: item.restaurant_id,
            name: item.name
          })
        }
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={
            index % 3 === 0 ? ['#E53935', '#C62828'] :
              index % 3 === 1 ? ['#1E88E5', '#1565C0'] :
                [theme.colors.card, theme.colors.card] // Theme color for 3rd item
          }
          style={[styles.card, { borderColor: isThemeCard ? theme.colors.border : 'transparent', borderWidth: isThemeCard ? 1 : 0 }]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={[
            styles.iconContainer,
            { backgroundColor: isThemeCard ? (isDarkMode ? '#333' : '#f5f5f5') : 'rgba(255, 255, 255, 0.2)' }
          ]}>
            <Ionicons
              name="restaurant"
              size={40}
              color={isThemeCard ? (isDarkMode ? '#fff' : '#E53935') : '#fff'}
            />
          </View>

          <Text style={[
            styles.restaurantName,
            isThemeCard && { color: theme.colors.text }
          ]} numberOfLines={2}>
            {item.name}
          </Text>

          <View style={styles.ratingContainer}>
            <Ionicons name="star" size={16} color="#FFD700" />
            <Text style={[
              styles.ratingText,
              isThemeCard && { color: theme.colors.text }
            ]}>
              {item.rating || '4.5'}
            </Text>
          </View>

          <View style={[
            styles.deliveryBadge,
            isThemeCard && { backgroundColor: theme.colors.primary }
          ]}>
            <Ionicons
              name="bicycle"
              size={14}
              color={isThemeCard ? '#fff' : '#1E88E5'}
            />
            <Text style={[
              styles.deliveryText,
              isThemeCard && { color: '#fff' }
            ]}>
              {item.delivery_time || '30 min'}
            </Text>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    )
  }

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <LinearGradient
          colors={['#E53935', '#1E88E5']}
          style={styles.loadingGradient}
        >
          <ActivityIndicator size="large" color="#fff" />
          <Text style={styles.loadingText}>Discovering delicious restaurants...</Text>
        </LinearGradient>
      </View>
    )
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <LinearGradient
        colors={isDarkMode ? ['#000000', '#121212'] : ['#E53935', '#C62828']}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>🍽️ Restaurants</Text>
        <Text style={styles.headerSubtitle}>Discover amazing food near you</Text>
      </LinearGradient>

      {restaurants.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="sad-outline" size={80} color={theme.colors.textSecondary} />
          <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>No restaurants found</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchRestaurants}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={restaurants}
          keyExtractor={(item) => item.restaurant_id.toString()}
          renderItem={renderItem}
          numColumns={2}
          contentContainerStyle={styles.grid}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 60,
    paddingBottom: 30,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#fff',
    opacity: 0.9,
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
    padding: 20,
    minHeight: 180,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    justifyContent: 'space-between',
  },
  iconContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  restaurantName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  ratingText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
    marginLeft: 4,
  },
  deliveryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  deliveryText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1E88E5',
    marginLeft: 4,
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
    marginBottom: 30,
  },
  retryButton: {
    backgroundColor: '#E53935',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
})