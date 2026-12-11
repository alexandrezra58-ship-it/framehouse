import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyB-vaS3fc0rU99804sntzzRzCt79N0SrDU",
  authDomain: "framehouse-cd6ee.firebaseapp.com",
  projectId: "framehouse-cd6ee",
  storageBucket: "framehouse-cd6ee.firebasestorage.app",
  messagingSenderId: "833831260714",
  appId: "1:833831260714:web:5620f8cdc399d5782a6953",
  measurementId: "G-5FN2W7W146"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
