import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  where,
} from 'firebase/firestore';
import { db } from '../firebase';

const COLECAO = 'orcamentos';

// Cria ou atualiza um orçamento. Retorna o id do documento no Firestore.
export async function salvarOrcamento(userId, orc, total) {
  // O id é o nome do documento, não um campo; por isso fica de fora dos dados
  const { id, ...dados } = orc;
  const payload = { ...dados, total, userId };

  if (id) {
    await setDoc(doc(db, COLECAO, id), payload);
    return id;
  }

  const ref = await addDoc(collection(db, COLECAO), payload);
  return ref.id;
}

// Retorna o orçamento ou null se não existir
export async function buscarOrcamento(id) {
  const snap = await getDoc(doc(db, COLECAO, id));
  if (!snap.exists()) return null;
  const { userId, total, ...dados } = snap.data();
  return { id: snap.id, ...dados };
}

// Lista os orçamentos do usuário, mais recentes primeiro.
// A ordenação é feita aqui para não exigir um índice composto no Firestore.
export async function listarOrcamentos(userId) {
  const consulta = query(collection(db, COLECAO), where('userId', '==', userId));
  const snap = await getDocs(consulta);

  return snap.docs
    .map((d) => {
      const { itens, ...resumo } = d.data();
      return { id: d.id, ...resumo, quantidadeItens: itens?.length ?? 0 };
    })
    .sort((a, b) => (b.atualizadoEm || '').localeCompare(a.atualizadoEm || ''));
}

export async function apagarOrcamento(id) {
  await deleteDoc(doc(db, COLECAO, id));
}
