import { useCallback, useEffect, useState } from 'react';

// As abas abertas ficam guardadas na sessão do navegador, para sobreviver a um recarregamento.
// Abas de orçamentos ainda não salvos não são guardadas.
const CHAVE_STORAGE = 'orcamento-abas';

const novaChave = () => Math.random().toString(36).slice(2, 9);

function lerAbasSalvas() {
  try {
    const dados = JSON.parse(sessionStorage.getItem(CHAVE_STORAGE));
    if (!dados?.abas?.length) return null;

    const abas = dados.abas.map((a) => ({ chave: a.chave, id: a.id, rotulo: 'Carregando…' }));
    const ativa = abas.find((a) => a.chave === dados.ativaChave) ?? abas[0];
    return { tela: 'editor', abas, ativaChave: ativa.chave };
  } catch {
    return null;
  }
}

const estadoInicial = () =>
  lerAbasSalvas() ?? { tela: 'lista', abas: [], ativaChave: null };

export function useAbas() {
  const [estado, setEstado] = useState(estadoInicial);
  const { tela, abas, ativaChave } = estado;

  useEffect(() => {
    const salvas = abas.filter((a) => a.id).map(({ chave, id }) => ({ chave, id }));
    sessionStorage.setItem(CHAVE_STORAGE, JSON.stringify({ abas: salvas, ativaChave }));
  }, [abas, ativaChave]);

  // Abre um orçamento salvo. Se ele já estiver aberto, apenas ativa a aba existente.
  const abrirOrcamento = useCallback(
    (id) =>
      setEstado((e) => {
        const existente = e.abas.find((a) => a.id === id);
        if (existente) return { ...e, tela: 'editor', ativaChave: existente.chave };

        const aba = { chave: novaChave(), id, rotulo: 'Carregando…' };
        return { ...e, tela: 'editor', abas: [...e.abas, aba], ativaChave: aba.chave };
      }),
    []
  );

  const novoOrcamento = useCallback(
    () =>
      setEstado((e) => {
        const aba = { chave: novaChave(), id: null, rotulo: 'Novo orçamento' };
        return { ...e, tela: 'editor', abas: [...e.abas, aba], ativaChave: aba.chave };
      }),
    []
  );

  // Abre um orçamento importado de PDF como aba não salva, para revisão
  const abrirImportacao = useCallback(
    (dados, avisos) =>
      setEstado((e) => {
        const aba = {
          chave: novaChave(),
          id: null,
          rotulo: dados.cliente.nome || 'Importado do PDF',
          importado: { dados, avisos },
        };
        return { ...e, tela: 'editor', abas: [...e.abas, aba], ativaChave: aba.chave };
      }),
    []
  );

  const selecionar = useCallback(
    (chave) => setEstado((e) => ({ ...e, tela: 'editor', ativaChave: chave })),
    []
  );

  const mostrarLista = useCallback(() => setEstado((e) => ({ ...e, tela: 'lista' })), []);

  // Remove a aba. Se era a ativa, ativa a vizinha. Sem abas, volta para a lista.
  const fecharAba = useCallback(
    (chave) =>
      setEstado((e) => {
        const indice = e.abas.findIndex((a) => a.chave === chave);
        const restantes = e.abas.filter((a) => a.chave !== chave);

        if (restantes.length === 0) {
          return { ...e, tela: 'lista', abas: [], ativaChave: null };
        }

        const ativa =
          e.ativaChave === chave
            ? restantes[Math.min(indice, restantes.length - 1)].chave
            : e.ativaChave;

        return { ...e, abas: restantes, ativaChave: ativa };
      }),
    []
  );

  const atualizarAba = useCallback(
    (chave, campos) =>
      setEstado((e) => ({
        ...e,
        abas: e.abas.map((a) => (a.chave === chave ? { ...a, ...campos } : a)),
      })),
    []
  );

  // Fecha todas as abas (usado ao sair do sistema)
  const resetar = useCallback(
    () => setEstado({ tela: 'lista', abas: [], ativaChave: null }),
    []
  );

  return {
    tela,
    abas,
    ativaChave,
    abrirOrcamento,
    novoOrcamento,
    abrirImportacao,
    selecionar,
    mostrarLista,
    fecharAba,
    atualizarAba,
    resetar,
  };
}

export function limparAbasSalvas() {
  sessionStorage.removeItem(CHAVE_STORAGE);
}
