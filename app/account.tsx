import React, { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import Screen from '../src/components/Screen';
import { Action, Body, Card, Eyebrow, Field, H1, H2 } from '../src/components/ui';
import { C } from '../src/theme/colors';
import { useProgress } from '../src/store/progress';
import { supabaseConfigured } from '../src/lib/supabase';

export default function Account() {
  const p = useProgress(); const router = useRouter();
  const [mode, setMode] = useState<'in'|'up'>('in');
  const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [name, setName] = useState('');
  const submit = async () => {
    if (!email.trim() || !password) return Alert.alert('Faltan datos', 'Escribe tu correo y contraseña.');
    if (password.length < 6) return Alert.alert('Contraseña corta', 'Utiliza al menos 6 caracteres.');
    try {
      if (mode === 'in') { await p.signIn(email, password); Alert.alert('Bienvenido', 'Has iniciado sesión en LINGUA.'); router.back(); }
      else { const signedIn = await p.signUp(email, password, name || 'Viajero LINGUA'); Alert.alert(signedIn ? 'Cuenta creada' : 'Revisa tu correo', signedIn ? 'Tu cuenta está lista.' : 'Supabase puede requerir confirmar el correo antes de iniciar sesión.'); if (signedIn) router.back(); }
    } catch (e: any) { Alert.alert('No se pudo completar', e.message ?? 'Inténtalo de nuevo.'); }
  };
  return <Screen section="CUENTA LINGUA">
    <Text onPress={() => router.back()} style={{ color: C.rust }}>← Volver</Text>
    <Eyebrow>UN ATLAS, EN TODOS TUS DISPOSITIVOS</Eyebrow><H1>{mode === 'in' ? 'Volver a tu mundo.' : 'Comienza tu viaje.'}</H1>
    <Body>Tu cuenta permite guardar y recuperar tu recorrido, vocabulario y notas cuando la sincronización esté configurada.</Body>
    {!supabaseConfigured ? <Card><H2>Backend pendiente</H2><Body>Para activar las cuentas, configura EXPO_PUBLIC_SUPABASE_URL y EXPO_PUBLIC_SUPABASE_ANON_KEY en el archivo .env. No se enviarán tus credenciales a ningún servidor hasta que configures un proyecto Supabase.</Body></Card> : <Card>
      <View style={{ flexDirection: 'row', gap: 18 }}><Text onPress={() => setMode('in')} style={{ color: mode === 'in' ? C.rust : C.muted, fontWeight: '700' }}>Iniciar sesión</Text><Text onPress={() => setMode('up')} style={{ color: mode === 'up' ? C.rust : C.muted, fontWeight: '700' }}>Crear cuenta</Text></View>
      {mode === 'up' && <Field value={name} onChangeText={setName} placeholder="Nombre para tu perfil" autoCapitalize="words" />}
      <Field value={email} onChangeText={setEmail} placeholder="Correo electrónico" keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
      <Field value={password} onChangeText={setPassword} placeholder="Contraseña (mínimo 6 caracteres)" secureTextEntry autoCapitalize="none" />
      {!!p.authError && <Body style={{ color: C.rust }}>{p.authError}</Body>}
      <Action title={p.authBusy ? 'Un momento…' : mode === 'in' ? 'Entrar en mi cuenta ↗' : 'Crear mi cuenta ↗'} disabled={p.authBusy} onPress={submit} />
      <Body style={{ fontSize: 11 }}>La confirmación de correo depende de la configuración de autenticación de tu proyecto Supabase.</Body>
    </Card>}
    <Card><Eyebrow>PRIVACIDAD</Eyebrow><Body>LINGUA utiliza la clave pública de Supabase con políticas RLS. Nunca incluyas la clave service_role en la aplicación móvil.</Body></Card>
  </Screen>;
}
