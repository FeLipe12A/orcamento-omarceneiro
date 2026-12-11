import { useCallback, useMemo, useState } from 'react';
import { MAX_LINHAS, TIPOS } from '../constants';
import { gerarId, hojeISO } from '../utils/formatacao';
import { calcularLinhasItem, calcularLinhasUsadas } from '../utils/linhas';

const agora = () => new Date().toISOString();

const criarDocumentoVazio = () => ({
  id: null, // id no Firestore; null enquanto o orçamento não foi salvo
  titulo: '',
  tipo: TIPOS.ORCAMENTO,
  numero: '',
  data: hojeISO(),
  cliente: {
    nome: '',
    cpfCnpj: '',
    endereco: 'Passos - MG',
    telefone: '',
    email: '',
  },
  condicoesPagamento: 'À definir.',
  validade: '15 dias',
  itens: [],
  criadoEm: agora(),
  atualizadoEm: agora(),
});

// Um item é uma linha em branco quando não tem descrição nem preço.
// Linhas em branco ocupam espaço na folha, mas não entram no total.
export const itemEstaVazio = (item) => !item.descricao && !item.preco;

// `inicial` permite começar com um orçamento já preenchido (ex.: importado de PDF)
export function useOrcamento(inicial) {
  const [doc, setDoc] = useState(() => ({ ...criarDocumentoVazio(), ...inicial }));

  // Toda alteração atualiza a data de última modificação
  const alterar = useCallback((fn) => {
    setDoc((d) => ({ ...fn(d), atualizadoEm: agora() }));
  }, []);

  const atualizarDoc = useCallback(
    (campos) => alterar((d) => ({ ...d, ...campos })),
    [alterar]
  );

  const atualizarCliente = useCallback(
    (campos) => alterar((d) => ({ ...d, cliente: { ...d.cliente, ...campos } })),
    [alterar]
  );

  // Retornam false quando o item não cabe na folha
  const adicionarItem = useCallback(
    (item) => {
      if (calcularLinhasUsadas(doc.itens) + calcularLinhasItem(item.descricao) > MAX_LINHAS) {
        return false;
      }

      alterar((d) => ({ ...d, itens: [...d.itens, { id: gerarId(), ...item }] }));
      return true;
    },
    [alterar, doc.itens]
  );

  const atualizarItem = useCallback(
    (id, campos) => {
      const itemAtual = doc.itens.find((item) => item.id === id);
      if (!itemAtual) return false;

      const linhasSemItem =
        calcularLinhasUsadas(doc.itens) - calcularLinhasItem(itemAtual.descricao);
      if (linhasSemItem + calcularLinhasItem(campos.descricao) > MAX_LINHAS) return false;

      alterar((d) => ({
        ...d,
        itens: d.itens.map((i) => (i.id === id ? { ...i, ...campos } : i)),
      }));
      return true;
    },
    [alterar, doc.itens]
  );

  const removerItem = useCallback(
    (id) => alterar((d) => ({ ...d, itens: d.itens.filter((i) => i.id !== id) })),
    [alterar]
  );

  // Substitui o conteúdo por um orçamento vindo da nuvem (ou importado)
  const carregarDocumento = useCallback(
    (dados) => setDoc({ ...criarDocumentoVazio(), ...dados }),
    []
  );

  // Registra o id dado pelo Firestore após o primeiro salvamento (sem mexer nas datas)
  const definirId = useCallback((id) => setDoc((d) => ({ ...d, id })), []);

  // Apaga o conteúdo e começa um orçamento novo
  const apagarDocumento = useCallback(() => setDoc(criarDocumentoVazio()), []);

  const total = useMemo(
    () =>
      doc.itens.reduce((soma, item) => {
        if (itemEstaVazio(item)) return soma;
        return soma + (item.quantidade || 1) * item.preco;
      }, 0),
    [doc.itens]
  );

  return {
    doc,
    total,
    atualizarDoc,
    atualizarCliente,
    adicionarItem,
    atualizarItem,
    removerItem,
    apagarDocumento,
    carregarDocumento,
    definirId,
  };
}
