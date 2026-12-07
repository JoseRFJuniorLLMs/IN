// Cole no console do navegador com https://portalin.inss.gov.br/in aberto e carregado.
// Remove a redação antiga (texto tachado, <del>) e as notas "(alterado/revogado/incluído pela ...)",
// e baixa o texto vigente como in_128_vigente.txt.
(() => {
  const src = document.querySelector('.col-8.offset-4') || document.querySelector('app-root');
  const c = src.cloneNode(true);
  const ANN = /^\s*\((alterad[oa]s?|revogad[oa]s?|sem efeito)[^)]*\)/i;
  c.querySelectorAll('del').forEach(d => {
    const n = d.nextSibling;
    if (n && n.nodeType === 3) n.textContent = n.textContent.replace(ANN, '');
    const nx = d.nextSibling;
    if (nx && nx.nodeName === 'BR' && (!d.previousSibling || d.previousSibling.nodeName === 'BR')) nx.remove();
    d.remove();
  });
  c.querySelectorAll('br').forEach(b => b.replaceWith('\n'));
  c.querySelectorAll('table').forEach(t => {
    const lines = [...t.querySelectorAll('tr')]
      .map(tr => [...tr.children].map(td => td.textContent.replace(/\s+/g, ' ').trim()).filter(x => x).join('; '))
      .filter(x => x);
    const p = document.createElement('p');
    p.textContent = '\n' + lines.map(l => l + '.').join('\n') + '\n';
    t.replaceWith(p);
  });
  c.querySelectorAll('script,style,button,input,.position-fixed').forEach(e => e.remove());
  const blocks = [...c.querySelectorAll('p,h1,h2,h3,h4,li')].filter(e => !e.querySelector('p'));
  let out = blocks.map(b => {
    const center = b.classList.contains('center');
    const t = b.textContent.replace(/[ \t ]+/g, ' ').split('\n').map(s => s.trim()).filter(s => s).join('\n');
    return (center ? '##CENTER## ' : '') + t;
  }).filter(s => s.replace('##CENTER##', '').trim()).join('\n\n');
  out = out.replace(/\s*\((inclu[íi]d[oa]s?|alterad[oa]s?|acrescid[oa]s?|renumerad[oa]s?)\s+pel[oa]s?[^)]*\)/gi, '');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([out], { type: 'text/plain;charset=utf-8' }));
  a.download = 'in_128_vigente.txt';
  a.click();
})();
