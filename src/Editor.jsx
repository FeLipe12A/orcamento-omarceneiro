import { useEffect, useRef, useState } from 'react';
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

export default function Editor({ user, idInicial, onVoltar, onRegistrarId, onSair }) {
  const orc = useOrcamento();
  const { doc, total } = orc;
  const linhasUsadas = calcularLinhasUsadas(doc.itens);

  const [status, setStatus] = useState(idInicial ? 'carregando' : '');
  // Data de alteração do último estado gravado na nuvem. Serve para saber se há algo pendente.
  const ultimoSalvo = useRef(null);
  const tituloOriginal = useRef(document.title);

  useEffect(() => {
    document.title = doc.titulo.trim() || tituloOriginal.current;
  }, [doc.titulo]);

  useEffect(
    () => () => {
      document.title = tituloOriginal.current;
    },
    []
  );

  // Abre o orçamento escolhido na listagem (só na montagem da tela)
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
    // salvar muda a cada render; o efeito deve reagir só às mudanças do documento
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doc]);

  // Ctrl+S (ou Cmd+S no Mac) salva na hora
  useEffect(() => {
    const aoPressionarTecla = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        salvar();
      }
    };
    window.addEventListener('keydown', aoPressionarTecla);
    return () => window.removeEventListener('keydown', aoPressionarTecla);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doc]);

  const temAlteracoesPendentes = doc.id
    ? doc.atualizadoEm !== ultimoSalvo.current
    : Boolean(doc.titulo || doc.cliente.nome || doc.itens.length);

  // Antes de sair, garante que nada se perca
  const voltar = async () => {
    if (doc.id && temAlteracoesPendentes) {
      const salvou = await salvar();
      if (!salvou && !window.confirm('Não foi possível salvar. Voltar mesmo assim?')) return;
    } else if (!doc.id && temAlteracoesPendentes) {
      if (!window.confirm('Este orçamento ainda não foi salvo. Voltar e descartar as alterações?'))
        return;
    }
    onVoltar();
  };

  const apagar = async () => {
    const mensagem = doc.id
      ? 'Apagar este orçamento da nuvem? Essa ação não pode ser desfeita.'
      : 'Descartar este orçamento?';
    if (!window.confirm(mensagem)) return;

    try {
      if (doc.id) await apagarOrcamento(doc.id);
      onVoltar();
    } catch (err) {
      console.error(err);
      setStatus('erro');
    }
  };

  return (
    <>
      <BarraSuperior
        titulo={doc.titulo}
        onTitulo={(titulo) => orc.atualizarDoc({ titulo })}
        criadoEm={doc.criadoEm}
        atualizadoEm={doc.atualizadoEm}
        status={status}
        onVoltar={voltar}
        onSalvar={salvar}
        onApagar={apagar}
        onSair={onSair}
        onImprimir={() => window.print()}
      />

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
    </>
  );
}
