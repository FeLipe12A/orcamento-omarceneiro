import { TIPOS } from '../constants';
import { formataData, formataDataHora, formataMoeda } from '../utils/formatacao';

export default function CardOrcamento({ orcamento, onAbrir, onApagar }) {
  const { titulo, cliente, data, total, tipo, numero, atualizadoEm } = orcamento;
  const rotuloTipo = tipo === TIPOS.PEDIDO ? 'PEDIDO' : 'ORÇAMENTO';

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onAbrir}
      onKeyDown={(e) => e.key === 'Enter' && onAbrir()}
      className="bg-white rounded-lg shadow hover:shadow-lg hover:-translate-y-0.5 transition cursor-pointer overflow-hidden flex flex-col border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#b49740]"
    >
      {/* Prévia: miniatura da folha A4 */}
      <div className="bg-gray-200 p-4 flex justify-center">
        <div className="w-36 aspect-[210/297] bg-white shadow p-2.5 flex flex-col text-[8px] text-gray-700 overflow-hidden">
          <div className="h-7 -mx-2.5 -mt-2.5 mb-2 bg-[#2b2b2b] border-b-2 border-[#b49740]" />
          <div className="font-bold text-[10px] text-gray-900 truncate">
            {titulo || 'Sem título'}
          </div>
          <div className="mt-1 truncate">Cliente: {cliente?.nome || '—'}</div>
          <div className="mt-0.5">{formataData(data)}</div>
          <div className="mt-auto text-right font-bold text-[9px]">
            R$ {formataMoeda(total)}
          </div>
        </div>
      </div>

      <div className="p-3 flex flex-col gap-1 flex-grow">
        <div className="flex items-center justify-between text-[11px] text-gray-500">
          <span>
            {rotuloTipo}
            {numero ? ` Nº ${numero}` : ''}
          </span>
          <button
            type="button"
            title="Apagar"
            onClick={(e) => {
              e.stopPropagation();
              onApagar();
            }}
            className="text-gray-400 hover:text-red-600 px-1"
          >
            <i className="fa-solid fa-trash-can" />
          </button>
        </div>

        <h3 className="font-semibold text-gray-800 truncate">{titulo || 'Sem título'}</h3>
        <p className="text-sm text-gray-600 truncate">{cliente?.nome || 'Sem cliente'}</p>

        <div className="mt-auto pt-2 flex justify-between items-end text-xs text-gray-500">
          <span>{formataData(data)}</span>
          <span className="font-semibold text-gray-800">R$ {formataMoeda(total)}</span>
        </div>
        <div className="text-[10px] text-gray-400">
          Alterado em {formataDataHora(atualizadoEm)}
        </div>
      </div>
    </div>
  );
}
