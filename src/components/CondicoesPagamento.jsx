export default function CondicoesPagamento({ doc, onChange }) {
  return (
    <div className="mt-auto pt-4 space-y-4">
      <div className="flex gap-4 items-start">
        <div className="w-3/4 flex flex-col gap-1">
          <div className="flex items-end">
            <span className="text-sm shrink-0 mr-2">Condições de pagamento:</span>
            <input
              type="text"
              className="input-line"
              value={doc.condicoesPagamento}
              onChange={(e) => onChange({ condicoesPagamento: e.target.value })}
            />
          </div>
          <div className="flex items-end">
            <span className="text-sm shrink-0 mr-2 invisible">Condições de pagamento:</span>
            <input type="text" className="input-line" />
          </div>
        </div>

        <div className="w-1/4 flex items-end">
          <span className="text-sm shrink-0 mr-2">Válido por:</span>
          <input
            type="text"
            className="input-line text-center"
            value={doc.validade}
            onChange={(e) => onChange({ validade: e.target.value })}
          />
        </div>
      </div>

      <div className="pt-0 pb-2">
        <div className="flex items-end">
          <span className="text-sm shrink-0 mr-2">Assinatura Cliente :</span>
          <div className="input-line border-b border-gray-500 w-full"></div>
        </div>
      </div>
    </div>
  );
}
