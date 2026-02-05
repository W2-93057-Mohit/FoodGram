import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  RefreshControl
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { getComplaintsByOrder } from '../services/userService';

export default function ViewOrderComplaints({ route, navigation }) {
  const { orderId } = route.params;

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const response = await getComplaint();
      console.log('Complaints response:', response.data);

      if (response.data.status === 'success') {
        // Filter complaints for this specific order
        const orderComplaints = response.data.data.filter(
          complaint => complaint.order_id === orderId
        );
        setComplaints(orderComplaints);
      }
    } catch (error) {
      console.log('Error fetching complaints:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchComplaints();
  };

  const getStatusColor = (status) => {
    const statusLower = status?.toLowerCase() || 'new';
    switch (statusLower) {
      case 'new': return '#2196F3';
      case 'in_progress': return '#FF9800';
      case 'pending': return '#FFC107';
      case 'resolved': return '#4CAF50';
      case 'closed': return '#757575';
      default: return '#2196F3';
    }
  };

  const getStatusIcon = (status) => {
    const statusLower = status?.toLowerCase() || 'new';
    switch (statusLower) {
      case 'new': return 'alert-circle';
      case 'in_progress': return 'time';
      case 'pending': return 'hourglass';
      case 'resolved': return 'checkmark-circle';
      case 'closed': return 'close-circle';
      default: return 'alert-circle';
    }
  };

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

  const renderComplaint = ({ item }) => (
    <View style={styles.complaintCardWrapper}>
      <LinearGradient
        colors={['#fff', '#f8f9fa']}
        style={styles.complaintCard}
      >
        <View style={styles.complaintHeader}>
          <View style={styles.complaintIdContainer}>
            <Ionicons name="document-text" size={20} color="#E53935" />
            <Text style={styles.complaintId}>Complaint #{item.complaint_id}</Text>
          </View>
          <View style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(item.status) }
          ]}>
            <Ionicons
              name={getStatusIcon(item.status)}
              size={14}
              color="#fff"
            />
            <Text style={styles.statusText}>
              {(item.status || 'new').toUpperCase().replace('_', ' ')}
            </Text>
          </View>
        </View>

        <View style={styles.messageContainer}>
          <View style={styles.messageLabel}>
            <Ionicons name="chatbubble-ellipses" size={16} color="#FF9800" />
            <Text style={styles.messageLabelText}>Your Message:</Text>
          </View>
          <Text style={styles.messageText}>{item.message}</Text>
        </View>

        {item.response && (
          <View style={styles.responseContainer}>
            <View style={styles.responseHeader}>
              <Ionicons name="shield-checkmark" size={18} color="#4CAF50" />
              <Text style={styles.responseLabel}>Admin Response:</Text>
            </View>
            <Text style={styles.responseText}>{item.response}</Text>
          </View>
        )}

        <View style={styles.complaintFooter}>
          <View style={styles.dateContainer}>
            <Ionicons name="calendar-outline" size={14} color="#999" />
            <Text style={styles.complaintDate}>{formatDate(item.created_at)}</Text>
          </View>
          {!item.response && (
            <View style={styles.pendingBadge}>
              <Ionicons name="hourglass-outline" size={14} color="#FF9800" />
              <Text style={styles.pendingText}>Awaiting response</Text>
            </View>
          )}
        </View>
      </LinearGradient>
    </View>
  );

  if (loading && !refreshing) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={['#E53935', '#1E88E5']}
          style={styles.loadingGradient}
        >
          <ActivityIndicator size="large" color="#fff" />
          <Text style={styles.loadingText}>Loading complaints...</Text>
        </LinearGradient>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#E53935', '#C62828']}
        style={styles.header}
      >
        <View style={styles.headerTop}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Order Complaints</Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => navigation.navigate('AddComplaint', { orderId })}
          >
            <Ionicons name="add-circle" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        <View style={styles.orderInfo}>
          <Ionicons name="receipt" size={20} color="#fff" />
          <Text style={styles.orderInfoText}>Order #{orderId}</Text>
        </View>
      </LinearGradient>

      {/* Complaints List */}
      {complaints.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconContainer}>
            <Ionicons name="checkmark-circle-outline" size={100} color="#E3F2FD" />
          </View>
          <Text style={styles.emptyTitle}>No Complaints</Text>
          <Text style={styles.emptySubtitle}>
            Everything looks good with this order! ✨
          </Text>
          <TouchableOpacity
            style={styles.addComplaintButton}
            onPress={() => navigation.navigate('AddComplaint', { orderId })}
          >
            <LinearGradient
              colors={['#E53935', '#C62828']}
              style={styles.addComplaintGradient}
            >
              <Ionicons name="alert-circle" size={20} color="#fff" />
              <Text style={styles.addComplaintButtonText}>Report an Issue</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={complaints}
          keyExtractor={(item) => item.complaint_id.toString()}
          renderItem={renderComplaint}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#E53935']}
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
    backgroundColor: '#f8f9fa',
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
    marginBottom: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButton: {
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
  orderInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    padding: 12,
    borderRadius: 12,
  },
  orderInfoText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginLeft: 10,
  },
  listContainer: {
    padding: 15,
  },
  complaintCardWrapper: {
    marginBottom: 15,
  },
  complaintCard: {
    borderRadius: 16,
    padding: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  complaintHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  complaintIdContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  complaintId: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#212121',
    marginLeft: 8,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 4,
  },
  statusText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  messageContainer: {
    backgroundColor: '#FFF3E0',
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  messageLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  messageLabelText: {
    fontSize: 12,
    color: '#E65100',
    marginLeft: 6,
    fontWeight: '600',
  },
  messageText: {
    fontSize: 15,
    color: '#212121',
    lineHeight: 22,
  },
  responseContainer: {
    backgroundColor: '#E8F5E9',
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  responseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  responseLabel: {
    fontSize: 12,
    color: '#2E7D32',
    fontWeight: '600',
    marginLeft: 6,
  },
  responseText: {
    fontSize: 15,
    color: '#212121',
    lineHeight: 22,
  },
  complaintFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  complaintDate: {
    fontSize: 12,
    color: '#999',
    marginLeft: 6,
  },
  pendingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3E0',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  pendingText: {
    fontSize: 11,
    color: '#FF9800',
    fontWeight: '600',
    marginLeft: 4,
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
    fontSize: 24,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 15,
    color: '#666',
    marginBottom: 40,
    textAlign: 'center',
  },
  addComplaintButton: {
    width: '100%',
    borderRadius: 16,
    overflow: 'hidden',
  },
  addComplaintGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  addComplaintButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 10,
  },
});
