# Web-based-Self-Healing-Simulator

> **Simulador Web de Self-Healing em Redes Elétricas Inteligentes: SE Aquiraz**
> Desenvolvimento assistido por Inteligência Artificial (Claude, Anthropic).

**Website:** <https://douglas-fdbs.github.io/Web-based-Self-Healing-Simulator/>

---

## Identificação do Projeto

- **Artigo alvo:** *Desenvolvimento de Simuladores Web de Self-Healing Assistido por Inteligência Artificial: Estudo Comparativo entre Gemini e Claude*
- **Periódico alvo:** *Journal of Control, Automation and Electrical Systems* (Springer)
- **Instituição:** Universidade Federal do Ceará (UFC), Centro de Tecnologia, Departamento de Engenharia Elétrica
- **Disciplina:** THP7244, REI: Proteção, Controle e Otimização (2026.2)
- **Orientadores:** Raimundo Furtado Sampaio e Lucas Silveira Melo
- **Equipe 3 (desenvolvimento em Claude):** Douglas, Júlio e Kênio
- **Referência principal:** TCC de Mário Sérgio de Lima Rodrigues (UFC, 2015), em [`fontes/`](fontes/)

---

## Estrutura do Repositório

```text
Web-based-Self-Healing-Simulator/
│
├── index.html                  # Simulador (abre direto no navegador; publicado no GitHub Pages)
│
├── assets/
│   ├── css/style.css           # Estilos, temas claro e escuro
│   ├── img/                    # Figuras das estruturas (TCC e Enel)
│   └── js/
│       ├── core/               # Motor: rede, curto-circuito, proteção SEL-751, GOOSE, 50BF e self-healing
│       ├── data/               # Rede do TCC, ensaios de laboratório e conteúdo dos tutoriais
│       ├── i18n/               # Dicionários de tradução (en, es, de, zh)
│       ├── ui/                 # Diagrama, gráficos, painéis, janelas, exportação, tutorial guiado e tradutor
│       └── app.js              # Controle da interface e da reprodução
│
├── documentacao/
│   ├── COMPARATIVO_CLAUDE_GEMINI.md # Comparação técnica com o simulador desenvolvido com Gemini (Equipe 2)
│   ├── DESCRICAO_DO_SIMULADOR.md   # O que o simulador faz, validação, base, publicação, traduções e referências
│   ├── GUIA_DE_USO.md              # Guia passo a passo da interface
│   ├── METODOLOGIA.md              # Modelos, equações, premissas e o que do TCC fica fora
│   ├── VALIDACAO.md                # Comparação com o TCC, gerada a partir do código
│   └── REGISTRO_DESENVOLVIMENTO.md # Pedidos da equipe, decisões, erros do agente e divergências do TCC
│
├── fontes/                     # Documentos de base do trabalho
│   ├── README.md               # Descrição dos arquivos e normas da Enel referenciadas
│   ├── Tarefa Classroom.pdf    # Diretrizes e divisão de equipes da disciplina
│   └── TCC_MarioSergio_2015_pós defesa (revisão 3).pdf  # Monografia de base (SE Aquiraz)
│
├── tests/                      # Validação automática contra o TCC e testes do tradutor (npm test)
├── tools/                      # Relatório de validação, arquivo único e ferramentas de tradução
└── README.md
```

---

## Como Executar

1. Acesse o [website](https://douglas-fdbs.github.io/Web-based-Self-Healing-Simulator/) ou abra `index.html` no navegador. Não há instalação.
2. Validação automática (Node.js 18 ou superior): `npm test`.
3. Arquivo único para enviar por e-mail: `npm run build:standalone` (gera `dist/aquiraz-self-healing.html`).

---

## Documentação Técnica

- [Descrição do simulador](documentacao/DESCRICAO_DO_SIMULADOR.md)
- [Guia de uso](documentacao/GUIA_DE_USO.md)
- [Metodologia](documentacao/METODOLOGIA.md)
- [Validação](documentacao/VALIDACAO.md)
- [Registro do desenvolvimento](documentacao/REGISTRO_DESENVOLVIMENTO.md)
- [Comparativo Claude × Gemini](documentacao/COMPARATIVO_CLAUDE_GEMINI.md)

Código sob a licença MIT. Os documentos de `fontes/` e as figuras de `assets/img/` pertencem aos seus autores e aparecem como citação, com a fonte indicada.
