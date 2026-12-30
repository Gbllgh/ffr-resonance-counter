# Contador de Resonances

Mostra quantas Resonances você já usou em **Final Fantasy Resonance** (Steam) e quantas faltam para o achievement _Resonance Rapid Fire_, que pede 400. O jogo não exibe esse número, mas grava no save. O site lê o arquivo e mostra.

![Contador com 163 de 400 Resonances](docs/preview.png)

_A imagem usa um save fictício._

- Lê o save no próprio navegador, sem enviar nem alterar o arquivo.
- Preenche um cristal de 400 facetas conforme o total sobe.
- Mostra também os staggers, que têm um achievement de 1.000.

## Como usar

1. Abra o `index.html` no navegador.
2. Clique em **Abrir save** e cole `%LOCALAPPDATA%\FFRS\Steam` no campo de nome da janela.
3. Entre na pasta com o número da sua conta e escolha um arquivo `GameSaveData`. Se abrir vários, o site mostra o mais recente. O `GameSaveData0.sav` é o autosave.

O número só muda depois de salvar no jogo e abrir o arquivo de novo.

## Estrutura

HTML, CSS e JavaScript puros, sem build e sem dependências para instalar.

| Arquivo             | Função                                                 |
| ------------------- | ------------------------------------------------------ |
| `index.html`        | Estrutura e textos da página                           |
| `css/style.css`     | Aparência; as cores ficam em variáveis no `:root`      |
| `js/save-reader.js` | Descriptografa o save e extrai os dados do jogador     |
| `js/crystal.js`     | Cristal em SVG com 400 facetas, uma por Resonance      |
| `js/app.js`         | Liga tudo à tela: botões, contador e mensagens de erro |
| `tests/`            | Testes do leitor, com saves fictícios                  |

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

- O site lembra só o último save aberto, no `localStorage` daquele navegador.
- Feito para os saves do Steam. PlayStation e Xbox não foram testados.
- Uma atualização do jogo pode mudar o formato do save.

## Créditos

O formato do save foi documentado pela comunidade em [ffr-save-tracker](https://github.com/zabo-dev/ffr-save-tracker) e [ffr-save-editor](https://github.com/jesus-seijas-sp/ffr-save-editor).

Projeto de fã, sem ligação com a Square Enix.
