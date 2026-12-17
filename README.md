# 🎲 RPG Helper 3D — Dados com Física Realista & Fichas Modulares

> **Mesa virtual de dados 3D com física realista e gerenciador modular de fichas para RPG de mesa.**  
> Feito para quem não tem dados físicos em casa (ou quer mais tensão nas rolagens) e precisa acessar a ficha com praticidade no celular ou no computador.

**Idioma / Language / Idioma:** **[Português](./README.md)** | [English](./README.en.md) | [Español](./README.es.md)

**Acesse online:** https://lpesposito.github.io/RPG-Helper/

---

## ✨ O que você encontra no site

### 🎲 Mesa 3D
- **Dados poliédricos 3D:** `D4`, `D6`, `D8`, `D10`, `D12`, `D20` e `D100` com física real (Three.js + Cannon.js).
- **Bandeja dinâmica:** alterne entre formato **Retangular** e **Octogonal** em tempo real.
- **Modos de rolagem:** **Normal**, **Vantagem** (mantém o maior) e **Desvantagem** (mantém o menor), com modificador de `-30` a `+50` e quantidade de `1` a `15` dados.
- **Personalização:** paleta de cores + seletor de cor livre, câmera orbital (arrastar/zoom) e histórico das últimas 35 rolagens.
- **No celular:** o painel de controles se recolhe automaticamente durante a rolagem para não cobrir a mesa (e você pode recolher/expandir quando quiser).

### 📜 Fichas Modulares
- **Múltiplas campanhas e personagens/NPCs**, com **Exportar / Importar em `.json`**.
- **Templates prontos:** **Ordem Paranormal RPG** (barras de `PV`, `SAN`, `PE`, `PD`, 5 atributos e as 28 perícias com graus `+0/+5/+10/+15`) e **Sistema Livre / Modular** para qualquer sistema.
- **Rolagem direta da ficha:** clicar em atributos, perícias ou poderes/rituais leva você para a **Mesa 3D** e arremessa os dados conforme a regra do sistema.
- **Inventário, poderes e anotações:** organize itens com quantidade e descrição, cadastre poderes com fórmula de dado e guarde pistas da sessão.
- **Confirmação antes de excluir:** apagar ficha, remover campo ou item do inventário sempre pede confirmação.
- **Três idiomas no app:** Português, English e Español, com seletor no topo da tela (a escolha fica salva).

---

## 💾 Onde ficam meus dados?

Tudo fica **salvo localmente no seu navegador** (`localStorage`), no seu dispositivo — não há login nem servidor guardando suas fichas.

- Os dados pertencem àquele navegador/dispositivo: em outro aparelho a lista começa vazia.
- Limpar os dados do navegador apaga as fichas salvas.
- Use **Exportar** (na aba **Fichas**) para baixar um arquivo `.json` de backup e **Importar** para restaurar ou levar para outro dispositivo.

---

## 📱 Funciona no celular e no computador?

Sim. A interface é responsiva (mesmo site para celular e PC):

- **Celular/tablet:** toque para rolar, arraste com um dedo para girar a câmera e use o gesto de pinça (dois dedos) para zoom; os controles e colunas se reorganizam para telas pequenas.
- **Computador:** mouse para girar a câmera, scroll para zoom e tecla **Espaço** para rolar; **Esc** fecha o diálogo de confirmação de exclusão.

---

## 🗺️ Roadmap

- Versão **baixável para PC** (aplicativo instalável), além do uso online atual.

---

## 🤝 Quer adicionar o seu sistema de RPG?

A comunidade pode adicionar novos sistemas (D&D 5e, Tormenta20, Call of Cthulhu, 3D&T, etc.) criando **apenas um arquivo JSON** em `templates/systems/` e registrando-o em `templates/registry.json`.
Veja o passo a passo completo em **[CONTRIBUTING.md](./CONTRIBUTING.md)**.

---

## 📄 Licença

Distribuído sob a licença **MIT**. Veja [LICENSE](./LICENSE) para mais informações.
