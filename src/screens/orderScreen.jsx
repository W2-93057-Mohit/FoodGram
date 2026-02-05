import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { getOrders } from '../services/userService';

export default function OrdersScreen() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
  fetchOrders();
}, []);

const fetchOrders = async () => {
  try {
    const response = await getOrders();
    console.log('Orders:', response.data);
    setOrders(response.data.data);
  } catch (error) {
    console.log('Fetch orders error:', error);
    Alert.alert('Error', 'Failed to fetch orders');
  }
};

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.id}>Order ID: {item.order_id}</Text>
      <Text>Status: {item.order_status}</Text>
      <Text>Total: ₹{item.total_amount}</Text>
    </View>
  );

  if (loading) {
    return <Text style={{ marginTop: 50, textAlign: 'center' }}>Loading orders...</Text>;
  }

  return (
    <View style={styles.container}>
      {orders.length === 0 ? (
        <Text style={{ textAlign: 'center', marginTop: 20 }}>No orders yet</Text>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item.order_id.toString()}
          renderItem={renderItem}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f2f2f2', padding: 16 },
  card: { backgroundColor: '#fff', padding: 16, marginVertical: 8, borderRadius: 8, elevation: 3 },
  id: { fontWeight: 'bold', marginBottom: 4 },
});
