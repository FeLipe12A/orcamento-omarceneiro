import { TIPOS } from '../constants';

const OPCOES_TIPO = [
  { valor: TIPOS.ORCAMENTO, rotulo: 'ORÇAMENTO' },
  { valor: TIPOS.PEDIDO, rotulo: 'PEDIDO' },
];

export default function DadosDocumento({ doc, onChange }) {
  return (
    <>
      <div className="flex justify-between items-end mb-4 shrink-0">
        <div className="flex gap-6">
          {OPCOES_TIPO.map(({ valor, rotulo }) => (
            <label key={valor} className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                className="custom-checkbox"
                checked={doc.tipo === valor}
                onChange={() => onChange({ tipo: valor })}
              />
              <span className="text-sm">{rotulo}</span>
            </label>
          ))}
        </div>

        <div className="flex items-end gap-2">
          <span className="text-sm">Número:</span>
          <input
            type="text"
            inputMode="numeric"
            value={doc.numero}
            onChange={(e) => onChange({ numero: e.target.value })}
            className="input-line text-gray-700 text-sm font-medium w-32 text-center"
          />

          <span className="text-sm">Data:</span>
          <input
            type="date"
            value={doc.data}
            onChange={(e) => onChange({ data: e.target.value })}
            className="input-line text-gray-700 text-sm font-medium w-32 text-center"
          />
        </div>
      </div>
    </>
  );
}
