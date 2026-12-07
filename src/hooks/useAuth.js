import { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { auth } from '../firebase';

export function useAuth() {
  const [user, setUser] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(
    () =>
      onAuthStateChanged(auth, (usuario) => {
        setUser(usuario);
        setCarregando(false);
      }),
    []
  );

  const entrar = (email, senha) => signInWithEmailAndPassword(auth, email, senha);
  const sair = () => signOut(auth);

  return { user, carregando, entrar, sair };
}
