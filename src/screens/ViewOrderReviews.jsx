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
import { getReviewsByOrder } from '../services/userService';

export default function ViewOrderReviews({ route, navigation }) {
  const { orderId, restaurantId } = route.params;

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      // Fetch reviews with restaurant_id filter
      const response = await getReviews({
        restaurant_id: restaurantId || null
      });
      console.log('Reviews response:', response.data);

      if (response.data.status === 'success') {
        setReviews(response.data.data || []);
      }
    } catch (error) {
      console.log('Error fetching reviews:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchReviews();
  };

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Ionicons
          key={i}
          name={i <= rating ? 'star' : 'star-outline'}
          size={18}
          color={i <= rating ? '#FFD700' : '#E0E0E0'}
          style={{ marginRight: 2 }}
        />
      );
    }
    return <View style={styles.starsContainer}>{stars}</View>;
  };

  const getReviewTypeLabel = (review) => {
    if (review.item_id) return 'Item';
    if (review.delivery_person_id) return 'Delivery';
    if (review.restaurant_id) return 'Restaurant';
    return 'General';
  };

  const getReviewTypeColor = (review) => {
    if (review.item_id) return '#4CAF50';
    if (review.delivery_person_id) return '#2196F3';
    if (review.restaurant_id) return '#FF9800';
    return '#757575';
  };

  const getRatingColor = (rating) => {
    if (rating >= 4) return '#4CAF50';
    if (rating >= 3) return '#FF9800';
    return '#E53935';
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

  const renderReview = ({ item }) => (
    <View style={styles.reviewCardWrapper}>
      <LinearGradient
        colors={['#fff', '#f8f9fa']}
        style={styles.reviewCard}
      >
        <View style={styles.reviewHeader}>
          <View>
            <View style={styles.reviewIdContainer}>
              <Ionicons name="star" size={18} color="#FFD700" />
              <Text style={styles.reviewId}>Review #{item.review_id}</Text>
            </View>
            <View style={[
              styles.typeBadge,
              { backgroundColor: getReviewTypeColor(item) + '20' }
            ]}>
              <Text style={[
                styles.typeText,
                { color: getReviewTypeColor(item) }
              ]}>
                {getReviewTypeLabel(item)} Review
              </Text>
            </View>
          </View>
          <View style={styles.ratingBox}>
            <View style={[
              styles.ratingCircle,
              { backgroundColor: getRatingColor(item.rating) }
            ]}>
              <Text style={styles.ratingNumber}>{item.rating}</Text>
            </View>
            {renderStars(item.rating)}
          </View>
        </View>

        {item.comment && (
          <View style={styles.commentContainer}>
            <View style={styles.commentHeader}>
              <Ionicons name="chatbox-ellipses" size={16} color="#1E88E5" />
              <Text style={styles.commentLabel}>Your Review:</Text>
            </View>
            <Text style={styles.commentText}>{item.comment}</Text>
          </View>
        )}

        <View style={styles.reviewFooter}>
          <View style={styles.dateContainer}>
            <Ionicons name="calendar-outline" size={14} color="#999" />
            <Text style={styles.reviewDate}>{formatDate(item.created_at)}</Text>
          </View>
        </View>
      </LinearGradient>
    </View>
  );

  if (loading && !refreshing) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={['#4CAF50', '#1E88E5']}
          style={styles.loadingGradient}
        >
          <ActivityIndicator size="large" color="#fff" />
          <Text style={styles.loadingText}>Loading reviews...</Text>
        </LinearGradient>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#4CAF50', '#388E3C']}
        style={styles.header}
      >
        <View style={styles.headerTop}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Order Reviews</Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => navigation.navigate('AddReview', {
              orderId,
              restaurantId
            })}
          >
            <Ionicons name="add-circle" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        <View style={styles.orderInfo}>
          <Ionicons name="receipt" size={20} color="#fff" />
          <Text style={styles.orderInfoText}>Order #{orderId}</Text>
        </View>
      </LinearGradient>

      {/* Reviews List */}
      {reviews.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconContainer}>
            <Ionicons name="star-outline" size={100} color="#E3F2FD" />
          </View>
          <Text style={styles.emptyTitle}>No Reviews Yet</Text>
          <Text style={styles.emptySubtitle}>
            Be the first to review this order! ⭐
          </Text>
          <TouchableOpacity
            style={styles.addReviewButton}
            onPress={() => navigation.navigate('AddReview', {
              orderId,
              restaurantId
            })}
          >
            <LinearGradient
              colors={['#4CAF50', '#388E3C']}
              style={styles.addReviewGradient}
            >
              <Ionicons name="star" size={20} color="#fff" />
              <Text style={styles.addReviewButtonText}>Write a Review</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={reviews}
          keyExtractor={(item) => item.review_id.toString()}
          renderItem={renderReview}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#4CAF50']}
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
  reviewCardWrapper: {
    marginBottom: 15,
  },
  reviewCard: {
    borderRadius: 16,
    padding: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  reviewIdContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  reviewId: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#212121',
    marginLeft: 8,
  },
  typeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  typeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  ratingBox: {
    alignItems: 'center',
  },
  ratingCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  ratingNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  starsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  commentContainer: {
    backgroundColor: '#E3F2FD',
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#1E88E5',
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  commentLabel: {
    fontSize: 12,
    color: '#0D47A1',
    fontWeight: '600',
    marginLeft: 6,
  },
  commentText: {
    fontSize: 15,
    color: '#212121',
    lineHeight: 22,
  },
  reviewFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reviewDate: {
    fontSize: 12,
    color: '#999',
    marginLeft: 6,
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
  addReviewButton: {
    width: '100%',
    borderRadius: 16,
    overflow: 'hidden',
  },
  addReviewGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  addReviewButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 10,
  },
});
