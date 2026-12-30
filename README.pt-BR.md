# Contador de Resonances

[English](README.md) | **Português** | [Español](README.es.md)

**[Abrir o site](https://gbllgh.github.io/ffr-resonance-counter/)**

Mostra quantas Resonances você já usou em **Final Fantasy Resonance** (Steam) e quantas faltam para o achievement _Resonance Rapid Fire_, que pede 400. O jogo não exibe esse número, mas grava no save. O site lê o arquivo e mostra.

| 362 de 400                                                      | 397 de 400                                                | 400 de 400                                                                      |
| --------------------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------- |
| ![Contador em 362, com o topo do cristal vazio](img/pt/362.png) | ![Contador em 397, faltando 3 Resonances](img/pt/397.png) | ![Contador em 400, com o cristal cheio e a conquista alcançada](img/pt/400.png) |

_Os três momentos vêm de saves reais, até a conquista ser liberada._

- Lê o save no próprio navegador, sem enviar nem alterar o arquivo.
- Preenche um cristal de 400 facetas conforme o total sobe.
- Mostra também os staggers, que têm um achievement de 1.000.
- Disponível em português, inglês e espanhol. O idioma inicial segue o do navegador, e os botões PT/EN/ES trocam.

## Como usar

1. Abra [o site](https://gbllgh.github.io/ffr-resonance-counter/). Para usar sem internet, baixe o projeto e abra o `index.html`.
2. No explorador de arquivos, cole `%LOCALAPPDATA%\FFRS\Steam` e entre na pasta com o número da sua conta.
3. Arraste um arquivo `GameSaveData` para a página, ou clique em **Abrir save**. É um arquivo por vez. O `GameSaveData0.sav` é o autosave.

O número só muda depois de salvar no jogo e abrir o arquivo de novo.

## Estrutura

HTML, CSS e JavaScript puros, sem build e sem dependências para instalar.

| Arquivo             | Função                                                  |
| ------------------- | ------------------------------------------------------- |
| `index.html`        | Estrutura da página                                     |
| `css/style.css`     | Aparência; as cores ficam em variáveis no `:root`       |
| `css/vt323.woff2`   | Fonte VT323, guardada no projeto, com a licença ao lado |
| `js/save-reader.js` | Descriptografa o save e extrai os dados do jogador      |
| `js/crystal.js`     | Cristal em SVG com 400 facetas, uma por Resonance       |
| `js/i18n.js`        | Textos do site em português, inglês e espanhol          |
| `js/app.js`         | Liga tudo à tela: botões, contador e mensagens de erro  |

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

## Privacidade

- O save é lido no navegador de quem usa e não é enviado a ninguém.
- O navegador guarda só o nome do arquivo, o total, os staggers, o tempo de jogo, a data do último save aberto e o idioma escolhido. Não há cookies.
- O site não carrega nada de fora. Uma regra no `index.html` (Content Security Policy) bloqueia envios de dados pelo código da página.
- Não publique seu arquivo `.sav`.

## Limites

- O site lembra só o último save aberto, no `localStorage` daquele navegador.
- Feito para os saves do Steam. PlayStation e Xbox não foram testados.
- Uma atualização do jogo pode mudar o formato do save.

## Créditos

Este site só foi possível graças aos projetos [ffr-save-tracker](https://github.com/zabo-dev/ffr-save-tracker) e [ffr-save-editor](https://github.com/jesus-seijas-sp/ffr-save-editor), que mostram como ler o save do jogo. A ideia foi inspirada no [Tablet Shard Finder](https://heydavee.github.io/ffr-shard-finder/).

Projeto de fã, sem ligação com a Square Enix.
