#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const pasta = dirname(fileURLToPath(import.meta.url));
const erros = [];

const ler = (nome) => JSON.parse(readFileSync(join(pasta, nome), 'utf8'));

const exigir = (condicao, mensagem) => {
  if (!condicao) erros.push(mensagem);
};

const arredondar = (valor) => Math.round(valor * 1e6) / 1e6;

let tarefas;
let tarifas;
try {
  tarefas = ler('tarefas.json');
  tarifas = ler('tarifas.json');
} catch (e) {
  console.error(`ERROR cannot read inputs: ${e.message}`);
  process.exit(1);
}

const parametros = tarefas.parametros ?? {};
for (const chave of [
  'modelo',
  'tokens_prefixo',
  'tokens_saida_por_chamada',
  'tokens_novos_por_chamada',
  'tokens_plano',
  'chamadas_planejamento',
  'chamadas_orquestracao',
  'subagentes',
]) {
  exigir(parametros[chave] !== undefined, `tarefas.json: missing parametros.${chave}`);
}
exigir(Number.isFinite(tarefas.chamadas_por_arquivo), 'tarefas.json: missing chamadas_por_arquivo');
exigir(Array.isArray(tarefas.tarefas) && tarefas.tarefas.length > 0, 'tarefas.json: tarefas must be a non-empty list');
exigir(typeof tarifas.prices_version === 'string', 'tarifas.json: missing prices_version');
const preco = tarifas.modelos?.[parametros.modelo];
exigir(preco !== undefined, `tarifas.json: no prices for model ${parametros.modelo}`);
for (const t of tarefas.tarefas ?? []) {
  exigir(Number.isFinite(t.arquivos) && t.arquivos > 0, `tarefas.json: task ${t.id} needs a positive arquivos`);
}

if (erros.length > 0) {
  for (const e of erros) console.error(`ERROR ${e}`);
  process.exit(1);
}

const M = 1e6;

const sessao = (chamadas, prefixo) => {
  const escrita = (prefixo * preco.cache_write) / M;
  let leitura = 0;
  let entrada = 0;
  let saida = 0;
  for (let i = 0; i < chamadas; i += 1) {
    const contexto = prefixo + i * parametros.tokens_novos_por_chamada;
    leitura += (contexto * preco.cache_read) / M;
    entrada += (parametros.tokens_novos_por_chamada * preco.input) / M;
    saida += (parametros.tokens_saida_por_chamada * preco.output) / M;
  }
  return escrita + leitura + entrada + saida;
};

const braco = {
  agente_unico: (chamadas) => sessao(chamadas, parametros.tokens_prefixo),
  plano_para_executor_frio: (chamadas) =>
    sessao(parametros.chamadas_planejamento, parametros.tokens_prefixo) +
    sessao(chamadas, parametros.tokens_plano),
  tres_subagentes: (chamadas) => {
    const parte = Math.ceil(chamadas / parametros.subagentes);
    let total = sessao(parametros.chamadas_orquestracao, parametros.tokens_prefixo);
    for (let s = 0; s < parametros.subagentes; s += 1) total += sessao(parte, parametros.tokens_prefixo);
    return total;
  },
};

const porTarefa = tarefas.tarefas.map((t) => {
  const chamadas = t.arquivos * tarefas.chamadas_por_arquivo;
  const custos = {};
  for (const [nome, fn] of Object.entries(braco)) custos[nome] = arredondar(fn(chamadas));
  return { id: t.id, arquivos: t.arquivos, chamadas, custo_usd: custos };
});

const total = {};
for (const nome of Object.keys(braco)) {
  total[nome] = arredondar(porTarefa.reduce((soma, t) => soma + t.custo_usd[nome], 0));
}
const razao = {};
for (const nome of Object.keys(braco)) razao[nome] = arredondar(total[nome] / total.agente_unico);

const saida = {
  natureza: 'cost MODEL from declared assumptions, not a measurement',
  prices_version: tarifas.prices_version,
  modelo: parametros.modelo,
  tarefas: porTarefa,
  total_usd: total,
  razao_ao_agente_unico: razao,
};

writeFileSync(join(pasta, 'saida.json'), `${JSON.stringify(saida, null, 2)}\n`, 'utf8');
console.log('Cost MODEL with assumed token counts — not a measurement; it diverges from the measured ledger (cold executor measured ≈2.5x).');
for (const nome of Object.keys(braco)) {
  console.log(`${nome}: US$ ${total[nome].toFixed(4)} (${razao[nome].toFixed(2)}x)`);
}
console.log('OK');
