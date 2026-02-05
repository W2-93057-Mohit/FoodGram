import React from 'react'
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'

export default function RestaurantCard({ restaurant, onPress }) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <Text style={styles.name}>{restaurant.name}</Text>
      <Text style={styles.cuisine}>{restaurant.cuisine_type}</Text>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    padding: 16,
    marginVertical: 8,
    marginHorizontal: 16,
    borderRadius: 8,
    elevation: 3
  },
  name: { fontSize: 18, fontWeight: 'bold' },
  cuisine: { fontSize: 14, color: 'gray', marginVertical: 4 },
  rating: { fontSize: 14, color: '#f39c12' }
})
