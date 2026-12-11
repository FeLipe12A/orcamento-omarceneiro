import * as pdfjsLib from 'pdfjs-dist';
import urlWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { MAX_LINHAS, TIPOS } from '../constants';
import { calcularLinhasUsadas } from '../utils/linhas';
import { formataMoeda, gerarId, hojeISO } from '../utils/formatacao';

pdfjsLib.GlobalWorkerOptions.workerSrc = urlWorker;

const RE_DINHEIRO = /^\d{1,3}(\.\d{3})*,\d{2}$/;
const RE_QUANTIDADE = /^\d+$/;

// Cabeçalho de duas linhas da tabela ("QUANT" / "IDADE", "VALOR" / "UNIT.")
const PALAVRAS_CABECALHO = new Set(['QUANT', 'IDADE', 'DESCRIÇÃO', 'VALOR', 'UNIT.', 'TOTAL']);

const ROTULOS = [
  'Número:',
  'Data:',
  'Cliente:',
  'CPF / CNPJ:',
  'Endereço:',
  'Telefone:',
  'E-mail:',
  'Condições de pagamento:',
  'Válido por:',
];

const normaliza = (s) => s.normalize('NFC');

// ---------- 1. Ler o texto com a posição de cada pedaço ----------

async function lerTokens(arquivo) {
  const dados = new Uint8Array(await arquivo.arrayBuffer());
  const pdf = await pdfjsLib.getDocument({ data: dados }).promise;
  const pagina = await pdf.getPage(1);
  const conteudo = await pagina.getTextContent();

  return conteudo.items
    .filter((i) => i.str && i.str.trim())
    .map((i) => ({
      texto: normaliza(i.str.trim()),
      x: i.transform[4],
      y: i.transform[5],
      x2: i.transform[4] + i.width,
    }));
}

// Une pedaços colados da mesma palavra (o PDF às vezes separa uma palavra em vários itens)
function juntarFragmentos(tokens) {
  const saida = [];
  for (const t of tokens) {
    const ultimo = saida[saida.length - 1];
    if (ultimo && t.x - ultimo.x2 < 1.5) {
      ultimo.texto += t.texto;
      ultimo.x2 = t.x2;
    } else {
      saida.push({ ...t });
    }
  }
  return saida;
}

// Agrupa os pedaços em linhas pela coordenada y (de cima para baixo)
function montarLinhas(tokens) {
  const ordenados = [...tokens].sort((a, b) => b.y - a.y || a.x - b.x);
  const grupos = [];

  for (const t of ordenados) {
    const atual = grupos[grupos.length - 1];
    if (atual && Math.abs(atual.y - t.y) < 3) {
      atual.tokens.push(t);
    } else {
      grupos.push({ y: t.y, tokens: [t] });
    }
  }

  return grupos.map((g) => ({
    y: g.y,
    tokens: juntarFragmentos(g.tokens.sort((a, b) => a.x - b.x)),
  }));
}

const textoDe = (tokens) => tokens.map((t) => t.texto).join(' ');

// ---------- 2. Interpretar o layout ----------

// Encontra rótulos como "Cliente:" dentro de uma linha, mesmo que estejam divididos
function encontrarRotulos(tokens) {
  const achados = [];
  let i = 0;

  while (i < tokens.length) {
    let casou = null;

    for (const rotulo of ROTULOS) {
      for (let j = i; j < Math.min(i + 5, tokens.length); j++) {
        if (textoDe(tokens.slice(i, j + 1)) === rotulo) {
          casou = { rotulo, inicio: i, fim: j };
          break;
        }
      }
      if (casou) break;
    }

    if (casou) {
      achados.push(casou);
      i = casou.fim + 1;
    } else {
      i++;
    }
  }

  return achados;
}

// Valor de cada campo = texto entre o seu rótulo e o próximo rótulo (ou o fim da linha)
function extrairCampos(linhas) {
  const campos = {};

  for (const linha of linhas) {
    const rotulos = encontrarRotulos(linha.tokens);
    rotulos.forEach((r, idx) => {
      const proximo = rotulos[idx + 1];
      const fim = proximo ? proximo.inicio : linha.tokens.length;
      campos[r.rotulo] = textoDe(linha.tokens.slice(r.fim + 1, fim)).trim();
    });
  }

  return campos;
}

// O quadrado marcado aparece como um "X" logo antes do rótulo
function extrairTipo(linhas) {
  for (const linha of linhas) {
    const t = linha.tokens;
    const idxOrc = t.findIndex((x) => x.texto === 'ORÇAMENTO');
    const idxPed = t.findIndex((x) => x.texto === 'PEDIDO');
    if (idxOrc === -1 && idxPed === -1) continue;

    const marcado = (idx) => idx > 0 && t[idx - 1].texto === 'X';
    if (marcado(idxOrc)) return TIPOS.ORCAMENTO;
    if (marcado(idxPed)) return TIPOS.PEDIDO;
    return null;
  }
  return null;
}

const parseDinheiro = (s) => parseFloat(s.replace(/\./g, '').replace(',', '.'));

