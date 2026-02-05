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
import { postReview } from '../services/userService';

export default function AddReviewScreen({ navigation, route }) {
  const { orderId, restaurantId, itemId } = route.params || {};
  
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmitReview = async () => {
    if (rating === 0) {
      Alert.alert('Rating Required', 'Please select a rating');
      return;
    }

    if (!comment.trim()) {
      Alert.alert('Comment Required', 'Please write a comment');
      return;
    }

    try {
      setLoading(true);

      const reviewData = {
        restaurant_id: restaurantId || null,
        item_id: itemId || null,
        rating: rating,
        comment: comment.trim()
        // Don't send created_at - backend handles this
      };

      console.log('📝 Submitting review:', reviewData);

      const response = await postReview(reviewData);
      console.log('✅ Review response:', response.data);

      if (response.data.status === 'success') {
        Alert.alert(
          'Thank You! 🎉',
          'Your review has been submitted successfully',
          [
            {
              text: 'OK',
              onPress: () => navigation.goBack()
            }
          ]
        );
      } else {
        Alert.alert('Error', response.data.message || 'Failed to submit review');
      }
    } catch (error) {
      console.log('❌ Review error:', error.response?.data || error.message);
      Alert.alert('Error', 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getRatingLabel = () => {
    switch(rating) {
      case 1: return { text: 'Poor', emoji: '😞', color: '#F44336' };
      case 2: return { text: 'Fair', emoji: '😐', color: '#FF9800' };
      case 3: return { text: 'Good', emoji: '🙂', color: '#FFC107' };
      case 4: return { text: 'Very Good', emoji: '😊', color: '#8BC34A' };
      case 5: return { text: 'Excellent', emoji: '🤩', color: '#4CAF50' };
      default: return { text: 'Select Rating', emoji: '⭐', color: '#999' };
    }
  };

  const ratingInfo = getRatingLabel();

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#4CAF50', '#388E3C']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Write a Review</Text>
          <View style={{ width: 40 }} />
        </View>
      </LinearGradient>

      <ScrollView 
        style={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Rating Section */}
        <View style={styles.ratingCard}>
          <LinearGradient
            colors={['#fff', '#f8f9fa']}
            style={styles.cardGradient}
          >
            <Text style={styles.sectionTitle}>How was your experience?</Text>
            
            <View style={styles.emojiContainer}>
              <Text style={styles.emoji}>{ratingInfo.emoji}</Text>
              <Text style={[styles.ratingLabel, { color: ratingInfo.color }]}>
                {ratingInfo.text}
              </Text>
            </View>

            <View style={styles.starsContainer}>
              {[1, 2, 3, 4, 5].map((star) => (
                <TouchableOpacity
                  key={star}
                  onPress={() => setRating(star)}
                  style={styles.starButton}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name={star <= rating ? 'star' : 'star-outline'}
                    size={50}
                    color={star <= rating ? '#FFD700' : '#E0E0E0'}
                  />
                </TouchableOpacity>
              ))}
            </View>

            {rating > 0 && (
              <View style={styles.ratingCountContainer}>
                {[...Array(rating)].map((_, i) => (
                  <Text key={i} style={styles.starEmoji}>⭐</Text>
                ))}
              </View>
            )}
          </LinearGradient>
        </View>

        {/* Comment Section */}
        <View style={styles.commentCard}>
          <LinearGradient
            colors={['#fff', '#f8f9fa']}
            style={styles.cardGradient}
          >
            <View style={styles.commentHeader}>
              <Ionicons name="chatbox-ellipses" size={24} color="#1E88E5" />
              <Text style={styles.sectionTitle}>Share your thoughts</Text>
            </View>
            
            <TextInput
              style={styles.commentInput}
              placeholder="What did you like or dislike? Any suggestions?"
              placeholderTextColor="#999"
              multiline
              numberOfLines={6}
              value={comment}
              onChangeText={setComment}
              textAlignVertical="top"
            />
            
            <View style={styles.charCountContainer}>
              <Ionicons 
                name="text-outline" 
                size={14} 
                color={comment.length < 10 ? '#E53935' : '#4CAF50'} 
              />
              <Text style={[
                styles.charCount,
                { color: comment.length < 10 ? '#E53935' : '#4CAF50' }
              ]}>
                {comment.length} characters {comment.length < 10 && '(min 10)'}
              </Text>
            </View>
          </LinearGradient>
        </View>

        {/* Tips Card */}
        <View style={styles.tipsCard}>
          <View style={styles.tipsHeader}>
            <Ionicons name="bulb" size={20} color="#FF9800" />
            <Text style={styles.tipsTitle}>Tips for a great review</Text>
          </View>
          <View style={styles.tipsList}>
            <View style={styles.tipItem}>
              <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
              <Text style={styles.tipText}>Be specific and honest</Text>
            </View>
            <View style={styles.tipItem}>
              <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
              <Text style={styles.tipText}>Mention what you ordered</Text>
            </View>
            <View style={styles.tipItem}>
              <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
              <Text style={styles.tipText}>Help others make informed decisions</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Submit Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.submitButton}
          onPress={handleSubmitReview}
          disabled={loading || rating === 0 || comment.trim().length < 10}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={loading || rating === 0 || comment.trim().length < 10 
              ? ['#999', '#777'] 
              : ['#4CAF50', '#388E3C']}
            style={styles.submitGradient}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <>
                <Ionicons name="send" size={20} color="#fff" />
                <Text style={styles.submitButtonText}>Submit Review</Text>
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
  ratingCard: {
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 20,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  commentCard: {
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
    padding: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212121',
    marginLeft: 8,
  },
  emojiContainer: {
    alignItems: 'center',
    marginVertical: 20,
  },
  emoji: {
    fontSize: 64,
    marginBottom: 8,
  },
  ratingLabel: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  starsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginTop: 16,
  },
  starButton: {
    padding: 4,
  },
  ratingCountContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 16,
  },
  starEmoji: {
    fontSize: 24,
    marginHorizontal: 2,
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  commentInput: {
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    minHeight: 140,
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
    gap: 8,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tipText: {
    fontSize: 14,
    color: '#E65100',
    marginLeft: 8,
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
