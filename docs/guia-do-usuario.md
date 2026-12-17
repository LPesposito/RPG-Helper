# Guia do Usuário — RPG Helper 3D

Bem-vindo ao **RPG Helper 3D**, uma ferramenta completa para jogadores e mestres de RPG que combina uma mesa virtual de dados com física realista e um gerenciador modular de fichas (com suporte nativo a **Ordem Paranormal RPG** e sistemas livres).

---

## 1. Navegação Principal
No topo da tela há duas abas principais que permitem alternar a qualquer momento entre o jogo na mesa e a consulta da ficha:
- **Mesa 3D:** Bandeja interativa onde os dados são arremessados com simulação física.
- **Fichas:** Gerenciador de campanhas, personagens, barras de status, perícias, poderes, inventário e anotações.

---

## 2. Usando a Mesa 3D

### Escolhendo e Rolando Dados
1. **Tipo de Dado:** Selecione entre `D4`, `D6`, `D8`, `D10`, `D12`, `D20` e `D100`.
   - *Dica sobre o D4:* O número vencedor é aquele indicado pela **seta dourada no topo** da pirâmide.
2. **Modos de Rolagem:**
   - **Normal:** Soma todos os dados rolados + modificador.
   - **Vantagem:** Rola múltiplos dados (mínimo 2) e mantém apenas o **maior** resultado, riscando os descartados.
   - **Desvantagem:** Rola múltiplos dados (mínimo 2) e mantém apenas o **menor** resultado.
3. **Modificador (`Mod`):** Use os botões `-` e `+` para somar ou subtrair bônus fixos ao resultado final.
4. **Quantidade (`Qtd`) e Cor:** Defina até 15 dados simultâneos e escolha uma cor rápida ou clique no **seletor circular de paleta** para escolher qualquer cor personalizada.
5. **Rolar:** Clique no botão vermelho **Rolar** ou pressione a tecla **Espaço** no computador.

### Controles de Câmera e Visualização (Mobile e PC)
- **Girar Câmera:** Arraste o dedo ou o mouse sobre a mesa.
- **Zoom:** Use a roda do mouse (scroll) ou clique no botão **Câmera** no topo para centralizar a visão.
- **Formato da Bandeja:** Clique em **Retangular / Octogonal** no canto superior direito para alternar o formato físico da mesa.
- **Ver Mesa / Auto-ocultar:** No celular, o painel inferior recolhe automaticamente enquanto os dados estão rolando para não cobrir a visão. Você também pode clicar em **Ver Mesa** para minimizar os controles manualmente.
- **Histórico:** Clique no ícone de relógio no topo para consultar as últimas 35 rolagens da sessão.

---

## 3. Gerenciando Campanhas e Fichas

### Campanhas e Múltiplos Personagens
- **Campanha:** Use o seletor de campanha para separar personagens de mesas diferentes (ou fichas de NPCs/criaturas do Mestre). Clique no ícone de pasta `+` para criar uma nova campanha.
- **Nova Ficha (`+ Ficha`):** Permite criar um personagem escolhendo entre:
  - **Ordem Paranormal RPG:** Já vem configurada com atributos (`AGI`, `FOR`, `INT`, `PRE`, `VIG`), barras de `PV`, `SAN`, `PE` e `PD`, e todas as 28 perícias oficiais.
  - **Sistema Livre / Modular:** Ficha flexível para D&D, Tormenta, Call of Cthulhu ou sistemas próprios.
- **Backup (`Exportar` / `Importar`):** Salva ou carrega sua ficha em um arquivo `.json` no seu dispositivo, além do salvamento automático no navegador.

---

## 4. Rolagens Diretas da Ficha (Com Tensão na Mesa!)
Ao clicar em qualquer botão de rolagem dentro da ficha, o aplicativo **muda automaticamente para a Mesa 3D** e arremessa os dados físicos:

- **Atributos (Ordem Paranormal):**
  - Se o atributo for `2`, rola `2d20` e pega o maior.
  - Se o atributo for `0` ou negativo, rola `2d20` e pega o menor (regra oficial).
- **Perícias:** Escolha o atributo base, o grau de treinamento (*Destreinado +0*, *Treinado +5*, *Veterano +10*, *Expert +15*) e eventuais bônus extras. Clicar no botão roxo da perícia rola os dados do atributo somando o bônus total.
- **Poderes, Rituais e Ataques:** Ao cadastrar um poder com uma fórmula (ex: `2d8+2`, `3d6`, `1d100`), um botão **Rolar** aparece no card para disparar o dano ou efeito diretamente na mesa.

---

## 5. Inventário e Anotações
- **Inventário em Lista:** Exibe o ícone, nome, quantidade e peso/categoria de cada item.
  - **Toque no item** para expandir sua descrição, ajustar rapidamente `-1 / +1 Qtd` ou clicar em **Editar** para trocar o ícone (pistola, espada, kit médico, tocha, lanterna, caveira, cruz, etc.) e detalhes.
- **Anotações & Pistas:** Espaço livre no final da ficha para registrar pistas da investigação, nomes de NPCs e objetivos da missão.