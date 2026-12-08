import { useEffect, useRef, useState } from 'react';
import { formataDataHora } from '../utils/formatacao';

const TEXTO_STATUS = {
  carregando: 'Carregando…',
  salvando: 'Salvando…',
  salvo: 'Salvo',
  erro: 'Erro ao salvar',
  'nao-encontrado': 'Orçamento não encontrado',
};

const STATUS_COM_ERRO = ['erro', 'nao-encontrado'];

export default function BarraSuperior({
  titulo,
  onTitulo,
  criadoEm,
  atualizadoEm,
  status,
  onVoltar,
  onSalvar,
  onApagar,
  onSair,
  onImprimir,
}) {
  const [menuAberto, setMenuAberto] = useState(false);
  const areaMenuRef = useRef(null);

  // Fecha o menu ao clicar fora dele
  useEffect(() => {
    if (!menuAberto) return;

    const fechar = (e) => {
      if (areaMenuRef.current && !areaMenuRef.current.contains(e.target)) {
        setMenuAberto(false);
      }
    };

    document.addEventListener('mousedown', fechar);
    return () => document.removeEventListener('mousedown', fechar);
  }, [menuAberto]);

  const executar = (acao) => () => {
    setMenuAberto(false);
    acao();
  };

  return (
    <header className="no-print fixed top-0 inset-x-0 h-14 bg-white border-b border-gray-200 shadow-sm z-40 flex items-center gap-3 px-4">
      <button
        type="button"
        onClick={onVoltar}
        className="flex items-center gap-2 px-2 py-1.5 rounded text-sm text-gray-700 hover:bg-gray-100 transition shrink-0"
      >
        <i className="fa-solid fa-arrow-left" />
        Orçamentos
      </button>

      <img src="/imagens/coroa_dourada.png" alt="" className="h-7 w-7 object-contain shrink-0" />

      <input
        type="text"
        value={titulo}
        onChange={(e) => onTitulo(e.target.value)}
        placeholder="Título do orçamento"
        className="flex-grow max-w-xl px-2 py-1 text-base font-semibold text-gray-800 rounded border border-transparent hover:border-gray-300 focus:border-[#b49740] outline-none"
      />

      <div className="ml-auto flex items-center gap-2" ref={areaMenuRef}>
        {status && (
          <span
            className={`text-xs mr-2 ${
              STATUS_COM_ERRO.includes(status) ? 'text-red-600' : 'text-gray-500'
            }`}
          >
            {TEXTO_STATUS[status]}
          </span>
        )}

        <button
          type="button"
          onClick={onImprimir}
          className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded text-sm font-bold transition"
        >
          <i className="fa-solid fa-print" />
          Imprimir / PDF
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuAberto((aberto) => !aberto)}
            aria-haspopup="menu"
            aria-expanded={menuAberto}
            className="px-3 py-1.5 rounded text-sm font-medium text-gray-700 hover:bg-gray-100 transition"
          >
            Arquivo ▾
          </button>

          {menuAberto && (
            <div
              role="menu"
              className="absolute right-0 mt-1 w-72 bg-white border border-gray-200 rounded-lg shadow-lg py-1 text-sm text-gray-700"
            >
              <button
                type="button"
                role="menuitem"
                onClick={executar(onSalvar)}
                className="w-full text-left px-4 py-2 flex justify-between items-center hover:bg-gray-100"
              >
                <span>Salvar</span>
                <span className="text-xs text-gray-400">Ctrl+S</span>
              </button>

              <button
                type="button"
                role="menuitem"
                onClick={executar(onApagar)}
                className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50"
              >
                Apagar orçamento
              </button>

              <div className="border-t border-gray-200 my-1" />

              <div className="px-4 py-2 space-y-1 text-xs text-gray-500">
                <div>
                  Criado em: <span className="text-gray-700">{formataDataHora(criadoEm)}</span>
                </div>
                <div>
                  Última alteração:{' '}
                  <span className="text-gray-700">{formataDataHora(atualizadoEm)}</span>
                </div>
              </div>

              <div className="border-t border-gray-200 my-1" />

              <button
                type="button"
                role="menuitem"
                onClick={executar(onSair)}
                className="w-full text-left px-4 py-2 hover:bg-gray-100"
              >
                Sair
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
