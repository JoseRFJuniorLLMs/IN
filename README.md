# IN PRES/INSS nº 128/2022 em partes para áudio

Texto da Instrução Normativa PRES/INSS nº 128, de 28 de março de 2022, tirado do
[Portal IN do INSS](https://portalin.inss.gov.br/in), versão "Atualizada em 12/08/2026 -
Instrução Normativa nº 212, de 6 de Agosto de 2026", dividido em partes para gerar MP3 no
[Google AI Studio – Generate speech](https://aistudio.google.com/generate-speech).

## O que foi feito com o texto

- **Ficou só a redação vigente.** Tudo que o portal mostra tachado (redação antiga de
  artigos alterados e dispositivos revogados ou tornados sem efeito) foi removido.
- As notas "(incluído pela...)", "(alterado pela...)" e "(revogado pela...)" foram tiradas,
  para o áudio não ficar repetindo isso.
- Para a leitura em voz alta, "Art." virou "Artigo" e "§" virou "Parágrafo".
- Tabelas viraram linhas de texto, com as células separadas por ponto e vírgula.
- Os Anexos (modelos de formulário) não entraram.

## Como usar (manual, sem chave de API)

1. Abra o [INDICE.md](INDICE.md) e veja qual parte quer ouvir.
2. Abra o arquivo em `partes/`, copie todo o texto e cole no AI Studio (Generate speech).
3. Gere o áudio e baixe. Sugestão de nome: o mesmo do arquivo, por exemplo `002_Secao_I_art2.mp3`.

Cada parte tem até uns 4.000 caracteres (cerca de 4 a 5 minutos de áudio) e começa dizendo
o número da parte e onde ela fica (Livro, Título, Capítulo, Seção). Livro, Título e
Capítulo sempre começam uma parte nova, e os artigos não são cortados no meio, a não ser
os muito longos.

Instrução de estilo sugerida no AI Studio: *"Leia em português do Brasil, com voz clara e
ritmo calmo, como uma aula para concurso."*

## Arquivos

- `fonte/in_128_vigente.txt`: texto vigente completo, já limpo.
- `partes/`: as partes numeradas.
- `INDICE.md`: lista das partes, com Livro/Título/Capítulo/Seção e artigos de cada uma.
- `scripts/extrair_no_navegador.js`: para atualizar o texto quando a IN mudar (cole no
  console do navegador com o portal aberto; ele baixa um novo `in_128_vigente.txt`).
- `scripts/dividir.js`: refaz as partes a partir de `fonte/`. Uso: `node scripts/dividir.js`
  (ou `node scripts/dividir.js 3000` para partes menores).
