# Guia para professores e escolas — Mathua Brasil Básica

Este guia reúne informações práticas para docentes, coordenadores e equipes de informática que desejam utilizar o **Mathua Brasil Básica** com estudantes.

## O que esperar do aplicativo em contexto escolar

- **Ferramenta de apoio e revisão autônoma:** o aplicativo oferece explicações, exemplos visuais e listas de exercícios com correção simbólica imediata, além de um diagnóstico inicial para ajudar o estudante a localizar lacunas de base.
- **Não substitui o acompanhamento docente — nem tenta vigiar o aluno:** atualmente, o aplicativo funciona de forma individual em cada dispositivo. **Não há** painel central de notas, envio de tarefas para o professor ou controle de turma em servidor externo.
- **Privacidade por padrão (adequado a menores e à LGPD):** o programa não exibe anúncios, não coleta dados pessoais, não envia telemetria e não exige acesso à internet nem cadastro de e-mail para estudar. Todo o histórico fica salvo apenas no aparelho usado pelo estudante.

## Instalação em laboratórios de informática e aparelhos dos alunos

Como o aplicativo roda totalmente offline depois de instalado, ele funciona bem mesmo em escolas com conexão instável ou limitada.

### Windows (laboratórios com contas sem privilégio de administrador)
- O instalador `.exe` instala o programa apenas na pasta do usuário atual (`%LOCALAPPDATA%`), sem pedir senha de administrador.
- **Sobre o aviso do Windows (SmartScreen):** por ser um projeto gratuito e sem assinatura digital paga, o Windows costuma exibir *"O Windows protegeu o computador"* na primeira execução. Basta clicar em **Mais informações** e depois em **Executar assim mesmo**.
- Para conferir a integridade do instalador antes de distribuir em várias máquinas, compare o arquivo com o `SHA256SUMS.txt` disponível na página de lançamentos.

### Linux (Debian, Ubuntu e distribuições educacionais)
- **Pacote `.deb`:** ideal para instalação permanente no sistema pela equipe de informática (`/opt/` + atalho no menu de aplicativos).
- **`.AppImage`:** pode ser copiado para um pendrive ou pasta compartilhada e executado diretamente (marcando o arquivo como executável), sem alterar o sistema instalado.

### Android
- O arquivo `.apk` pode ser transferido por cabo USB, rede local ou compartilhado diretamente com os estudantes que não dispõem de internet fixa em casa.

## Execução em servidor (uso institucional ou em rede local)

Além dos aplicativos individuais para Windows, Android e Linux, o Mathua Brasil Básica também pode ser executado como servidor web em uma máquina Linux — por exemplo, na rede interna de uma escola ou cursinho — a partir do código-fonte deste repositório (utilizando Go, Node.js para a compilação da interface e Python com SymPy para a verificação simbólica).

## Uso e adaptação dos materiais em aula (licenças)

Os textos didáticos e ilustrações traduzidos para o português mantêm as licenças abertas originais:

- **CC BY-NC-SA 4.0** (materiais derivados do OpenStax)
- **CC BY-NC 4.0** (materiais derivados do Algebrica)
- **CC BY 4.0** (materiais derivados do ORCCA — manter crédito a `https://pcc.edu/orcca`)

Na prática, isso significa que você pode usar o aplicativo livremente em sala de aula e adaptar ou distribuir trechos dos textos para fins **educacionais e não comerciais**, desde que mantenha os créditos às fontes originais (e, no caso dos materiais *SA*, compartilhe eventuais adaptações sob a mesma licença).

## Sugestões pedagógicas e relatos de problemas

Se você notar alguma terminologia pouco usual no currículo brasileiro, erro em enunciado/gabarito ou dificuldade de instalação no ambiente da escola, abra um relato na aba **[Issues](https://github.com/mathua-ptbr/mathua-brasil-basica/issues)** indicando o sistema operacional usado e o nome do tópico.

## Projeto original e contribuições de código

O **Mathua Brasil Básica** é uma edição traduzida e finalizada para uso direto em português, baseada no projeto original de código aberto [`chuma-beep/mathua`](https://github.com/chuma-beep/mathua) (código-fonte sob licença **MIT**).

Contribuições de código, novos recursos e questões estruturais do software original devem ser enviados em inglês ao repositório [`chuma-beep/mathua`](https://github.com/chuma-beep/mathua) (lembrando que atualizações de lá não aparecem automaticamente aqui). Já erros de tradução, inconsistências em português ou dificuldades de instalação podem ser relatados na aba **[Issues](https://github.com/mathua-ptbr/mathua-brasil-basica/issues)** deste repositório.
