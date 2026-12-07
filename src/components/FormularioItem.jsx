import { useRef, useState } from 'react';
import { MAX_LINHAS } from '../constants';
import { calcularLinhasItem } from '../utils/linhas';

export default function FormularioItem({ onAdicionar, linhasRestantes }) {
  const [quantidade, setQuantidade] = useState('1');
  const [descricao, setDescricao] = useState('');
  const [preco, setPreco] = useState('');
  const descricaoRef = useRef(null);
  const linhasItem = calcularLinhasItem(descricao);
  const cabeNaFolha = linhasItem <= linhasRestantes;

  const adicionar = () => {
    if (!cabeNaFolha) return;

    // Sem descrição e sem preço vira uma linha em branco (espaçamento na folha)
    const vazio = !descricao.trim() && !preco;

    const adicionado = onAdicionar({
      quantidade: vazio ? null : parseInt(quantidade, 10) || 1,
      descricao: descricao.trim(),
      preco: parseFloat(preco) || 0,
    });
    if (adicionado === false) return;

    setQuantidade('1');
    setDescricao('');
    setPreco('');
    descricaoRef.current?.focus();
  };

  return (
    <>
      <div className="no-print bg-gray-200 p-2 mb-1 rounded border border-gray-300 flex gap-2 items-center text-sm">
        <input
          type="number"
          min="1"
          placeholder="Qtd"
          value={quantidade}
          onChange={(e) => setQuantidade(e.target.value)}
          className="w-16 p-1 border rounded text-center"
        />
        <textarea
          ref={descricaoRef}
          rows="2"
          placeholder="Descrição do item..."
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
          className="flex-grow min-w-0 p-1 border rounded resize-y"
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
          disabled={!cabeNaFolha}
          className="bg-[#D4AF37] text-black text-base hover:bg-yellow-600 px-4 py-1 rounded font-bold transition disabled:opacity-40 disabled:cursor-not-allowed"
        >
          +
        </button>
      </div>

      <p className="no-print text-xs text-gray-700 mb-2">
        Este item ocupará {linhasItem} linha(s). Linhas restantes na folha: {linhasRestantes} de {MAX_LINHAS}.
        {!cabeNaFolha && (
          <span className="text-red-600"> O item não cabe no espaço restante.</span>
        )}
        {linhasRestantes === 0 && cabeNaFolha && (
          <span className="text-red-600"> A folha está preenchida.</span>
        )}
      </p>
    </>
  );
}
