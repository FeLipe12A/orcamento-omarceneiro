# Orçamento Omarceneiro

Sistema web para a marcenaria Omarceneiro gerar e gerenciar orçamentos e pedidos. Cada orçamento tem uma folha A4 com o layout da marca, cabeçalho, dados do cliente, tabela de itens com total automático e condições de pagamento, pronta para impressão ou salvamento em PDF.

Os orçamentos são salvos na nuvem (Firebase Firestore) com login próprio, e a listagem mostra miniaturas com título, cliente, data e total. É possível trabalhar em vários orçamentos ao mesmo tempo, em abas, com salvamento automático. Também é possível importar orçamentos antigos exportados em PDF.

Desenvolvido com React, Vite e Tailwind CSS.

## Navegação

Na parte de cima da tela há a barra de abas. O botão **Orçamentos** abre a listagem, com busca por título, cliente ou número. Cada cartão mostra uma miniatura da folha com título, cliente, data e total. Clique em um cartão para abrir o orçamento numa nova aba, ou use **Novo orçamento** / **+** para criar um. Você pode ter vários orçamentos abertos ao mesmo tempo. As abas abertas são mantidas ao recarregar a página.

## Importar PDF

Na listagem, **Importar PDF** lê um orçamento exportado em PDF antigo (somente PDFs com texto selecionável). O orçamento abre numa nova aba, já preenchido e ainda não salvo, com um aviso listando o que deve ser conferido. Revise e salve. O título não existe no PDF, então é preciso preenchê-lo.

## Salvamento

- **Arquivo > Salvar** ou **Ctrl+S** grava o orçamento na nuvem.
- Depois do primeiro salvamento, as alterações são gravadas automaticamente, cerca de 1,5 segundo depois de parar de digitar.
- O link da página passa a ter `?id=...`. Abrir esse link carrega o orçamento salvo.
- **Arquivo > Apagar orçamento** remove o documento da nuvem.

## Estrutura

- `src/App.jsx`: monta a página A4 e reúne os componentes.
- `src/hooks/useOrcamento.js`: estado de um orçamento e suas ações.
- `src/hooks/useAbas.js`: abas abertas, tela atual (lista ou editor) e persistência da sessão.
- `src/services/importarPdf.js`: lê PDFs de orçamento e converte para o formato do sistema.
- `src/services/orcamentosService.js`: salvar, listar, abrir e apagar no Firestore.
- `src/components/`: blocos visuais (cabeçalho, dados, tabela, rodapé etc.).
- `src/utils/formatacao.js`: moeda, máscaras de telefone e CPF/CNPJ, datas e IDs.
- `src/constants.js` e `src/dadosEmpresa.js`: valores fixos (limite de linhas, dados da empresa).
- `public/imagens/`: logo e imagem de fundo.

## Impressão

O botão "IMPRIMIR / PDF" usa a impressão do navegador. Os estilos de impressão ficam em `src/index.css` e escondem os controles de edição.
