import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Configuração pública do app web. A segurança fica nas regras do Firestore
// (ver firestore.rules), não nesta chave.
const firebaseConfig = {
  apiKey: 'AIzaSyAIPplwB8a1wZ1rbLq0T7DHjXQ4rbqMOJk',
  authDomain: 'orcamento-omarceneiro.firebaseapp.com',
  projectId: 'orcamento-omarceneiro',
  storageBucket: 'orcamento-omarceneiro.firebasestorage.app',
  messagingSenderId: '602270982302',
  appId: '1:602270982302:web:fb6394dd5e245cddf11b8f',
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
