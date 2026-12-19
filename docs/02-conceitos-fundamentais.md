# Conceitos fundamentais

Leia este arquivo com o laboratório aberto. Cada conceito abaixo existe de verdade em `workspace/`.

## 1. Module: o mapa da tela

Um Module descreve **onde** estão os controles e **como** identificá-los. Ele não descreve o fluxo de negócio.

Exemplo real deste projeto: `workspace/modules/01-login-formulario.json`.

```json
{
  "name": "Login | Formulário",
  "attributes": [
    { "name": "Email", "businessType": "TextBox" },
    { "name": "Entrar", "businessType": "Button" }
  ]
}
```

No Tosca, você cria esse Module com o **XScan**: abre a tela, seleciona os controles e salva. Aqui os Modules já nascem com `data-testid`, que é o identificador mais estável para automação web.

Boas práticas oficiais aplicadas:

- um Module por **área da tela**, não por jornada;
- no máximo cerca de 20 controles;
- nomes descritivos (`Login | Formulário`, `Header | Navegação`);
- zero sobreposição: o botão Sair vive só no Header.

## 2. TestCase: o fluxo com prova

Um TestCase usa Modules. Cada TestStep aponta para um Module e preenche valores.

Estrutura recomendada pela Tricentis, usada em todos os casos deste lab:

- **Precondition**: abrir a aplicação, autenticar, preparar dados.
- **Process**: o comportamento que está sendo verificado.
- **Postcondition**: sair, limpar, voltar ao ponto de partida.

Um TestCase útil tem **resultado definido**. Por isso cada fluxo daqui termina com Verify ou WaitOn, nunca só com cliques.

## 3. ActionModes

O ActionMode diz o que fazer com o valor:

| ActionMode | Efeito neste lab | Equivalente no Tosca |
| --- | --- | --- |
| Input | Preenche campo ou clica (`X`) | Input |
| Verify | Compara o texto atual com o esperado | Verify |
| WaitOn | Espera o controle atingir o valor | WaitOn |
| Buffer | Guarda o valor lido para usar depois | Buffer |

No `TC_Compra_Feliz`, o número do pedido é gravado no Buffer `Pedido` com `{B[Pedido]}` disponível para passos seguintes.

## 4. Dados dinâmicos

O Tosca evita copiar TestCases só para trocar usuário ou produto. Este lab usa a mesma família de tokens:

| Token | Origem | Exemplo |
| --- | --- | --- |
| `{CP[BaseUrl]}` | TestConfiguration | URL da Loja Aurora |
| `{XL[Email]}` | Instância de TestCaseDesign | `ana@loja.local` |
| `{B[Pedido]}` | Buffer da execução | `AUR-123456` |
| `{REGEX[...]}` | Verificação por padrão | `AUR-` + 6 dígitos |

`TC_Login_DataDriven` é um Template. A ExecutionList expande as três instâncias de `TD_Login`.

## 5. Reuso

`RTB_AbrirELogar` e `RTB_Sair` são **Reusable TestStepBlocks**. Login e logout aparecem em vários casos, mas o passo técnico existe uma vez. Se o botão Entrar mudar de identificador, você corrige o Module; se a sequência de login mudar, você corrige o bloco.

## 6. ExecutionList

A pasta Execution não cria testes novos. Ela **agenda e registra**. `EL_Smoke_LojaAurora` executa:

1. `TC_Login_Valido`
2. `TC_Login_Invalido`
3. `TC_Compra_Feliz`
4. as instâncias de `TC_Login_DataDriven`

Cada TestCase é autocontido: começa no login e termina no login. Por isso a lista pode rodar em qualquer ordem, e um caso não depende do anterior.

## 7. Recovery

No Tosca, um Recovery Scenario descreve o que fazer se um passo falhar: fechar um diálogo, reabrir o browser, voltar ao menu. A engine didática deste lab ainda não recupera falhas; ela registra o erro e segue para o próximo TestCase. No Commander, Recovery vale a pena depois que a suíte já está estável.
