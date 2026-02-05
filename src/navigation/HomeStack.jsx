import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../screens/HomeScreen';
import RestaurantMenuScreen from '../screens/RestaurantMenuScreen';
import OrderHistoryScreen from '../screens/OrderHistoryScreen';
import AddReviewScreen from '../screens/AddReviewScreen';
import ViewReviewsScreen from '../screens/ViewReviewsScreen';
import AddComplaintScreen from '../screens/AddComplaintScreen';
import ViewComplaintsScreen from '../screens/ViewComplaintsScreen';
import ViewOrderReviews from '../screens/viewOrderRevirew';
import ViewOrderComplaints from '../screens/viewOrderComplaint';
import OrderDetailsScreen from '../screens/OrderDetailsScreen';

const Stack = createNativeStackNavigator();

export default function HomeStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: "#1E3A8A" },
        headerTintColor: "#FFFFFF",
      }}
    >
      <Stack.Screen name="HomeMain" component={HomeScreen} />
      <Stack.Screen name="RestaurantMenu" component={RestaurantMenuScreen} />
      <Stack.Screen name="Orders" component={OrderHistoryScreen} />
      <Stack.Screen name="AddReview" component={AddReviewScreen} />
      <Stack.Screen name="ViewReviews" component={ViewReviewsScreen} />
      <Stack.Screen name="ViewOrderReviews" component={ViewOrderReviews} />
      <Stack.Screen name="AddComplaint" component={AddComplaintScreen} />
      <Stack.Screen name="ViewComplaints" component={ViewComplaintsScreen} />
      <Stack.Screen name="ViewOrderComplaints" component={ViewOrderComplaints} />
      <Stack.Screen name="OrderDetails" component={OrderDetailsScreen} />
    </Stack.Navigator>
  );
}