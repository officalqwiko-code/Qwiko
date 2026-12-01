import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// These web settings are public by design. Security comes from firestore.rules.
const firebaseConfig = {
  apiKey: "AIzaSyAJ3EWQaWKPPQvx9Vc7Q6TVLCh2aeP_iKo",
  authDomain: "qwiko-54246.firebaseapp.com",
  projectId: "qwiko-54246",
  storageBucket: "qwiko-54246.firebasestorage.app",
  messagingSenderId: "557623811594",
  appId: "1:557623811594:web:1dee1219cae825e87f09f3",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
