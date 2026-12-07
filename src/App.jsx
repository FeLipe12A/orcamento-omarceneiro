import { useAuth } from './hooks/useAuth';
import { useRota } from './hooks/useRota';
import TelaLogin from './components/TelaLogin';
import ListaOrcamentos from './components/ListaOrcamentos';
import Editor from './Editor';

export default function App() {
  const { user, carregando, entrar, sair } = useAuth();
  const { rota, chave, abrirEditor, irParaLista, registrarId } = useRota();

  if (carregando) {
    return <p className="text-white text-sm my-auto">Carregando…</p>;
  }

  if (!user) {
    return <TelaLogin onEntrar={entrar} />;
  }

  if (rota.tela === 'editor') {
    return (
      <Editor
        key={chave}
        user={user}
        idInicial={rota.id}
        onVoltar={irParaLista}
        onRegistrarId={registrarId}
        onSair={sair}
      />
    );
  }

  return (
    <ListaOrcamentos
      user={user}
      onAbrir={(id) => abrirEditor(id)}
      onNovo={() => abrirEditor(null)}
      onSair={sair}
    />
  );
}
