export default function BarraAbas({
  abas,
  ativaChave,
  telaLista,
  onLista,
  onSelecionar,
  onFechar,
  onNovo,
}) {
  return (
    <nav className="no-print fixed top-0 inset-x-0 h-10 bg-[#1a1a1a] flex items-end gap-1 px-2 z-50">
      <button
        type="button"
        onClick={onLista}
        className={`h-8 px-3 flex items-center gap-2 rounded-t text-sm shrink-0 transition ${
          telaLista ? 'bg-white text-gray-900' : 'text-gray-300 hover:bg-white/10'
        }`}
      >
        <i className="fa-solid fa-table-cells-large" />
        Orçamentos
      </button>

      <div className="flex-1 min-w-0 flex items-end gap-1 overflow-x-auto">
        {abas.map((aba) => {
          const ativa = !telaLista && aba.chave === ativaChave;
          return (
            <div
              key={aba.chave}
              onClick={() => onSelecionar(aba.chave)}
              className={`h-8 min-w-0 max-w-[220px] shrink-0 flex items-center gap-2 pl-3 pr-1 rounded-t text-sm cursor-pointer transition ${
                ativa ? 'bg-white text-gray-900' : 'bg-[#333] text-gray-300 hover:bg-[#444]'
              }`}
            >
              <span className="truncate">{aba.rotulo}</span>
              <button
                type="button"
                title="Fechar aba"
                onClick={(e) => {
                  e.stopPropagation();
                  onFechar(aba.chave);
                }}
                className="w-5 h-5 shrink-0 flex items-center justify-center rounded hover:bg-black/10"
              >
                <i className="fa-solid fa-xmark text-xs" />
              </button>
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onNovo}
        title="Nova aba"
        className="h-8 w-8 shrink-0 flex items-center justify-center rounded-t text-gray-300 hover:bg-white/10 transition"
      >
        <i className="fa-solid fa-plus" />
      </button>
    </nav>
  );
}
