# Laboratório Tricentis Tosca

Este repositório é um ponto de partida para aprender **Tricentis Tosca** com prática. Ele explica o modelo da ferramenta, aplica as boas práticas oficiais e entrega uma automação que você consegue ver no navegador.

O Tosca Commander **não está instalado** nesta máquina, e a licença é comercial. Por isso o laboratório reproduz o mesmo desenho do Tosca — Modules, TestCases, ActionModes, Buffers, TestCaseDesign e ExecutionList — sobre uma loja local chamada **Loja Aurora**. Quando você tiver o Commander, o guia em `docs/04-guia-tosca-commander.md` mostra como recriar o fluxo na ferramenta oficial.

## O que é o Tosca, em uma frase

Tosca é uma plataforma de automação **model-based**: você escaneia a aplicação, guarda cada área da tela como Module e monta testes de negócio em cima desses blocos. A lógica do teste fica separada do detalhe técnico do controle. Se o botão muda de identificador, você atualiza o Module; os TestCases continuam.

Leitura recomendada, nesta ordem:

1. [O que é o Tosca](docs/01-o-que-e-tosca.md)
2. [Conceitos fundamentais](docs/02-conceitos-fundamentais.md)
3. [Boas práticas](docs/03-boas-praticas.md)
4. [Como rodar e estudar](docs/05-como-rodar-e-estudar.md)
5. [Benefícios](docs/06-beneficios.md)
6. [Guia do Tosca Commander](docs/04-guia-tosca-commander.md)

## Como ver a automação

Pré-requisitos: Node.js 22.13+ e npm.

```powershell
npm install
npm run install-browser
npm run demo
```

`npm run demo` sobe a Loja Aurora, abre o navegador e executa a lista de fumaça passo a passo. No final, o relatório fica em `reports/execution-report.html`. Com o servidor no ar, ele também abre em http://127.0.0.1:4173/reports/execution-report.html.

Para uma execução rápida, sem acompanhar a tela:

```powershell
npm test
```

Para usar a loja manualmente:

```powershell
npm start
```

- Loja: http://127.0.0.1:4173/#/login
- Laboratório com o workspace: http://127.0.0.1:4173/#/lab
- Contas: `ana@loja.local` ou `bruno@loja.local`, senha `Senha123`

## O que a suíte cobre

A ExecutionList `EL_Smoke_LojaAurora` executa:

| TestCase | O que prova |
| --- | --- |
| `TC_Login_Valido` | Conta válida entra no catálogo e o logout volta ao login |
| `TC_Login_Invalido` | Senha errada mostra a mensagem e não autentica |
| `TC_Compra_Feliz` | Compra ponta a ponta, total, número do pedido e carrinho zerado |
| `TC_Login_DataDriven` | O mesmo Template cobre Ana, Bruno e uma senha inválida |

Cada caso é autocontido: começa na tela de login e termina nela.

## Boas práticas aplicadas

- A loja expõe `data-testid` estável em cada controle automatizado.
- Modules separados por área da tela, com nomes `Área | Seção` e sem controles duplicados.
- TestCases com pastas **Precondition**, **Process** e **Postcondition**.
- Login e logout em Reusable TestStepBlocks.
- Dados de usuário fora do TestCase, com tokens `{XL[...]}`, `{CP[...]}` e `{B[...]}`.
- WaitOn no lugar de pausa fixa.
- Toda jornada termina com verificação de resultado de negócio.
- ExecutionList curta, com relatório de cada TestStep.

O detalhe de cada regra está em [docs/03-boas-praticas.md](docs/03-boas-praticas.md).

## Benefícios desta automação

**O teste fala a língua do negócio.** Quem lê `TC_Compra_Feliz` vê login, inclusão do caderno, conferência do total e confirmação do pedido. O seletor técnico fica no Module.

**A manutenção fica em um lugar só.** Se o botão Entrar mudar, a correção acontece em `Login | Formulário`. Os TestCases e o bloco de login reutilizado continuam válidos.

**A suíte não depende de ordem mágica.** Cada caso prepara o próprio estado e devolve a aplicação ao ponto de partida. Dá para rodar um caso isolado, repetir a lista ou mudar a sequência sem falso positivo.

**A execução vira prova.** WaitOn e Verify confirmam título, quantidade, total e número do pedido. A automação deixa de ser só uma sequência de cliques.

**Os dados não incham a suíte.** Três combinações de login usam o mesmo Template. Incluir uma conta nova é uma linha em TestData.

**O retorno é rápido.** A fumaça cobre autenticação válida, autenticação inválida e compra completa. Em um time real, essa lista rodaria a cada build.

**O produto fica mais testável.** Identificadores estáveis e mensagens previsíveis reduzem falha intermitente. Automação boa começa na aplicação.

**O caminho para o Tosca oficial fica curto.** O laboratório treina o vocabulário e o desenho. Com o Commander, o trabalho passa a ser XScan, workspace e ExecutionList de verdade.

A engine deste repositório é didática. XScan, repositório multiusuário, SAP, API Scan, execução distribuída e Recovery pertencem ao Tosca licenciado. O ganho imediato é ver o modelo funcionando e poder quebrá-lo de propósito para aprender.

Mais contexto em [docs/06-beneficios.md](docs/06-beneficios.md).

## Estrutura

```
app/                      Loja Aurora
workspace/modules/        Modules
workspace/testcases/      TestCases
workspace/reusable/       Blocos reutilizáveis
workspace/testdata/       Instâncias de TestCaseDesign
workspace/executionlists/ Lista de execução
engine/                   Servidor e execução model-based
docs/                     Material de estudo
reports/                  Relatório gerado na execução
```

## Próximo passo sugerido

1. Rode `npm run demo` e acompanhe a compra.
2. Abra `workspace/testcases/TC_Compra_Feliz.json` e relacione cada passo com a tela.
3. Troque o total esperado para um valor errado, rode `npm test` e leia a falha do Verify.
4. Quando tiver o Tosca, siga `docs/04-guia-tosca-commander.md` na Loja Aurora.
