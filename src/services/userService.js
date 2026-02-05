/**
 * User Service - Food Delivery System
 * All API calls related to user operations
 * Aligned with backend users.js routes
 */

import api, { setAuthToken } from './api';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ========================================
// HELPER FUNCTIONS
// ========================================

/**
 * Load and set authentication token before making authenticated requests
 */
const loadToken = async () => {
    const token = await AsyncStorage.getItem('token');
    if (token) {
        setAuthToken(token);
    }
    return token;
};

/**
 * Handle API errors consistently
 */
const handleApiError = (error, context = '') => {
    console.error(`❌ ${context} Error:`, error.response?.data || error.message);

    // Return structured error
    return {
        success: false,
        message: error.response?.data?.err || error.message || 'An error occurred',
        statusCode: error.response?.status
    };
};


// ========================================
// AUTHENTICATION
// ========================================

/**
 * Register new user
 * @param {Object} userData - {full_name, email, password, phone}
 * @returns {Promise} API response
 */
export const registerUser = async (userData) => {
    try {
        const response = await api.post('/signUp', userData);
        console.log('✅ Registration successful:', response.data);
        return response;
    } catch (error) {
        console.error('❌ Registration error:', error.response?.data || error.message);
        throw error;
    }
};

/**
 * Login user and store token
 * @param {Object} credentials - {email, password}
 * @returns {Promise} API response with user data and token
 */
export const loginUser = async (credentials) => {
    try {
        const response = await api.post('/signin', credentials);

        // Extract token from response
        const token = response.data?.data?.token;

        if (token) {
            // Store token in AsyncStorage
            await AsyncStorage.setItem('token', token);
            // Set token in API headers for future requests
            setAuthToken(token);
        } else {
            throw new Error(response.data?.err || 'Login failed - no token received');
        }

        return response;
    } catch (error) {
        throw error;
    }
};

/**
 * Logout user - clear token
 */
export const logoutUser = async () => {
    try {
        await AsyncStorage.removeItem('token');
        setAuthToken(null);
        console.log('✅ Logout successful');
        return { success: true };
    } catch (error) {
        console.error('❌ Logout error:', error);
        throw error;
    }
};


// ========================================
// ADDRESS MANAGEMENT
// ========================================

/**
 * Get all addresses for current user
 * @returns {Promise} List of user addresses
 */
export const getAddress = async () => {
    try {
        await loadToken();
        const response = await api.get('/address');
        console.log('✅ Addresses fetched:', response.data);
        return response;
    } catch (error) {
        console.error('❌ Get address error:', error.response?.data || error.message);
        throw error;
    }
};

/**
 * Add new address
 * @param {Object} addressData - {address_line, city, state, pincode, label}
 * @returns {Promise} API response
 */
export const addAddress = async (addressData) => {
    try {
        await loadToken();
        const response = await api.post('/address', addressData);
        console.log('✅ Address added:', response.data);
        return response;
    } catch (error) {
        console.error('❌ Add address error:', error.response?.data || error.message);
        throw error;
    }
};

/**
 * Update existing address
 * @param {Object} addressData - {address_id, address_line, city, state, pincode, label}
 * @returns {Promise} API response
 */
export const updateAddress = async (addressData) => {
    try {
        await loadToken();
        const response = await api.put('/address', addressData);
        console.log('✅ Address updated:', response.data);
        return response;
    } catch (error) {
        console.error('❌ Update address error:', error.response?.data || error.message);
        throw error;
    }
};

/**
 * Delete address
 * @param {number} address_id - Address ID to delete
 * @returns {Promise} API response
 */
export const deleteAddress = async (address_id) => {
    try {
        await loadToken();
        const response = await api.delete('/address', { data: { address_id } });
        console.log('✅ Address deleted:', response.data);
        return response;
    } catch (error) {
        console.error('❌ Delete address error:', error.response?.data || error.message);
        throw error;
    }
};


// ========================================
// RESTAURANTS & MENU
// ========================================

/**
 * Get all verified restaurants
 * @returns {Promise} List of restaurants
 */
export const getRestaurants = async () => {
    try {
        const response = await api.get('/restaurant');
        console.log('✅ Restaurants fetched:', response.data?.data?.length || 0, 'restaurants');
        return response;
    } catch (error) {
        console.error('❌ Get restaurants error:', error.response?.data || error.message);
        throw error;
    }
};

/**
 * Get all active categories
 * @returns {Promise} List of categories
 */
