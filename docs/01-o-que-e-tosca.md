# O que é o Tricentis Tosca

O **Tricentis Tosca** é uma plataforma comercial de automação de testes. Em vez de escrever scripts linha a linha, o time descreve a aplicação como um **modelo**: telas, controles e ações de negócio. Os casos de teste passam a ser combinações desses blocos, com dados separados da lógica.

Essa abordagem se chama **Model-Based Test Automation**. O ganho aparece quando a interface muda: você atualiza o Module uma vez, e todos os TestCases que usam aquele controle continuam válidos.

## Onde o Tosca entra no ciclo de qualidade

O Tosca cobre o caminho completo de um teste automatizado:

1. **Escanear** a aplicação com o XScan e gerar Modules.
2. **Montar** TestCases arrastando Modules e preenchendo valores.
3. **Parametrizar** dados com TestCaseDesign, Buffers e TestConfiguration.
4. **Executar** em ExecutionLists, no ScratchBook ou em pipelines.
5. **Registrar** resultado, evidência e, quando configurado, Recovery.

Ele automatiza web, desktop, APIs, mobile e pacotes empresariais como SAP e Salesforce. A mesma ideia de Module + TestStep vale para todas essas tecnologias.

## Peças principais

| Peça | Papel |
| --- | --- |
| Tosca Commander | Ambiente de trabalho do tester |
| Workspace | Cópia local do repositório de testes |
| Module / XModule | Mapa técnico de uma área da aplicação |
| ModuleAttribute | Um controle: campo, botão, rótulo |
| TestCase | Fluxo de negócio com resultado esperado |
| TestStep | Uso de um Module dentro do TestCase |
| ActionMode | Como o valor será aplicado: Input, Verify, Buffer, WaitOn |
| ExecutionList | Ordem e registro da execução |
| TBox / Engines 3.0 | Motor que encontra o controle e executa a ação |

## O que este laboratório faz

O Tosca **não está instalado** nesta máquina, e a licença é comercial. Por isso o projeto traz:

- a **Loja Aurora**, uma aplicação pequena e estável para testar;
- um **workspace em JSON** com Modules, TestCases, dados e ExecutionList no mesmo desenho do Tosca;
- uma **engine didática** que lê esse workspace e dirige o navegador.

Quando você tiver o Tosca Commander, o guia `docs/04-guia-tosca-commander.md` mostra como recriar o mesmo fluxo na ferramenta oficial. Os conceitos, os nomes e as boas práticas permanecem.

## Licença e instalação

A Tricentis oferece trial mediante contato comercial. O instalador sai do Support Hub. O Commander roda em Windows 64 bits e pede, entre outros itens, .NET Desktop Runtime e WebView2. Detalhes atuais: [requisitos do Tosca](https://docs.tricentis.com/tosca-latest/en-us/content/systemrequirements/systemrequirements.htm).
