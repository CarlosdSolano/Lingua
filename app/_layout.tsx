import { Stack } from 'expo-router';
import { useFonts } from 'expo-font';
import { DMSans_400Regular, DMSans_500Medium, DMSans_700Bold } from '@expo-google-fonts/dm-sans';
import { Fraunces_500Medium } from '@expo-google-fonts/fraunces';
import { InstrumentSerif_400Regular, InstrumentSerif_400Regular_Italic } from '@expo-google-fonts/instrument-serif';
import { StatusBar } from 'expo-status-bar';
import { ProgressProvider } from '../src/store/progress';
import { C } from '../src/theme/colors';
import { View, ActivityIndicator } from 'react-native';

export default function Layout() {
  const [loaded] = useFonts({ DMSans_400Regular, DMSans_500Medium, DMSans_700Bold, Fraunces_500Medium, InstrumentSerif_400Regular, InstrumentSerif_400Regular_Italic });
  if (!loaded) return <View style={{ flex: 1, backgroundColor: C.paper, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={C.rust} /></View>;
  return <ProgressProvider><StatusBar style="dark"/><Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.paper } }}><Stack.Screen name="(tabs)"/><Stack.Screen name="lesson"/><Stack.Screen name="conversation"/><Stack.Screen name="profile"/><Stack.Screen name="account"/><Stack.Screen name="welcome"/></Stack></ProgressProvider>;
}
