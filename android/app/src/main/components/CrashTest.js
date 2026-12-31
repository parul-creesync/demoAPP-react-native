import React, { useState } from 'react';
import { View, StyleSheet, Pressable, Text } from 'react-native';
import { getCrashlytics, crash } from '@react-native-firebase/crashlytics';
import * as Sentry from '@sentry/react-native';
import { Ionicons } from '@react-native-vector-icons/ionicons/static';

const SHOW_CRASH_TESTS = false; // false for the real release

export default function CrashTest({ screen = 'Unknown' }) {
    const [nonFatal, setNonFatal] = useState(false);

    const [open, setOpen] = useState(false);

    if (!SHOW_CRASH_TESTS) return null;
    if (nonFatal) throw new Error(`Test render error on ${screen}`); // caught by ErrorBoundary

    return (
        <View style={styles.corner}>
            <Pressable
                accessibilityLabel="Crash tests"
                style={styles.iconButton}
                onPress={() => setOpen(!open)}
            >
                <Ionicons name={open ? 'close' : 'bug-outline'} size={22} color="#17154A" />
            </Pressable>

            {open && (
                <View style={styles.panel}>
                    <TestButton title="Test Non Fatal Crash" onPress={() => setNonFatal(true)} />
                    <TestButton title="Test Native Crash" onPress={() => crash(getCrashlytics())} />
                    {/* <TestButton title="Test Sentry Native Crash" onPress={() => Sentry.nativeCrash()} /> */}
                </View>
            )}
        </View>
    );
}

function TestButton({ title, onPress }) {
    return (
        <Pressable
            style={({ pressed }) => [styles.button, pressed && styles.pressed]}
            onPress={onPress}
        >
            <Text style={styles.buttonText}>{title}</Text>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    corner: {
    position: 'absolute',
    bottom: 20,
    right: 18,
    alignItems: 'flex-end',
    flexDirection: 'column-reverse', // panel opens above the icon
    zIndex: 10,
},
 iconButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#bdbec4',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0px 4px 12px rgba(23, 21, 74, 0.3)',
        
    },
    panel: {
        width: 250,
        marginBottom: 8,
        padding: 12,
        gap: 10,
        borderRadius: 16,
        backgroundColor: '#FFFFFF',
        boxShadow: '0px 6px 18px rgba(23, 21, 74, 0.25)',
    },
    button: {
        backgroundColor: '#504f92',
        borderRadius: 10,
        paddingVertical: 10,
        alignItems: 'center',
        boxShadow: '0px 4px 10px 0px rgba(0, 0, 0, 0.45)',
    },
    pressed: { opacity: 0.8, transform: [{ scale: 0.98 }] },
    buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
});