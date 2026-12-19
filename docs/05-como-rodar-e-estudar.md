# Como rodar e estudar

## Pré-requisitos

- Node.js 22.13 ou superior
- npm
- Google Chrome ou o Chromium do Playwright

## Primeira execução

No PowerShell, dentro de `c:\PROJETOS\tricentis-tosca`:

```powershell
npm install
npm run install-browser
npm test
```

`npm test` sobe a Loja Aurora, executa a ExecutionList em segundo plano e grava:

- `reports/execution-report.html`
- `reports/execution-log.json`

Com `npm start` ativo, o relatório também abre em http://127.0.0.1:4173/reports/execution-report.html.

## Ver a automação

```powershell
npm run demo
```

O navegador abre, a lista de fumaça roda passo a passo e o terminal mostra cada TestStep, no mesmo recorte de pastas do Tosca.

Para explorar a aplicação com calma:

```powershell
npm start
```

Depois abra:

- loja: `http://127.0.0.1:4173/#/login`
- laboratório: `http://127.0.0.1:4173/#/lab`

Contas de demonstração:

- `ana@loja.local` / `Senha123`
- `bruno@loja.local` / `Senha123`

## Roteiro de estudo sugerido

1. Entre na loja manualmente e complete uma compra.
2. Abra `#/lab` e leia Modules, TestCases e ExecutionList.
3. Rode `npm run demo` e acompanhe o mesmo fluxo sendo dirigido.
4. Abra `workspace/testcases/TC_Compra_Feliz.json` e relacione cada TestStep com o que viu na tela.
5. Altere um valor esperado, por exemplo o total, rode de novo e veja o Verify falhar.
6. Leia `docs/03-boas-praticas.md` e `docs/04-guia-tosca-commander.md`.

## Mapa do repositório

| Caminho | Conteúdo |
| --- | --- |
| `app/` | Loja Aurora, aplicação sob teste |
| `workspace/modules/` | Modules no estilo Tosca |
| `workspace/testcases/` | TestCases com Precondition, Process e Postcondition |
| `workspace/reusable/` | Blocos reutilizáveis de login e logout |
| `workspace/testdata/` | Instâncias de TestCaseDesign |
| `workspace/executionlists/` | Lista de execução |
| `engine/` | Servidor, leitura do workspace e execução |
| `docs/` | Material de estudo |
