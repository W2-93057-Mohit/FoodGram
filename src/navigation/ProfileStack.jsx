
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import ProfileScreen from '../screens/ProfileScreen';
import OrderHistoryScreen from '../screens/OrderHistoryScreen';
import EditProfileScreen from '../screens/EditProfileScreen';
import OrderDetailsScreen from '../screens/OrderDetailsScreen';
import AddressSelectionScreen from '../screens/Addressselectionscreen';
import AddAddressScreen from '../screens/AddAddressScreen';
import AddReviewScreen from '../screens/AddReviewScreen';
import ViewOrderReviews from '../screens/viewOrderRevirew';
import AddComplaintScreen from '../screens/AddComplaintScreen';
import ViewOrderComplaints from '../screens/viewOrderComplaint';

const Stack = createNativeStackNavigator();

export default function ProfileStack() {
    return (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
            <Stack.Screen name="ProfileMain" component={ProfileScreen} />
            <Stack.Screen name="OrderHistory" component={OrderHistoryScreen} />
            <Stack.Screen name="EditProfile" component={EditProfileScreen} />
            <Stack.Screen name="OrderDetails" component={OrderDetailsScreen} />
            <Stack.Screen name="AddressSelection" component={AddressSelectionScreen} />
            <Stack.Screen name="AddAddress" component={AddAddressScreen} />
            <Stack.Screen name="AddReview" component={AddReviewScreen} />
            <Stack.Screen name="ViewOrderReviews" component={ViewOrderReviews} />
            <Stack.Screen name="AddComplaint" component={AddComplaintScreen} />
            <Stack.Screen name="ViewOrderComplaints" component={ViewOrderComplaints} />
        </Stack.Navigator>
    );
}