export const getCategories = async () => {
    try {
        const response = await api.get('/categories');
        console.log('✅ Categories fetched:', response.data?.data?.length || 0, 'categories');
        return response;
    } catch (error) {
        console.error('❌ Get categories error:', error.response?.data || error.message);
        throw error;
    }
};

/**
 * Get menu items for a specific restaurant
 * @param {number} restaurantId - Restaurant ID
 * @returns {Promise} List of menu items
 */
export const getMenuItems = async (restaurantId) => {
    try {
        if (!restaurantId) {
            throw new Error('Restaurant ID is required');
        }

        const response = await api.get(`/menuItems?restaurant_id=${restaurantId}`);
        console.log('✅ Menu items fetched:', response.data?.data?.length || 0, 'items');
        return response;
    } catch (error) {
        console.error('❌ Get menu items error:', error.response?.data || error.message);
        throw error;
    }
};

/**
 * Get coupons for a specific restaurant
 * @param {number} restaurantId - Restaurant ID
 * @returns {Promise} List of valid coupons
 */
export const getCoupons = async (restaurantId) => {
    try {
        if (!restaurantId) {
            throw new Error('Restaurant ID is required');
        }

        const response = await api.get(`/coupons?restaurant_id=${restaurantId}`);
        console.log('✅ Coupons fetched:', response.data?.data?.length || 0, 'coupons');
        return response;
    } catch (error) {
        console.error('❌ Get coupons error:', error.response?.data || error.message);
        throw error;
    }
};


// ========================================
// CART MANAGEMENT
// ========================================

/**
 * Create a new cart (or get existing active cart)
 * @returns {Promise} Cart data with cart_id
 */
export const createCart = async () => {
    try {
        await loadToken();
        const response = await api.post('/cart');
        console.log('✅ Cart created/retrieved:', response.data);
        return response;
    } catch (error) {
        console.error('❌ Create cart error:', error.response?.data || error.message);
        throw error;
    }
};

/**
 * Add item to cart
 * @param {Object} itemData - {item_id, quantity}
 * @returns {Promise} API response
 */
export const addItemToCart = async (itemData) => {
    try {
        await loadToken();

        if (!itemData.item_id || !itemData.quantity) {
            throw new Error('item_id and quantity are required');
        }

        const response = await api.post('/cart/item', itemData);
        console.log('✅ Item added to cart:', response.data);
        return response;
    } catch (error) {
        console.error('❌ Add to cart error:', error.response?.data || error.message);
        throw error;
    }
};

/**
 * Get all items in user's cart
 * @returns {Promise} Cart items with details
 */
export const getCartItems = async () => {
    try {
        await loadToken();
        const response = await api.get('/getcart');
        console.log('✅ Cart items fetched:', response.data?.data?.length || 0, 'items');
        return response;
    } catch (error) {
        console.error('❌ Get cart items error:', error.response?.data || error.message);
        throw error;
    }
};

/**
 * Update cart item quantity
 * @param {Object} itemData - {cart_item_id, quantity}
 * @returns {Promise} API response
 */
export const updateCartItem = async (itemData) => {
    try {
        await loadToken();

        if (!itemData.cart_item_id || !itemData.quantity) {
            throw new Error('cart_item_id and quantity are required');
        }

        const response = await api.put('/cart/item', itemData);
        console.log('✅ Cart item updated:', response.data);
        return response;
    } catch (error) {
        console.error('❌ Update cart item error:', error.response?.data || error.message);
        throw error;
    }
};

/**
 * Delete item from cart
 * @param {number} cart_item_id - Cart item ID to delete
 * @returns {Promise} API response
 */
export const deleteCartItem = async (cart_item_id) => {
    try {
        await loadToken();

        if (!cart_item_id) {
            throw new Error('cart_item_id is required');
        }

        console.log('🗑️ Deleting cart item:', cart_item_id);

        const response = await api.delete('/cart/item', {
            data: { cart_item_id }
        });

        console.log('✅ Cart item deleted:', response.data);
        return response;
    } catch (error) {
        console.error('❌ Delete cart item error:', error.response?.data || error.message);
        throw error;
    }
};

/**
 * Clear entire cart
 * @returns {Promise} API response
 */
