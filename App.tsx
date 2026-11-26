import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ExpenseProvider } from './src/context/ExpenseContext';
import { RootNavigator } from './src/navigation/RootNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <ExpenseProvider>
        <StatusBar style="dark" />
        <RootNavigator />
      </ExpenseProvider>
    </SafeAreaProvider>
  );
}
