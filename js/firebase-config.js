// Configuración de Firebase
const firebaseConfig = {
    apiKey: "AIzaSyDf5O1W2guOFi5skyNgA838sV-oP6lvSqY",
    authDomain: "forowebv3.firebaseapp.com",
    projectId: "forowebv3",
    storageBucket: "forowebv3.firebasestorage.app",
    messagingSenderId: "662363580502",
    appId: "1:662363580502:web:9f7216faa5bd40b2e5b3f7",
    measurementId: "G-LMG9GSVNVL"
};

// Inicializar Firebase
firebase.initializeApp(firebaseConfig);

// Inicializar Firestore
const db = firebase.firestore();

// Referencias a las colecciones
const testimoniosRef = db.collection('testimonios');
const respuestasRef = db.collection('respuestas');
