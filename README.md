# LINGUA · Mundos vivos — Fase 2

Aplicación móvil multiplataforma con Expo, React Native y TypeScript, basada en el prototipo HTML «LINGUA — Mundos vivos · Prototipo 02». Conserva la estética editorial, la paleta y el lenguaje de atlas y estaciones.

## Novedades de esta fase

- Autenticación real por correo y contraseña con Supabase Auth (cuando se configura un proyecto).
- Registro de usuario con nombre de perfil y soporte para confirmación de correo configurada desde Supabase.
- Sesión persistente en el dispositivo mediante AsyncStorage.
- Sincronización explícita de perfil, progreso, vocabulario y nota de escritura con Supabase.
- Esquema SQL v2 con Row Level Security, índices, trigger de creación de perfil y restricción para una nota por usuario.
- Indicadores de estado y errores en la pantalla de cuenta/perfil.

## Requisitos en Windows

1. Instala Node.js LTS 20.19.4 o superior: https://nodejs.org/.
2. Instala Visual Studio Code. Android Studio es opcional si utilizarás un emulador.
3. Descomprime el proyecto y abre PowerShell en `lingua-mobile`.
4. Instala dependencias: `npm install`.
5. Ejecuta `npx expo start`.
6. Escanea el QR con Expo Go o pulsa `a` para abrir el emulador Android.

## Configurar Supabase (necesario para cuentas y sincronización)

1. Crea un proyecto en https://supabase.com/.
2. En Project Settings → API, copia Project URL y la clave pública (publishable/anon).
3. Duplica `.env.example` con el nombre `.env` y completa:

   ```env
   EXPO_PUBLIC_SUPABASE_URL=https://TU_PROYECTO.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=TU_CLAVE_PUBLICA
   ```

4. En Supabase → SQL Editor, ejecuta el contenido completo de `supabase/schema.sql`. El script incluye políticas idempotentes y una migración segura para `writing_notes`.
5. En Authentication → URL Configuration / Providers, habilita Email y configura la confirmación de correo según tu política. Para pruebas puedes desactivarla; en producción se recomienda mantenerla.
6. Reinicia Expo para cargar las variables: `npx expo start -c`.
7. En la app, abre Perfil → Crear cuenta / Iniciar sesión. Inicia sesión y pulsa «Sincronizar ahora».

**Seguridad:** utiliza exclusivamente la clave pública en la app. Nunca incluyas `service_role` ni secretos de servidor en el bundle móvil. Las políticas RLS restringen las filas por `auth.uid()`.

## Cómo funciona la sincronización en esta fase

La app sigue guardando el progreso localmente. Tras iniciar sesión, carga los datos disponibles de la cuenta. La acción «Sincronizar ahora» envía el perfil y el progreso, reemplaza la colección de vocabulario de la cuenta con la colección local actual y actualiza la nota personal. Por ello, si ya usas LINGUA en varios dispositivos, sincroniza con cuidado: esta primera versión utiliza una estrategia de instantánea local y no una fusión de cambios entre dispositivos.

Si no se configuran variables válidas de Supabase, la app permanece en modo local. No crea cuentas falsas ni muestra una sincronización simulada.

## Generar APK Android

1. Crea una cuenta en https://expo.dev/.
2. Ejecuta:

   ```powershell
   npm install -g eas-cli
   eas login
   eas build --platform android --profile preview
   ```

3. Sigue el asistente de EAS si solicita vincular el proyecto. Descarga el APK desde el enlace de compilación al finalizar.

Para Play Store: `eas build --platform android --profile production` (AAB por defecto). Para iOS, usa EAS Build o Xcode en macOS.

## Comprobaciones recomendadas

```powershell
npm run typecheck
npx expo-doctor
npx expo start -c
```

Antes de publicar, prueba registro, confirmación de correo, inicio/cierre de sesión, recuperación de contraseña, pérdida de conexión, sincronización en dos dispositivos y políticas RLS con dos cuentas diferentes. La recuperación de contraseña y la estrategia de fusión multi-dispositivo todavía no están implementadas.

## Funciones que siguen siendo demostrativas o pendientes

- Sam conserva respuestas de demostración; no está conectado a un modelo de IA.
- La reproducción de frases usa `expo-speech` y las voces del dispositivo.
- Grabación, reconocimiento y evaluación de pronunciación no están implementados.
- Las lecciones y mundos usan contenido inicial local, no un CMS ni un catálogo remoto.
- No se ha generado ni certificado un APK de producción desde este entorno.

## Estructura

```text
app/                 Rutas Expo Router y pantallas
app/(tabs)/          Navegación principal
src/components/      Componentes de interfaz reutilizables
src/store/           Estado local, autenticación y sincronización
src/lib/             Cliente Supabase
src/theme/           Paleta visual
supabase/schema.sql  Esquema y políticas RLS
```
