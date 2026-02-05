import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    ActivityIndicator,
    Alert
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { getMyOrders } from '../services/userService';

// Helper to format date
const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
};

export default function OrderDetailsScreen({ navigation, route }) {
    const { theme, isDarkMode } = useTheme();
    const { orderId } = route.params;

    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchOrderDetails();
    }, [orderId]);

    const fetchOrderDetails = async () => {
        try {
            setLoading(true);
            // In a real app, you might have a specific getOrderById endpoint
            // For now, we fetch all orders and find the one we match
            const response = await getMyOrders();
            if (response.data.status === 'success') {
                const foundOrder = response.data.data.find(o => o.order_id === orderId);
                if (foundOrder) {
                    setOrder(foundOrder);
                } else {
                    Alert.alert('Error', 'Order not found');
                    navigation.goBack();
                }
            }
        } catch (error) {
            console.log('Error fetching order details:', error);
            Alert.alert('Error', 'Failed to load order details');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <View style={[styles.container, { backgroundColor: theme.colors.background, justifyContent: 'center', alignItems: 'center' }]}>
                <ActivityIndicator size="large" color="#1E88E5" />
            </View>
        );
    }

    if (!order) return null;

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
                    <Text style={styles.headerTitle}>Order #{order.order_id}</Text>
                    <View style={{ width: 40 }} />
                </View>
            </LinearGradient>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>

                {/* Status Card */}
                <View style={[styles.card, { backgroundColor: theme.colors.card }]}>
                    <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Order Status</Text>
                    <View style={styles.statusRow}>
                        <Ionicons name="checkmark-circle" size={24} color={order.order_status === 'delivered' ? '#4CAF50' : '#FF9800'} />
                        <Text style={[styles.statusText, { color: theme.colors.text }]}>{order.order_status?.toUpperCase()}</Text>
                    </View>
                    <Text style={[styles.dateText, { color: theme.colors.textSecondary }]}>Placed on: {formatDate(order.created_at || order.order_date)}</Text>
                </View>

                {/* Restaurant Info */}
                <View style={[styles.card, { backgroundColor: theme.colors.card }]}>
                    <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Restaurant</Text>
                    <Text style={[styles.restaurantName, { color: theme.colors.text }]}>{order.restaurant_name}</Text>
                    {/* Add address if available in order object */}
                </View>

                {/* Items List (Placeholder as items might be in a separate array or need parsing) */}
                {/* If items are available in the order object, map them here. 
             Based on previous file reads, it seems 'items' might not be directly in the order list response 
             without a specific structure. We will display what is available. 
             Ideally order.items would exist.
         */}
                <View style={[styles.card, { backgroundColor: theme.colors.card }]}>
                    <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Items</Text>
                    {order.items && Array.isArray(order.items) ? (
                        order.items.map((item, index) => (
                            <View key={index} style={styles.itemRow}>
                                <Text style={[styles.itemName, { color: theme.colors.text }]}>{item.quantity} x {item.name}</Text>
                                <Text style={[styles.itemPrice, { color: theme.colors.text }]}>₹{item.price}</Text>
                            </View>
                        ))
                    ) : (
                        <Text style={{ color: theme.colors.textSecondary }}>Items details not available in this view.</Text>
                    )}
                    <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />
                    <View style={styles.totalRow}>
                        <Text style={[styles.totalLabel, { color: theme.colors.text }]}>Total Amount</Text>
                        <Text style={styles.totalAmount}>₹{order.total_amount}</Text>
                    </View>
                </View>

                {/* Delivery Address */}
                <View style={[styles.card, { backgroundColor: theme.colors.card }]}>
                    <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Delivery Address</Text>
                    <Text style={[styles.addressText, { color: theme.colors.text }]}>{order.address_line}</Text>
                    <Text style={[styles.addressText, { color: theme.colors.text }]}>{order.city}, {order.state} - {order.pincode}</Text>
                </View>

                {/* Actions */}
                <View style={styles.actionsContainer}>
                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={() => navigation.navigate('ViewOrderReviews', {
                            orderId: order.order_id,
                            restaurantId: order.restaurant_id
                        })}
                    >
                        <LinearGradient colors={['#FF9800', '#F57C00']} style={styles.actionGradient}>
                            <Ionicons name="star" size={20} color="#fff" />
                            <Text style={styles.actionText}>Reviews</Text>
                        </LinearGradient>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={() => navigation.navigate('ViewOrderComplaints', { orderId: order.order_id })}
                    >
                        <LinearGradient colors={['#E53935', '#D32F2F']} style={styles.actionGradient}>
                            <Ionicons name="alert-circle" size={20} color="#fff" />
                            <Text style={styles.actionText}>Complaints</Text>
                        </LinearGradient>
                    </TouchableOpacity>
                </View>

            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: {
        paddingTop: 50,
        paddingBottom: 20,
        paddingHorizontal: 20,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
        elevation: 8,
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
    card: {
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    statusRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
        gap: 10,
    },
    statusText: {
        fontSize: 16,
        fontWeight: '600',
    },
    dateText: {
        fontSize: 12,
    },
    restaurantName: {
        fontSize: 16,
        fontWeight: '500',
    },
    itemRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    itemName: {
        fontSize: 14,
    },
    itemPrice: {
        fontSize: 14,
        fontWeight: '600',
    },
    divider: {
        height: 1,
        marginVertical: 10,
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 5,
    },
    totalLabel: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    totalAmount: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#4CAF50',
    },
    addressText: {
        fontSize: 14,
        marginBottom: 4,
    },
    actionsContainer: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 30,
    },
    actionButton: {
        flex: 1,
        borderRadius: 12,
        overflow: 'hidden',
    },
    actionGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        gap: 8,
    },
    actionText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 14,
    },
});
