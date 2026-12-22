# Juego 3D de My Hero Academia

Proyecto de fans, sin fines comerciales.

**Jugar:** https://jaipromaster.github.io/juego-3D-my-hero-academia/
**Sala de entrenamiento:** https://jaipromaster.github.io/juego-3D-my-hero-academia/entrenamiento.html

También puedes descargar `index.html` y abrirlo en el navegador.

Incluye el campus de la Academia U.A. en la esquina noroeste del mapa (marcado en el minimapa).

## Controles del mundo

| Acción | Tecla |
|---|---|
| Moverse / correr | WASD / Shift |
| Caminar o trotar | T |
| Saltar (dos veces: doble salto) | Espacio |
| Golpe / patada / Delaware Smash | Clic / Q / R |
| Blackwhip / Float / bajar | 2 / 3 / C |
| Potencia OFA / Fa Jin / Gearshift / humo | 1 / F / G / V |
| Rescatar civil | E |
| Pose / saludo / murmurar | H / J / M |
| Mejoras / día y noche | U / N |

## Modificar el juego

El código está en `fuentes/`. Con Node y Python 3 instalados:

```
cd fuentes
npm install
npm run build
```

- `mundo/gemini.html`: mundo base (creado con Gemini).
- `mundo/patch.py`: cambios para integrar a Deku.
- `mundo/deku.js`: animaciones de Deku en el mundo.
- `simulador/`: sala de entrenamiento.

## Créditos

["Izuku Midoriya OFA - MHUR"](https://sketchfab.com/3d-models/izuku-midoriya-ofa-mhur-8083e694950240deaf03779cd46d7c65)
de [Ye ye 2](https://sketchfab.com/Ye_AI_Sh1t), licencia [CC BY 4.0](http://creativecommons.org/licenses/by/4.0/).
Se convirtieron los materiales y se añadieron animaciones.

My Hero Academia y sus personajes pertenecen a sus respectivos dueños. Este proyecto no está afiliado a ellos.
