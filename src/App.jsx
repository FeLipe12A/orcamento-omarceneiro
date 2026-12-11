import { useRef } from 'react';
import { useAuth } from './hooks/useAuth';
import { limparAbasSalvas, useAbas } from './hooks/useAbas';
import TelaLogin from './components/TelaLogin';
import BarraAbas from './components/BarraAbas';
import ListaOrcamentos from './components/ListaOrcamentos';
import Editor from './Editor';

export default function App() {
  const { user, carregando, entrar, sair } = useAuth();
  const {
    tela,
    abas,
    ativaChave,
    abrirOrcamento,
    novoOrcamento,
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
