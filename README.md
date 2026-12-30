# Contador de Resonances

Mostra quantas Resonances você já usou em **Final Fantasy Resonance** (Steam) e quantas faltam para o achievement _Resonance Rapid Fire_, que pede 400. O jogo não exibe esse número, mas grava no save. O site lê o arquivo e mostra.

![Contador com 163 de 400 Resonances e o ritmo entre dois saves](docs/preview.png)

_A imagem usa saves fictícios._

- Lê o save no próprio navegador, sem enviar nem alterar o arquivo.
- Calcula as Resonances por hora e o tempo de jogo que falta, a partir de dois ou mais saves.
- Mostra também os staggers, que têm um achievement de 1.000.

## Como usar

1. Abra o `index.html` no navegador.
2. Clique em **Abrir save** e cole `%LOCALAPPDATA%\FFRS\Steam` no campo de nome da janela.
3. Entre na pasta com o número da sua conta e escolha um ou mais arquivos `GameSaveData`. O `GameSaveData0.sav` é o autosave.

O número só muda depois de salvar no jogo e abrir o arquivo de novo.

## Estrutura

HTML, CSS e JavaScript puros, sem build e sem dependências para instalar.

| Arquivo             | Função                                                  |
| ------------------- | ------------------------------------------------------- |
| `index.html`        | Estrutura e textos da página                            |
| `css/style.css`     | Aparência; as cores ficam em variáveis no `:root`       |
| `js/save-reader.js` | Descriptografa o save e extrai os dados do jogador      |
| `js/stats.js`       | Cálculos sobre o histórico: save atual, ritmo, junção   |
| `js/crystal.js`     | Cristal de 400 facetas em SVG                           |
| `js/app.js`         | Liga tudo à tela: botões, histórico e mensagens de erro |
| `tests/`            | Testes do leitor e dos cálculos, com saves fictícios    |

## Como o save é lido

O `.sav` tem um cabeçalho de 32 bytes, seguido de um save da Unreal Engine 5 (GVAS) criptografado com AES-256-ECB.

| Bytes        | Conteúdo                       |
| ------------ | ------------------------------ |
| 0 a 3        | Assinatura `SVHD`              |
| 4 a 7        | Versão do contêiner            |
| 8 a 27       | SHA-1 dos dados criptografados |
| 28 a 31      | Zeros                          |
| 32 em diante | Dados criptografados           |

1. O leitor confere a assinatura, o tamanho e o SHA-1.
2. Descriptografa com a Web Crypto. Como ela só oferece CBC, o código desfaz o XOR entre os blocos para chegar ao resultado do ECB.
3. Pula as propriedades pelo tamanho declarado até achar o bloco `Player`.
4. Lê os campos abaixo.

| Campo             | Significado                |
| ----------------- | -------------------------- |
| `finishblowCount` | Resonances usadas          |
| `breakCount`      | Staggers                   |
| `PlayTime`        | Tempo de jogo, em segundos |
| `SavedDateTime`   | Data e hora do save        |

O `finishblowCount` foi conferido no jogo em dezembro de 2026: subiu 1 a cada Resonance salva, de 375 até 400, quando a conquista foi liberada.

## Testes

Precisa do Node.js 20 ou mais novo.

```sh
npm test
```

## Limites

- O histórico fica no `localStorage`, só naquele navegador. O total vem sempre do save.
- O ritmo supõe que todos os saves são da mesma campanha. Remova os outros no botão ×.
- Feito para os saves do Steam. PlayStation e Xbox não foram testados.
- Uma atualização do jogo pode mudar o formato do save.

## Créditos

O formato do save foi documentado pela comunidade em [ffr-save-tracker](https://github.com/zabo-dev/ffr-save-tracker) e [ffr-save-editor](https://github.com/jesus-seijas-sp/ffr-save-editor).

Projeto de fã, sem ligação com a Square Enix.