// dd/mm/aaaa -> aaaa-mm-dd
function parseData(s) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s || '');
  return m ? `${m[3]}-${m[2]}-${m[1]}` : '';
}

// Lê a tabela de itens: linhas com quantidade, descrição, valor unitário e total
function extrairItens(linhas) {
  const avisos = [];
  const itens = [];
  let totalImpresso = null;

  const inicio = linhas.findIndex((l) => l.tokens.some((t) => t.texto === 'DESCRIÇÃO'));
  if (inicio === -1) {
    return { itens, totalImpresso, avisos: ['Tabela de itens não encontrada.'] };
  }

  for (let k = inicio + 1; k < linhas.length; k++) {
    const t = linhas[k].tokens;
    if (t.length === 0) continue;

    // Fim da tabela: a linha de condições de pagamento
    if (encontrarRotulos(t).some((r) => r.rotulo === 'Condições de pagamento:')) break;

    if (t.every((x) => PALAVRAS_CABECALHO.has(x.texto))) continue;

    const dinheiro = t
      .map((x, i) => ({ x, i }))
      .filter(({ x }) => RE_DINHEIRO.test(x.texto));
    const temQuantidade = RE_QUANTIDADE.test(t[0].texto);
    const texto = textoDe(t);

    // Linha só com o total geral (valor isolado à direita)
    if (dinheiro.length === 1 && !temQuantidade) {
      totalImpresso = parseDinheiro(dinheiro[0].x.texto);
      continue;
    }

    // Item completo: quantidade, descrição, valor unitário e total
    if (temQuantidade && dinheiro.length >= 2) {
      const unitario = dinheiro[dinheiro.length - 2];
      const total = dinheiro[dinheiro.length - 1];
      const quantidade = parseInt(t[0].texto, 10);
      const preco = parseDinheiro(unitario.x.texto);
      const descricao = textoDe(t.slice(1, unitario.i));

      if (Math.abs(quantidade * preco - parseDinheiro(total.x.texto)) > 0.005) {
        avisos.push(`Total da linha "${descricao}" não confere com quantidade × valor.`);
      }

      itens.push({ quantidade, descricao, preco });
      continue;
    }

    // Descrição que quebrou em outra linha: anexa ao item anterior
    if (!temQuantidade && dinheiro.length === 0 && itens.length > 0) {
      const anterior = itens[itens.length - 1];
      anterior.descricao = `${anterior.descricao} ${texto}`.trim();
      continue;
    }

    avisos.push(`Linha não reconhecida: "${texto}"`);
  }

  return { itens, totalImpresso, avisos };
}

// ---------- 3. Função principal ----------

// Lê um PDF de orçamento e devolve os dados no formato do sistema, mais os avisos de revisão
export async function importarOrcamentoPdf(arquivo) {
  const tokens = await lerTokens(arquivo);
  if (tokens.length === 0) {
    throw new Error(
      'Este PDF não tem texto selecionável (pode ser uma digitalização). Não é possível importá-lo.'
    );
  }

  const linhas = montarLinhas(tokens);
  const campos = extrairCampos(linhas);
  const tipo = extrairTipo(linhas);
  const { itens, totalImpresso, avisos } = extrairItens(linhas);

  if (itens.length === 0) {
    throw new Error('Nenhum item encontrado no PDF. Confira se é um orçamento gerado pelo sistema.');
  }

  const soma = itens.reduce((s, i) => s + i.quantidade * i.preco, 0);
  if (totalImpresso !== null && Math.abs(soma - totalImpresso) > 0.005) {
    avisos.push(
      `A soma dos itens (R$ ${formataMoeda(soma)}) é diferente do total do PDF (R$ ${formataMoeda(totalImpresso)}).`
    );
  }
  if (!tipo) {
    avisos.push('Não foi possível identificar se é orçamento ou pedido. Confira o tipo.');
  }

  // A folha comporta MAX_LINHAS linhas de texto; descrições longas ocupam mais de uma
  const linhasUsadas = calcularLinhasUsadas(itens);
  if (linhasUsadas > MAX_LINHAS) {
    avisos.push(
      `Os itens ocupam ${linhasUsadas} linhas, mas a folha comporta ${MAX_LINHAS}. Encurte algumas descrições antes de imprimir.`
    );
  }

  const data = parseData(campos['Data:']);
  if (!data) avisos.push('Data não encontrada no PDF. Foi usada a data de hoje.');

  const dados = {
    titulo: '',
    tipo: tipo ?? TIPOS.ORCAMENTO,
    numero: campos['Número:'] || '',
    data: data || hojeISO(),
    cliente: {
      nome: campos['Cliente:'] || '',
      cpfCnpj: campos['CPF / CNPJ:'] || '',
      endereco: campos['Endereço:'] || '',
      telefone: campos['Telefone:'] || '',
      email: campos['E-mail:'] || '',
    },
    condicoesPagamento: campos['Condições de pagamento:'] || 'À definir.',
    validade: campos['Válido por:'] || '15 dias',
    itens: itens.map((i) => ({ id: gerarId(), ...i })),
  };

  return { dados, avisos };
}
