// Uso: node scripts/dividir.js [limite_de_caracteres]
// Lê fonte/in_128_vigente.txt e gera partes/NNN_*.txt + INDICE.md
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const LIMITE = parseInt(process.argv[2] || '4000', 10);
const raw = fs.readFileSync(path.join(ROOT, 'fonte', 'in_128_vigente.txt'), 'utf8').replace(/\r/g, '');

// Ajustes para leitura em voz alta
function paraFala(s) {
  return s
    .replace(/§§/g, 'parágrafos')
    .replace(/^§\s*/gm, 'Parágrafo ')
    .replace(/§\s*/g, 'parágrafo ')
    .replace(/^Art\.\s*/gm, 'Artigo ')
    .replace(/\bart\.\s*/g, 'art. ')
    .replace(/[ \t]+/g, ' ');
}

const blocos = raw.split(/\n\n+/);
const NIVEIS = ['LIVRO', 'TÍTULO', 'CAPÍTULO', 'SEÇÃO', 'SUBSEÇÃO'];
const ctx = {};
const unidades = []; // {tipo:'cab'|'art'|'txt', texto, nivel, art}
for (const b of blocos) {
  if (b.startsWith('##CENTER##')) {
    const t = b.replace('##CENTER##', '').trim();
    const linhas = t.split('\n').map(s => s.trim()).filter(Boolean);
    const prim = linhas[0].toUpperCase();
    const nivel = NIVEIS.findIndex(n => prim.startsWith(n));
    const titulo = linhas.join(' – ');
    unidades.push({ tipo: 'cab', nivel, texto: linhas.map(l => l.replace(/[.:]$/, '')).join('. ') + '.', titulo });
  } else {
    const m = b.match(/^Art\.\s*(\d+[\-A-Zº°]*)/);
    unidades.push({ tipo: m ? 'art' : 'txt', art: m ? m[1].replace(/[º°]/g, '') : null, texto: b.trim() });
  }
}

// Quebra unidades grandes em pedaços nas quebras de linha
function quebrar(texto) {
  if (texto.length <= LIMITE - 300) return [texto];
  const partes = []; let atual = '';
  for (const l of texto.split('\n')) {
    if (atual && (atual.length + l.length + 1) > LIMITE - 300) { partes.push(atual); atual = ''; }
    if (l.length > LIMITE - 300) { // linha gigante: quebra por frases
      for (const f of l.match(/[^.;]+[.;]?\s*/g)) {
        if (atual && atual.length + f.length > LIMITE - 300) { partes.push(atual); atual = ''; }
        atual += f;
      }
    } else atual += (atual ? '\n' : '') + l;
  }
  if (atual) partes.push(atual);
  return partes;
}

const partes = [];
let cur = null;
const contexto = () => NIVEIS.map((_, i) => ctx[i]).filter(Boolean);
function novaParte() {
  if (cur && cur.tem) partes.push(cur);
  cur = { ctx: contexto().map(c => c.titulo), ctxFala: contexto().map(c => c.texto), corpo: '', arts: [], comecaNoCab: false, tem: false };
}
novaParte();
for (const u of unidades) {
  if (u.tipo === 'cab') {
    if (u.nivel >= 0) { ctx[u.nivel] = u; for (let i = u.nivel + 1; i < NIVEIS.length; i++) delete ctx[i]; }
    // Livro, Título e Capítulo sempre começam parte nova
    if (u.nivel >= 0 && u.nivel <= 2 && cur.tem) novaParte();
    if (!cur.tem) { cur.ctx = contexto().map(c => c.titulo); cur.ctxFala = contexto().map(c => c.texto); cur.comecaNoCab = true; continue; }
    cur.corpo += '\n\n' + u.texto;
    continue;
  }
  for (const pedaco of quebrar(u.texto)) {
    if (cur.tem && cur.corpo.length + pedaco.length + 2 > LIMITE - 300) novaParte();
    cur.corpo += (cur.corpo ? '\n\n' : '') + pedaco; cur.tem = true;
    if (u.art && !cur.arts.includes(u.art)) cur.arts.push(u.art);
  }
}
novaParte();

const outDir = path.join(ROOT, 'partes');
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir);
const pad = n => String(n).padStart(3, '0');
const slug = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 40);
const indice = ['# Índice das partes – IN PRES/INSS nº 128/2022 (texto vigente)', '',
  `Cada parte tem no máximo ~${LIMITE} caracteres. Abra o arquivo, copie tudo e cole no Google AI Studio (Generate speech).`, '',
  '| Parte | Arquivo | Onde está | Artigos | Caracteres |', '|---|---|---|---|---|'];
partes.forEach((p, i) => {
  const n = i + 1;
  const arts = p.arts.length ? (p.arts.length === 1 ? `Art. ${p.arts[0]}` : `Arts. ${p.arts[0]} a ${p.arts[p.arts.length - 1]}`) : '';
  const onde = p.ctx.length ? p.ctx.join(' / ') : 'Preâmbulo';
  const ultimoCtx = p.ctx.length ? p.ctx[p.ctx.length - 1].split(' – ')[0] : 'Preambulo';
  const nome = `${pad(n)}_${slug(ultimoCtx)}${p.arts.length ? '_art' + p.arts[0] : ''}.txt`;
  let corpo = p.corpo.trim();
  let cab = `Parte ${n}.`;
  if (p.ctxFala.length) cab += p.comecaNoCab ? ' ' + p.ctxFala.join(' ') : ' Continuação. ' + p.ctxFala[p.ctxFala.length - 1];
  const texto = paraFala(cab + '\n\n' + corpo) + '\n';
  fs.writeFileSync(path.join(outDir, nome), texto, 'utf8');
  indice.push(`| ${n} | [${nome}](partes/${nome}) | ${onde.replace(/\|/g, '/')} | ${arts} | ${texto.length} |`);
});
fs.writeFileSync(path.join(ROOT, 'INDICE.md'), indice.join('\n') + '\n', 'utf8');
console.log(`${partes.length} partes geradas (limite ${LIMITE}).`);
