# Benefícios desta automação

A Loja Aurora é pequena de propósito. Os benefícios abaixo são os mesmos que o Tosca busca em uma suíte corporativa; aqui eles ficam visíveis em poucos minutos.

## 1. O teste descreve o negócio

`TC_Compra_Feliz` fala em adicionar o caderno, conferir o total e confirmar o pedido. O detalhe técnico fica no Module. Quem revisa o caso entende a intenção sem ler seletor.

## 2. Manutenção concentrada

Se o botão Entrar mudar de identificador, a correção acontece em `Login | Formulário`. Todos os TestCases e o bloco `RTB_AbrirELogar` continuam iguais. Em um script copiado, a mesma mudança se espalha por vários arquivos.

## 3. Menos falso positivo

Cada caso começa no login, limpa o estado e termina no login. A ExecutionList pode repetir, reordenar ou reexecutar um único caso. Um teste que “só funciona depois do anterior” esconde defeito e gera retrabalho.

## 4. Prova, não só navegação

WaitOn e Verify transformam a execução em evidência: o catálogo abriu, o carrinho tem quantidade 1, o total é R$ 24,90, o pedido nasceu com o padrão `AUR-######`. Sem verificação, a automação só prova que o robô conseguiu clicar.

## 5. Dados separados da lógica

Três logins usam o mesmo Template. Trocar a senha de uma conta ou incluir um usuário novo não exige um TestCase novo. Isso é o TestCaseDesign do Tosca em escala mínima.

## 6. Feedback rápido

A fumaça cobre autenticação válida, autenticação inválida e compra ponta a ponta. Em um time real, essa lista rodaria a cada build e barraria regressão antes do teste exploratório.

## 7. Base para o Tosca de verdade

O laboratório não substitui o Commander. Ele treina o vocabulário e o desenho: Module, TestStep, ActionMode, Buffer, ExecutionList. Quando a licença existir, o tempo vai para XScan e execução, não para descobrir o que cada palavra significa.

## 8. Aplicação preparada para automação

`data-testid`, áreas de tela claras e mensagens estáveis reduzem flakiness. Automação boa começa no produto: se o controle não tem identidade, nenhum motor resolve isso com elegância.

## Limite honesto deste lab

A engine daqui é didática. Ela não oferece XScan, repositório multiusuário, execução distribuída, SAP, API scan nem Recovery. Esses ganhos aparecem no Tosca licenciado. O que o lab entrega agora é o modelo mental e uma automação que você consegue ver, quebrar e corrigir.
