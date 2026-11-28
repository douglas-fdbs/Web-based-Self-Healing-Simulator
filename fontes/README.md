# Fontes do trabalho

Documentos de base do simulador, no mesmo formato do repositório da Equipe 2 (<https://github.com/pvictor25/self-healing-aquiraz-gemini>, pasta `fontes/`). Os arquivos desta pasta são de terceiros e não estão cobertos pela licença MIT do código.

| Arquivo | O que é | Uso no simulador |
| --- | --- | --- |
| `TCC_MarioSergio_2015_pós defesa (revisão 3).pdf` | RODRIGUES, M. S. de L. *Teste e validação das funções de proteção baseadas na norma IEC 61850 propostas para implantação no projeto piloto da rede de distribuição inteligente de Aquiraz*. Monografia, UFC, 2015 (versão pós-defesa, revisão 3). | Fonte principal: topologia, cabos, cargas, curtos, ajustes, ensaios e as figuras das estruturas N1 e do espaçador. |
| `Tarefa Classroom.pdf` | Tarefa *Simuladores Self-healing em Ambiente WEB baseado em IA* da disciplina THP7244 (UFC, 2026.2), com título do artigo, revista alvo e divisão das equipes. | Escopo do trabalho e da comparação entre Gemini (Equipe 2) e Claude (Equipe 3). |

## Normas da distribuidora (não copiadas, só referenciadas)

As normas da Enel são publicadas no site da distribuidora e não foram copiadas para cá. As que interessam ao simulador:

- Enel, Especificação Técnica nº 2078, *Espaçadores para Rede Compacta (PM-Br 530.01.3)*, versão 3, 04/03/2022. Vale para Enel CE, GO, RJ e SP. A figura 1 (espaçador losangular) aparece no tutorial *Dados da rede e validação*, com a fonte. <https://www.eneldistribuicao.com.br/rj/documentos/MAT-PMCB-EeA-22-2078-EDBR%20(PM-Br%20530.01.3)%20-%20Espa%C3%A7adores%20para%20Rede%20Compacta.pdf>
- Enel Distribuição Ceará, Especificação Técnica nº 135, *Rede de Distribuição Aérea de Média Tensão*, versão 1, 02/03/2018. Define a nomenclatura das estruturas (N = cruzeta normal; N1 = tangente) e remete ao desenho 031.042 (N1, tangente, normal), que não vem anexado ao PDF. <https://www.eneldistribuicao.com.br/ce/documentos/CNS-OMBR-MAT-18-0135-EDBR.pdf>
- Coelce/Enel CE, padrão PE-C 031, revisão 4 (2016), *Estruturas de rede de distribuição aérea de média tensão*. Contém o desenho 031.042 da N1. Não está no site da Enel; só foram encontradas cópias de terceiros (Scribd, PDFCoffee), que não foram usadas.

As cotas usadas no cálculo das impedâncias são as do TCC (figura "Cruzetas padronizadas existentes no sistema Aquiraz", adaptada da Coelce): cruzeta N1 com isoladores a 900 mm à esquerda do poste e a 300 mm e 900 mm à direita; espaçador com 305 mm entre as fases laterais e 285 mm até a fase inferior.
