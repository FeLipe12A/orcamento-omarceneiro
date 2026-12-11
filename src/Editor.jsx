import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { useOrcamento } from './hooks/useOrcamento';
import { MAX_LINHAS } from './constants';
import { calcularLinhasUsadas } from './utils/linhas';
import { apagarOrcamento, buscarOrcamento, salvarOrcamento } from './services/orcamentosService';
import BarraSuperior from './components/BarraSuperior';
import Cabecalho from './components/Cabecalho';
import DadosDocumento from './components/DadosDocumento';
import DadosCliente from './components/DadosCliente';
import FormularioItem from './components/FormularioItem';
import TabelaItens from './components/TabelaItens';
import CondicoesPagamento from './components/CondicoesPagamento';
import Rodape from './components/Rodape';

const ATRASO_AUTOSAVE_MS = 1500;
const TITULO_PADRAO = 'Orçamento Omarceneiro';

const Editor = forwardRef(function Editor(
  { user, idInicial, importado, ativa, onRegistrarId, onInfo, onApagado, onSair },
  ref
) {
  // Orçamento importado de PDF começa preenchido, mas ainda não salvo
  const orc = useOrcamento(importado?.dados);
  const { doc, total } = orc;
  const linhasUsadas = calcularLinhasUsadas(doc.itens);
  const [avisos, setAvisos] = useState(importado?.avisos ?? []);

  const [status, setStatus] = useState(idInicial ? 'carregando' : '');
  // Data de alteração do último estado gravado na nuvem
  const ultimoSalvo = useRef(null);

  // Título da janela acompanha a aba ativa e volta ao padrão ao desativar
  useEffect(() => {
    if (!ativa) return;
    document.title = doc.titulo.trim() || TITULO_PADRAO;
    return () => {
      document.title = TITULO_PADRAO;
    };
  }, [doc.titulo, ativa]);

  // Abre o orçamento salvo desta aba (só na montagem)
  useEffect(() => {
    if (!idInicial) return;

    buscarOrcamento(idInicial)
      .then((dados) => {
        if (!dados) {
          setStatus('nao-encontrado');
          return;
        }
        orc.carregarDocumento(dados);
        ultimoSalvo.current = dados.atualizadoEm;
        setStatus('');
      })
      .catch((err) => {
        console.error(err);
        setStatus('erro');
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Retorna true se gravou com sucesso
  const salvar = async () => {
    const atualizadoEmSalvo = doc.atualizadoEm;
    setStatus('salvando');
    try {
      const id = await salvarOrcamento(user.uid, doc, total);
      ultimoSalvo.current = atualizadoEmSalvo;

      if (!doc.id) {
        orc.definirId(id);
        onRegistrarId(id);
      }
      setStatus('salvo');
      return true;
    } catch (err) {
      console.error(err);
      setStatus('erro');
      return false;
    }
  };

  // Salvamento automático: só depois que o orçamento já existe na nuvem
  useEffect(() => {
    if (!doc.id || doc.atualizadoEm === ultimoSalvo.current) return;
    const timer = setTimeout(salvar, ATRASO_AUTOSAVE_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doc]);

  // Ctrl+S (Cmd+S no Mac) salva a aba ativa
  useEffect(() => {
    if (!ativa) return;

    const aoPressionarTecla = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        salvar();
      }
    };
    window.addEventListener('keydown', aoPressionarTecla);
    return () => window.removeEventListener('keydown', aoPressionarTecla);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doc, ativa]);

  // Mantém o rótulo da aba atualizado
  useEffect(() => {
    if (status === 'carregando') return;
    onInfo({ rotulo: doc.titulo || doc.cliente.nome || 'Novo orçamento' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doc.titulo, doc.cliente.nome, status]);

  const temAlteracoesPendentes = doc.id
    ? doc.atualizadoEm !== ultimoSalvo.current
    : Boolean(doc.titulo || doc.cliente.nome || doc.itens.length);

  // Chamado pelo app antes de fechar a aba ou sair
  useImperativeHandle(ref, () => ({
    podeFechar: async () => {
      if (doc.id && temAlteracoesPendentes) {
        if (await salvar()) return true;
        return window.confirm('Não foi possível salvar as alterações. Fechar mesmo assim?');
      }
      if (!doc.id && temAlteracoesPendentes) {
        return window.confirm('Este orçamento ainda não foi salvo. Fechar e descartar?');
      }
      return true;
    },
  }));

  const apagar = async () => {
    const mensagem = doc.id
      ? 'Apagar este orçamento da nuvem? Essa ação não pode ser desfeita.'
      : 'Descartar este orçamento?';
    if (!window.confirm(mensagem)) return;

    try {
      if (doc.id) await apagarOrcamento(doc.id);
      onApagado();
    } catch (err) {
      console.error(err);
      setStatus('erro');
    }
  };

  return (
    // Abas inativas ficam ocultas, mas continuam montadas (mantêm estado e autosave)
    <div className={ativa ? undefined : 'hidden'}>
      <BarraSuperior
        titulo={doc.titulo}
        onTitulo={(titulo) => orc.atualizarDoc({ titulo })}
        criadoEm={doc.criadoEm}
        atualizadoEm={doc.atualizadoEm}
        status={status}
        onSalvar={salvar}
        onApagar={apagar}
        onSair={onSair}
        onImprimir={() => window.print()}
      />

      {avisos.length > 0 && (
        <div className="no-print w-[210mm] mb-3 bg-yellow-50 border border-yellow-300 text-sm text-yellow-900 rounded p-3 flex justify-between gap-4">
          <div>
            <p className="font-semibold mb-1">Revise os dados importados do PDF:</p>
            <ul className="list-disc pl-5 space-y-0.5">
              {avisos.map((aviso, i) => (
                <li key={i}>{aviso}</li>
              ))}
            </ul>
          </div>
          <button
            type="button"
            onClick={() => setAvisos([])}
            title="Dispensar"
            className="shrink-0 h-6 w-6 flex items-center justify-center rounded hover:bg-yellow-100"
          >
            <i className="fa-solid fa-xmark" />
          </button>
        </div>
      )}

      <div
        id="page-content"
        className="w-[210mm] h-[297mm] bg-white shadow-2xl flex flex-col relative overflow-hidden"
      >
        <Cabecalho />

        <main className="flex-grow px-12 py-4 flex flex-col">
          <DadosDocumento doc={doc} onChange={orc.atualizarDoc} />
          <DadosCliente cliente={doc.cliente} onChange={orc.atualizarCliente} />

          <div className="flex-grow">
            <FormularioItem
              onAdicionar={orc.adicionarItem}
              linhasRestantes={Math.max(0, MAX_LINHAS - linhasUsadas)}
            />
            <TabelaItens
              itens={doc.itens}
              total={total}
              linhasUsadas={linhasUsadas}
              onAtualizar={orc.atualizarItem}
              onRemover={orc.removerItem}
            />
          </div>

          <CondicoesPagamento doc={doc} onChange={orc.atualizarDoc} />
        </main>

        <Rodape />
      </div>
    </div>
  );
});

export default Editor;
