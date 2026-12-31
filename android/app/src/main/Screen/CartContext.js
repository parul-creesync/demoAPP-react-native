
import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getAuth } from '@react-native-firebase/auth';

const CartContext = createContext(null);


export function CartProvider({ children }) {
  const [cart, setCart] = useState([]);
  const [ready, setReady] = useState(false);
const key = `cart_${getAuth().currentUser.uid}`; 

// Load the saved cart after login

useEffect(() => {
  AsyncStorage.getItem(key)
    .then((value) => {
      if (value) setCart(JSON.parse(value));
    })
    .catch((error) => console.warn(error.message))
    .finally(() => setReady(true));
}, [key]);

// Save whenever the cart changes
useEffect(() => {
  if (ready) {
    AsyncStorage.setItem(key, JSON.stringify(cart))
      .catch((error) => console.warn(error.message));
  }
}, [cart, key, ready]);

  const addToCart = (product) =>
    setCart((items) =>
      items.some((item) => item.id === product.id)
        ? items
        : [...items, { ...product, quantity: 1 }],
    );

  const removeFromCart = (id) =>
    setCart((items) => items.filter((item) => item.id !== id));

  // change is +1 or -1; an item that reaches 0 leaves the cart
  const changeQuantity = (id, change) =>
    setCart((items) =>
      items
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + change } : item,
        )
        .filter((item) => item.quantity > 0),
    );
    

  const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{ cart, addToCart, removeFromCart, changeQuantity, totalQuantity, totalPrice }}
    >
      {children}
      
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
