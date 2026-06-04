import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, SafeAreaView } from 'react-native';
import { useTheme } from '../../contexts/themeContext';
import { verifyPin, isPinEnabled, setPin as savePin, disablePin as removePin } from '../../services/auth';
import { spacing, borderRadius } from '../../constants/theme';

interface LockScreenProps {
  onUnlock: () => void;
}

export default function LockScreen({ onUnlock }: LockScreenProps) {
  const { colors } = useTheme();
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState('');
  const [mode, setMode] = useState<'enter' | 'setup'>('enter');
  const [newPin, setNewPin] = useState('');
  
  useEffect(() => {
    checkPinStatus();
  }, []);
  
  const checkPinStatus = async () => {
    const enabled = await isPinEnabled();
    setMode(enabled ? 'enter' : 'setup');
  };
  
  const handleSubmit = async () => {
    if (mode === 'setup') {
      if (newPin.length < 4) {
        setError('PIN must be 4-6 digits');
        return;
      }
      if (newPin !== confirmPin) {
        setError('PINs do not match');
        return;
      }
      const result = await savePin(newPin);
      if (result.success) {
        onUnlock();
      } else {
        setError(result.error || 'Failed to set PIN');
      }
    } else {
      const result = await verifyPin(pin);
      if (result.success) {
        onUnlock();
      } else {
        setError(result.error || 'Incorrect PIN');
        setPin('');
      }
    }
  };
  
  const handleRemovePin = async () => {
    await removePin();
    setMode('setup');
    setNewPin('');
    setConfirmPin('');
    setPin('');
    setError('');
  };
  
  const isSetupMode = mode === 'setup';
  
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <Text style={[styles.title, { color: colors.text }]}>
          {isSetupMode ? 'Set Up PIN' : 'Enter PIN'}
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          {isSetupMode 
            ? 'Create a 4-6 digit PIN to secure your app'
            : 'Enter your PIN to unlock'
          }
        </Text>
        
        {isSetupMode ? (
          <>
            <TextInput
              style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
              placeholder="Enter PIN (4-6 digits)"
              placeholderTextColor={colors.textSecondary}
              value={newPin}
              onChangeText={setNewPin}
              keyboardType="number-pad"
              secureTextEntry
              maxLength={6}
            />
            <TextInput
              style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
              placeholder="Confirm PIN"
              placeholderTextColor={colors.textSecondary}
              value={confirmPin}
              onChangeText={setConfirmPin}
              keyboardType="number-pad"
              secureTextEntry
              maxLength={6}
            />
          </>
        ) : (
          <TextInput
            style={[styles.input, styles.bigInput, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
            placeholder="Enter PIN"
            placeholderTextColor={colors.textSecondary}
            value={pin}
            onChangeText={setPin}
            keyboardType="number-pad"
            secureTextEntry
            maxLength={6}
          />
        )}
        
        {error ? <Text style={[styles.error, { color: colors.error }]}>{error}</Text>}
        
        <TouchableOpacity
          style={[styles.button, { backgroundColor: colors.primary }]}
          onPress={handleSubmit}
        >
          <Text style={[styles.buttonText, { color: colors.text }]}>
            {isSetupMode ? 'Set PIN' : 'Unlock'}
          </Text>
        </TouchableOpacity>
        
        {!isSetupMode && (
          <TouchableOpacity
            style={[styles.removeButton, { borderColor: colors.border }]}
            onPress={handleRemovePin}
          >
            <Text style={[styles.removeButtonText, { color: colors.textSecondary }]}>Remove PIN</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
  },
  content: {
    padding: spacing.xl,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: 16,
    marginBottom: spacing.xl,
    textAlign: 'center',
  },
  input: {
    width: '100%',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    fontSize: 18,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  bigInput: {
    fontSize: 24,
    letterSpacing: 8,
  },
  error: {
    marginBottom: spacing.md,
  },
  button: {
    width: '100%',
    padding: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    marginTop: spacing.md,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: '600',
  },
  removeButton: {
    marginTop: spacing.lg,
    padding: spacing.md,
  },
  removeButtonText: {
    fontSize: 14,
  },
});