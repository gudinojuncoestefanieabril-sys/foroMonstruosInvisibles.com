# Configuración de Firebase para Monstruos Invisibles

## Pasos para configurar Firebase

### 1. Crear un proyecto en Firebase

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Haz clic en "Agregar proyecto"
3. Ingresa el nombre del proyecto (ej: "monstruos-invisibles")
4. Sigue los pasos del asistente

### 2. Obtener las credenciales

1. En la consola de Firebase, ve a la configuración del proyecto (ícono de engranaje)
2. En la pestaña "General", busca la sección "Tus apps"
3. Haz clic en el ícono de Web (`</>`)
4. Registra tu app con un nombre
5. Copia las credenciales que aparecen en `firebaseConfig`

### 3. Configurar las credenciales en el proyecto

Abre el archivo `js/firebase-config.js` y reemplaza los valores con tus credenciales:

```javascript
const firebaseConfig = {
    apiKey: "TU_API_KEY",
    authDomain: "TU_AUTH_DOMAIN",
    projectId: "TU_PROJECT_ID",
    storageBucket: "TU_STORAGE_BUCKET",
    messagingSenderId: "TU_MESSAGING_SENDER_ID",
    appId: "TU_APP_ID"
};
```

### 4. Configurar Firestore Database

1. En la consola de Firebase, ve a "Firestore Database"
2. Haz clic en "Crear base de datos"
3. Selecciona el modo de producción
4. Elige una ubicación (ej: us-central)

### 5. Configurar reglas de seguridad

En Firestore, ve a la pestaña "Reglas" y configura:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Permitir lectura a todos
    match /testimonios/{testimonioId} {
      allow read: if true;
      allow create: if true;
      allow update, delete: if false;
    }
    
    match /respuestas/{respuestaId} {
      allow read: if true;
      allow create: if true;
      allow update, delete: if false;
    }
  }
}
```

### 6. Estructura de las colecciones en Firestore

La aplicación utiliza dos colecciones:

#### Colección: `testimonios`
- `nombre` (string): Nombre del usuario
- `edad` (number): Edad del usuario
- `genero` (string): Género del usuario
- `contenido` (string): Contenido del testimonio
- `es_anonimo` (boolean): Si el testimonio es anónimo
- `creado_en` (timestamp): Fecha de creación

#### Colección: `respuestas`
- `testimonio_id` (string): ID del testimonio al que responde
- `nombre` (string): Nombre del usuario que responde
- `contenido` (string): Contenido de la respuesta
- `es_anonimo` (boolean): Si la respuesta es anónima
- `creado_en` (timestamp): Fecha de creación

### 7. Crear índices (importante)

Para que las consultas funcionen correctamente, necesitas crear un índice en Firestore:

1. Ve a "Firestore Database" > "Índices"
2. Crea un índice compuesto para la colección `respuestas`:
   - Campo: `testimonio_id` (Ascendente)
   - Campo: `creado_en` (Ascendente)

O simplemente ejecuta la aplicación y Firebase te mostrará un enlace automático para crear el índice necesario.

### 8. Probar la aplicación

1. Abre `index.html` en un navegador
2. Completa el formulario de bienvenida
3. Intenta crear un testimonio
4. Verifica en la consola de Firebase que los datos se guardan correctamente

## Notas importantes

- La aplicación ahora funciona completamente del lado del cliente con Firebase
- No necesitas servidor PHP ni base de datos MySQL
- Los datos se almacenan en tiempo real en Firestore
- Puedes desplegar la aplicación en cualquier hosting estático (GitHub Pages, Netlify, Firebase Hosting, etc.)

## Solución de problemas

Si recibes errores:
1. Verifica que las credenciales en `firebase-config.js` sean correctas
2. Asegúrate de que Firestore esté habilitado en tu proyecto
3. Revisa las reglas de seguridad de Firestore
4. Abre la consola del navegador (F12) para ver mensajes de error detallados
