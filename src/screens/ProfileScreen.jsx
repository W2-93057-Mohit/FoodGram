import React, { useState, useEffect } from 'react';
import { getProfile, getMyOrders, getAddress } from '../services/userService';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Switch,
  Modal,
  ActivityIndicator,
  RefreshControl
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../context/ThemeContext';
import { useFocusEffect } from '@react-navigation/native';

export default function ProfileScreen({ navigation }) {
  const { isDarkMode, toggleTheme, theme } = useTheme();

  const [user, setUser] = useState({
    name: 'Loading...',
    email: '...',
    phone: '',
    status: ''
  });

  const [notifications, setNotifications] = useState(true);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Backend-fetched stats
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalSpent: 0,
    favoriteRestaurants: 0,
    savedAddresses: 0
  });

  // Use focus effect to reload data when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      loadUserData();
      return () => { };
    }, [])
  );

  const loadUserData = async () => {
    try {
      setLoading(true);
      // Fetch Profile
      const profileRes = await getProfile();
      if (profileRes.data && profileRes.data.data) {
        setUser(profileRes.data.data);
      }

      // Fetch Stats
      await fetchUserStats();
    } catch (error) {
      console.log('Error loading user data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const fetchUserStats = async () => {
    try {
      // Fetch orders
      const ordersResponse = await getMyOrders();
      const orders = ordersResponse.data?.data || [];

      // Fetch addresses
      const addressResponse = await getAddress();
      const addresses = addressResponse.data?.data || [];

      // Calculate stats
      const totalOrders = orders.length;
      const totalSpent = orders.reduce((sum, order) => sum + (parseFloat(order.total_amount) || 0), 0);
      const deliveredOrders = orders.filter(order => order.order_status === 'delivered').length;

      // Get unique restaurants
      const uniqueRestaurants = new Set(orders.map(order => order.restaurant_id));
      const favoriteRestaurants = uniqueRestaurants.size;

      setStats({
        totalOrders,
        totalSpent: Math.round(totalSpent),
        deliveredOrders,
        favoriteRestaurants,
        savedAddresses: addresses.length
      });

    } catch (error) {
      console.log('Error fetching user stats:', error);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadUserData();
  };

  const handleLogout = async () => {
    setShowLogoutModal(false);
    try {
      await AsyncStorage.removeItem('token');
      navigation.replace('Login');
    } catch (error) {
      Alert.alert('Error', 'Failed to logout. Please try again.');
    }
  };

  const StatCard = ({ icon, value, label, color, gradient }) => (
    <TouchableOpacity style={[styles.statCard, { backgroundColor: theme.colors.card }]} activeOpacity={0.8}>
      <LinearGradient
        colors={isDarkMode ? [theme.colors.card, theme.colors.card] : gradient}
        style={styles.statCardGradient}
      >
        <View style={[styles.statIconContainer, { backgroundColor: color + '30' }]}>
          <Ionicons name={icon} size={28} color={color} />
        </View>
        <Text style={[styles.statValue, { color: theme.colors.text }]}>{value}</Text>
        <Text style={[styles.statLabel, { color: theme.colors.textSecondary }]}>{label}</Text>
      </LinearGradient>
    </TouchableOpacity>
  );

  const MenuItem = ({ icon, title, subtitle, onPress, showArrow = true, color = '#1E88E5', badge }) => (
    <TouchableOpacity
      style={[styles.menuItem, { borderBottomColor: theme.colors.border }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.menuIconContainer, { backgroundColor: color + '20' }]}>
        <Ionicons name={icon} size={22} color={color} />
      </View>
      <View style={styles.menuContent}>
        <View style={styles.menuTitleRow}>
          <Text style={[styles.menuTitle, { color: theme.colors.text }]}>{title}</Text>
          {badge && (
            <View style={[styles.badge, { backgroundColor: color }]}>
              <Text style={styles.badgeText}>{badge}</Text>
            </View>
          )}
        </View>
        {subtitle && <Text style={[styles.menuSubtitle, { color: theme.colors.textSecondary }]}>{subtitle}</Text>}
      </View>
      {showArrow && <Ionicons name="chevron-forward" size={20} color={theme.colors.textSecondary} />}
    </TouchableOpacity>
  );

  const SettingItem = ({ icon, title, value, onValueChange, color = '#1E88E5' }) => (
    <View style={[styles.settingItem, { borderBottomColor: theme.colors.border }]}>
      <View style={styles.settingLeft}>
        <View style={[styles.settingIconContainer, { backgroundColor: color + '20' }]}>
          <Ionicons name={icon} size={20} color={color} />
        </View>
        <Text style={[styles.settingTitle, { color: theme.colors.text }]}>{title}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: '#E0E0E0', true: color + '50' }}
        thumbColor={value ? color : '#f4f3f4'}
      />
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <LinearGradient
        colors={isDarkMode ? ['#000000', '#121212'] : ['#1E88E5', '#1565C0']}
        style={styles.header}
      >
        <View style={styles.profileSection}>
          <View style={styles.avatarContainer}>
            <LinearGradient
              colors={['#E53935', '#C62828']}
              style={styles.avatar}
            >
              <Text style={styles.avatarText}>
                {user.name ? user.name.charAt(0).toUpperCase() : '?'}
              </Text>
            </LinearGradient>
            <TouchableOpacity style={styles.editAvatarButton}>
              <Ionicons name="camera" size={16} color="#fff" />
            </TouchableOpacity>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.userName}>{user.name}</Text>
            <Text style={styles.userEmail}>{user.email}</Text>
            {user.phone ? <Text style={styles.userPhone}>{user.phone}</Text> : null}

            <TouchableOpacity
              style={styles.editProfileButton}
              onPress={() => navigation.navigate('EditProfile')}
            >
              <Ionicons name="create-outline" size={16} color="#fff" />
              <Text style={styles.editProfileText}>Edit Profile</Text>
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#1E88E5']}
            tintColor={theme.colors.text}
          />
        }
      >
        {/* Stats Section */}
        <View style={styles.statsContainer}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Your Activity</Text>
            {loading && <ActivityIndicator size="small" color="#1E88E5" />}
          </View>
          <View style={styles.statsGrid}>
            <StatCard
              icon="receipt"
              value={stats.totalOrders}
              label="Orders"
              color="#E53935"
              gradient={['#FFEBEE', '#FFCDD2']}
            />
            <StatCard
              icon="wallet"
              value={`₹${stats.totalSpent}`}
              label="Spent"
              color="#1E88E5"
              gradient={['#E3F2FD', '#BBDEFB']}
            />
            <StatCard
              icon="checkmark-done-circle"
              value={stats.deliveredOrders}
              label="Done"
              color="#4CAF50"
              gradient={['#E8F5E9', '#C8E6C9']}
            />
            <StatCard
              icon="location"
              value={stats.savedAddresses}
              label="Address"
              color="#FF9800"
              gradient={['#FFF3E0', '#FFE0B2']}
            />
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Quick Actions</Text>
          <View style={styles.quickActionsGrid}>
            <TouchableOpacity
              style={[styles.quickActionCard, { backgroundColor: theme.colors.card }]}
              onPress={() => navigation.navigate('Home')}
            >
              <LinearGradient
                colors={['#E53935', '#C62828']}
                style={styles.quickActionGradient}
              >
                <Ionicons name="restaurant" size={28} color="#fff" />
                <Text style={styles.quickActionText}>Order Food</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.quickActionCard, { backgroundColor: theme.colors.card }]}
              onPress={() => navigation.navigate('OrderHistory')}
            >
              <LinearGradient
                colors={['#1E88E5', '#1565C0']}
                style={styles.quickActionGradient}
              >
                <Ionicons name="time" size={28} color="#fff" />
                <Text style={styles.quickActionText}>My Orders</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>

        {/* Menu Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Account</Text>
          <View style={[styles.menuContainer, { backgroundColor: theme.colors.card }]}>
            <MenuItem
              icon="time-outline"
              title="Order History"
              subtitle="View your past orders"
              onPress={() => navigation.navigate('OrderHistory')}
              color="#E53935"
              badge={stats.totalOrders > 0 ? stats.totalOrders.toString() : null}
            />
            <MenuItem
              icon="location-outline"
              title="Saved Addresses"
              subtitle="Manage delivery addresses"
              onPress={() => navigation.navigate('AddressSelection')}

              color="#1E88E5"
              badge={stats.savedAddresses > 0 ? stats.savedAddresses.toString() : null}
            />
            {/* Payment Methods & Favorites... */}
          </View>
        </View>

        {/* Preferences Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Preferences</Text>
          <View style={[styles.settingsContainer, { backgroundColor: theme.colors.card }]}>
            <SettingItem
              icon="notifications"
              title="Push Notifications"
              value={notifications}
              onValueChange={setNotifications}
              color="#FF9800"
            />
            <SettingItem
              icon="moon"
              title="Dark Mode"
              value={isDarkMode}
              onValueChange={toggleTheme}
              color="#9C27B0"
            />
          </View>
        </View>

        {/* Support Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Support</Text>
          <View style={[styles.menuContainer, { backgroundColor: theme.colors.card }]}>
            <MenuItem
              icon="help-circle-outline"
              title="Help & Support"
              subtitle="Contact us"
              onPress={() => { }}
              color="#2196F3"
            />
          </View>
        </View>


        {/* Logout Button */}
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={() => setShowLogoutModal(true)}
        >
          <LinearGradient
            colors={['#E53935', '#C62828']}
            style={styles.logoutGradient}
          >
            <Ionicons name="log-out-outline" size={22} color="#fff" />
            <Text style={styles.logoutText}>Logout</Text>
          </LinearGradient>
        </TouchableOpacity>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Made with ❤️ for food lovers</Text>
          <Text style={styles.footerVersion}>v1.0.0</Text>
        </View>
      </ScrollView>

      {/* Logout Confirmation Modal */}
      <Modal
        visible={showLogoutModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowLogoutModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.colors.card }]}>
            <View style={styles.modalIconContainer}>
              <Ionicons name="log-out-outline" size={50} color="#E53935" />
            </View>
            <Text style={[styles.modalTitle, { color: theme.colors.text }]}>Logout</Text>
            <Text style={[styles.modalMessage, { color: theme.colors.textSecondary }]}>
              Are you sure you want to logout?
            </Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton, { borderColor: theme.colors.border, borderWidth: 1, borderRadius: 10, justifyContent: 'center', alignItems: 'center' }]}
                onPress={() => setShowLogoutModal(false)}
              >
                <Text style={[styles.cancelButtonText, { color: theme.colors.text }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton]}
                onPress={handleLogout}
              >
                <LinearGradient
                  colors={['#E53935', '#C62828']}
                  style={styles.confirmButtonGradient}
                >
                  <Text style={styles.confirmButtonText}>Logout</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingTop: 60, paddingBottom: 30, paddingHorizontal: 20, borderBottomLeftRadius: 30, borderBottomRightRadius: 30, elevation: 8 },
  profileSection: { flexDirection: 'row', alignItems: 'center' },
  avatarContainer: { position: 'relative' },
  avatar: { width: 80, height: 80, borderRadius: 40, justifyContent: 'center', alignItems: 'center', borderWidth: 3, borderColor: '#fff' },
  avatarText: { fontSize: 32, fontWeight: 'bold', color: '#fff' },
  editAvatarButton: { position: 'absolute', bottom: 0, right: 0, backgroundColor: '#1E88E5', width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#fff' },
  profileInfo: { marginLeft: 16, flex: 1 },
  userName: { fontSize: 22, fontWeight: 'bold', color: '#fff', marginBottom: 4 },
  userEmail: { fontSize: 14, color: '#fff', opacity: 0.9, marginBottom: 2 },
  userPhone: { fontSize: 14, color: '#fff', opacity: 0.9, marginBottom: 10 },
  editProfileButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255, 255, 255, 0.2)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, alignSelf: 'flex-start' },
  editProfileText: { color: '#fff', fontSize: 12, fontWeight: '600', marginLeft: 4 },
  content: { flex: 1 },
  statsContainer: { padding: 20 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold' },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  statCard: { width: '48%', marginBottom: 12, borderRadius: 16, overflow: 'hidden', elevation: 2 },
  statCardGradient: { padding: 16, alignItems: 'center' },
  statIconContainer: { width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  statValue: { fontSize: 22, fontWeight: 'bold', marginBottom: 4 },
  statLabel: { fontSize: 12, textAlign: 'center' },
  section: { paddingHorizontal: 20, marginBottom: 20 },
  quickActionsGrid: { flexDirection: 'row', gap: 12 },
  quickActionCard: { flex: 1, borderRadius: 16, overflow: 'hidden', elevation: 3 },
  quickActionGradient: { padding: 20, alignItems: 'center', justifyContent: 'center', minHeight: 100 },
  quickActionText: { color: '#fff', fontSize: 14, fontWeight: 'bold', marginTop: 8 },
  menuContainer: { borderRadius: 16, overflow: 'hidden', elevation: 2 },
  menuItem: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1 },
  menuIconContainer: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  menuContent: { flex: 1 },
  menuTitleRow: { flexDirection: 'row', alignItems: 'center' },
  menuTitle: { fontSize: 15, fontWeight: '600', marginBottom: 2 },
  badge: { marginLeft: 8, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: 'bold' },
  menuSubtitle: { fontSize: 12 },
  settingsContainer: { borderRadius: 16, overflow: 'hidden', elevation: 2 },
  settingItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1 },
  settingLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  settingIconContainer: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  settingTitle: { fontSize: 15, fontWeight: '600' },
  logoutButton: { marginHorizontal: 20, marginTop: 10, marginBottom: 20, borderRadius: 16, overflow: 'hidden', elevation: 4 },
  logoutGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 16 },
  logoutText: { color: '#fff', fontSize: 16, fontWeight: 'bold', marginLeft: 10 },
  footer: { padding: 20, alignItems: 'center' },
  footerText: { fontSize: 12, color: '#999', marginBottom: 4 },
  footerVersion: { fontSize: 10, color: '#ccc' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalContent: { borderRadius: 20, padding: 30, width: '100%', maxWidth: 340, alignItems: 'center' },
  modalIconContainer: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#FFEBEE', justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 22, fontWeight: 'bold', marginBottom: 10 },
  modalMessage: { fontSize: 14, textAlign: 'center', marginBottom: 25, lineHeight: 20 },
  modalButtons: { flexDirection: 'row', width: '100%' },
  modalButton: { flex: 1, marginHorizontal: 6 },
  cancelButton: {
    backgroundColor: '#f0f0f0',
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: 'bold',
  },
  confirmButton: { borderRadius: 10, overflow: 'hidden' },
  confirmButtonGradient: { paddingVertical: 12, alignItems: 'center', justifyContent: 'center' },
  confirmButtonText: { color: '#fff', fontWeight: 'bold' },
});
// End of file