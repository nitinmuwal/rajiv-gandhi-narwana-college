// ============================================================
// firebase.js - Firebase Initialization & Configuration
// ============================================================

// ============================================================
// IMPORTANT: Replace the config object below with YOUR own
// Firebase project configuration from the Firebase Console.
// ============================================================

const firebaseConfig = {
  apiKey: "AIzaSyCt-clJG-dUAVKxaNMx3Yf5jHdZZ7PeuIE",
  authDomain: "rajiv-gandhi-narwana.firebaseapp.com",
  projectId: "rajiv-gandhi-narwana",
  storageBucket: "rajiv-gandhi-narwana.firebasestorage.app",
  messagingSenderId: "714716565044",
  appId: "1:714716565044:web:b081f98182cf12abde8461"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Initialize services
const auth = firebase.auth();
const db = firebase.firestore();

// Enable offline persistence for better performance
db.enablePersistence({ synchronizeTabs: true })
    .catch(function (err) {
        if (err.code === 'failed-precondition') {
            console.warn('Firestore persistence: multiple tabs open, persistence disabled.');
        } else if (err.code === 'unimplemented') {
            console.warn('Firestore persistence not available in this browser.');
        }
    });

// ============================================================
// Export services for use in other scripts (if using modules)
// For CDN, they are available globally as: auth, db
// ============================================================
console.log('🔥 Firebase initialized successfully.');