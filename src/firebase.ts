// Firebase initialization and exports
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyD50t0pJC8Tqwh-1FLEKCsayvNsTpB6hnc",
  authDomain: "smarttest-2a358.firebaseapp.com",
  projectId: "smarttest-2a358",
  storageBucket: "smarttest-2a358.appspot.com",
  messagingSenderId: "76492664593",
  appId: "1:76492664593:web:c47afae8085eb25aca26b0"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;
