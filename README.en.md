# 🎲 RPG Helper 3D — Realistic Physics Dice & Modular Sheets

> **Virtual 3D dice table with realistic physics and a modular character sheet manager for tabletop RPGs.**  
> Built for players without physical dice at hand (or who want more tension on every roll) who also need quick access to their sheet on phone or computer.

**Idioma / Language / Idioma:** [Português](./README.md) | **[English](./README.en.md)** | [Español](./README.es.md)

**Use online:** https://lpesposito.github.io/RPG-Helper/

---

## ✨ What you will find on the site

### 🎲 3D Table
- **3D polyhedral dice:** `D4`, `D6`, `D8`, `D10`, `D12`, `D20` and `D100` with real physics (Three.js + Cannon.js).
- **Dynamic tray:** switch between **Rectangular** and **Octagonal** shapes in real time.
- **Roll modes:** **Normal**, **Advantage** (keeps the highest) and **Disadvantage** (keeps the lowest), with modifier from `-30` to `+50` and quantity from `1` to `15` dice.
- **Customization:** color palette + free color picker, orbital camera (drag/zoom) and history of the last 35 rolls.
- **On mobile:** the control dock collapses automatically while the dice roll so it does not cover the table (and you can collapse/expand it whenever you want).

### 📜 Modular Sheets
- **Multiple campaigns and characters/NPCs**, with **Export / Import as `.json`**.
- **Ready-made templates:** **Ordem Paranormal RPG** (bars `PV`, `SAN`, `PE`, `PD`, 5 attributes and all 28 skills with grades `+0/+5/+10/+15`) and **Free / Modular System** for any system.
- **Roll straight from the sheet:** clicking attributes, skills or powers/rituals takes you to the **3D Table** and throws the dice according to the system rule.
- **Inventory, powers and notes:** organize items with quantity and description, register powers with a dice formula and keep session clues.
- **Confirmation before deleting:** deleting a sheet, removing a field or an inventory item always asks for confirmation.
- **Three app languages:** Português, English and Español, with a selector at the top of the screen (your choice is saved).

---

## 💾 Where is my data stored?

Everything is **stored locally in your browser** (`localStorage`), on your device — there is no login or server keeping your sheets.

- Data belongs to that browser/device: on another device the list starts empty.
- Clearing browser data erases the saved sheets.
- Use **Export** (on the **Sheets** tab) to download a `.json` backup file and **Import** to restore it or move it to another device.

---

## 📱 Does it work on phone and computer?

Yes. The interface is responsive (same site for phone and PC):

- **Phone/tablet:** tap to roll, drag with one finger to orbit the camera and pinch with two fingers to zoom; controls and columns rearrange for small screens.
- **Computer:** mouse to orbit the camera, scroll to zoom and **Space** to roll; **Esc** closes the delete confirmation dialog.

---

## 🗺️ Roadmap

- **Downloadable PC version** (installable app), in addition to the current online use.

---

## 🤝 Want to add your RPG system?

The community can add new systems (D&D 5e, Tormenta20, Call of Cthulhu, 3D&T, etc.) by creating **just a JSON file** in `templates/systems/` and registering it in `templates/registry.json`.
See the full step-by-step in **[CONTRIBUTING.md](./CONTRIBUTING.md)** (Portuguese, English and Spanish).

---

## 📄 License

Distributed under the **MIT** license. See [LICENSE](./LICENSE) for details.
