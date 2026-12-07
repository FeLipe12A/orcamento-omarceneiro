import { useCallback, useEffect, useState } from 'react';

// Lê a tela pela URL: ?id=... abre o editor; sem id, mostra a listagem
const lerRota = () => {
  const id = new URLSearchParams(window.location.search).get('id');
  return id ? { tela: 'editor', id } : { tela: 'lista', id: null };
};

export function useRota() {
  const [rota, setRota] = useState(lerRota);
  // Muda a cada entrada no editor, para que ele seja recriado do zero
  const [chave, setChave] = useState(0);

  // Botões voltar/avançar do navegador
  useEffect(() => {
    const aoNavegar = () => {
      setRota(lerRota());
      setChave((c) => c + 1);
    };
    window.addEventListener('popstate', aoNavegar);
    return () => window.removeEventListener('popstate', aoNavegar);
  }, []);

  // id = null abre um orçamento novo
  const abrirEditor = useCallback((id = null) => {
    const url = id ? `?id=${id}` : window.location.pathname;
    window.history.pushState(null, '', url);
    setRota({ tela: 'editor', id });
    setChave((c) => c + 1);
  }, []);

  const irParaLista = useCallback(() => {
    window.history.pushState(null, '', window.location.pathname);
    setRota({ tela: 'lista', id: null });
  }, []);

  // Chamado após o primeiro salvamento: troca a URL sem recriar o editor
  const registrarId = useCallback((id) => {
    window.history.replaceState(null, '', `?id=${id}`);
    setRota((r) => ({ ...r, id }));
  }, []);

  return { rota, chave, abrirEditor, irParaLista, registrarId };
}
