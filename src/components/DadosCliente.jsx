import Campo from './Campo';
import { mascaraCpfCnpj, mascaraTelefone } from '../utils/formatacao';

export default function DadosCliente({ cliente, onChange }) {
  const atualizar = (campo) => (e) => onChange({ [campo]: e.target.value });

  return (
    <div className="space-y-3 mb-6">
      <Campo
        label="Cliente:"
        labelClass="w-16"
        value={cliente.nome}
        onChange={atualizar('nome')}
      />

      <Campo
        label="CPF / CNPJ:"
        labelClass="w-24"
        value={cliente.cpfCnpj}
        onChange={(e) => onChange({ cpfCnpj: mascaraCpfCnpj(e.target.value) })}
      />

      <Campo
        label="Endereço:"
        labelClass="w-20"
        value={cliente.endereco}
        onChange={atualizar('endereco')}
      />

      <div className="flex gap-4">
        <div className="w-1/2 flex items-end gap-2">
          <span className="text-sm w-16 shrink-0">Telefone:</span>
          <input
            type="text"
            className="input-line w-64"
            value={cliente.telefone}
            onChange={(e) => onChange({ telefone: mascaraTelefone(e.target.value) })}
          />
        </div>

        <Campo
          label="E-mail:"
          labelClass="w-14"
          className="w-1/2"
          value={cliente.email}
          onChange={atualizar('email')}
        />
      </div>
    </div>
  );
}
