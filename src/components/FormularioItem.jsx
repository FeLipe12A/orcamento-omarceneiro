import { useRef, useState } from 'react';

export default function FormularioItem({ onAdicionar, cheio }) {
  const [quantidade, setQuantidade] = useState('1');
  const [descricao, setDescricao] = useState('');
  const [preco, setPreco] = useState('');
  const descricaoRef = useRef(null);

  const adicionar = () => {
    if (cheio) return;

    // Sem descrição e sem preço vira uma linha em branco (espaçamento na folha)
    const vazio = !descricao.trim() && !preco;

    onAdicionar({
      quantidade: vazio ? null : parseInt(quantidade, 10) || 1,
      descricao: descricao.trim(),
      preco: parseFloat(preco) || 0,
    });

    setQuantidade('1');
    setDescricao('');
    setPreco('');
    descricaoRef.current?.focus();
  };

  return (
    <>
      <div className="no-print bg-gray-200 p-2 mb-2 rounded border border-gray-300 flex gap-2 items-center text-sm">
        <input
          type="number"
          min="1"
          placeholder="Qtd"
          value={quantidade}
          onChange={(e) => setQuantidade(e.target.value)}
          className="w-16 p-1 border rounded text-center"
        />
        <input
          ref={descricaoRef}
          type="text"
          placeholder="Descrição do item..."
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && adicionar()}
          className="flex-grow p-1 border rounded"
        />
        <input
          type="number"
          min="0"
          step="0.01"
          placeholder="R$ Unit"
          value={preco}
          onChange={(e) => setPreco(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && adicionar()}
          className="w-24 p-1 border rounded"
        />
        <button
          type="button"
          onClick={adicionar}
          disabled={cheio}
          className="bg-[#D4AF37] text-black text-base hover:bg-yellow-600 px-4 py-1 rounded font-bold transition disabled:opacity-40 disabled:cursor-not-allowed"
        >
          +
        </button>
      </div>

      {cheio && (
        <p className="no-print text-xs text-red-600 mb-2">
          Limite de itens da página atingido.
        </p>
      )}
    </>
  );
}
