import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { postComplaint } from '../services/userService';

export default function AddComplaintScreen({ navigation, route }) {
  const { orderId } = route.params || {};
  
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('');

  const categories = [
    { id: 'quality', name: 'Food Quality', icon: 'fast-food', color: '#E53935' },
    { id: 'delivery', name: 'Delivery Issue', icon: 'bicycle', color: '#1E88E5' },
    { id: 'packaging', name: 'Packaging', icon: 'cube', color: '#FF9800' },
    { id: 'missing', name: 'Missing Items', icon: 'alert-circle', color: '#9C27B0' },
    { id: 'other', name: 'Other', icon: 'ellipsis-horizontal', color: '#607D8B' },
  ];

  const handleSubmitComplaint = async () => {
    if (!selectedCategory) {
      Alert.alert('Category Required', 'Please select a complaint category');
      return;
    }

    if (!message.trim()) {
      Alert.alert('Description Required', 'Please describe your issue');
      return;
    }

    if (!orderId) {
      Alert.alert('Error', 'Order ID is required');
      return;
    }

    try {
      setLoading(true);

      const complaintData = {
        order_id: orderId,
        message: `[${selectedCategory.toUpperCase()}] ${message.trim()}`
        // Don't send status or response - backend handles these
      };

      console.log('📝 Submitting complaint:', complaintData);

      const response = await postComplaint(complaintData);
      console.log('✅ Complaint response:', response.data);

      if (response.data.status === 'success') {
        Alert.alert(
          'Complaint Registered! 📋',
          'We have received your complaint and will get back to you soon.',
          [
            {
              text: 'OK',
              onPress: () => navigation.goBack()
            }
          ]
        );
      } else {
        Alert.alert('Error', response.data.message || 'Failed to submit complaint');
      }
    } catch (error) {
      console.log('❌ Complaint error:', error.response?.data || error.message);
      Alert.alert('Error', 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#E53935', '#C62828']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>File a Complaint</Text>
          <View style={{ width: 40 }} />
        </View>
      </LinearGradient>

      <ScrollView 
        style={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Order Info Card */}
        <View style={styles.orderCard}>
          <LinearGradient
            colors={['#E3F2FD', '#BBDEFB']}
            style={styles.orderGradient}
          >
            <Ionicons name="receipt" size={28} color="#1E88E5" />
            <View style={styles.orderInfo}>
              <Text style={styles.orderLabel}>Order Number</Text>
              <Text style={styles.orderNumber}>#{orderId}</Text>
            </View>
          </LinearGradient>
        </View>

        {/* Category Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            <Ionicons name="list" size={20} color="#212121" /> Select Issue Type
          </Text>
          <View style={styles.categoriesGrid}>
            {categories.map((category) => (
              <TouchableOpacity
                key={category.id}
                style={[
                  styles.categoryCard,
                  selectedCategory === category.id && styles.categoryCardSelected
                ]}
                onPress={() => setSelectedCategory(category.id)}
                activeOpacity={0.7}
              >
                <View style={[
                  styles.categoryIcon,
                  { backgroundColor: category.color + '20' }
                ]}>
                  <Ionicons name={category.icon} size={24} color={category.color} />
                </View>
                <Text style={[
                  styles.categoryName,
                  selectedCategory === category.id && styles.categoryNameSelected
                ]}>
                  {category.name}
                </Text>
                {selectedCategory === category.id && (
                  <Ionicons 
                    name="checkmark-circle" 
                    size={20} 
                    color="#4CAF50" 
                    style={styles.checkmark}
                  />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Message Section */}
        <View style={styles.messageCard}>
          <LinearGradient
            colors={['#fff', '#f8f9fa']}
            style={styles.cardGradient}
          >
            <View style={styles.messageHeader}>
              <Ionicons name="chatbox-ellipses" size={24} color="#E53935" />
              <Text style={styles.sectionTitle}>Describe your issue</Text>
            </View>
            
            <TextInput
              style={styles.messageInput}
              placeholder="Please provide detailed information about your complaint..."
              placeholderTextColor="#999"
              multiline
              numberOfLines={8}
              value={message}
              onChangeText={setMessage}
              textAlignVertical="top"
            />
            
            <View style={styles.charCountContainer}>
              <Ionicons 
                name="text-outline" 
                size={14} 
                color={message.length < 20 ? '#E53935' : '#4CAF50'} 
              />
              <Text style={[
                styles.charCount,
                { color: message.length < 20 ? '#E53935' : '#4CAF50' }
              ]}>
                {message.length} characters {message.length < 20 && '(min 20)'}
              </Text>
            </View>
          </LinearGradient>
        </View>

        {/* Tips Card */}
        <View style={styles.tipsCard}>
          <View style={styles.tipsHeader}>
            <Ionicons name="bulb" size={20} color="#FF9800" />
            <Text style={styles.tipsTitle}>Filing tips</Text>
          </View>
          <View style={styles.tipsList}>
            <View style={styles.tipItem}>
              <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
              <Text style={styles.tipText}>Be specific about the issue</Text>
            </View>
            <View style={styles.tipItem}>
              <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
              <Text style={styles.tipText}>Include item names if applicable</Text>
            </View>
            <View style={styles.tipItem}>
              <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
              <Text style={styles.tipText}>Mention time and date details</Text>
            </View>
            <View style={styles.tipItem}>
              <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
              <Text style={styles.tipText}>Be polite and constructive</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Submit Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.submitButton}
          onPress={handleSubmitComplaint}
          disabled={loading || !selectedCategory || message.trim().length < 20}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={loading || !selectedCategory || message.trim().length < 20
              ? ['#999', '#777'] 
              : ['#E53935', '#C62828']}
            style={styles.submitGradient}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <>
                <Ionicons name="send" size={20} color="#fff" />
                <Text style={styles.submitButtonText}>Submit Complaint</Text>
              </>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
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
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  orderCard: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  orderGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
  },
  orderInfo: {
    marginLeft: 16,
  },
  orderLabel: {
    fontSize: 12,
    color: '#1565C0',
    fontWeight: '600',
    marginBottom: 4,
  },
  orderNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0D47A1',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 16,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  categoryCard: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E0E0E0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  categoryCardSelected: {
    borderColor: '#4CAF50',
    backgroundColor: '#E8F5E9',
  },
  categoryIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
    textAlign: 'center',
  },
  categoryNameSelected: {
    color: '#2E7D32',
  },
  checkmark: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
  messageCard: {
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardGradient: {
    padding: 20,
  },
  messageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  messageInput: {
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    minHeight: 150,
    color: '#212121',
  },
  charCountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: 8,
    gap: 4,
  },
  charCount: {
    fontSize: 13,
    fontWeight: '600',
  },
  tipsCard: {
    backgroundColor: '#FFF3E0',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  tipsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#E65100',
    marginLeft: 8,
  },
  tipsList: {
    gap: 10,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tipText: {
    fontSize: 14,
    color: '#E65100',
    marginLeft: 8,
    flex: 1,
  },
  footer: {
    backgroundColor: '#fff',
    padding: 20,
    paddingBottom: 30,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  submitButton: {
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  submitGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
    gap: 10,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: 'bold',
  },
});
