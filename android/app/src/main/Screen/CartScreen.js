import React, { useEffect } from 'react';
import { View, Text, Image, FlatList, Pressable, StyleSheet, BackHandler } from 'react-native';
import { useCart } from './CartContext';


// inside the screen's returned View or ScrollView


export default function CartScreen({ onBack }) {
    const { cart, changeQuantity, removeFromCart, totalQuantity, totalPrice } = useCart();

    useEffect(() => {
        if (!onBack) return;
        const listener = BackHandler.addEventListener('hardwareBackPress', () => {
            onBack();
            return true;
        });
        return () => listener.remove();
        
    }, [onBack]);

    return (
        <View style={styles.screen}>
            <View style={styles.header}>
             
                {onBack && (
                    <Pressable onPress={onBack}>

                        <Text style={styles.back}>‹ Back</Text>
                    </Pressable>
                )}
                <Text style={styles.heading}>My Cart</Text>
            </View>

            <FlatList
                data={cart}
                keyExtractor={(item) => String(item.id)}
                contentContainerStyle={styles.list}
                ListEmptyComponent={<Text style={styles.empty}>Your cart is empty.</Text>}
                renderItem={({ item }) => (
                    <View style={styles.card}>
                        <Image source={{ uri: item.thumbnail }} style={styles.image} />
                        <View style={styles.info}>
                            <Text style={styles.name}>{item.title}</Text>
                            <Text style={styles.price}>${(item.price * item.quantity).toFixed(2)}</Text>
                            <View style={styles.row}>
                                <Pressable style={styles.step} onPress={() => changeQuantity(item.id, -1)}>
                                    <Text style={styles.stepText}>−</Text>
                                </Pressable>
                                <Text style={styles.quantity}>{item.quantity}</Text>
                                <Pressable style={styles.step} onPress={() => changeQuantity(item.id, 1)}>
                                    <Text style={styles.stepText}>+</Text>
                                </Pressable>
                                <Pressable onPress={() => removeFromCart(item.id)}>
                                    <Text style={styles.remove}>Remove</Text>
                                </Pressable>
                            </View>
                        </View>
                    </View>
                )}
            />
            

            <View style={styles.footer}>
                <Text style={styles.total}>Total quantity: {totalQuantity}</Text>
                <Text style={styles.total}>Total price: ${totalPrice.toFixed(2)}</Text>
            </View>
            <View>
                
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: '#FFFDF5' },
    header: {
        backgroundColor: '#FFC434', padding: 24, paddingTop: 48,
        borderBottomLeftRadius: 36,
        borderBottomRightRadius: 36,
        boxShadow: '0px 8px 20px 0px rgba(0, 0, 0, 0.45)'
    },
    back: { fontSize: 16, fontWeight: '800', color: '#17154A', paddingVertical: 6 },
    heading: { fontSize: 32, fontWeight: '900', color: '#17154A' },
    list: { padding: 18 },
    empty: { textAlign: 'center', color: '#77759C', marginTop: 40 },
    card: {
        flexDirection: 'row', backgroundColor: '#FFFFFF', borderRadius: 18,
        padding: 12, marginBottom: 14,
    },
    image: {
        width: 80, height: 80, borderRadius: 12, marginRight: 15, backgroundColor: '#FFF4D1', boxShadow: '0px 8px 20px 0px rgba(0, 0, 0, 0.45)',
    },
    info: { flex: 1, marginLeft: 12 },
    name: { fontSize: 15, fontWeight: '700', color: '#17154A' },
    price: { fontSize: 17, fontWeight: '900', color: '#2F2BD6', marginVertical: 6 },
    row: { flexDirection: 'row', alignItems: 'center' },
    step: {
        width: 32, height: 32, borderRadius: 16, backgroundColor: '#FFC434',
        alignItems: 'center', justifyContent: 'center',
    },
    stepText: { fontSize: 18, fontWeight: '800', color: '#17154A' },
    quantity: { marginHorizontal: 14, fontSize: 16, fontWeight: '800', color: '#17154A' },
    remove: { marginLeft: 20, color: '#2F2BD6', fontWeight: '700' },
    footer: { backgroundColor:'#6cb7e9', padding: 20 },
    total: { color: '#FFFFFF', fontSize: 17, fontWeight: '800', marginVertical: 2 },
});