import { useEffect, useMemo, useRef, useState } from 'react';
import { apagarOrcamento, listarOrcamentos } from '../services/orcamentosService';
import CardOrcamento from './CardOrcamento';

export default function ListaOrcamentos({ user, onAbrir, onNovo, onImportar, onSair }) {
  const [orcamentos, setOrcamentos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [busca, setBusca] = useState('');
  const [importando, setImportando] = useState(false);
  const inputArquivoRef = useRef(null);

  const aoEscolherPdf = async (e) => {
    const arquivo = e.target.files?.[0];
    e.target.value = ''; // permite escolher o mesmo arquivo de novo depois
    if (!arquivo) return;

    setImportando(true);
    try {
      await onImportar(arquivo);
    } finally {
      setImportando(false);
    }
  };

  const carregar = async () => {
    setCarregando(true);
    setErro('');
    try {
      setOrcamentos(await listarOrcamentos(user.uid));
    } catch (err) {
      console.error(err);
      setErro('Não foi possível carregar os orçamentos.');
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregar();
    // Carrega uma vez ao abrir a tela
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Busca por título, nome do cliente ou número
  const filtrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return orcamentos;

    return orcamentos.filter((o) =>
      [o.titulo, o.cliente?.nome, o.numero].some((valor) =>
        String(valor ?? '').toLowerCase().includes(termo)
      )
    );
  }, [orcamentos, busca]);

  const apagar = async (orcamento) => {
    const nome = orcamento.titulo || orcamento.cliente?.nome || 'este orçamento';
    if (!window.confirm(`Apagar "${nome}"? Essa ação não pode ser desfeita.`)) return;

    try {
      await apagarOrcamento(orcamento.id);
      setOrcamentos((lista) => lista.filter((o) => o.id !== orcamento.id));
    } catch (err) {
      console.error(err);
      setErro('Não foi possível apagar o orçamento.');
    }
  };

  const semNenhum = !carregando && !erro && orcamentos.length === 0;
  const semResultado = !carregando && orcamentos.length > 0 && filtrados.length === 0;

  return (
    <div className="w-full max-w-6xl bg-gray-100 rounded-lg shadow-xl mx-4 mb-10 overflow-hidden">
      <header className="bg-black border-b border-gray-200 px-6 py-4 flex flex-wrap items-center gap-4">
        <img src="/imagens/logo.png" alt="Omarceneiro" className="h-10 object-contain" />

        <div className="relative flex-grow max-w-md">
          <i className="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm" />
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por título, cliente ou número"
            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded focus:outline-none focus:border-[#b49740]"
          />
        </div>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => inputArquivoRef.current?.click()}
            disabled={importando}
            title="Importar um orçamento exportado em PDF"
            className="flex items-center gap-2 border border-gray-500 hover:bg-white/10 text-white px-4 py-2 rounded text-sm font-medium transition disabled:opacity-50"
          >
            <i className="fa-solid fa-file-import" />
            {importando ? 'Importando…' : 'Importar PDF'}
          </button>
          <input
            ref={inputArquivoRef}
            type="file"
            accept="application/pdf"
            onChange={aoEscolherPdf}
            className="hidden"
          />
          <button
            type="button"
            onClick={onNovo}
            className="flex items-center gap-2 bg-[#D4AF37] hover:bg-yellow-600 text-black px-4 py-2 rounded text-sm font-bold transition"
          >
            <i className="fa-solid fa-plus" />
            Novo orçamento
          </button>
          <button
            type="button"
            onClick={onSair}
            className="px-3 py-2 rounded text-sm text-white hover:bg-gray-100 transition"
          >
            Sair
          </button>
        </div>
      </header>

      <main className="p-6">
        {!carregando && !erro && orcamentos.length > 0 && (
          <p className="text-sm text-gray-500 mb-4">
            {filtrados.length === orcamentos.length
              ? `${orcamentos.length} ${orcamentos.length === 1 ? 'orçamento' : 'orçamentos'}`
              : `${filtrados.length} de ${orcamentos.length} orçamentos`}
          </p>
        )}

        {carregando && <p className="text-sm text-gray-500">Carregando orçamentos…</p>}

        {erro && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded p-4 flex justify-between items-center">
            <span>{erro}</span>
            <button type="button" onClick={carregar} className="underline">
              Tentar de novo
            </button>
          </div>
        )}

        {semNenhum && (
          <div className="text-center py-16">
            <p className="text-gray-600 mb-4">Nenhum orçamento salvo ainda.</p>
            <button
              type="button"
              onClick={onNovo}
              className="bg-[#D4AF37] hover:bg-yellow-600 text-black px-4 py-2 rounded text-sm font-bold"
            >
              Criar o primeiro orçamento
            </button>
          </div>
        )}

        {semResultado && (
          <p className="text-center text-gray-600 py-16">
            Nenhum resultado para "{busca}".
          </p>
        )}

        {filtrados.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtrados.map((orcamento) => (
              <CardOrcamento
                key={orcamento.id}
                orcamento={orcamento}
                onAbrir={() => onAbrir(orcamento.id)}
                onApagar={() => apagar(orcamento)}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
