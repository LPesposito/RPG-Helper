# 🎲 RPG Helper 3D — Dados com Física Realista & Fichas Modulares

> **Mesa virtual de dados 3D com física realista e gerenciador modular de fichas para RPG de mesa.**  
> Feito para quem não tem dados físicos em casa (ou quer mais tensão nas rolagens) e precisa acessar a ficha com praticidade no celular ou computador.

---

## ✨ Funcionalidades

### 🎲 Mesa 3D com Tensão Real (`Mesa 3D`)
- **Dados poliédricos 3D:** `D4`, `D6`, `D8`, `D10`, `D12`, `D20` e `D100` gerados proceduralmente com física rígida em **Three.js + Cannon.js**.
- **Bandeja dinâmica:** alterne entre formato **Retangular** e **Octogonal** em tempo real.
- **Modos de rolagem:** **Normal**, **Vantagem** (mantém o maior) e **Desvantagem** (mantém o menor), além de modificadores (`-30` a `+50`) e quantidade (`1` a `15`).
- **Personalização & UX:** paleta de cores + color picker livre, câmera orbital (arrastar/zoom), auto-ocultar controles no mobile e histórico das últimas 35 rolagens.

### 📜 Campanhas & Fichas Modulares (`Fichas`)
- **Múltiplas campanhas e personagens/NPCs** salvos localmente no navegador (`localStorage`), com **Exportar / Importar em `.json`**.
- **Templates declarativos em JSON:** já vem com **Ordem Paranormal RPG** (barras de `PV`, `SAN`, `PE`, `PD`, 5 atributos, 28 perícias com graus `+0/+5/+10/+15`) e **Sistema Livre / Modular**.
- **Rolagem direta da ficha:** clicar em atributos, perícias ou poderes/rituais muda automaticamente para a **Mesa 3D** e arremessa os dados físicos seguindo a regra do sistema.

---

## 🚀 Como usar / Publicar grátis no GitHub Pages

Este projeto usa **ES Modules nativos** (sem build obrigatório), então funciona diretamente no **GitHub Pages**:

1. Faça fork ou suba este repositório para o seu GitHub.
2. Vá em **Settings → Pages**.
3. Em **Source**, escolha **Deploy from a branch**, selecione a branch **`main`** e a pasta **`/ (root)`**.
4. Salve e aguarde ~1 minuto — seu app estará online gratuitamente!

### Rodando localmente
Como os módulos ES (`type="module"`) e os templates `.json` usam `fetch`, abra com qualquer servidor HTTP local (não via `file://`):

```bash
# Exemplo com Python:
python -m http.server 8080

# Ou com Node.js:
npx serve .
```
Depois acesse `http://localhost:8080`.

---

## 🧩 Estrutura do Projeto

```text
├── index.html                  # Ponto de entrada da aplicação
├── css/styles.css              # Estilos customizados e animações
├── js/
│   ├── main.js                 # Inicialização e conexão dos módulos
│   ├── state.js                # Estado global e utilitários
│   ├── storage.js              # Persistência em localStorage
│   ├── ui.js                   # Eventos da interface e navegação
│   ├── dice3d/                 # Motor 3D e física (Three.js + Cannon.js)
│   └── sheets/                 # Carregador de templates, regras de rolagem e modais
├── templates/
│   ├── registry.json           # Catálogo de sistemas disponíveis
│   └── systems/                # Arquivos JSON de cada sistema de RPG
├── scripts/                   # verify.js (verificação estática) e test.js (testes)
├── README.md / CONTRIBUTING.md / LICENSE   # Docs do repositório (MIT)
└── docs/                       # Guia do usuário e contexto técnico
```

---

## 🧪 Verificação & Testes

Antes de abrir um PR, rode a verificação do projeto e os testes:

```bash
node scripts/verify.js   # lint estático: sintaxe .js, JSON, refs do index.html, imports
node scripts/test.js     # testes de comportamento (templates, regras de rolagem, verify.js)
```

`verify.js` valida a sintaxe de todos os arquivos `.js`, o conteúdo dos JSON de templates, os arquivos referenciados pelo `index.html` e todos os imports relativos dos módulos. Saída esperada: `All JS syntax, JSON templates, and entrypoints verified!`

`test.js` roda em Node puro (sem dependências) e cobre o fallback para o template genérico, os graus de treinamento, o clamp do rótulo de rolagem `dice_pool_d6` e as detecções de regressão do próprio `verify.js` (18 testes).

---

## 🤝 Quer adicionar o seu sistema de RPG?

A comunidade pode adicionar novos sistemas (D&D 5e, Tormenta20, Call of Cthulhu, 3D&T, etc.) criando **apenas um arquivo JSON**!  
Veja o passo a passo completo em **[CONTRIBUTING.md](./CONTRIBUTING.md)**.

---

## 🌍 English Summary

**RPG Helper 3D** is a mobile-first, zero-build web app combining a **3D physics dice tray** (Three.js + Cannon.js for `d4`–`d100`) with a **modular RPG character sheet manager** stored in `localStorage` with JSON import/export.

- **Free hosting:** Deploy straight to **GitHub Pages** from the `main` branch (`/` root) — no bundler required.
- **Community-driven templates:** Add new RPG systems declaratively via JSON files in `templates/systems/` and register them in `templates/registry.json`. See [CONTRIBUTING.md](./CONTRIBUTING.md) for details.
- **Repo check:** run `node scripts/verify.js` (validates JS syntax, template JSON, files referenced by `index.html`, and relative module imports) plus `node scripts/test.js` (behavioural tests, no dependencies).

---

## 📄 Licença

Distribuído sob a licença **MIT**. Veja [LICENSE](./LICENSE) para mais informações.
