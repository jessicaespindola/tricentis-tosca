# Boas práticas aplicadas neste projeto

Estas regras vêm da documentação oficial do Tosca 2026.1 e foram aplicadas tanto na Loja Aurora quanto no workspace.

## Aplicação sob teste

- Cada controle relevante tem `data-testid` estável.
- Textos de negócio são previsíveis: títulos, totais e mensagens de erro.
- O estado fica no `localStorage` e cada TestCase começa com armazenamento limpo.
- Login, catálogo, carrinho, checkout e confirmação são áreas distintas, o que facilita Modules pequenos.

Sem identificadores estáveis, o XScan até funciona no primeiro dia, mas a suíte quebra no primeiro redesign.

## Modules

- Separados por área: Login, Header, Catálogo, Carrinho, Checkout, Confirmação.
- Nomes no padrão `<área> | <seção>`.
- Atributos em ordem de uso: título, campos, ação, verificação.
- Um controle, um Module. O botão Sair não se repete no Catálogo.
- Identificador principal: `data-testid`, com tipo explícito no JSON.

Quando a tela mudar, atualize o Module. Não recrie o TestCase.

## TestCases

- Pastas Precondition, Process e Postcondition.
- Ponto de partida e ponto de chegada iguais: a tela de login.
- Casos autocontidos. `TC_Compra_Feliz` não depende de `TC_Login_Valido` ter rodado antes.
- Sem TestCases “filler” só para navegar de um caso a outro.
- Toda jornada tem verificação. Clique sem prova não demonstra qualidade.
- Nomes dizem a intenção: `TC_Login_Invalido`, `TC_Compra_Feliz`.

## Dados e sincronização

- URL e timeout ficam em `workspace/config.json`, no papel de TestConfiguration.
- Usuários e massa de login ficam em TestData, fora do TestCase.
- WaitOn substitui pausa fixa. O teste espera o título ou a mensagem, e só então continua.
- Buffer guarda o número do pedido gerado em tempo de execução.

## Execução

- ExecutionList de fumaça, curta e com propósito claro.
- Relatório HTML em `reports/execution-report.html`.
- Trial run faz parte do fluxo: `npm test` primeiro em headless, `npm run demo` quando quiser ver o navegador.

## O que evitar ao crescer a suíte

- Um Module gigante com a página inteira.
- XPath absoluto copiado do navegador.
- TestCase que só passa se o anterior tiver deixado o usuário logado.
- Duplicar login em cada caso em vez de Reusable TestStepBlock.
- Verificar só que “a página abriu”, sem checar o resultado de negócio.
