export const formataMoeda = (valor) =>
  Number(valor || 0).toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

// Data de hoje no formato yyyy-mm-dd, no fuso local
export const hojeISO = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

// yyyy-mm-dd (data do orçamento) -> dd/mm/aaaa
export const formataData = (iso) => {
  if (!iso) return '—';
  const [ano, mes, dia] = iso.split('-');
  return `${dia}/${mes}/${ano}`;
};

// dd/mm/aaaa às hh:mm
export const formataDataHora = (iso) => {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const gerarId = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

// (XX) XXXX-XXXX ou (XX) XXXXX-XXXX
export function mascaraTelefone(valor) {
  const d = valor.replace(/\D/g, '').slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : '';

  const corte = d.length > 10 ? 7 : 6;
  const meio = d.slice(2, corte);
  const fim = d.slice(corte);
  return `(${d.slice(0, 2)}) ${meio}${fim ? `-${fim}` : ''}`;
}

// CPF: 000.000.000-00 | CNPJ: 00.000.000/0000-00
export function mascaraCpfCnpj(valor) {
  const d = valor.replace(/\D/g, '').slice(0, 14);

  if (d.length <= 11) {
    const a = d.slice(0, 3);
    const b = d.slice(3, 6);
    const c = d.slice(6, 9);
    const e = d.slice(9, 11);
    return a + (b ? `.${b}` : '') + (c ? `.${c}` : '') + (e ? `-${e}` : '');
  }

  const a = d.slice(0, 2);
  const b = d.slice(2, 5);
  const c = d.slice(5, 8);
  const e = d.slice(8, 12);
  const f = d.slice(12, 14);
  return (
    a + (b ? `.${b}` : '') + (c ? `.${c}` : '') + (e ? `/${e}` : '') + (f ? `-${f}` : '')
  );
}