export const clearCart = async () => {
    try {
        await loadToken();

        // Get all cart items
        const cartResponse = await getCartItems();
        const items = cartResponse.data?.data || [];

        // Delete each item
        const deletePromises = items.map(item =>
            deleteCartItem(item.cart_item_id)
        );

        await Promise.all(deletePromises);
        console.log('✅ Cart cleared successfully');
        return { success: true, message: 'Cart cleared' };
    } catch (error) {
        console.error('❌ Clear cart error:', error);
        throw error;
    }
};


// ========================================
// ORDER MANAGEMENT
// ========================================

/**
 * Place a new order
 * @param {Object} orderData - {restaurant_id, address_id, items: [{item_id, quantity, price}]}
 * @returns {Promise} Order details with order_id
 */
export const placeOrder = async (orderData) => {
    try {
        await loadToken();

        // Validate order data
        if (!orderData.restaurant_id || !orderData.address_id || !orderData.items) {
            throw new Error('restaurant_id, address_id, and items are required');
        }

        if (!Array.isArray(orderData.items) || orderData.items.length === 0) {
            throw new Error('Order must contain at least one item');
        }

        console.log('📦 Placing order:', orderData);

        const response = await api.post('/order', orderData);
        console.log('✅ Order placed successfully:', response.data);
        return response;
    } catch (error) {
        console.error('❌ Place order error:', error.response?.data || error.message);
        throw error;
    }
};

/**
 * Get all orders for current user
 * @returns {Promise} List of user's orders
 */
export const getMyOrders = async () => {
    try {
        await loadToken();
        const response = await api.get('/myorders');
        console.log('✅ Orders fetched:', response.data?.data?.length || 0, 'orders');
        return response;
    } catch (error) {
        console.error('❌ Get orders error:', error.response?.data || error.message);
        throw error;
    }
};


// ========================================
// PAYMENT
// ========================================

/**
 * Process payment for an order
 * @param {Object} paymentData - {order_id, payment_method, amount}
 * @returns {Promise} Payment confirmation
 */
export const makePayment = async (paymentData) => {
    try {
        await loadToken();

        if (!paymentData.order_id || !paymentData.payment_method || !paymentData.amount) {
            throw new Error('order_id, payment_method, and amount are required');
        }

        console.log('💳 Processing payment:', paymentData);

        const response = await api.post('/payment', paymentData);
        console.log('✅ Payment successful:', response.data);
        return response;
    } catch (error) {
        console.error('❌ Payment error:', error.response?.data || error.message);
        throw error;
    }
};


// ========================================
// REVIEWS & RATINGS
// ========================================

/**
 * Post a review
 * @param {Object} reviewData - {restaurant_id?, item_id?, delivery_person_id?, rating, comment?}
 * @returns {Promise} Review confirmation
 */
export const postReview = async (reviewData) => {
    try {
        await loadToken();

        // Remove created_at if it exists - backend handles timestamp
        const { created_at, ...cleanReviewData } = reviewData;

        if (!cleanReviewData.rating) {
            throw new Error('Rating is required');
        }

        console.log('⭐ Submitting review:', cleanReviewData);

        const response = await api.post('/review', cleanReviewData);
        console.log('✅ Review submitted:', response.data);
        return response;
    } catch (error) {
        console.error('❌ Post review error:', error.response?.data || error.message);
        throw error;
    }
};

/**
 * Get reviews based on filters
 * @param {Object} reviewQuery - {restaurant_id?, item_id?}
 * @returns {Promise} List of reviews
 */
export const getReviews = async (reviewQuery = {}) => {
    try {
        await loadToken();
        const response = await api.post('/getreview', reviewQuery);
        console.log('✅ Reviews fetched:', response.data?.data?.length || 0, 'reviews');
        return response;
    } catch (error) {
        console.error('❌ Get reviews error:', error.response?.data || error.message);
        throw error;
    }
};


// ========================================
// COMPLAINTS
// ========================================

/**
 * Submit a complaint
 * @param {Object} complaintData - {order_id?, message}
 * @returns {Promise} Complaint confirmation
 */
export const postComplaint = async (complaintData) => {
    try {
        await loadToken();

        if (!complaintData.message) {
            throw new Error('Message is required');
        }

        console.log('📝 Submitting complaint:', complaintData);

        const response = await api.post('/complaint', complaintData);
        console.log('✅ Complaint submitted:', response.data);
        return response;
    } catch (error) {
        console.error('❌ Post complaint error:', error.response?.data || error.message);
        throw error;
    }
};

/**
 * Get all complaints for current user
 * @returns {Promise} List of user's complaints
 */
