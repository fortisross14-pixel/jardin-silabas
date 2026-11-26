# Auditoría de la versión anterior (noviembre 2026)

## Sonidos

| Problema | Arreglo |
|---|---|
| Las sílabas se cortaban: se hablaba la sílaba y a los 0,85 s se cancelaba para decir la palabra. | Cola de voz: cada parte espera a que termine la anterior. |
| Voces que leían «me», «pe», «be» como palabras inglesas o como nombre de letra. Solo 30 sílabas tenían apaño. | Toda sílaba suelta se dice con tilde en la vocal («mé», «pé», «trá»), que cualquier voz española lee como sílaba. |
| «ja» se leía como «ja, como jamón» (frase larga, y luego cortada). | Se dice «já». |
| X: la tarjeta «x» decía «equis». | Sílabas reales (xa, xe, xi, xo) con palabras donde suena /ks/ (examen, boxeo, taxi, saxofón). No se aíslan: se dice la palabra. |
| K y W sin apaño. | K → «cá, qué…»; W → «huá, hué…» (como en wasabi, kiwi). |
| En iPad/Safari la voz podía no sonar la primera vez. | Se «desbloquea» la voz con el primer toque. |
| No se podía elegir voz ni velocidad. | ⚙️ Adulto: voz, velocidad y botón de prueba. |

## Contenido equivocado

Ejemplos que no contenían la sílaba que enseñaban (lo detecta ahora un test automático):

- **güe → pingüino** (es pin-**güi**-no) → güe: cigüeña; güi: pingüino
- **os → oso** (es o-so) → ostra · **en → enano** (e-na-no) → enchufe · **un → unicornio** (u-ni-…) → untar
- **us → usar** (u-sar) → autobús · **flu → flauta** (flau-ta) → flúor
- Otros poco claros para una niña: wushu, kung-fu, xenón, lingüista, glifo, cráneo, guerra, yin-yang → cambiados.
- Dos palabras con el mismo dibujo en el juego de imágenes (dudas sin culpa) → test que lo impide.

## Funcionamiento

- La mezcla de opciones estaba sesgada (`sort(() => Math.random() - .5)`) → Fisher–Yates.
- El juego de vocales podía repetir la misma vocal seguida → ya no.
- La pizarra metía el texto tal cual en la página → se escapa.
- Funciones globales con `onclick` en el HTML y un único archivo de 1.250 líneas → módulos.

## Técnica

- Tailwind se cargaba en vivo desde un CDN (no apto para producción, lento y sin internet no va) → Tailwind compilado con Vite.
- Fuentes de Google en cada carga → fuentes incluidas. Para leer se usa **Andika**, diseñada para quien empieza a leer («a» y «g» de escuela).
- Sin conexión no funcionaba → PWA: se instala en la tablet y va sin internet.
- Sin pruebas → 278 tests (separación silábica, datos, voz) que corren antes de cada publicación.

## Novedades para leer acompañada

- **📚 Leemos juntos**: sesiones cortas, el adulto marca «Sola» / «Con ayuda»; lo difícil vuelve a salir.
- **Letras que conoce**: todo (sesiones, palabras y juegos) usa solo lo que se puede leer con ellas.
- **Frases** cortas, incluido su nombre.
- **Puerta de adulto** al abrir (una suma). Se puede quitar.
- **Progreso** para el adulto: qué le cuesta, qué ya lee sola, últimas sesiones.
- **Pizarra**: botón «Separar sílabas» automático.
- Nuevo juego **«Lee y elige el dibujo»**, sin sonido: lectura de verdad.

## Juegos (segunda ronda)

Había juegos casi iguales («Adivina la vocal» / «Escucha y toca», «¿Qué palabra es?» / «Lee y elige el dibujo»). Ahora cada juego trabaja una cosa distinta:

| Juego | Qué trabaja |
|---|---|
| 🔊 Escucha y toca | Oído → letra. Empieza con sílabas y sube a palabras parecidas (une los 3 juegos de escuchar). |
| 👀 Lee y elige el dibujo | Leer sin sonido y entender. |
| ❓ ¿Qué sílaba falta? *(nuevo)* | Sílabas dentro de palabras. |
| 🧩 Construye la palabra | Antes siempre 3 sílabas y con voz. Ahora 2–4 sílabas, con dibujo y una sílaba que sobra. |
| 🫧 Atrapa la sílaba *(nuevo)* | Reconocer rápido entre sílabas parecidas. |
| ✅ ¿Verdad o mentira? *(nuevo)* | Entender frases. |
| 🧠 Memory | Dos modos: MAYÚSCULA ↔ minúscula, o palabra ↔ dibujo. |

Los distractores ahora se parecen a la respuesta (misma consonante o misma vocal), para que haga falta leer y no adivinar.

## Stickers

- De 30 a 60: nuevas colecciones Mar, Bichitos, Comida rica, Espacio y Juegos y música.
- Con un álbum grande casi todo saldría repetido: ahora 2 de cada 3 tarjetas dan uno que falta.
- Al completar una colección: aviso y trofeo 🏆 en el álbum.
