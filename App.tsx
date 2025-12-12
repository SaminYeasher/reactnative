import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import PhoneVerificationScreen from './screens/PhoneVerificationScreen';
import VotingScreen from './screens/VotingScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  const [isVerified, setIsVerified] = useState(false);

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isVerified ? (
          <Stack.Screen
            name="PhoneVerification"
            component={PhoneVerificationScreen}
            initialParams={{ setIsVerified }}
          />
        ) : (
          <Stack.Screen name="Voting" component={VotingScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
