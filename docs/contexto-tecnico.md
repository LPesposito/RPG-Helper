# RPG Helper 3D — Contexto do Projeto (Antigravity)

> Arquivo de referência rápida para abrir o projeto no **Antigravity** (ou outra IDE agêntica) com todo o contexto técnico e de produto do que já foi construído.

---

## 1. Visão Geral e Plano Inicial
O **RPG Helper 3D** é uma aplicação web mobile-first (e adaptada para desktop) para jogadores e mestres de RPG de mesa. A proposta une duas ferramentas em uma única interface limpa:
1. **Mesa Virtual de Dados 3D com Física Realista:** Criar tensão visual nas rolagens arremessando dados poliédricos reais (`d4`, `d6`, `d8`, `d10`, `d12`, `d20`, `d100`) em uma bandeja virtual.
2. **Gerenciador Modular de Fichas:** Resolver o problema de múltiplos sistemas de RPG começando com um template completo de **Ordem Paranormal RPG**, mas permitindo criar fichas genéricas/customizáveis organizadas por **campanhas**, com rolagens integradas diretamente à mesa 3D.

---

## 2. Arquivos Principais & Stack
O aplicativo é uma aplicação **sem build**, organizada em ES Modules a partir do ponto de entrada **`index.html`**:

* **UI & Estilo:** HTML5 (`index.html`) + CSS customizado (`css/styles.css`) + Tailwind CSS (via CDN) + Google Fonts (`Cinzel` e `Inter`) + Font Awesome 6.4.0.
* **Motor 3D:** Three.js (`r128`) para renderização, iluminação, sombras e texturas procedurais em Canvas 2D (`js/dice3d/`).
* **Física:** Cannon.js (`0.6.2`) com corpos rígidos convexos (`ConvexPolyhedron`) e simulação de colisão/restituição na bandeja (`js/dice3d/physics.js`).
* **Persistência:** `localStorage` (`STORAGE_KEY = 'rpg_helper_3d_data_v1'`, em `js/storage.js`) + exportação/importação de fichas em `.json`.
* **Templates de sistemas:** catálogo declarativo em `templates/registry.json` + `templates/systems/*.json`, carregado por `fetch` em `js/sheets/templateLoader.js` (exige servidor HTTP, não `file://`).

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

## 4. Arquitetura Interna (ES Modules)
O antigo monolito (`rpg_helper_3d_fichas_modulares.html`) foi extraído em módulos ES carregados por `<script type="module" src="./js/main.js">`:

| Módulo | Responsabilidade |
| --- | --- |
| `js/main.js` | Inicialização e conexão dos módulos (`initApp`) |
| `js/state.js` | Estado global, `showToast`, `escapeHtml`, `STORAGE_KEY` |
| `js/storage.js` | Persistência em `localStorage`, campanhas/fichas, export/import |
| `js/ui.js` | Eventos da interface, navegação, importação de `.json` |
| `js/dice3d/scene.js` | Cena Three.js e câmera orbital |
| `js/dice3d/physics.js` | Corpos rígidos Cannon.js |
| `js/dice3d/tray.js` | Bandeja dinâmica (retangular/octogonal) |
| `js/dice3d/polyhedra.js` | Geração procedural dos dados `d4`–`d100` |
| `js/dice3d/roller.js` | Arremesso, simulação, leitura de faces e histórico |
| `js/sheets/templateLoader.js` | Carrega `templates/registry.json` e os JSON dos sistemas |
| `js/sheets/renderer.js` | Renderização da ficha e regras de rolagem visíveis |
| `js/sheets/rollEngine.js` | Interpreta o `rollRule` declarado no template |
| `js/sheets/modals.js` | Modais de criação/edição (módulos, fichas, inventário) |

Funções removidas da forma monolítica: `createOrdemTemplateSheet` e `createGenericTemplateSheet` (substituídas por `createSheetFromTemplate` + JSON), `ORDEM_SKILLS_DEFAULT` (agora em `templates/systems/ordem-paranormal.json`) e `window.onload` (substituído por `initApp` em `js/main.js`).

Verificação do projeto: `node scripts/verify.js` (sintaxe de todo `.js`, validade dos JSON, arquivos referenciados por `index.html` e imports relativos resolvidos) e `node scripts/test.js` (testes de comportamento, 18 asserções, sem dependências).

---

## 5. Prompt sugerido para iniciar no Antigravity
Você pode copiar e colar o texto abaixo no chat do Antigravity com este repositório aberto:

> "Leia `docs/contexto-tecnico.md`, `README.md` e os módulos em `js/` para entender o estado atual do projeto RPG Helper 3D (ES Modules sem build, templates de sistemas em `templates/systems/*.json`). Mantenha todas as funcionalidades existentes (mesa 3D com física em Three.js/Cannon.js, bandeja retangular/octogonal, dados d4–d100, fichas modulares de Ordem Paranormal organizadas por campanha, inventário em lista e rolagem direta da ficha). A partir daí, vamos trabalhar em: [DESCREVA AQUI SUA PRÓXIMA FUNCIONALIDADE OU REFATORAÇÃO, ex: adicionar novo template de D&D 5e, modo online, etc.]. Rode `node scripts/verify.js` antes de concluir."