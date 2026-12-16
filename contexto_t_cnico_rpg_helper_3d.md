# RPG Helper 3D — Contexto do Projeto (Antigravity)

> Arquivo de referência rápida para abrir o projeto no **Antigravity** (ou outra IDE agêntica) com todo o contexto técnico e de produto do que já foi construído.

---

## 1. Visão Geral e Plano Inicial
O **RPG Helper 3D** é uma aplicação web mobile-first (e adaptada para desktop) para jogadores e mestres de RPG de mesa. A proposta une duas ferramentas em uma única interface limpa:
1. **Mesa Virtual de Dados 3D com Física Realista:** Criar tensão visual nas rolagens arremessando dados poliédricos reais (`d4`, `d6`, `d8`, `d10`, `d12`, `d20`, `d100`) em uma bandeja virtual.
2. **Gerenciador Modular de Fichas:** Resolver o problema de múltiplos sistemas de RPG começando com um template completo de **Ordem Paranormal RPG**, mas permitindo criar fichas genéricas/customizáveis organizadas por **campanhas**, com rolagens integradas diretamente à mesa 3D.

---

## 2. Arquivo Principal & Stack
Atualmente todo o aplicativo funcional está concentrado em um único arquivo: **`rpg_helper_3d.html`**.

* **UI & Estilo:** HTML5 + Tailwind CSS (via CDN) + Google Fonts (`Cinzel` e `Inter`) + Font Awesome 6.4.0.
* **Motor 3D:** Three.js (`r128`) para renderização, iluminação, sombras e texturas procedurais em Canvas 2D.
* **Física:** Cannon.js (`0.6.2`) com corpos rígidos convexos (`ConvexPolyhedron`) e simulação de colisão/restituição na bandeja.
* **Persistência:** `localStorage` (`STORAGE_KEY = 'rpg_helper_3d_data_v1'`) + exportação/importação de fichas em `.json`.

---

## 3. O que já está implementado e funcionando

### A. Mesa 3D (`#view-table`)
* **Dados Poliédricos Procedurais:** `d4`, `d6`, `d8`, `d10`, `d12`, `d20` e `d100` (percentual de `10` a `100`).
  * `d4` com seta dourada no topo de cada face indicando claramente o vértice vencedor.
  * `d10`, `d100` e `d20` com projeção planar ortogonal 1:1 (UV isotrópico) para evitar números distorcidos.
* **Bandeja Dinâmica:** Alternância em tempo real entre formato **Retangular** e **Octogonal** (atualizando malha visual no Three.js e paredes físicas no Cannon.js).
* **Controles de Rolagem:**
  * Quantidade de dados (`1` a `15`), modificador numérico (`-30` a `+50`).
  * Modos **Normal**, **Vantagem** (mantém maior, risca descartados) e **Desvantagem** (mantém menor, risca descartados).
  * Paleta rápida de cores + **Color Picker** livre.
* **UX Mobile & Desktop:** Painel inferior retrátil (**Ver Mesa**), opção de **Auto-ocultar UI** durante a rolagem, câmera orbital (arrastar/zoom/botão centralizar) e **Histórico** das últimas 35 rolagens.

### B. Sistema de Campanhas e Fichas Modulares (`#view-sheets`)
* **Organização:** Múltiplas **Campanhas** contendo múltiplas fichas (jogadores, NPCs, criaturas).
* **Templates:**
  * **Ordem Paranormal RPG:** Barras (`PV`, `SAN`, `PE`, `PD`), 5 atributos (`AGI`, `FOR`, `INT`, `PRE`, `VIG`), 28 perícias oficiais com graus (`+0`, `+5`, `+10`, `+15`) e bônus extras.
  * **Sistema Livre / Modular:** Estrutura flexível para outros sistemas.
* **Blocos da Ficha:** Cabeçalho/detalhes editáveis, Barras de Status (com `-5/-1/+1/+5` e adição livre), Atributos, Poderes/Rituais/Ataques (com campo de fórmula opcional), Perícias (com busca), **Inventário em Lista** (expansível ao clicar, com ícones genéricos como pistola, espada, coxa de frango, kit médico, sucata, caveira, cruz, tocha, lanterna, etc., e modal de edição) e **Anotações & Pistas** separadas.
* **Rolagem Direta com Tensão:** Clicar em um atributo, perícia ou poder muda automaticamente para a aba **Mesa 3D** e dispara os dados físicos (aplicando a regra de múltiplos `d20` do Ordem Paranormal ou interpretando fórmulas como `2d8+2`).

---

## 4. Arquitetura Interna do `rpg_helper_3d.html`
O `<script>` do arquivo está dividido em **11 seções numeradas** para facilitar manutenção e futura modularização:
1. Estado Global & Constantes (`state`, `STORAGE_KEY`, `ORDEM_SKILLS_DEFAULT`)
2. Templates de Fichas & Persistência (`createOrdemTemplateSheet`, `createGenericTemplateSheet`, `loadAppStorage`)
3. Inicialização Three.js & Cannon.js
4. Bandeja de Dados Dinâmica (`buildDiceTray`)
5. Geração Procedural de Dados Poliédricos (`createFaceTexture`, `buildPolyhedronData`, `createCannonConvexShape`)
6. Arremesso, Simulação e Leitura de Faces (`triggerRoll`, `rollFormulaOnTable`, `readDieTopValue`)
7. Controles de Câmera Orbital
8. Renderização das Fichas & Regras de Rolagem (`renderActiveSheet`, `rollAttributeOnTable`)
9. Modais de Criação e Edição (Módulos, Fichas, Campanhas, Inventário)
10. Eventos da Interface & Navegação
11. Loop Principal de Animação (`animate`)

---

## 5. Prompt sugerido para iniciar no Antigravity
Você pode copiar e colar o texto abaixo no chat do Antigravity após colocar `rpg_helper_3d.html`, `guia_usuario.md` e `CONTEXTO.md` na pasta do projeto:

> "Leia `CONTEXTO.md` e `rpg_helper_3d.html` para entender o estado atual do projeto RPG Helper 3D. Mantenha todas as funcionalidades existentes (mesa 3D com física em Three.js/Cannon.js, bandeja retangular/octogonal, dados d4–d100, fichas modulares de Ordem Paranormal organizadas por campanha, inventário em lista e rolagem direta da ficha). A partir daí, vamos trabalhar em: [DESCREVA AQUI SUA PRÓXIMA FUNCIONALIDADE OU REFATORAÇÃO, ex: modularizar em Vite/ES Modules, adicionar novo template de D&D 5e, modo online, etc.]."