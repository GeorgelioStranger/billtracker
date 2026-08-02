# BillTracker

App personal de finanzas (gastos e ingresos) construida con **Expo / React Native** y un backend
**SQL (Postgres vía Supabase)**. Pensada para un solo usuario: el acceso a los datos está protegido
por autenticación de Supabase (RLS por `auth.uid()`) y, además, por un bloqueo local con **Face ID**
antes de mostrar cualquier información en el dispositivo.

## 1. Crear el proyecto en Supabase

1. Crea una cuenta/proyecto en [supabase.com](https://supabase.com) (tiene capa gratuita).
2. En **SQL Editor**, pega y ejecuta el contenido de [`supabase/schema.sql`](./supabase/schema.sql).
   Esto crea las tablas `categories` y `transactions` con Row Level Security habilitado, de modo que
   cada fila solo es visible/editable por su dueño (`auth.uid()`).
3. En **Authentication → Users**, crea manualmente **una sola cuenta** (tu correo y una contraseña
   fuerte). Esa es la única cuenta que la app usará para iniciar sesión — no hay registro público.
4. En **Project Settings → API**, copia:
   - `Project URL`
   - `anon public key`

## 2. Configurar variables de entorno

```bash
cp .env.example .env
```

Completa `.env` con los valores del paso anterior:

```
EXPO_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key
```

La `anon key` es pública por diseño (Supabase la protege con RLS), pero el archivo `.env` de todas
formas está en `.gitignore` para no publicarlo por accidente.

## 3. Instalar dependencias

```bash
npm install
```

## 4. Correr la app con Expo Go (gratis, sin cuenta de Apple Developer)

```bash
npm start
```

Escanea el código QR con la app **Expo Go** (disponible en el App Store) desde tu iPhone. La primera
vez tendrás que iniciar sesión con la cuenta que creaste en el paso 1; en los siguientes usos, la
sesión se mantiene y solo se pedirá **Face ID** para desbloquear.

> Alternativa sin costo pero con más pasos: generar un build standalone con
> [EAS Build](https://docs.expo.dev/build/introduction/) (tier gratuito limitado por mes) e instalarlo
> vía TestFlight interno o `eas build --profile development`. No es necesario para uso diario — Expo
> Go es suficiente mientras el dispositivo tenga la app instalada y accedas dentro de tu red.

## Estructura del proyecto

```
app/                  Rutas (expo-router)
  _layout.tsx          Gate global: sesión Supabase → Face ID → app
  (tabs)/               Resumen, Gastos, Ingresos
  add.tsx               Modal para registrar una transacción
components/            UI reutilizable (login, bloqueo, lista de transacciones)
lib/
  supabase.ts           Cliente de Supabase
  data.ts                Funciones CRUD (categorías, transacciones)
  AuthContext.tsx        Sesión + bloqueo biométrico
  types.ts, theme.ts
supabase/schema.sql    Esquema SQL a ejecutar en Supabase
```

## Seguridad

- Cada fila en `categories` y `transactions` está protegida por RLS: solo el usuario dueño
  (comparando con `auth.uid()`) puede leer o escribir.
- El bloqueo con Face ID es una capa adicional en el dispositivo: si el teléfono se bloquea o la app
  pasa a segundo plano, se vuelve a pedir biometría antes de mostrar datos.
- No hay pantalla de registro: la única cuenta se crea manualmente desde el panel de Supabase.
