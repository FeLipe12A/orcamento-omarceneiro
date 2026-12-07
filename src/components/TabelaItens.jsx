import { useState } from 'react';
import { MAX_LINHAS } from '../constants';
import { formataMoeda } from '../utils/formatacao';
import { itemEstaVazio } from '../hooks/useOrcamento';

export default function TabelaItens({ itens, total, onAtualizar, onRemover }) {
  const [editandoId, setEditandoId] = useState(null);
  const [rascunho, setRascunho] = useState(null);

  const iniciarEdicao = (item) => {
    setEditandoId(item.id);
    setRascunho({
      quantidade: item.quantidade ?? '',
      descricao: item.descricao,
      preco: item.preco || '',
    });
  };

  const cancelar = () => {
    setEditandoId(null);
    setRascunho(null);
  };

  const salvar = () => {
    const vazio = !rascunho.descricao.trim() && !rascunho.preco;

    onAtualizar(editandoId, {
      quantidade: vazio ? null : parseInt(rascunho.quantidade, 10) || 1,
      descricao: rascunho.descricao.trim(),
      preco: parseFloat(rascunho.preco) || 0,
    });
    cancelar();
  };

  const linhasVazias = Math.max(0, MAX_LINHAS - itens.length);

  return (
    <table className="w-full table-grid border-collapse">
      <thead>
        <tr>
          <th className="w-16">
            QUANT<br />IDADE
          </th>
          <th>DESCRIÇÃO</th>
          <th className="w-24">
            VALOR<br />UNIT.
          </th>
          <th className="w-24 font-bold">TOTAL</th>
          <th className="w-8 no-print bg-transparent border-0"></th>
        </tr>
      </thead>

      <tbody className="bg-[#e6e6e1]">
        {itens.map((item) => {
          if (item.id === editandoId) {
            return (
              <tr key={item.id} className="hover:bg-gray-50">
                <td className="text-center">
                  <input
                    type="number"
                    min="0"
                    value={rascunho.quantidade}
                    onChange={(e) => setRascunho({ ...rascunho, quantidade: e.target.value })}
                    className="edit-input w-full text-center p-1"
                  />
                </td>
                <td>
                  <input
                    type="text"
                    value={rascunho.descricao}
                    onChange={(e) => setRascunho({ ...rascunho, descricao: e.target.value })}
                    className="edit-input w-full p-1"
                  />
                </td>
                <td className="text-center">
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={rascunho.preco}
                    onChange={(e) => setRascunho({ ...rascunho, preco: e.target.value })}
                    className="edit-input w-full text-center p-1"
                  />
                </td>
                <td></td>
                <td className="no-print text-center action-buttons">
                  <button
                    type="button"
                    onClick={salvar}
                    title="Salvar"
                    className="text-green-600 font-bold px-1 hover:text-green-800"
                  >
                    ✓
                  </button>
                  <button
                    type="button"
                    onClick={cancelar}
                    title="Cancelar"
                    className="text-red-600 font-bold px-1 hover:text-red-800"
                  >
                    ✕
                  </button>
                </td>
              </tr>
            );
          }

          const vazio = itemEstaVazio(item);
          const subtotal = (item.quantidade || 1) * item.preco;

          return (
            <tr key={item.id} className="hover:bg-gray-50">
              <td className="text-center border-r">{vazio ? '' : item.quantidade}</td>
              <td className="border-r truncate">{item.descricao}</td>
              <td className="text-center border-r">{vazio ? '' : formataMoeda(item.preco)}</td>
              <td className="text-center">{vazio ? '' : formataMoeda(subtotal)}</td>
              <td className="no-print text-center action-buttons">
                <button
                  type="button"
                  onClick={() => iniciarEdicao(item)}
                  title="Editar"
                  className="text-blue-600 font-bold px-1 hover:text-blue-800"
                >
                  ✎
                </button>
                <button
                  type="button"
                  onClick={() => onRemover(item.id)}
                  title="Excluir"
                  className="text-red-600 font-bold px-1 hover:text-red-800"
                >
                  ✕
                </button>
              </td>
            </tr>
          );
        })}

        {Array.from({ length: linhasVazias }).map((_, i) => (
          <tr key={`vazia-${i}`}>
            <td></td>
            <td></td>
            <td></td>
            <td></td>
            <td className="no-print"></td>
          </tr>
        ))}
      </tbody>

      <tfoot>
        <tr>
          <td colSpan={3} className="text-right border-0 pt-2 pr-2 font-bold text-sm"></td>
          <td className="font-bold text-center">{formataMoeda(total)}</td>
        </tr>
      </tfoot>
    </table>
  );
}