export const getComplaint = async () => {
    try {
        await loadToken();
        const response = await api.post('/getcomplaint');
        console.log('✅ Complaints fetched:', response.data?.data?.length || 0, 'complaints');
        return response;
    } catch (error) {
        console.error('❌ Get complaints error:', error.response?.data || error.message);
        throw error;
    }
};


// ========================================
// USER PROFILE
// ========================================

/**
 * Update user profile
 * @param {Object} profileData - {full_name?, phone?}
 * @returns {Promise} Update confirmation
 */
export const updateProfile = async (profileData) => {
    try {
        await loadToken();

        if (!profileData.full_name && !profileData.phone) {
            throw new Error('At least one field (full_name or phone) is required');
        }

        console.log('👤 Updating profile:', profileData);

        const response = await api.put('/profile', profileData);
        console.log('✅ Profile updated:', response.data);
        return response;
    } catch (error) {
        console.error('❌ Update profile error:', error.response?.data || error.message);
        throw error;
    }
};

/**
 * Get current user profile
 * Note: This requires the backend to implement GET /profile endpoint
 * Currently not implemented in backend
 */
export const getProfile = async () => {
    try {
        await loadToken();
        // This endpoint doesn't exist yet in backend - would need to be added
        const response = await api.get('/profile');
        console.log('✅ Profile fetched:', response.data);
        return response;
    } catch (error) {
        console.error('❌ Get profile error:', error.response?.data || error.message);
        throw error;
    }
};


// ========================================
// REVIEWS & RATINGS EXTENDED
// ========================================

/**
 * Get reviews for a specific order
 * @param {number} orderId - Order ID
 * @returns {Promise} List of reviews
 */
export const getReviewsByOrder = async (orderId) => {
    try {
        await loadToken();
        // Get all user reviews
        const response = await api.post('/getreview', {});

        // Note: You may need to add order_id to reviews table
        // For now, returning all reviews
        console.log('✅ Reviews fetched for order:', orderId);
        return response;
    } catch (error) {
        console.error('❌ Get order reviews error:', error.response?.data || error.message);
        throw error;
    }
};

// ========================================
// COMPLAINTS EXTENDED
// ========================================

/**
 * Get complaints for a specific order
 * @param {number} orderId - Order ID
 * @returns {Promise} List of complaints
 */
export const getComplaintsByOrder = async (orderId) => {
    try {
        await loadToken();
        // Use the general getComplaint endpoint and filter by order
        const response = await api.post('/getcomplaint');

        // Filter complaints for this specific order on the client side
        if (response.data.status === 'success') {
            const filtered = response.data.data.filter(
                complaint => complaint.order_id === orderId
            );
            return {
                ...response,
                data: {
                    status: 'success',
                    data: filtered
                }
            };
        }

        return response;
    } catch (error) {
        console.error('❌ Get order complaints error:', error.response?.data || error.message);
        throw error;
    }
};

// ========================================
// UTILITY FUNCTIONS
// ========================================

/**
 * Check if user is authenticated
 * @returns {Promise<boolean>} True if token exists
 */
export const isAuthenticated = async () => {
    try {
        const token = await AsyncStorage.getItem('token');
        return !!token;
    } catch (error) {
        console.error('❌ Auth check error:', error);
        return false;
    }
};

/**
 * Get stored auth token
 * @returns {Promise<string|null>} Token or null
 */
export const getAuthToken = async () => {
    try {
        return await AsyncStorage.getItem('token');
    } catch (error) {
        console.error('❌ Get token error:', error);
        return null;
    }
};


// ========================================
// EXPORTS
// ========================================

export default {
    // Auth
    registerUser,
    loginUser,
    logoutUser,
    isAuthenticated,
    getAuthToken,

    // Address
    getAddress,
    addAddress,
    updateAddress,
    deleteAddress,

    // Restaurant & Menu
    getRestaurants,
    getCategories,
    getMenuItems,
    getCoupons,

    // Cart
    createCart,
    addItemToCart,
    getCartItems,
    updateCartItem,
    deleteCartItem,
    clearCart,

    // Orders
    placeOrder,
    getMyOrders,

    // Payment
    makePayment,

    // Reviews
    postReview,
    getReviews,
    getReviewsByOrder,

    // Complaints
    postComplaint,
    getComplaint,
    getComplaintsByOrder,

    // Profile
    updateProfile,
    getProfile
};