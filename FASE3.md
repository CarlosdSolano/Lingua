# LINGUA · Fase 3 — guía de instalación y estado

## Windows (PowerShell)
1. Instala Node.js 20.19.4 o superior (recomendado Node 22 LTS), Git y, para emulador, Android Studio.
2. Abre PowerShell en la carpeta lingua-mobile extraída:

```powershell
npm install
npx expo install --check
npm run typecheck
Copy-Item .env.example .env
```

Edita `.env` con la URL y clave publicable/anon de tu proyecto Supabase. Son las únicas variables públicas del cliente. No pegues la clave OpenAI ni service_role.

## Supabase
1. Crea o usa un proyecto existente. En SQL Editor ejecuta `supabase/schema.sql` solo si es una instalación nueva. En una instalación Fase 2 ya migrada no lo repitas innecesariamente.
2. Ejecuta `supabase/phase3.sql` sobre el esquema existente.
3. Instala CLI: `npm install --save-dev supabase` (o usa `npx supabase` tras instalar). Inicia sesión y vincula:

```powershell
npx supabase login
npx supabase link --project-ref TU_PROJECT_REF
npx supabase secrets set OPENAI_API_KEY=TU_CLAVE_OPENAI
npx supabase functions deploy sam-chat
npx supabase functions deploy transcribe
```

No subas el archivo `.env` a repositorios. Los modelos por defecto son gpt-4.1-mini y gpt-4o-mini-transcribe; opcionalmente configura OPENAI_CHAT_MODEL y OPENAI_STT_MODEL como secretos del backend si tu cuenta tiene acceso. Verifica acceso y facturación en OpenAI. Las funciones requieren sesión autenticada. Confirma que tu configuración de Supabase acepta los JWT de sesión con la clave pública elegida; con claves nuevas revisa compatibilidad del gateway/CLI. No desactives la verificación sin implementar validación equivalente.

## Ejecutar

```powershell
npx expo start --clear
```

Escanea con Expo Go compatible con SDK 54 o pulsa `a` con un emulador abierto. Prueba el micrófono en un dispositivo real. Acepta el permiso. La transcripción necesita conexión, cuenta iniciada, migración y funciones desplegadas. Sam también. Las lecciones y TTS pueden usarse sin OpenAI.

## APK Android

```powershell
npm install --global eas-cli
eas login
eas build:configure
eas build --platform android --profile preview
```

El perfil preview de `eas.json` solicita un APK. Descarga el artefacto desde la URL que EAS devuelve. Para un APK local, tras `npx expo prebuild --platform android`, abre la carpeta android y ejecuta en PowerShell `./gradlew assembleDebug` desde ella; el debug APK estará en `app/build/outputs/apk/debug/app-debug.apk`. Requiere Android Studio, SDK y JDK compatibles. No se entrega un APK compilado en este ZIP.

## Pruebas recomendadas
- Registro, login, logout y aislamiento entre dos usuarios.
- Sam en los cuatro niveles, entrada vacía, error de red, historial largo.
- Permiso de micrófono concedido/denegado, grabación corta, cancelación y red desconectada.
- Transcripción en inglés y otros idiomas soportados; no interpretar texto como precisión fonética.
- Ejecutar phase3.sql dos veces en entorno de prueba; repetir un event_id y verificar XP.
- Comprobar APK en Android físico, permisos, navegación y fuentes.

## Alcance y limitaciones
- No se han instalado dependencias ni compilado el proyecto en el entorno de entrega: npm install no terminó. No hay pruebas de dispositivo, despliegue Supabase ni llamadas reales a OpenAI verificadas.
- La evaluación fonética acústica no está implementada; no se inventan puntuaciones. Para producción integrar un proveedor de evaluación fonética real, con consentimiento y política de retención de audio.
- Las lecciones son variantes estáticas por nivel, no un motor adaptativo automático por historial. Sam sí genera respuestas dinámicas por nivel.
- El historial de Sam solo vive en la pantalla durante la sesión; no hay persistencia de conversaciones.
- XP es una mecánica inicial. La RPC limita tipos de eventos y deduplica IDs, pero el cliente puede solicitar eventos válidos arbitrariamente; no es un sistema antifraude. En producción emitir recompensas desde validación confiable del servidor y aplicar límites de frecuencia/cuotas a las funciones de IA.
- La migración de vocabulario deja de borrar todos los registros. Solo sincroniza IDs UUID; las entradas locales antiguas con IDs numéricos necesitan migración explícita antes de sincronizarse. La sincronización legacy de perfil/notas/progreso mantiene sus limitaciones originales.
- Los datos de voz se envían al proveedor al transcribir. No se almacena el audio en la base de datos por esta implementación. Configura aviso de privacidad y consentimiento antes de producción.
