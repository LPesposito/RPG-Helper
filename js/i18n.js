/**
 * Internacionalização do RPG Helper 3D (pt-BR, en, es).
 *
 * - `t(key, vars)` traduz uma chave no idioma ativo (fallback: pt-BR).
 * - `setLanguage(lang)` troca o idioma em runtime, persiste no localStorage,
 *   atualiza `<html lang>`, aplica os rótulos estáticos (`data-i18n*`) e avisa
 *   os assinantes registrados via `onLanguageChange` para re-renderizar a UI.
 * - `loadLanguage()` lê o idioma salvo (padrão: pt-BR).
 * - `getMissingKeys(lang)` ajuda os testes a garantir paridade entre idiomas.
 *
 * Os textos de conteúdo dos templates (templates/systems/*.json) e nomes
 * digitados pelo usuário não passam pelo dicionário.
 */

export const LANGUAGE_STORAGE_KEY = 'rpg_helper_3d_lang';
export const DEFAULT_LANGUAGE = 'pt-BR';

export const LANGUAGES = [
  { id: 'pt-BR', short: 'PT', label: 'Português' },
  { id: 'en', short: 'EN', label: 'English' },
  { id: 'es', short: 'ES', label: 'Español' }
];

const DICTIONARIES = {
  'pt-BR': {
    'app.title': 'RPG Helper 3D — Dados & Fichas Modulares',
    'toast.ready': 'Pronto para rolar!',
    'brand.subtitle': 'Mesa 3D & Fichas',
    'nav.table': 'Mesa 3D',
    'nav.sheets': 'Fichas',
    'lang.label': 'Idioma',
    'top.trayShapeTitle': 'Alternar formato da mesa (Retangular / Octogonal)',
    'top.cameraTitle': 'Centralizar Câmera',
    'top.camera': 'Câmera',
    'top.historyTitle': 'Histórico de Rolagens',
    'top.history': 'Histórico',
    'shapes.rectangular': 'Retangular',
    'shapes.octagonal': 'Octogonal',
    'history.title': 'Histórico da Mesa',
    'history.clear': 'Limpar',
    'history.empty': 'Nenhuma rolagem feita ainda.',
    'dock.showTable': 'Ver Mesa',
    'dock.showControls': 'Mostrar Controles',
    'dock.autoHideTitle': 'Ocultar controles automaticamente enquanto os dados rolam',
    'dock.autoHide': 'Auto-ocultar',
    'dice.faces4': '4 faces',
    'dice.faces6': '6 faces',
    'dice.faces8': '8 faces',
    'dice.faces10': '10 faces',
    'dice.faces12': '12 faces',
    'dice.faces20': '20 faces',
    'dice.mod': 'Mod:',
    'dice.qty': 'Qtd:',
    'dice.color': 'Cor:',
    'mode.normal': 'Normal',
    'mode.advantage': 'Vantagem',
    'mode.disadvantage': 'Desvant.',
    'roll.roll': 'Rolar',
    'colors.ruby': 'Rubi',
    'colors.sapphire': 'Safira',
    'colors.emerald': 'Esmeralda',
    'colors.amethyst': 'Ametista',
    'colors.obsidian': 'Obsidiana',
    'colors.customTitle': 'Escolher cor personalizada',
    'roll.advTag': 'VANT',
    'roll.disTag': 'DESV',
    'roll.advFull': 'Vantagem (Maior)',
    'roll.disFull': 'Desvantagem (Menor)',
    'roll.sheetRoll': 'Rolagem da Ficha',
    'roll.invalidFormula': 'Fórmula inválida ({formula}). Use ex: 2d8+2',
    'roll.attrTest': 'Teste de {name} ({id})',
    'hint.d20Higher': '{n}d20 (Maior)',
    'hint.d20Lower': '2d20 (Menor)',
    'rollEngine.target': '(Alvo ≤ {target})',
    'sheets.campaign': 'Campanha',
    'sheets.newCampaignTitle': 'Nova Campanha',
    'sheets.character': 'Personagem / NPC',
    'sheets.newSheetTitle': 'Criar Nova Ficha',
    'sheets.tab': 'Ficha',
    'sheets.exportTitle': 'Exportar Ficha (JSON)',
    'sheets.export': 'Exportar',
    'sheets.importTitle': 'Importar Ficha (JSON)',
    'sheets.import': 'Importar',
    'sheets.deleteTitle': 'Excluir Ficha Atual',
    'sheets.noSheetsOption': 'Nenhuma ficha nesta campanha',
    'sheets.emptyTitle': 'Nenhuma ficha selecionada',
    'sheets.emptyHintBefore': 'Clique no botão',
    'sheets.emptyHintAfter': 'acima para criar seu personagem.',
    'sheets.systemFree': 'Sistema Livre',
    'sheet.barsTitle': 'Barras de Status',
    'sheet.addBar': 'Barra',
    'sheet.attrsTitle': 'Atributos',
    'sheet.attrsHint': 'Clique no botão do atributo para rolar direto na Mesa 3D.',
    'sheet.addAttr': 'Atributo',
    'sheet.powersTitle': 'Poderes, Rituais & Ataques',
    'sheet.powersEmpty': 'Nenhum poder, ritual ou ataque adicionado.',
    'sheet.powerRoll': 'Rolar {formula}',
    'sheet.skillsTitle': 'Perícias',
    'sheet.skillSearchPlaceholder': 'Buscar perícia...',
    'sheet.addSkill': 'Perícia',
    'sheet.skillsEmpty': 'Nenhuma perícia encontrada.',
    'sheet.otherBonusTitle': 'Outros bônus',
    'sheet.invTitle': 'Inventário & Equipamentos',
    'sheet.invHint': 'Toque em um item da lista para ver detalhes e editar.',
    'sheet.addInv': 'Item',
    'sheet.invEmptyBefore': 'Inventário vazio. Clique em',
    'sheet.invEmptyAfter': 'para adicionar equipamentos.',
    'sheet.invNoDesc': 'Sem descrição adicional.',
    'sheet.invQtyMinus': '-1 Qtd',
    'sheet.invQtyPlus': '+1 Qtd',
    'sheet.notesTitle': 'Anotações & Pistas',
    'sheet.notesPlaceholder': 'Escreva pistas, contatos, objetivos da missão...',
    'sheet.removeBarTitle': 'Remover Barra',
    'sheet.removeAttrTitle': 'Remover Atributo',
    'sheet.removePowerTitle': 'Remover Poder',
    'sheet.removeInvTitle': 'Excluir Item',
    'training.destreinado': 'Destreinado (+0)',
    'training.treinado': 'Treinado (+5)',
    'training.veterano': 'Veterano (+10)',
    'training.expert': 'Expert (+15)',
    'confirm.removeBarMessage': 'Remover a barra "{label}"?',
    'confirm.removeAttrMessage': 'Remover o atributo "{name}" ({id})?',
    'confirm.removePowerMessage': 'Remover "{name}" da ficha?',
    'confirm.removeInvMessage': 'Excluir "{name}" do inventário?',
    'confirm.deleteSheetTitle': 'Excluir Ficha',
    'confirm.deleteSheetMessage': 'Tem certeza que deseja excluir a ficha "{name}"? Esta ação não pode ser desfeita.',
    'toast.invRemoved': 'Item removido do inventário.',
    'toast.campaignCreated': 'Campanha "{name}" criada!',
    'toast.sheetCreated': 'Ficha "{name}" criada!',
    'toast.keepOneSheet': 'Mantenha pelo menos 1 ficha na campanha.',
    'toast.sheetDeleted': 'Ficha removida.',
    'toast.sheetExported': 'Ficha exportada em JSON!',
    'toast.sheetImported': 'Ficha "{name}" importada!',
    'toast.invalidSheetJson': 'Arquivo JSON de ficha inválido.',
    'toast.autoHideOn': 'Ocultar UI ao rolar: ATIVADO',
    'toast.autoHideOff': 'Ocultar UI ao rolar: DESATIVADO',
    'toast.diceColorUpdated': 'Cor dos dados atualizada!',
    'toast.customColorApplied': 'Cor personalizada aplicada!',
    'toast.cameraCentered': 'Câmera centralizada',
    'toast.trayShapeChanged': 'Mesa alterada para {shape}',
    'toast.itemUpdated': 'Item atualizado!',
    'toast.itemAdded': 'Adicionado à ficha!',
    'defaults.campaignName': 'Nova Campanha',
    'defaults.newSheetName': 'Novo Agente',
    'defaults.rookieAgent': 'Agente Iniciante',
    'defaults.starterCampaign': 'Ordem Paranormal — Caso 01',
    'defaults.subtitle': 'Personagem',
    'defaults.hpLabel': 'Vida',
    'defaults.attrName': 'Atributo',
    'sheet.systemOrdem': 'Ordem Paranormal',
    'common.cancel': 'Cancelar',
    'common.create': 'Criar',
    'common.confirm': 'Confirmar',
    'common.remove': 'Remover',
    'common.delete': 'Excluir',
    'common.edit': 'Editar',
    'common.add': 'Adicionar',
    'common.close': 'Fechar',
    'modal.newSheet.title': 'Nova Ficha de Personagem',
    'modal.newSheet.nameLabel': 'Nome do Personagem / Criatura',
    'modal.newSheet.namePlaceholder': 'Ex: Arthur Cervero, Zumbi de Sangue...',
    'modal.newSheet.templateLabel': 'Escolha o Template do Sistema',
    'modal.newSheet.create': 'Criar Ficha',
    'modal.newCampaign.nameLabel': 'Nome da Campanha',
    'modal.newCampaign.namePlaceholder': 'Ex: O Segredo na Ilha, Mesa de Sábado...',
    'modal.module.defaultTitle': 'Adicionar Item',
    'modal.module.add': 'Adicionar',
    'modal.module.save': 'Salvar Alterações',
    'modal.templatesEmpty': 'Nenhum template carregado.',
    'modal.templateAuthorBy': 'por {author}',
    'icons.pistol': 'Pistola',
    'icons.swordKnife': 'Espada / Faca',
    'icons.chickenLeg': 'Coxa de Frango',
    'icons.medkit': 'Kit Médico',
    'icons.scrap': 'Sucata / Engren.',
    'icons.skull': 'Caveira',
    'icons.cross': 'Cruz',
    'icons.torch': 'Tocha',
    'icons.lantern': 'Lanterna',
    'icons.backpack': 'Mochila / Caixa',
    'icons.shield': 'Escudo / Colete',
    'icons.grimoire': 'Grimório',
    'modal.bar.titleNew': 'Nova Barra de Status',
    'modal.bar.nameLabel': 'Nome da Barra',
    'modal.bar.namePlaceholder': 'Ex: Mana, Fôlego, Munição...',
    'modal.bar.maxLabel': 'Valor Máximo',
    'modal.bar.colorLabel': 'Cor da Barra',
    'modal.attr.titleNew': 'Novo Atributo',
    'modal.attr.idLabel': 'Sigla',
    'modal.attr.idPlaceholder': 'Ex: SOR',
    'modal.attr.nameLabel': 'Nome Completo',
    'modal.attr.namePlaceholder': 'Ex: Sorte',
    'modal.attr.valueLabel': 'Valor Inicial',
    'modal.power.titleNew': 'Novo Poder, Ritual ou Ataque',
    'modal.power.nameLabel': 'Nome',
    'modal.power.namePlaceholder': 'Ex: Eletrocussão, Revólver...',
    'modal.power.costLabel': 'Custo / Tipo',
    'modal.power.costPlaceholder': 'Ex: 2 PE, Ação Padrão',
    'modal.power.formulaLabel': 'Fórmula de Dado (Opcional)',
    'modal.power.formulaPlaceholder': 'Ex: 3d6+2',
    'modal.power.descLabel': 'Descrição / Efeito',
    'modal.power.descPlaceholder': 'Descreva os efeitos...',
    'modal.skill.titleNew': 'Nova Perícia',
    'modal.skill.nameLabel': 'Nome da Perícia',
    'modal.skill.namePlaceholder': 'Ex: Arcanismo, Condução...',
    'modal.skill.attrLabel': 'Atributo Base',
    'modal.skill.bonusLabel': 'Bônus Inicial',
    'modal.inv.titleEdit': 'Editar Item do Inventário',
    'modal.inv.titleNew': 'Novo Item no Inventário',
    'modal.inv.iconLabel': 'Ícone do Item',
    'modal.inv.nameLabel': 'Nome do Item',
    'modal.inv.namePlaceholder': 'Ex: Pistola 9mm, Pé de Cabra, Amuleto...',
    'modal.inv.qtyLabel': 'Quantidade',
    'modal.inv.slotsLabel': 'Espaço / Categoria / Peso',
    'modal.inv.slotsPlaceholder': 'Ex: 1 Espaço • Cat. I',
    'modal.inv.descLabel': 'Detalhes / Descrição',
    'modal.inv.descPlaceholder': 'Efeitos, munição, regras ou aparência...',
    'modal.defaults.barLabel': 'Recurso',
    'modal.defaults.powerName': 'Habilidade',
    'modal.defaults.skillName': 'Perícia',
    'modal.defaults.invName': 'Item sem nome'
  },
  en: {
    'app.title': 'RPG Helper 3D — Dice & Modular Sheets',
    'toast.ready': 'Ready to roll!',
    'brand.subtitle': '3D Table & Sheets',
    'nav.table': '3D Table',
    'nav.sheets': 'Sheets',
    'lang.label': 'Language',
    'top.trayShapeTitle': 'Toggle table shape (Rectangular / Octagonal)',
    'top.cameraTitle': 'Center Camera',
    'top.camera': 'Camera',
    'top.historyTitle': 'Roll History',
    'top.history': 'History',
    'shapes.rectangular': 'Rectangular',
    'shapes.octagonal': 'Octagonal',
    'history.title': 'Table History',
    'history.clear': 'Clear',
    'history.empty': 'No rolls yet.',
    'dock.showTable': 'Show Table',
    'dock.showControls': 'Show Controls',
    'dock.autoHideTitle': 'Automatically hide controls while the dice roll',
    'dock.autoHide': 'Auto-hide',
    'dice.faces4': '4 faces',
    'dice.faces6': '6 faces',
    'dice.faces8': '8 faces',
    'dice.faces10': '10 faces',
    'dice.faces12': '12 faces',
    'dice.faces20': '20 faces',
    'dice.mod': 'Mod:',
    'dice.qty': 'Qty:',
    'dice.color': 'Color:',
    'mode.normal': 'Normal',
    'mode.advantage': 'Advantage',
    'mode.disadvantage': 'Disadv.',
    'roll.roll': 'Roll',
    'colors.ruby': 'Ruby',
    'colors.sapphire': 'Sapphire',
    'colors.emerald': 'Emerald',
    'colors.amethyst': 'Amethyst',
    'colors.obsidian': 'Obsidian',
    'colors.customTitle': 'Choose custom color',
    'roll.advTag': 'ADV',
    'roll.disTag': 'DIS',
    'roll.advFull': 'Advantage (Highest)',
    'roll.disFull': 'Disadvantage (Lowest)',
    'roll.sheetRoll': 'Sheet Roll',
    'roll.invalidFormula': 'Invalid formula ({formula}). Use e.g. 2d8+2',
    'roll.attrTest': '{name} Test ({id})',
    'hint.d20Higher': '{n}d20 (Highest)',
    'hint.d20Lower': '2d20 (Lowest)',
    'rollEngine.target': '(Target ≤ {target})',
    'sheets.campaign': 'Campaign',
    'sheets.newCampaignTitle': 'New Campaign',
    'sheets.character': 'Character / NPC',
    'sheets.newSheetTitle': 'Create New Sheet',
    'sheets.tab': 'Sheet',
    'sheets.exportTitle': 'Export Sheet (JSON)',
    'sheets.export': 'Export',
    'sheets.importTitle': 'Import Sheet (JSON)',
    'sheets.import': 'Import',
    'sheets.deleteTitle': 'Delete Current Sheet',
    'sheets.noSheetsOption': 'No sheets in this campaign',
    'sheets.emptyTitle': 'No sheet selected',
    'sheets.emptyHintBefore': 'Click the',
    'sheets.emptyHintAfter': 'button above to create your character.',
    'sheets.systemFree': 'Free System',
    'sheet.barsTitle': 'Status Bars',
    'sheet.addBar': 'Bar',
    'sheet.attrsTitle': 'Attributes',
    'sheet.attrsHint': 'Click the attribute button to roll directly on the 3D Table.',
    'sheet.addAttr': 'Attribute',
    'sheet.powersTitle': 'Powers, Rituals & Attacks',
    'sheet.powersEmpty': 'No powers, rituals or attacks added.',
    'sheet.powerRoll': 'Roll {formula}',
    'sheet.skillsTitle': 'Skills',
    'sheet.skillSearchPlaceholder': 'Search skill...',
    'sheet.addSkill': 'Skill',
    'sheet.skillsEmpty': 'No skills found.',
    'sheet.otherBonusTitle': 'Other bonuses',
    'sheet.invTitle': 'Inventory & Equipment',
    'sheet.invHint': 'Tap an item in the list to see details and edit.',
    'sheet.addInv': 'Item',
    'sheet.invEmptyBefore': 'Inventory empty. Click',
    'sheet.invEmptyAfter': 'to add equipment.',
    'sheet.invNoDesc': 'No additional description.',
    'sheet.invQtyMinus': '-1 Qty',
    'sheet.invQtyPlus': '+1 Qty',
    'sheet.notesTitle': 'Notes & Clues',
    'sheet.notesPlaceholder': 'Write clues, contacts, mission goals...',
    'sheet.removeBarTitle': 'Remove Bar',
    'sheet.removeAttrTitle': 'Remove Attribute',
    'sheet.removePowerTitle': 'Remove Power',
    'sheet.removeInvTitle': 'Delete Item',
    'training.destreinado': 'Untrained (+0)',
    'training.treinado': 'Trained (+5)',
    'training.veterano': 'Veteran (+10)',
    'training.expert': 'Expert (+15)',
    'confirm.removeBarMessage': 'Remove the bar "{label}"?',
    'confirm.removeAttrMessage': 'Remove the attribute "{name}" ({id})?',
    'confirm.removePowerMessage': 'Remove "{name}" from the sheet?',
    'confirm.removeInvMessage': 'Delete "{name}" from the inventory?',
    'confirm.deleteSheetTitle': 'Delete Sheet',
    'confirm.deleteSheetMessage': 'Are you sure you want to delete the sheet "{name}"? This action cannot be undone.',
    'toast.invRemoved': 'Item removed from the inventory.',
    'toast.campaignCreated': 'Campaign "{name}" created!',
    'toast.sheetCreated': 'Sheet "{name}" created!',
    'toast.keepOneSheet': 'Keep at least 1 sheet in the campaign.',
    'toast.sheetDeleted': 'Sheet removed.',
    'toast.sheetExported': 'Sheet exported to JSON!',
    'toast.sheetImported': 'Sheet "{name}" imported!',
    'toast.invalidSheetJson': 'Invalid sheet JSON file.',
    'toast.autoHideOn': 'Hide UI while rolling: ON',
    'toast.autoHideOff': 'Hide UI while rolling: OFF',
    'toast.diceColorUpdated': 'Dice color updated!',
    'toast.customColorApplied': 'Custom color applied!',
    'toast.cameraCentered': 'Camera centered',
    'toast.trayShapeChanged': 'Table changed to {shape}',
    'toast.itemUpdated': 'Item updated!',
    'toast.itemAdded': 'Added to the sheet!',
    'defaults.campaignName': 'New Campaign',
    'defaults.newSheetName': 'New Agent',
    'defaults.rookieAgent': 'Rookie Agent',
    'defaults.starterCampaign': 'Ordem Paranormal — Case 01',
    'defaults.subtitle': 'Character',
    'defaults.hpLabel': 'Health',
    'defaults.attrName': 'Attribute',
    'sheet.systemOrdem': 'Ordem Paranormal',
    'common.cancel': 'Cancel',
    'common.create': 'Create',
    'common.confirm': 'Confirm',
    'common.remove': 'Remove',
    'common.delete': 'Delete',
    'common.edit': 'Edit',
    'common.add': 'Add',
    'common.close': 'Close',
    'modal.newSheet.title': 'New Character Sheet',
    'modal.newSheet.nameLabel': 'Character / Creature Name',
    'modal.newSheet.namePlaceholder': 'e.g. Arthur Cervero, Blood Zombie...',
    'modal.newSheet.templateLabel': 'Choose the System Template',
    'modal.newSheet.create': 'Create Sheet',
    'modal.newCampaign.nameLabel': 'Campaign Name',
    'modal.newCampaign.namePlaceholder': 'e.g. The Secret on the Island, Saturday Table...',
    'modal.module.defaultTitle': 'Add Item',
    'modal.module.add': 'Add',
    'modal.module.save': 'Save Changes',
    'modal.templatesEmpty': 'No templates loaded.',
    'modal.templateAuthorBy': 'by {author}',
    'icons.pistol': 'Pistol',
    'icons.swordKnife': 'Sword / Knife',
    'icons.chickenLeg': 'Chicken Leg',
    'icons.medkit': 'Medkit',
    'icons.scrap': 'Scrap / Gears',
    'icons.skull': 'Skull',
    'icons.cross': 'Cross',
    'icons.torch': 'Torch',
    'icons.lantern': 'Lantern',
    'icons.backpack': 'Backpack / Box',
    'icons.shield': 'Shield / Vest',
    'icons.grimoire': 'Grimoire',
    'modal.bar.titleNew': 'New Status Bar',
    'modal.bar.nameLabel': 'Bar Name',
    'modal.bar.namePlaceholder': 'e.g. Mana, Stamina, Ammo...',
    'modal.bar.maxLabel': 'Max Value',
    'modal.bar.colorLabel': 'Bar Color',
    'modal.attr.titleNew': 'New Attribute',
    'modal.attr.idLabel': 'Code',
    'modal.attr.idPlaceholder': 'e.g. LUK',
    'modal.attr.nameLabel': 'Full Name',
    'modal.attr.namePlaceholder': 'e.g. Luck',
    'modal.attr.valueLabel': 'Initial Value',
    'modal.power.titleNew': 'New Power, Ritual or Attack',
    'modal.power.nameLabel': 'Name',
    'modal.power.namePlaceholder': 'e.g. Electrocution, Revolver...',
    'modal.power.costLabel': 'Cost / Type',
    'modal.power.costPlaceholder': 'e.g. 2 PE, Standard Action',
    'modal.power.formulaLabel': 'Dice Formula (Optional)',
    'modal.power.formulaPlaceholder': 'e.g. 3d6+2',
    'modal.power.descLabel': 'Description / Effect',
    'modal.power.descPlaceholder': 'Describe the effects...',
    'modal.skill.titleNew': 'New Skill',
    'modal.skill.nameLabel': 'Skill Name',
    'modal.skill.namePlaceholder': 'e.g. Arcana, Driving...',
    'modal.skill.attrLabel': 'Base Attribute',
    'modal.skill.bonusLabel': 'Initial Bonus',
    'modal.inv.titleEdit': 'Edit Inventory Item',
    'modal.inv.titleNew': 'New Inventory Item',
    'modal.inv.iconLabel': 'Item Icon',
    'modal.inv.nameLabel': 'Item Name',
    'modal.inv.namePlaceholder': 'e.g. 9mm Pistol, Crowbar, Amulet...',
    'modal.inv.qtyLabel': 'Quantity',
    'modal.inv.slotsLabel': 'Space / Category / Weight',
    'modal.inv.slotsPlaceholder': 'e.g. 1 Space • Cat. I',
    'modal.inv.descLabel': 'Details / Description',
    'modal.inv.descPlaceholder': 'Effects, ammo, rules or appearance...',
    'modal.defaults.barLabel': 'Resource',
    'modal.defaults.powerName': 'Ability',
    'modal.defaults.skillName': 'Skill',
    'modal.defaults.invName': 'Unnamed item'
  },
  es: {
    'app.title': 'RPG Helper 3D — Dados y Fichas Modulares',
    'toast.ready': '¡Listo para tirar!',
    'brand.subtitle': 'Mesa 3D y Fichas',
    'nav.table': 'Mesa 3D',
    'nav.sheets': 'Fichas',
    'lang.label': 'Idioma',
    'top.trayShapeTitle': 'Cambiar forma de la mesa (Rectangular / Octogonal)',
    'top.cameraTitle': 'Centrar Cámara',
    'top.camera': 'Cámara',
    'top.historyTitle': 'Historial de Tiradas',
    'top.history': 'Historial',
    'shapes.rectangular': 'Rectangular',
    'shapes.octagonal': 'Octogonal',
    'history.title': 'Historial de la Mesa',
    'history.clear': 'Limpiar',
    'history.empty': 'Aún no hay tiradas.',
    'dock.showTable': 'Ver Mesa',
    'dock.showControls': 'Mostrar Controles',
    'dock.autoHideTitle': 'Ocultar controles automáticamente mientras los dados ruedan',
    'dock.autoHide': 'Auto-ocultar',
    'dice.faces4': '4 caras',
    'dice.faces6': '6 caras',
    'dice.faces8': '8 caras',
    'dice.faces10': '10 caras',
    'dice.faces12': '12 caras',
    'dice.faces20': '20 caras',
    'dice.mod': 'Mod:',
    'dice.qty': 'Cant:',
    'dice.color': 'Color:',
    'mode.normal': 'Normal',
    'mode.advantage': 'Ventaja',
    'mode.disadvantage': 'Desvent.',
    'roll.roll': 'Tirar',
    'colors.ruby': 'Rubí',
    'colors.sapphire': 'Zafiro',
    'colors.emerald': 'Esmeralda',
    'colors.amethyst': 'Amatista',
    'colors.obsidian': 'Obsidiana',
    'colors.customTitle': 'Elegir color personalizado',
    'roll.advTag': 'VENT',
    'roll.disTag': 'DESV',
    'roll.advFull': 'Ventaja (Mayor)',
    'roll.disFull': 'Desventaja (Menor)',
    'roll.sheetRoll': 'Tirada de Ficha',
    'roll.invalidFormula': 'Fórmula inválida ({formula}). Usa p. ej.: 2d8+2',
    'roll.attrTest': 'Prueba de {name} ({id})',
    'hint.d20Higher': '{n}d20 (Mayor)',
    'hint.d20Lower': '2d20 (Menor)',
    'rollEngine.target': '(Objetivo ≤ {target})',
    'sheets.campaign': 'Campaña',
    'sheets.newCampaignTitle': 'Nueva Campaña',
    'sheets.character': 'Personaje / NPC',
    'sheets.newSheetTitle': 'Crear Nueva Ficha',
    'sheets.tab': 'Ficha',
    'sheets.exportTitle': 'Exportar Ficha (JSON)',
    'sheets.export': 'Exportar',
    'sheets.importTitle': 'Importar Ficha (JSON)',
    'sheets.import': 'Importar',
    'sheets.deleteTitle': 'Eliminar Ficha Actual',
    'sheets.noSheetsOption': 'Ninguna ficha en esta campaña',
    'sheets.emptyTitle': 'Ninguna ficha seleccionada',
    'sheets.emptyHintBefore': 'Haz clic en el botón',
    'sheets.emptyHintAfter': 'de arriba para crear tu personaje.',
    'sheets.systemFree': 'Sistema Libre',
    'sheet.barsTitle': 'Barras de Estado',
    'sheet.addBar': 'Barra',
    'sheet.attrsTitle': 'Atributos',
    'sheet.attrsHint': 'Haz clic en el botón del atributo para tirar directamente en la Mesa 3D.',
    'sheet.addAttr': 'Atributo',
    'sheet.powersTitle': 'Poderes, Rituales y Ataques',
    'sheet.powersEmpty': 'Ningún poder, ritual o ataque añadido.',
    'sheet.powerRoll': 'Tirar {formula}',
    'sheet.skillsTitle': 'Pericias',
    'sheet.skillSearchPlaceholder': 'Buscar pericia...',
    'sheet.addSkill': 'Pericia',
    'sheet.skillsEmpty': 'Ninguna pericia encontrada.',
    'sheet.otherBonusTitle': 'Otros bonos',
    'sheet.invTitle': 'Inventario y Equipamiento',
    'sheet.invHint': 'Toca un objeto de la lista para ver detalles y editar.',
    'sheet.addInv': 'Objeto',
    'sheet.invEmptyBefore': 'Inventario vacío. Haz clic en',
    'sheet.invEmptyAfter': 'para añadir equipamiento.',
    'sheet.invNoDesc': 'Sin descripción adicional.',
    'sheet.invQtyMinus': '-1 Cant',
    'sheet.invQtyPlus': '+1 Cant',
    'sheet.notesTitle': 'Notas y Pistas',
    'sheet.notesPlaceholder': 'Escribe pistas, contactos, objetivos de la misión...',
    'sheet.removeBarTitle': 'Eliminar Barra',
    'sheet.removeAttrTitle': 'Eliminar Atributo',
    'sheet.removePowerTitle': 'Eliminar Poder',
    'sheet.removeInvTitle': 'Eliminar Objeto',
    'training.destreinado': 'Sin entrenar (+0)',
    'training.treinado': 'Entrenado (+5)',
    'training.veterano': 'Veterano (+10)',
    'training.expert': 'Experto (+15)',
    'confirm.removeBarMessage': '¿Eliminar la barra "{label}"?',
    'confirm.removeAttrMessage': '¿Eliminar el atributo "{name}" ({id})?',
    'confirm.removePowerMessage': '¿Eliminar "{name}" de la ficha?',
    'confirm.removeInvMessage': '¿Eliminar "{name}" del inventario?',
    'confirm.deleteSheetTitle': 'Eliminar Ficha',
    'confirm.deleteSheetMessage': '¿Seguro que quieres eliminar la ficha "{name}"? Esta acción no se puede deshacer.',
    'toast.invRemoved': 'Objeto eliminado del inventario.',
    'toast.campaignCreated': '¡Campaña "{name}" creada!',
    'toast.sheetCreated': '¡Ficha "{name}" creada!',
    'toast.keepOneSheet': 'Mantén al menos 1 ficha en la campaña.',
    'toast.sheetDeleted': 'Ficha eliminada.',
    'toast.sheetExported': '¡Ficha exportada a JSON!',
    'toast.sheetImported': '¡Ficha "{name}" importada!',
    'toast.invalidSheetJson': 'Archivo JSON de ficha inválido.',
    'toast.autoHideOn': 'Ocultar UI al tirar: ACTIVADO',
    'toast.autoHideOff': 'Ocultar UI al tirar: DESACTIVADO',
    'toast.diceColorUpdated': '¡Color de los dados actualizado!',
    'toast.customColorApplied': '¡Color personalizado aplicado!',
    'toast.cameraCentered': 'Cámara centrada',
    'toast.trayShapeChanged': 'Mesa cambiada a {shape}',
    'toast.itemUpdated': '¡Objeto actualizado!',
    'toast.itemAdded': '¡Añadido a la ficha!',
    'defaults.campaignName': 'Nueva Campaña',
    'defaults.newSheetName': 'Nuevo Agente',
    'defaults.rookieAgent': 'Agente Novato',
    'defaults.starterCampaign': 'Ordem Paranormal — Caso 01',
    'defaults.subtitle': 'Personaje',
    'defaults.hpLabel': 'Vida',
    'defaults.attrName': 'Atributo',
    'sheet.systemOrdem': 'Ordem Paranormal',
    'common.cancel': 'Cancelar',
    'common.create': 'Crear',
    'common.confirm': 'Confirmar',
    'common.remove': 'Eliminar',
    'common.delete': 'Eliminar',
    'common.edit': 'Editar',
    'common.add': 'Agregar',
    'common.close': 'Cerrar',
    'modal.newSheet.title': 'Nueva Ficha de Personaje',
    'modal.newSheet.nameLabel': 'Nombre del Personaje / Criatura',
    'modal.newSheet.namePlaceholder': 'Ej: Arthur Cervero, Zombi de Sangre...',
    'modal.newSheet.templateLabel': 'Elige la Plantilla del Sistema',
    'modal.newSheet.create': 'Crear Ficha',
    'modal.newCampaign.nameLabel': 'Nombre de la Campaña',
    'modal.newCampaign.namePlaceholder': 'Ej: El Secreto en la Isla, Mesa del Sábado...',
    'modal.module.defaultTitle': 'Agregar Ítem',
    'modal.module.add': 'Agregar',
    'modal.module.save': 'Guardar Cambios',
    'modal.templatesEmpty': 'Ninguna plantilla cargada.',
    'modal.templateAuthorBy': 'por {author}',
    'icons.pistol': 'Pistola',
    'icons.swordKnife': 'Espada / Cuchillo',
    'icons.chickenLeg': 'Muslo de Pollo',
    'icons.medkit': 'Botiquín',
    'icons.scrap': 'Chatarra / Engran.',
    'icons.skull': 'Calavera',
    'icons.cross': 'Cruz',
    'icons.torch': 'Antorcha',
    'icons.lantern': 'Linterna',
    'icons.backpack': 'Mochila / Caja',
    'icons.shield': 'Escudo / Chaleco',
    'icons.grimoire': 'Grimorio',
    'modal.bar.titleNew': 'Nueva Barra de Estado',
    'modal.bar.nameLabel': 'Nombre de la Barra',
    'modal.bar.namePlaceholder': 'Ej: Maná, Aguante, Munición...',
    'modal.bar.maxLabel': 'Valor Máximo',
    'modal.bar.colorLabel': 'Color de la Barra',
    'modal.attr.titleNew': 'Nuevo Atributo',
    'modal.attr.idLabel': 'Sigla',
    'modal.attr.idPlaceholder': 'Ej: SUE',
    'modal.attr.nameLabel': 'Nombre Completo',
    'modal.attr.namePlaceholder': 'Ej: Suerte',
    'modal.attr.valueLabel': 'Valor Inicial',
    'modal.power.titleNew': 'Nuevo Poder, Ritual o Ataque',
    'modal.power.nameLabel': 'Nombre',
    'modal.power.namePlaceholder': 'Ej: Electrocución, Revólver...',
    'modal.power.costLabel': 'Coste / Tipo',
    'modal.power.costPlaceholder': 'Ej: 2 PE, Acción Estándar',
    'modal.power.formulaLabel': 'Fórmula de Dado (Opcional)',
    'modal.power.formulaPlaceholder': 'Ej: 3d6+2',
    'modal.power.descLabel': 'Descripción / Efecto',
    'modal.power.descPlaceholder': 'Describe los efectos...',
    'modal.skill.titleNew': 'Nueva Pericia',
    'modal.skill.nameLabel': 'Nombre de la Pericia',
    'modal.skill.namePlaceholder': 'Ej: Arcanismo, Conducción...',
    'modal.skill.attrLabel': 'Atributo Base',
    'modal.skill.bonusLabel': 'Bono Inicial',
    'modal.inv.titleEdit': 'Editar Objeto del Inventario',
    'modal.inv.titleNew': 'Nuevo Objeto en el Inventario',
    'modal.inv.iconLabel': 'Icono del Objeto',
    'modal.inv.nameLabel': 'Nombre del Objeto',
    'modal.inv.namePlaceholder': 'Ej: Pistola 9mm, Palanca, Amuleto...',
    'modal.inv.qtyLabel': 'Cantidad',
    'modal.inv.slotsLabel': 'Espacio / Categoría / Peso',
    'modal.inv.slotsPlaceholder': 'Ej: 1 Espacio • Cat. I',
    'modal.inv.descLabel': 'Detalles / Descripción',
    'modal.inv.descPlaceholder': 'Efectos, munición, reglas o apariencia...',
    'modal.defaults.barLabel': 'Recurso',
    'modal.defaults.powerName': 'Habilidad',
    'modal.defaults.skillName': 'Pericia',
    'modal.defaults.invName': 'Objeto sin nombre'
  }
};

