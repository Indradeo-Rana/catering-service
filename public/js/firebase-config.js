
// /js/firebase-config.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { 
  getAuth,
  connectAuthEmulator 
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { 
  getFirestore,
  connectFirestoreEmulator
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-storage.js";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBeI6R6pmUE3TzaLzCJRoA7YEqkF9AkybE",
  authDomain: "catering-reservation-sys.firebaseapp.com",
  projectId: "catering-reservation-sys",
  storageBucket: "catering-reservation-sys.firebasestorage.app",
  messagingSenderId: "1088539920200",
  appId: "1:1088539920200:web:7afc400850a12df137157d"
//   measurementId: "G-5GJJ3MJZJW"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

// Emulator setup (development only) - DISABLED for production
// if (location.hostname === "localhost") {
//   connectAuthEmulator(auth, "http://127.0.0.1:9099");
//   connectFirestoreEmulator(db, "127.0.0.1", 8080);
// }

export { app, auth, db, storage };

