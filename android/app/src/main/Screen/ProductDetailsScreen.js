import React, { useEffect } from 'react';
import { Text, Image, ScrollView, Pressable, StyleSheet, BackHandler } from 'react-native';
import { useCart } from './CartContext';

export default function ProductDetailsScreen({ product, onBack }) {
    const { cart, addToCart, removeFromCart } = useCart();
    const inCart = cart.some((item) => item.id === product.id);

    
    useEffect(() => {
        const listener = BackHandler.addEventListener('hardwareBackPress', () => {
            onBack();
            return true;
        });
        return () => listener.remove();
    }, [onBack]);

    return (
        <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
            <Pressable onPress={onBack}>
                <Text style={styles.back}>‹ Back</Text>
            </Pressable>
            <Image source={{ uri: product.thumbnail }} style={styles.image} resizeMode="contain" />
            <Text style={styles.name}>{product.title}</Text>
            <Text style={styles.price}>${product.price.toFixed(2)}</Text>
            <Text style={styles.text}>{product.description}</Text>

            <Pressable
                style={[styles.button, inCart && styles.remove]}
                onPress={() => (inCart ? removeFromCart(product.id) : addToCart(product))}
            >
                <Text style={[styles.buttonText, inCart && styles.removeText]}>
                    {inCart ? 'Remove from Cart' : 'Add to Cart'}
                </Text>
            </Pressable>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: '#FFFDF5' },
    content: { padding: 24, paddingTop: 52 },
    back: { fontSize: 17, fontWeight: '800', color: '#2F2BD6', paddingVertical: 8 },
    image: { width: '100%', height: 260, backgroundColor:'#e1e9f0', borderRadius: 24 },
    name: { fontSize: 24, fontWeight: '900', color: '#17154A', marginTop: 20 },
    price: { fontSize: 22, fontWeight: '900', color: '#2F2BD6', marginVertical: 8 },
    text: { fontSize: 15, lineHeight: 22, color: '#77759C' },
    button: {
        marginTop: 24, backgroundColor: '#FFC434', borderRadius: 30,
        paddingVertical: 16, alignItems: 'center',
    },
    remove: { backgroundColor: '#2F2BD6' },
    buttonText: { fontSize: 16, fontWeight: '800', color: '#17154A' },
    removeText: { color: '#FFFFFF' },
});