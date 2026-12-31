import React, { useState, useEffect } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import {
  getFirestore, collection, query, orderBy, onSnapshot,
} from '@react-native-firebase/firestore';
import ProfileScreen from '../Screen/ProfileScreen';
import TasksScreen from '../Screen/TasksScreen';
import { NavigationContainer } from '@react-navigation/native';

import { Ionicons } from '@react-native-vector-icons/ionicons/static';
import ProductsScreen from '../Screen/ProductsScreen';
import { CartProvider } from '../Screen/CartContext';
import CartScreen from '../Screen/CartScreen';
import linking from './linking';

const Tab = createBottomTabNavigator();


const ICONS = {
  Home: { active: 'home', inactive: 'home-outline' },
  Tasks: { active: 'list', inactive: 'list-outline' },
  Profile: { active: 'person', inactive: 'person-outline' },
  Products: { active: 'bag-handle', inactive: 'bag-handle-outline' },
  Cart: { active: 'cart', inactive: 'cart-outline' }
};



export default function MainTabs({ user, home }) {
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    const ref = collection(getFirestore(), 'users', user.uid, 'tasks');
    return onSnapshot(
      query(ref, orderBy('createdAt', 'desc')),
      (snapshot) => setTasks(snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (error) => console.warn('Tasks:', error.message),
    );
  }, [user.uid]);

  return (
    <CartProvider>
      <NavigationContainer linking={linking}>
        <Tab.Navigator
          screenOptions={({ route }) => ({
            headerShown: false,
            tabBarIcon: ({ focused, color, size }) => (
              <Ionicons
                name={ICONS[route.name][focused ? 'active' : 'inactive']}
                size={size}
                color={color}
              />
            ),
            tabBarActiveTintColor: '#17154A',
            tabBarInactiveTintColor: '#77759C',
            tabBarActiveBackgroundColor: '#b2bbe6',
            tabBarHideOnKeyboard: true,
          })}
        >
          <Tab.Screen name="Home">{() => home}</Tab.Screen>
          <Tab.Screen name="Tasks">
            {() => <TasksScreen user={user} tasks={tasks} />}
          </Tab.Screen>
          <Tab.Screen name="Products" component={ProductsScreen} />
          <Tab.Screen name="Cart" component={CartScreen} />
          <Tab.Screen name="Profile">
            {() => <ProfileScreen user={user} />}
          </Tab.Screen>
        </Tab.Navigator>
      </NavigationContainer>
    </CartProvider >
  );
}

