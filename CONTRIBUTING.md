# 🤝 Guia de Contribuição — RPG Helper 3D

Obrigado pelo interesse em contribuir com o **RPG Helper 3D**!  
A forma mais rápida de ajudar a comunidade é adicionando **novos templates de sistemas de RPG** — e você **não precisa saber Three.js nem configurar Node.js** para isso.

---

## 🧩 Como adicionar um novo sistema de RPG (Passo a Passo)

### 1. Crie o arquivo JSON do sistema
Crie um novo arquivo em `templates/systems/<nome-do-sistema>.json` (ex.: `templates/systems/dnd-5e.json`).

Use a estrutura abaixo como base:

```json
{
  "id": "dnd5e",
  "name": "D&D 5ª Edição",
  "shortName": "D&D 5e",
  "description": "Ficha com os 6 atributos clássicos, PV, perícias e ataques.",
  "icon": "fa-dragon",
  "theme": "amber",
  "author": "Seu Nome ou @github",
  "rollRule": "d20_plus_mod",
  "trainingOptions": [
    { "label": "Não Proficiente (+0)", "shortLabel": "+0", "value": 0 },
    { "label": "Proficiente (+2)", "shortLabel": "+2", "value": 2 },
    { "label": "Especialista (+4)", "shortLabel": "+4", "value": 4 }
  ],
  "defaultSheet": {
    "subtitle": "Nível 1 • Aventureiro",
    "details": [
      { "label": "Raça", "value": "Humano" },
      { "label": "Classe", "value": "Guerreiro" },
      { "label": "CA", "value": "16" }
    ],
    "bars": [
      { "id": "hp", "label": "Pontos de Vida", "current": 12, "max": 12, "color": "#ef4444" }
    ],
    "attributes": [
      { "id": "FOR", "name": "Força", "value": 3 },
      { "id": "DES", "name": "Destreza", "value": 1 },
      { "id": "CON", "name": "Constituição", "value": 2 },
      { "id": "INT", "name": "Intelecto", "value": 0 },
      { "id": "SAB", "name": "Sabedoria", "value": 1 },
      { "id": "CAR", "name": "Carisma", "value": 0 }
    ],
    "skills": [
      { "name": "Atletismo", "attr": "FOR", "training": 2, "bonus": 0 },
      { "name": "Percepção", "attr": "SAB", "training": 2, "bonus": 0 }
    ],
    "powers": [
      {
        "id": "pwr_1",
        "name": "Espada Longa",
        "cost": "Ação",
        "formula": "1d8+3",
        "description": "Ataque corpo a corpo cortante."
      }
    ],
    "inventory": [
      {
        "id": "inv_1",
        "icon": "fa-khanda",
        "name": "Espada Longa",
        "qty": 1,
        "slots": "1,5 kg",
        "description": "Versátil (1d10)."
      }
    ],
    "notes": "Anotações do personagem..."
  }
}
```

### 2. Opções suportadas no template
- **`rollRule`** (como os dados são rolados ao clicar em um atributo/perícia):
  - `"dice_pool_d20"`: rola `N` dados `d20` e pega o maior (ou `2d20` menor se atributo `<= 0`), somando bônus (estilo Ordem Paranormal).
  - `"d20_plus_mod"`: rola `1d20 + atributo + bônus` (estilo D&D 5e / Tormenta20).
  - `"d100_under"`: rola `1d100` mostrando o valor alvo (estilo Call of Cthulhu).
  - `"dice_pool_d6"`: rola `N` dados `d6` (estilo sistemas de parada de d6).
- **`theme`**: `"purple"`, `"emerald"`, `"amber"`, `"sky"` ou `"rose"`.
- **`icon`**: qualquer ícone gratuito do [Font Awesome 6](https://fontawesome.com/icons) (ex.: `"fa-dragon"`, `"fa-eye"`, `"fa-hat-wizard"`, `"fa-skull"`).

### 3. Registre o sistema no catálogo
Adicione o caminho do seu arquivo em `templates/registry.json`:

```json
{
  "systems": [
    "./templates/systems/ordem-paranormal.json",
    "./templates/systems/sistema-livre.json",
    "./templates/systems/dnd-5e.json"
  ]
}
```

### 4. Teste localmente e abra um Pull Request
1. Rode a verificação do projeto e os testes: `node scripts/verify.js` e `node scripts/test.js` (sintaxe dos `.js`, JSON dos templates, imports, arquivos referenciados pelo `index.html` e testes de comportamento).
2. Suba um servidor local (`python -m http.server 8080` ou `npx serve .`).
3. Abra a aba **Fichas → + Ficha** e confira se o seu sistema aparece na lista e rola corretamente na **Mesa 3D**.
4. Abra um Pull Request descrevendo o sistema adicionado!

---

## 🌍 English Guide (Adding a System Template)

1. Create a JSON file under `templates/systems/<system-name>.json` following the schema above.
2. Choose one of the supported `rollRule` values (`"dice_pool_d20"`, `"d20_plus_mod"`, `"d100_under"`, `"dice_pool_d6"`), `theme` (`"purple"`, `"emerald"`, `"amber"`, `"sky"`, `"rose"`), and a Font Awesome 6 `icon`.
3. Add `"./templates/systems/<system-name>.json"` to `templates/registry.json`.
4. Test locally over HTTP (`python -m http.server 8080`), run `node scripts/verify.js` and `node scripts/test.js`, and open a Pull Request!

---

## 🌍 Guía en Español (Agregar una Plantilla de Sistema)

1. Crea un archivo JSON en `templates/systems/<nombre-del-sistema>.json` siguiendo la estructura de ejemplo de arriba.
2. Elige uno de los valores de `rollRule` soportados (`"dice_pool_d20"`, `"d20_plus_mod"`, `"d100_under"`, `"dice_pool_d6"`), un `theme` (`"purple"`, `"emerald"`, `"amber"`, `"sky"`, `"rose"`) y un `icon` gratuito de Font Awesome 6.
3. Agrega `"./templates/systems/<nombre-del-sistema>.json"` a `templates/registry.json`.
4. Prueba localmente por HTTP (`python -m http.server 8080`), ejecuta `node scripts/verify.js` y `node scripts/test.js`, y abre un Pull Request.
