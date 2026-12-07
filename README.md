# Orçamento Omarceneiro

Gerador de orçamentos e pedidos da marcenaria, em React + Vite + Tailwind.

## Como rodar

Pré-requisito: Node.js 18 ou superior.

```bash
npm install
npm run dev
```

Abra o endereço que aparecer no terminal (normalmente http://localhost:5173).

Para gerar a versão de produção: `npm run build`.

## Configuração do Firebase (já feita no código; estes passos valem para conferência)

1. No Firebase Console, abra o projeto `orcamento-omarceneiro`.
2. Em **Authentication > Sign-in method**, ative **E-mail/senha**.
3. Em **Authentication > Users**, clique em **Adicionar usuário** e crie o seu login.
4. Em **Firestore Database**, crie o banco (modo de produção).
5. Em **Firestore Database > Regras**, cole o conteúdo de `firestore.rules` e publique.

Sem as regras publicadas, o Firestore recusa todas as leituras e gravações.

## Navegação

Ao entrar, aparece a listagem de orçamentos, com busca por título, cliente ou número. Cada cartão mostra uma miniatura da folha com título, cliente, data e total. Clique em um cartão para abrir, ou use **Novo orçamento**. Na tela de edição, o botão **Orçamentos** volta para a lista.

## Salvamento

- **Arquivo > Salvar** ou **Ctrl+S** grava o orçamento na nuvem.
- Depois do primeiro salvamento, as alterações são gravadas automaticamente, cerca de 1,5 segundo depois de parar de digitar.
- O link da página passa a ter `?id=...`. Abrir esse link carrega o orçamento salvo.
- **Arquivo > Apagar orçamento** remove o documento da nuvem.

## Estrutura

- `src/App.jsx`: monta a página A4 e reúne os componentes.
- `src/hooks/useOrcamento.js`: estado do orçamento e suas ações. É aqui que a integração com o Firebase vai entrar.
- `src/components/`: blocos visuais (cabeçalho, dados, tabela, rodapé etc.).
- `src/utils/formatacao.js`: moeda, máscaras de telefone e CPF/CNPJ, datas e IDs.
- `src/constants.js` e `src/dadosEmpresa.js`: valores fixos (limite de linhas, dados da empresa).
- `public/imagens/`: logo e imagem de fundo.

## Impressão

O botão "IMPRIMIR / PDF" usa a impressão do navegador. Os estilos de impressão ficam em `src/index.css` e escondem os controles de edição.
