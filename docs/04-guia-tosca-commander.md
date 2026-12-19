# Recriar este fluxo no Tosca Commander

Use este guia quando o Tosca estiver instalado e licenciado. O objetivo é reproduzir a mesma suíte da Loja Aurora na ferramenta oficial.

## Preparar o ambiente

1. Instale o Tosca Commander e a extensão de automação do navegador.
2. Suba a aplicação deste repositório com `npm start`.
3. Abra `http://127.0.0.1:4173/#/login`.
4. Crie um workspace Tosca, de preferência com o subset Standard.

## Criar os Modules com XScan

1. No Commander, vá em **Modules**.
2. Use **Scan Application** e escolha a janela da Loja Aurora.
3. Escaneie por área, nesta ordem:
   - Login: título, e-mail, senha, Entrar, mensagem de erro.
   - Header: Catálogo, Carrinho, quantidade, usuário, Sair.
   - Catálogo: título, botões Adicionar, preço do caderno.
   - Carrinho: título, quantidade, total, Finalizar compra.
   - Checkout: título, nome, endereço, total, Confirmar pedido.
   - Confirmação: mensagem, número do pedido, cliente, total, Voltar.
4. Renomeie cada Module para o padrão `Área | Seção`.
5. Confira os identificadores. Prefira `Id` ou `data-testid`. Evite índice e XPath absoluto.
6. Reordene os ModuleAttributes para a ordem em que o teste usa os controles.

Não crie um Module único chamado “Loja Aurora” com todos os botões da aplicação.

## Montar os TestCases

1. Crie a pasta `Loja Aurora / Smoke`.
2. Em cada TestCase, crie as pastas **Precondition**, **Process** e **Postcondition**.
3. Arraste o Standard Module **OpenUrl** para a Precondition e informe a URL.
4. Arraste `Login | Formulário`, preencha Email e Senha com ActionMode **Input**, e clique em Entrar com valor `X`.
5. Use **WaitOn** no título do Catálogo antes de seguir.
6. No Process, execute a jornada e acrescente **Verify** nos resultados.
7. Na Postcondition, clique em Sair e confirme que o título de login voltou.

Salve login e logout como **Reusable TestStepBlock** e reutilize nos demais casos.

## Dados e Buffer

1. Crie TestConfiguration Parameters para `BaseUrl`.
2. No caso de compra, depois da confirmação, use ActionMode **Buffer** no número do pedido.
3. Para várias contas, crie um Template com TestCaseDesign e atributos Email, Senha, Nome e Resultado.
4. Instancie o Template e arraste as instâncias para a ExecutionList.

## Executar

1. Crie a ExecutionList `EL_Smoke_LojaAurora`.
2. Arraste os TestCases na ordem da fumaça.
3. Rode primeiro no **ScratchBook** um caso só, para ver cada TestStep.
4. Depois rode a ExecutionList completa.
5. Ative logs por pasta de TestStep se quiser o resultado separado em Precondition, Process e Postcondition.

## Se um passo falhar

- Module não encontra o controle: reescaneie e atualize o identificador.
- Tela ainda carregando: troque pausa fixa por WaitOn.
- TestCase depende do anterior: torne-o autocontido, com login e logout próprios.
- Diálogo inesperado em suíte maior: crie um Recovery Scenario no nível certo, de preferência TestStepValue ou TestStep.
