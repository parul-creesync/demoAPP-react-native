
import React, { useState, useEffect } from 'react';


import {
    View, Text, Image, FlatList, Alert, Pressable, ActivityIndicator, StyleSheet, StatusBar,
} from 'react-native';
import { useCart } from './CartContext';
import ProductDetailsScreen from './ProductDetailsScreen';
import CartScreen from './CartScreen';
import useFetch from '../customHook/useFetch';

export default function ProductsScreen({ route, navigation }) {
    
    const [showCart, setShowCart] = useState(false);
    const [selected, setSelected] = useState(null);
    const { cart, addToCart, removeFromCart, totalQuantity } = useCart();



    const { data, loading, error, refetch } = useFetch('https://dummyjson.com/products?limit=194');
    const products = data?.products ?? [];


    const productId = route.params?.productId;


   
    useEffect(() => {
        if (!productId) return;

        fetch(`https://dummyjson.com/products/${encodeURIComponent(productId)}`)
            .then((response) => {
                if (!response.ok) throw new Error('Product not found');
                return response.json();
            })
            .then((product) => {
                setShowCart(false);
                setSelected(product);
            })
            .catch((e) => Alert.alert('Link Error', e.message))

            .finally(() => navigation.setParams({ productId: undefined }));
    }, [productId, navigation]);

    if (showCart) {
        
        return <CartScreen onBack={() => setShowCart(false)} />;
    }

    if (selected) {
        return <ProductDetailsScreen product={selected} onBack={() => setSelected(null)} />;
    }

    return (
        
        <View style={styles.screen}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFC434" />
            <View style={styles.header}>
                <Text style={styles.heading}>Products</Text>
                <Pressable style={styles.cartButton} onPress={() => setShowCart(true)}>
                    <Text style={styles.cartText}> View cart ({totalQuantity})</Text>
                </Pressable>
            </View>

            {loading ? (
                <ActivityIndicator style={styles.center} size="large" color="#2F2BD6" />
            ) : error ? (
                <View style={styles.center}>
                    <Text style={styles.name}>{error}</Text>
                    <Pressable style={styles.retry} >
                        <Text style={styles.retryText} onPress={refetch}>Try again</Text>
                    </Pressable>
                </View>

            ) : (
                <FlatList
                    data={products}
                    keyExtractor={(item) => String(item.id)}

                    numColumns={2}
                    contentContainerStyle={styles.list}
                    columnWrapperStyle={styles.gridRow}
                    renderItem={({ item }) => {
                        const inCart = cart.some((c) => c.id === item.id);
                        return (
                            <Pressable style={styles.card} onPress={() => setSelected(item)}>
                                <Image source={{ uri: item.thumbnail }} style={styles.image} />
                                <View style={styles.info}>
                                    <Text style={styles.name} numberOfLines={2}>{item.title}</Text>
                                    <Text style={styles.price}>${item.price.toFixed(2)}</Text>
                                    <Pressable
                                        style={[styles.addButton, inCart && styles.addedButton]}
                                        onPress={() => (inCart ? removeFromCart(item.id) : addToCart(item))}
                                    >
                                        <Text style={[styles.addText, inCart && styles.addedText]}>
                                            {inCart ? 'Remove' : 'Add to Cart'}
                                        </Text>
                                    </Pressable>
                                </View>
                            </Pressable>
                        );
                    }
                    }
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: '#FFFDF5' },
    header: {
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        backgroundColor: '#FFC434', paddingHorizontal: 18,
        paddingTop: 48, paddingBottom: 16,
        borderBottomLeftRadius: 24, borderBottomRightRadius: 24,
        boxShadow: '0px 8px 20px 0px rgba(0, 0, 0, 0.45)'
    },
    heading: { fontSize: 26, fontWeight: '900', color: '#17154A' },
    cartButton: {
        backgroundColor: '#FFFFFF', borderRadius: 20,
        paddingHorizontal: 14, paddingVertical: 7,
    },
    cartText: { color: '#17154A', fontWeight: '800' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
    list: { padding: 14 },
    gridRow: { justifyContent: 'space-between' },
    card: {
        width: '48%', backgroundColor: '#f3f2e9', borderRadius: 16,
        padding: 12, marginBottom: 14,
        boxShadow: '0px 3px 10px rgba(23, 21, 74, 0.10)',
    },
    image: { width: '100%', height: 130, borderRadius: 12, backgroundColor: '#e1e9f0' },
    info: { flex: 1, marginTop: 10 },
    name: { fontSize: 15, fontWeight: '700', color: '#17154A' },
    price: { fontSize: 17, fontWeight: '900', color: '#2F2BD6', marginTop: 8 },
    addButton: {
        marginTop: 10, backgroundColor: '#6cb7e9',
        borderRadius: 12, paddingVertical: 8, alignItems: 'center',
    },
    addedButton: { backgroundColor: '#17154A' },
    addText: { color: '#17154A', fontWeight: '800' },
    addedText: { color: '#FFFFFF' },
    retry: {
        marginTop: 16, backgroundColor: '#FFC434', borderRadius: 12,
        paddingHorizontal: 24, paddingVertical: 11,
    },
    retryText: { color: '#17154A', fontWeight: '800' },
});

