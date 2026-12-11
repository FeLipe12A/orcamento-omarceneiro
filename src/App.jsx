import { useRef } from 'react';
import { useAuth } from './hooks/useAuth';
import { limparAbasSalvas, useAbas } from './hooks/useAbas';
import TelaLogin from './components/TelaLogin';
import BarraAbas from './components/BarraAbas';
import ListaOrcamentos from './components/ListaOrcamentos';
import Editor from './Editor';
import { importarOrcamentoPdf } from './services/importarPdf';

export default function App() {
  const { user, carregando, entrar, sair } = useAuth();
  const {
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
  } = useAbas();

  // Referência para cada editor aberto, usada para salvar pendências antes de fechar
  const editores = useRef({});

  // Pede a cada editor que confirme (ou salve) antes de fechar
  const fechar = async (chave) => {
    const editor = editores.current[chave];
    if (editor && !(await editor.podeFechar())) return;
    fecharAba(chave);
  };

  const sairDoSistema = async () => {
    for (const aba of abas) {
      const editor = editores.current[aba.chave];
      if (editor && !(await editor.podeFechar())) return;
    }
    limparAbasSalvas();
    resetar();
    await sair();
  };

  // Lê o PDF e abre o orçamento numa nova aba, para revisão antes de salvar
  const importarPdf = async (arquivo) => {
    try {
      const { dados, avisos } = await importarOrcamentoPdf(arquivo);
      abrirImportacao(dados, avisos);
    } catch (err) {
      console.error(err);
      window.alert(err.message || 'Não foi possível importar este PDF.');
    }
  };

  if (carregando) {
    return <p className="text-white text-sm my-auto">Carregando…</p>;
  }

  if (!user) {
    return <TelaLogin onEntrar={entrar} />;
  }

  return (
    <>
      <BarraAbas
        abas={abas}
        ativaChave={ativaChave}
        telaLista={tela === 'lista'}
        onLista={mostrarLista}
        onSelecionar={selecionar}
        onFechar={fechar}
        onNovo={novoOrcamento}
      />

      {tela === 'lista' && (
        <ListaOrcamentos
          user={user}
          onAbrir={abrirOrcamento}
          onNovo={novoOrcamento}
          onImportar={importarPdf}
          onSair={sairDoSistema}
        />
      )}

      {abas.map((aba) => (
        <Editor
          key={aba.chave}
          ref={(el) => {
            if (el) editores.current[aba.chave] = el;
            else delete editores.current[aba.chave];
          }}
          user={user}
          idInicial={aba.id}
          importado={aba.importado}
          ativa={tela === 'editor' && aba.chave === ativaChave}
          onRegistrarId={(id) => atualizarAba(aba.chave, { id })}
          onInfo={(info) => atualizarAba(aba.chave, info)}
          onApagado={() => fecharAba(aba.chave)}
          onSair={sairDoSistema}
        />
      ))}
    </>
  );
}
