# 🎲 RPG Helper 3D — Dados con Física Realista y Fichas Modulares

> **Mesa virtual de dados 3D con física realista y gestor modular de fichas para RPG de mesa.**  
> Hecho para quien no tiene dados físicos en casa (o quiere más tensión en las tiradas) y necesita acceder a la ficha con practicidad en el celular o en la computadora.

**Idioma / Language / Idioma:** [Português](./README.md) | [English](./README.en.md) | **[Español](./README.es.md)**

**Úsalo online:** https://lpesposito.github.io/RPG-Helper/

---

## ✨ Qué encuentras en el sitio

### 🎲 Mesa 3D
- **Dados poliédricos 3D:** `D4`, `D6`, `D8`, `D10`, `D12`, `D20` y `D100` con física real (Three.js + Cannon.js).
- **Bandeja dinámica:** alterna entre formato **Rectangular** y **Octogonal** en tiempo real.
- **Modos de tirada:** **Normal**, **Ventaja** (conserva el mayor) y **Desventaja** (conserva el menor), con modificador de `-30` a `+50` y cantidad de `1` a `15` dados.
- **Personalización:** paleta de colores + selector de color libre, cámara orbital (arrastrar/zoom) e historial de las últimas 35 tiradas.
- **En el celular:** el panel de controles se repliega automáticamente mientras los dados ruedan para no tapar la mesa (y puedes plegarlo/desplegarlo cuando quieras).

### 📜 Fichas Modulares
- **Múltiples campañas y personajes/NPCs**, con **Exportar / Importar en `.json`**.
- **Plantillas listas:** **Ordem Paranormal RPG** (barras de `PV`, `SAN`, `PE`, `PD`, 5 atributos y las 28 pericias con grados `+0/+5/+10/+15`) y **Sistema Libre / Modular** para cualquier sistema.
- **Tirada directa desde la ficha:** al hacer clic en atributos, pericias o poderes/rituales, la app lleva a la **Mesa 3D** y lanza los dados según la regla del sistema.
- **Inventario, poderes y notas:** organiza objetos con cantidad y descripción, registra poderes con fórmula de dado y guarda pistas de la sesión.
- **Confirmación antes de eliminar:** borrar una ficha, quitar un campo o un objeto del inventario siempre pide confirmación.
- **Tres idiomas en la app:** Português, English y Español, con selector en la parte superior de la pantalla (la elección queda guardada).

---

## 💾 ¿Dónde se guardan mis datos?

Todo queda **guardado localmente en tu navegador** (`localStorage`), en tu dispositivo — no hay inicio de sesión ni servidor que guarde tus fichas.

- Los datos pertenecen a ese navegador/dispositivo: en otro equipo la lista empieza vacía.
- Borrar los datos del navegador elimina las fichas guardadas.
- Usa **Exportar** (en la pestaña **Fichas**) para descargar un archivo `.json` de respaldo e **Importar** para restaurar o llevar a otro dispositivo.

---

## 📱 ¿Funciona en celular y computadora?

Sí. La interfaz es responsiva (el mismo sitio para celular y PC):

- **Celular/tablet:** toca para tirar, arrastra con un dedo para girar la cámara y usa el gesto de pinza (dos dedos) para zoom; controles y columnas se reorganizan para pantallas pequeñas.
- **Computadora:** mouse para girar la cámara, scroll para zoom y tecla **Espacio** para tirar; **Esc** cierra el diálogo de confirmación de eliminación.

---

## 🗺️ Roadmap

- Versión **descargable para PC** (aplicación instalable), además del uso online actual.

---

## 🤝 ¿Quieres agregar tu sistema de RPG?

La comunidad puede agregar nuevos sistemas (D&D 5e, Tormenta20, Call of Cthulhu, 3D&T, etc.) creando **solo un archivo JSON** en `templates/systems/` y registrándolo en `templates/registry.json`.
Mira el paso a paso completo en **[CONTRIBUTING.md](./CONTRIBUTING.md)** (portugués, inglés y español).

---

## 📄 Licencia

Distribuido bajo la licencia **MIT**. Consulta [LICENSE](./LICENSE) para más información.