let currentLanguage = DEFAULT_LANGUAGE;
const listeners = new Set();

function hasOwn(obj, key) {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

export function getLanguage() {
  return currentLanguage;
}

/** Locale no formato usado por toLocaleTimeString/Intl (pt-BR, en, es). */
export function getLocale() {
  return currentLanguage;
}

export function getDictionary(lang) {
  return typeof lang === 'string' && hasOwn(DICTIONARIES, lang) ? DICTIONARIES[lang] : null;
}

/** Traduz `key` no idioma ativo; cai para pt-BR e, por fim, devolve a própria chave. */
export function t(key, vars) {
  const active = hasOwn(DICTIONARIES, currentLanguage) ? DICTIONARIES[currentLanguage] : DICTIONARIES[DEFAULT_LANGUAGE];
  let template = hasOwn(active, key) ? active[key] : undefined;
  if (template === undefined) {
    template = hasOwn(DICTIONARIES[DEFAULT_LANGUAGE], key) ? DICTIONARIES[DEFAULT_LANGUAGE][key] : undefined;
  }
  if (template === undefined) return key;
  if (vars) {
    template = template.replace(/\{(\w+)\}/g, (match, name) => (
      hasOwn(vars, name) && vars[name] !== undefined && vars[name] !== null ? String(vars[name]) : match
    ));
  }
  return template;
}

/** Aplica os textos estáticos marcados com data-i18n, data-i18n-placeholder, data-i18n-title e data-i18n-aria-label. */
export function applyStaticTranslations(root) {
  const doc = typeof document !== 'undefined' ? document : null;
  const scope = root && typeof root.querySelectorAll === 'function'
    ? root
    : (root === undefined || root === null ? doc : null);
  if (!scope) return;
  scope.querySelectorAll('[data-i18n]').forEach(el => {
    el.textContent = t(el.dataset.i18n);
  });
  scope.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    el.setAttribute('placeholder', t(el.dataset.i18nPlaceholder));
  });
  scope.querySelectorAll('[data-i18n-title]').forEach(el => {
    el.setAttribute('title', t(el.dataset.i18nTitle));
  });
  scope.querySelectorAll('[data-i18n-aria-label]').forEach(el => {
    el.setAttribute('aria-label', t(el.dataset.i18nAriaLabel));
  });
  if (doc && scope === doc) {
    doc.title = t('app.title');
  }
}

