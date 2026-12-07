import { CHARS_POR_LINHA } from '../constants';

export function calcularLinhasItem(descricao = '') {
  if (!descricao || !descricao.trim()) return 1;

  return descricao.split('\n').reduce((total, paragrafo) => {
    return total + Math.max(1, Math.ceil(paragrafo.length / CHARS_POR_LINHA));
  }, 0);
}

export function calcularLinhasUsadas(itens) {
  return itens.reduce((total, item) => total + calcularLinhasItem(item.descricao), 0);
}
