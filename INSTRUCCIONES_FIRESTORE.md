# Configuración de Firestore - Pasos Finales

## ✅ Credenciales ya configuradas

Las credenciales de Firebase ya están configuradas en `js/firebase-config.js`.

## 📋 Pasos para configurar Firestore

### 1. Activar Firestore Database

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Selecciona tu proyecto: **forowebv3**
3. En el menú lateral, busca **"Compilación"** o **"Build"**
4. Haz clic en **"Firestore Database"**
5. Clic en **"Crear base de datos"**
6. Selecciona modo **"Producción"**
7. Elige ubicación: **us-central** (o la más cercana a tus usuarios)
8. Clic en **"Habilitar"**

### 2. Configurar Reglas de Seguridad

1. En Firestore Database, ve a la pestaña **"Reglas"**
2. Borra todo el contenido que aparece
3. Copia y pega el contenido del archivo **`firestore.rules`** (está en tu proyecto)
4. Haz clic en **"Publicar"**

**O puedes copiar y pegar esto directamente:**

```javascript
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    
    // Reglas para la colección de testimonios
    match /testimonios/{testimonioId} {
      // Permitir lectura a todos
      allow read: if true;
      
      // Permitir crear testimonios
      allow create: if request.resource.data.keys().hasAll(['nombre', 'edad', 'genero', 'contenido', 'es_anonimo', 'creado_en'])
                    && request.resource.data.edad is int
                    && request.resource.data.edad >= 18
                    && request.resource.data.edad <= 45
                    && request.resource.data.nombre is string
                    && request.resource.data.genero is string
                    && request.resource.data.contenido is string
                    && request.resource.data.contenido.size() >= 50
                    && request.resource.data.es_anonimo is bool;
      
      // No permitir actualizar ni eliminar
      allow update, delete: if false;
    }
    
    // Reglas para la colección de respuestas
    match /respuestas/{respuestaId} {
      // Permitir lectura a todos
      allow read: if true;
      
      // Permitir crear respuestas
      allow create: if request.resource.data.keys().hasAll(['testimonio_id', 'nombre', 'contenido', 'es_anonimo', 'creado_en'])
                    && request.resource.data.testimonio_id is string
                    && request.resource.data.nombre is string
                    && request.resource.data.contenido is string
                    && request.resource.data.contenido.size() >= 20
                    && request.resource.data.es_anonimo is bool
                    && exists(/databases/$(database)/documents/testimonios/$(request.resource.data.testimonio_id));
      
      // No permitir actualizar ni eliminar
      allow update, delete: if false;
    }
  }
}
```

### 3. Crear Índice Compuesto

Cuando ejecutes la aplicación por primera vez, Firebase te mostrará un error en la consola del navegador con un **enlace directo** para crear el índice. 

**O puedes crearlo manualmente:**

1. En Firestore Database, ve a la pestaña **"Índices"**
2. Haz clic en **"Agregar índice"**
3. Configura:
   - **Colección:** `respuestas`
   - **Campo 1:** `testimonio_id` → **Ascendente**
   - **Campo 2:** `creado_en` → **Ascendente**
4. Haz clic en **"Crear"**
5. Espera a que el estado cambie a **"Habilitado"** (puede tardar unos minutos)

### 4. Probar la Aplicación

1. Abre `index.html` en tu navegador
2. Completa el formulario de bienvenida
3. Acepta participar en el modal informativo
4. Intenta crear un testimonio
5. Ve a Firebase Console > Firestore Database > Datos
6. Verifica que aparezca la colección `testimonios` con tu primer registro

## 🔒 Seguridad de las Reglas

Estas reglas garantizan que:

✅ Todos pueden leer testimonios y respuestas  
✅ Solo se pueden crear testimonios con datos válidos:
  - Edad entre 18 y 45 años
  - Contenido mínimo de 50 caracteres
  - Todos los campos requeridos presentes

✅ Solo se pueden crear respuestas con datos válidos:
  - Contenido mínimo de 20 caracteres
  - Solo a testimonios que existen
  - Todos los campos requeridos presentes

❌ **NO** se pueden modificar ni eliminar testimonios o respuestas una vez creados

## 🚀 Opcional: Desplegar en Firebase Hosting

Si quieres alojar tu aplicación en Firebase:

```bash
# Instalar Firebase CLI
npm install -g firebase-tools

# Iniciar sesión
firebase login

# Inicializar Firebase Hosting
firebase init hosting

# Desplegar
firebase deploy
```

## 📊 Monitorear la Base de Datos

Puedes ver en tiempo real:
- Todos los testimonios creados
- Todas las respuestas
- Estadísticas de uso

En: Firebase Console > Firestore Database > Datos

## ⚠️ Importante

- Guarda una copia de seguridad de `js/firebase-config.js` (contiene tus credenciales)
- No compartas tus credenciales públicamente en GitHub
- Las reglas de seguridad actuales son adecuadas para tu caso de uso académico