/** Registra um callback chamado após cada troca de idioma; devolve a função para cancelar. */
export function onLanguageChange(fn) {
  if (typeof fn !== 'function') return () => {};
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** Troca o idioma ativo em runtime, persiste e dispara a re-tradução da UI. */
export function setLanguage(lang) {
  if (typeof lang !== 'string' || !hasOwn(DICTIONARIES, lang)) {
    console.warn(`Idioma não suportado: ${String(lang)}`);
    return currentLanguage;
  }
  currentLanguage = lang;
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
  } catch (e) {
    console.warn('Falha ao salvar idioma:', e);
  }
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.lang = lang;
  }
  applyStaticTranslations();
  listeners.forEach(fn => {
    try {
      fn(lang);
    } catch (e) {
      console.warn('Erro no listener de idioma:', e);
    }
  });
  return lang;
}

/** Lê o idioma persistido no localStorage; qualquer valor inválido cai em pt-BR. */
export function loadLanguage() {
  let stored = null;
  try {
    if (typeof localStorage !== 'undefined') stored = localStorage.getItem(LANGUAGE_STORAGE_KEY);
  } catch (e) {
    stored = null;
  }
  currentLanguage = typeof stored === 'string' && hasOwn(DICTIONARIES, stored) ? stored : DEFAULT_LANGUAGE;
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.lang = currentLanguage;
  }
  return currentLanguage;
}

/** Chaves ausentes ou sobrando em `lang` em relação ao idioma padrão (usado nos testes). */
export function getMissingKeys(lang) {
  const base = DICTIONARIES[DEFAULT_LANGUAGE];
  const dict = typeof lang === 'string' && hasOwn(DICTIONARIES, lang) ? DICTIONARIES[lang] : {};
  const allKeys = new Set([...Object.keys(base), ...Object.keys(dict)]);
  return [...allKeys].filter(key => !hasOwn(dict, key) || !hasOwn(base, key));
}

loadLanguage();
