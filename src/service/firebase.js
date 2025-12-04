// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getStorage } from "firebase/storage";
import { getFirestore } from "firebase/firestore";

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDSY46DvDB2KVnMOtywrFt3ZG8Evacg1sc",
  authDomain: "image-gallery-21b11.firebaseapp.com",
  projectId: "image-gallery-21b11",
  storageBucket: "image-gallery-21b11.firebasestorage.app",
  messagingSenderId: "734778062710",
  appId: "1:734778062710:web:e0dbc53efc100f0afaec57",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const storage = getStorage(app);
export const db = getFirestore(app);
