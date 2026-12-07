import { useState } from 'react';

const MENSAGENS_ERRO = {
  'auth/invalid-credential': 'E-mail ou senha incorretos.',
  'auth/invalid-email': 'E-mail inválido.',
  'auth/too-many-requests': 'Muitas tentativas. Aguarde um pouco e tente de novo.',
  'auth/network-request-failed': 'Sem conexão com a internet.',
};

export default function TelaLogin({ onEntrar }) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  const entrar = async (e) => {
    e.preventDefault();
    setErro('');
    setEnviando(true);
    try {
      await onEntrar(email.trim(), senha);
    } catch (err) {
      setErro(MENSAGENS_ERRO[err.code] || 'Não foi possível entrar.');
      setEnviando(false);
    }
  };

  return (
    <div
      className="w-full max-w-sm bg-black bg-cover bg-center rounded-lg shadow-2xl p-8 my-auto"
      style={{ backgroundImage: "url('/imagens/fundo.JPG')" }}
    >
      <div className="flex flex-col items-center gap-4 mb-6">
        <img src="/imagens/logo.png" alt="Omarceneiro" className="h-20 object-contain" />
        <p className="text-sm text-gray-300">Entre para acessar os orçamentos</p>
      </div>

      <form onSubmit={entrar} className="space-y-4">
        <label className="block text-sm">
          <span className="text-gray-200">E-mail</span>
          <input
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full border rounded px-3 py-2 text-sm bg-white text-gray-900 focus:outline-none focus:border-[#b49740]"
          />
        </label>

        <label className="block text-sm">
          <span className="text-gray-200">Senha</span>
          <input
            type="password"
            autoComplete="current-password"
            required
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            className="mt-1 w-full border rounded px-3 py-2 text-sm bg-white text-gray-900 focus:outline-none focus:border-[#b49740]"
          />
        </label>

        {erro && <p className="text-sm text-red-600">{erro}</p>}

        <button
          type="submit"
          disabled={enviando}
          className="w-full bg-[#D4AF37] hover:bg-yellow-600 text-black font-bold py-2 rounded transition disabled:opacity-50"
        >
          {enviando ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </div>
  );
}
