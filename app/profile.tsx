import React from 'react';
import { Text, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import Screen from '../src/components/Screen';
import { Eyebrow, H1, H2, Body, Card, Action } from '../src/components/ui';
import { C } from '../src/theme/colors';
import { useProgress } from '../src/store/progress';
import { supabaseConfigured } from '../src/lib/supabase';
export default function Profile() {
  const p = useProgress(), r = useRouter();
  return <Screen section="PERFIL DEL ESTUDIANTE">
    <Text onPress={() => r.back()} style={{ color: C.rust }}>← Volver</Text>
    <Eyebrow>QUIÉN EXPLORA ESTE ATLAS</Eyebrow><H1>Tu expedición.</H1>
    <Card><Text style={{ fontSize: 42, color: C.rust }}>◌</Text><H2>{p.session?.user.email ?? 'Viajero LINGUA'}</H2><Body>{p.session ? 'Sesión iniciada. Tu cuenta está disponible para sincronizar.' : 'Perfil local de estudiante. Puedes crear una cuenta para sincronizar tus datos.'}</Body></Card>
    <Card><Eyebrow>TERRITORIO ACTIVO</Eyebrow><H2>{p.world}</H2><Body>Idioma: {p.language}</Body></Card>
    <Card><Eyebrow>CUENTA Y SINCRONIZACIÓN</Eyebrow><Body>{supabaseConfigured ? (p.session ? 'Conectado a una cuenta Supabase.' : 'Supabase está configurado, pero no hay una sesión iniciada.') : 'Backend sin configurar. Tus datos permanecen en el almacenamiento local de este dispositivo.'}</Body>
      {p.session ? <><Action title={p.syncBusy ? 'Sincronizando…' : 'Sincronizar ahora ↗'} disabled={p.syncBusy} onPress={() => p.syncNow().then(() => Alert.alert('Sincronización completa', 'Los datos locales se han enviado a tu cuenta Supabase.')).catch(e => Alert.alert('Error de sincronización', e.message))}/><Action title="Cerrar sesión" variant="ghost" onPress={() => p.signOut().catch(e => Alert.alert('Error', e.message))}/></> : <Action title="Crear cuenta / Iniciar sesión ↗" onPress={() => r.push('/account')}/>}
    </Card>
  </Screen>;
}
