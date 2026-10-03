# 🏛️ Olympus - IMDEBRUZ

**Plataforma móvil de gestión y seguimiento del alto rendimiento deportivo**

Aplicación móvil desarrollada para el **Instituto Municipal de Deporte del Municipio Bruzual (IMDEBRUZ)**, que centraliza la administración técnica, biomédica y motivacional de atletas y entrenadores del municipio.

---

## 📋 Tabla de Contenido

- [Acerca del Proyecto](#-acerca-del-proyecto)
- [Características Principales](#-características-principales)
- [Stack Tecnológico](#-stack-tecnológico)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [Requisitos Previos](#-requisitos-previos)
- [Instalación](#-instalación)
- [Configuración del Entorno](#-configuración-del-entorno)
- [Scripts Disponibles](#-scripts-disponibles)
- [Arquitectura de la Aplicación](#-arquitectura-de-la-aplicación)
- [Backend e Integración API](#-backend-e-integración-api)
- [Marco Legal e Institucional](#-marco-legal-e-institucional)
- [Equipo de Desarrollo](#-equipo-de-desarrollo)

---

## 🎯 Acerca del Proyecto

**Olympus** es una propuesta tecnológica integral diseñada para optimizar los procesos administrativos, biomédicos y sociales del **Instituto Municipal de Deporte del Municipio Bruzual (IMDEBRUZ)**, en el estado Yaracuy, Venezuela.

La aplicación permite a entrenadores gestionar su nómina de atletas, programar la agenda deportiva anual, tomar asistencia en campo, prescribir planes nutricionales y evaluar la composición corporal, mientras que los atletas pueden consultar su plan nutricional, registrar su estado de ánimo, visualizar sus logros y su posición en el ranking municipal.

---

## ✨ Características Principales

### 🎽 Módulo para Entrenadores

- **Gestión de Nómina de Atletas**: Registro integral con datos personales, familiares, académicos y morfológicos.
- **Expedientes Completos**: Ficha técnica, biomédica, antropométrica y familiar de cada deportista.
- **Agenda Anual**: Planificación de entrenamientos, chequeos y campeonatos por mes.
- **Toma de Asistencia en Campo**: Pase de lista digital con estados (Presente / Ausente / Justificado) y registro de público externo.
- **Estadísticas de Asistencia**: Cumplimiento técnico, radar de inasistencias y ranking de constancia.
- **Administración de Club**: Inscripción y retiro de atletas y cuerpo técnico autorizado.
- **Núcleo Nutricional**:
  - Prescripción de planes calóricos personalizados.
  - Cálculo automático de macronutrientes (Carbohidratos 50% / Proteínas 25% / Grasas 25% — estándar ACSM).
  - Evaluaciones antropométricas con **Fórmula Yuhasz** (4 pliegues cutáneos ISAK).
  - Monitoreo semanal de adherencia.
- **Reportes PDF**: Descarga de expedientes individuales y padrón general de nómina.

### 🏃 Módulo para Atletas

- **Dashboard Deportivo**: Métricas físicas actuales (peso, estatura, IMC, racha activa).
- **Control Nutricional**: Contador diario de calorías consumidas vs. meta asignada por el entrenador.
- **OlympusBot (IA)**: Asesor nutricional conversacional que conoce el plan activo y balance calórico del atleta.
- **Termómetro de Estado de Ánimo**: Registro diario con frases motivacionales, síntesis de voz y confeti al alcanzar metas.
- **Medallero y Logros**: Títulos individuales y colectivos obtenidos.
- **Ranking Deportivo**: Clasificación global, por compañeros y por club.
- **Estadísticas Motivacionales**: Historial, racha y balance de energía semanal.

### 🔐 Seguridad y Personalización

- **Autenticación con Laravel Sanctum**.
- **Acceso Biométrico**: Huella dactilar / Face ID con `expo-local-authentication`.
- **Preguntas Secretas**: Recuperación de acceso personalizada.
- **Cambio Forzado de Contraseña**: Al primer inicio de sesión.
- **Temas Personalizables**: Modo claro/oscuro y 8 paletas de color (sólidas y duales).
- **Doble Rol**: Los usuarios con credenciales de atleta y entrenador pueden alternar entre interfaces.

---

## 🛠️ Stack Tecnológico

| Capa                      | Tecnología                         |
| ------------------------- | ---------------------------------- |
| **Framework**             | [Expo SDK 57](https://expo.dev/)   |
| **Motor UI**              | React Native 0.86.3                |
| **Librería UI**           | React 19.2.3                       |
| **Enrutamiento**          | Expo Router (file-based routing)   |
| **Lenguaje**              | TypeScript 6.0                     |
| **Estado Global**         | React Context API                  |
| **HTTP Client**           | Axios 1.20                         |
| **Almacenamiento Seguro** | Expo SecureStore                   |
| **Almacenamiento Local**  | AsyncStorage                       |
| **Animaciones**           | React Native Reanimated 4.5        |
| **Gráficos**              | React Native SVG + Confetti Cannon |
| **Voz**                   | Expo Speech (TTS)                  |
| **Backend**               | Laravel + PostgreSQL               |
| **Autenticación API**     | Laravel Sanctum (Bearer Tokens)    |

---

## 📁 Estructura del Proyecto

```
imdebruz_app_2026/
├── app/                          # Rutas (Expo Router - file-based)
│   ├── (auth)/                   # Grupo de autenticación
│   │   ├── _layout.tsx
│   │   ├── login.tsx
│   │   ├── cambiar-clave.tsx
│   │   └── recuperar-clave.tsx
│   ├── (panel)/                  # Panel principal (post-login)
│   │   ├── skeleton/             # Esqueletos de carga
│   │   ├── _layout.tsx           # Tabs custom con menú lateral
│   │   ├── dashboard.tsx
│   │   ├── gestion.tsx           # Entrenador: nómina, agenda, club, nutrición
│   │   ├── progreso.tsx          # Logros, ranking, motivación
│   │   ├── chatbot.tsx           # OlympusBot (Atleta)
│   │   ├── perfil.tsx
│   │   ├── apariencia.tsx        # Personalización de tema
│   │   ├── seguridad.tsx         # Cambio de contraseña y biometría
│   │   ├── estadisticas.tsx
│   │   └── informacion.tsx
│   ├── _layout.tsx               # Root layout con providers
│   └── index.tsx                 # Splash / verificación de sesión
│
├── components/                   # Componentes reutilizables
│   ├── atleta/                   # Vistas para atletas
│   │   ├── chatbot/
│   │   ├── logros/
│   │   ├── motivacion/
│   │   ├── nutricion/
│   │   ├── AtletaDashboard.tsx
│   │   └── AtletaDashboardSkeleton.tsx
│   ├── entrenador/               # Vistas para entrenadores
│   │   ├── agenda/
│   │   ├── atletas/
│   │   ├── club/
│   │   ├── logros/
│   │   ├── nutricion/
│   │   └── EntrenadorDashboard.tsx
│   ├── ui/                       # Componentes UI globales
│   │   ├── BackgroundWatermark.tsx
│   │   └── Skeleton.tsx
│   └── FraseAtleta.tsx
│
├── constants/
│   └── theme.ts                  # Colores base (light/dark)
│
├── context/                      # React Context
│   ├── AlertContext.tsx          # Toasts y modales de confirmación
│   └── ThemeContext.tsx          # Modo oscuro + 8 paletas de color
│
├── hooks/                        # Custom hooks
│   ├── use-color-scheme.ts
│   ├── use-color-scheme.web.ts
│   ├── use-theme-color.ts
│   └── usePullToRefresh.tsx
│
├── services/                     # Capa de consumo de API
│   ├── api.ts                    # Configuración de Axios + interceptores
│   ├── agenda.service.ts
│   ├── anuncio.service.ts
│   ├── atleta.service.ts
│   ├── atletaNutricion.service.ts
│   ├── auth.service.ts
│   ├── chatbot.service.ts
│   ├── club.service.ts
│   ├── logros.service.ts
│   ├── motivacion.service.ts
│   ├── nutricion.service.ts
│   ├── perfil.service.ts
│   ├── ranking.service.ts
│   ├── recuperar.service.ts
│   └── seguridad.service.ts
│
├── types/                        # Tipos TypeScript
│   ├── api.d.ts
│   ├── index.ts
│   └── models.d.ts
│
├── utils/                        # Utilidades
│   ├── biometria.ts
│   └── pdfDownloader.ts
│
├── assets/
│   └── images/                   # Logos institucionales y mascota
│
├── app.json                      # Configuración de Expo
├── eas.json                      # Perfiles de compilación EAS
├── babel.config.js
├── tsconfig.json
└── package.json
```

---

## ✅ Requisitos Previos

Antes de comenzar, asegúrate de tener instalado:

- **Node.js** `>= 18.x` — [Descargar](https://nodejs.org/)
- **npm** o **yarn**
- **Expo CLI** (opcional, se puede usar `npx expo`)
- **Android Studio** (para emulador Android) o **Xcode** (para simulador iOS en macOS)
- **Dispositivo físico** con la app **Expo Go** (para pruebas rápidas)
- **Backend Laravel** desplegado y accesible (ver [Backend e Integración API](#-backend-e-integración-api))

---

## 🚀 Instalación

1. **Clonar el repositorio:**

   ```bash
   git clone https://github.com/tu-usuario/imdebruz_app_2026.git
   cd imdebruz_app_2026
   ```

2. **Instalar dependencias:**

   ```bash
   npm install
   ```

3. **Configurar variables de entorno** (ver siguiente sección).

4. **Iniciar el servidor de desarrollo:**

   ```bash
   npx expo start
   ```

5. **Abrir la aplicación** en:
   - 📱 **Expo Go** (escaneando el código QR)
   - 🤖 **Emulador Android** (presionar `a` en la terminal)
   - 🍎 **Simulador iOS** (presionar `i` en la terminal — solo macOS)
   - 🌐 **Navegador web** (presionar `w` en la terminal)

---

## ⚙️ Configuración del Entorno

Crea un archivo `.env` en la raíz del proyecto con la siguiente variable:

```env
EXPO_PUBLIC_API_URL=http://TU_IP_LOCAL:8000/api/v1
```

> **Nota:** Para desarrollo en dispositivo físico, `TU_IP_LOCAL` debe ser la IP de tu máquina en la red local (por ejemplo, `192.168.2.5`), no `localhost`.

---

## 📜 Scripts Disponibles

| Comando                 | Descripción                                                      |
| ----------------------- | ---------------------------------------------------------------- |
| `npm start`             | Inicia el servidor de Expo en modo desarrollo                    |
| `npm run android`       | Compila y ejecuta en Android (`expo run:android`)                |
| `npm run ios`           | Compila y ejecuta en iOS (`expo run:ios`)                        |
| `npm run web`           | Ejecuta la versión web                                           |
| `npm run lint`          | Ejecuta ESLint sobre el código                                   |
| `npm run reset-project` | Mueve el código inicial a `app-example/` y crea un `app/` limpio |

### Compilación de APK con EAS

```bash
# Compilación de desarrollo (development client)
eas build --profile development --platform android

# Compilación de vista previa (APK standalone)
eas build --profile preview --platform android

# Compilación de producción
eas build --profile production --platform android
```

---

## 🏗️ Arquitectura de la Aplicación

### Sistema de Roles Dual

La aplicación detecta los roles del usuario desde `AsyncStorage` (`roles`) y activa la interfaz correspondiente:

- **Rol `atleta`** → Tab bar: `Inicio · Progreso · ChatBot · Perfil`
- **Rol `entrenador`** → Tab bar: `Inicio · Gestión · Progreso · Perfil`

Si el usuario posee **ambos roles**, aparece la opción **"Cambiar Rol"** en el menú lateral.

### Contextos Globales

| Contexto       | Responsabilidad                                                                                                                                                                                                 |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ThemeContext` | Gestiona modo claro/oscuro y 8 paletas de color (Azul Olympus, Verde Esmeralda, Naranja Fuego, Púrpura Real, Rojo Pasión, Océano & Cian, Fuego & Rosa, Aurora Boreal). Persiste preferencias en `AsyncStorage`. |
| `AlertContext` | Sistema de notificaciones tipo Toast (éxito, error, advertencia, info) y modales de confirmación personalizados.                                                                                                |

### Capa de Servicios

Todos los servicios usan una instancia compartida de Axios (`services/api.ts`) que:

- Inyecta el token Bearer de Sanctum en cada petición.
- Gestiona el token de forma multiplataforma (SecureStore en móvil, localStorage en web).

### Skeleton Loading

Cada vista compleja cuenta con un **skeleton pulsante** que mejora la percepción de rendimiento durante las cargas (`app/(panel)/skeleton/` y `components/**/skeleton/`).

---

## 🔌 Backend e Integración API

El backend está construido con **Laravel** y expone una API REST versionada (`/api/v1`). La autenticación se realiza mediante **Laravel Sanctum** con tokens Bearer.

### Endpoints principales consumidos

| Módulo           | Endpoint base                                                                                   |
| ---------------- | ----------------------------------------------------------------------------------------------- |
| Autenticación    | `/auth/login-movil`, `/auth/forzar-cambio-clave`, `/auth/recuperar/*`                           |
| Usuario          | `/user`, `/perfil`                                                                              |
| Seguridad        | `/seguridad/verificar-password`, `/seguridad/cambiar-password`, `/seguridad/preguntas`          |
| Atletas          | `/personas/atletas`, `/personas/atletas/catalogos`, `/personas/atletas/verificar-cedula`        |
| Agenda           | `/agenda-deportiva/agenda-anual`, `/agenda-deportiva/actividades/*`                             |
| Nutrición        | `/nucleo-nutricional/atletas`, `/nucleo-nutricional/planes`, `/nucleo-nutricional/evaluaciones` |
| Nutrición Atleta | `/atleta-nutricion/mi-plan`, `/atleta-nutricion/consumos`                                       |
| Motivación       | `/enviar-motivacion`, `/frase-aleatoria`, `/motivacion/atleta/estadisticas`                     |
| Logros           | `/motivacion/logros-entrenador/*`, `/logro/mis-logros`                                          |
| Ranking          | `/motivacion/ranking/*`, `/motivacion/ranking-entrenador/*`                                     |
| Club             | `/registro/escuelas-clubes/mi-club`                                                             |
| Chatbot IA       | `/chatbot/mensaje`                                                                              |
| Anuncios         | `/anuncio`                                                                                      |

---

## ⚖️ Marco Legal e Institucional

El desarrollo de esta plataforma se alinea con el marco legal venezolano:

- **Constitución de la República Bolivariana de Venezuela (Art. 110)**: Fomento del interés público de la ciencia, la tecnología y el acceso a la información.
- **Ley de Infogobierno y Decreto N° 3.390**: Empleo prioritario de **Software Libre** y estándares abiertos en entes públicos (Laravel, PostgreSQL, React Native, Expo).
- **Protección de Datos Personales y Médicos**: Control riguroso de roles, encriptación y privacidad en los datos biomédicos de menores y atletas.

### Aval Científico

Los algoritmos del módulo nutricional se sustentan en:

- **Método de Yuhasz (1974)**: Cálculo del porcentaje de grasa corporal mediante sumatoria de 4 pliegues cutáneos (protocolo ISAK).
- **Sistema de Atwater**: Factores generales para conversión de macronutrientes (Proteína 4 kcal/g, Carbohidrato 4 kcal/g, Grasa 9 kcal/g).
- **Estándares ACSM**: Distribución de macronutrientes optimizada para rendimiento deportivo (50% CHO / 25% PRO / 25% GRA).

---

## 👥 Equipo de Desarrollo

Desarrollado por **Universitarios del Trayecto IV**

**Universidad Politécnica Territorial de Yaracuy "Arístides Bastidas" (UPTYAB)**

---

## 📞 Canales Institucionales

- 📷 **Instagram**: [@imdebruzbruzual](https://www.instagram.com/imdebruzbruzual/)
- 📘 **Facebook**: [Imdebruz Bruzual](https://www.facebook.com/imdebruz.bruzual.5/)
- 🎵 **TikTok**: [@imdebruz.bruzual](https://www.tiktok.com/@imdebruz.bruzual)

---

## 📄 Licencia

Este proyecto fue desarrollado para uso institucional del **Instituto Municipal de Deporte del Municipio Bruzual (IMDEBRUZ)**. Todos los derechos reservados © 2026.

---

<div align="center">

**Olympus 2026** · _Plataforma de Alto Rendimiento Deportivo_

Hecho con ❤️ en Yaracuy, Venezuela 🇻🇪

</div>
