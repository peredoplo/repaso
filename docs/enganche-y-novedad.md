# Que Julia quiera abrir Repaso

Encargo del autor (11 de diciembre de 2026): ver qué se puede traer de lo que se estudió para Numeritis (`docs/enganche-y-novedad.md`, en la rama `funny-wilson-ce9ac0`) y, sobre todo, cómo conseguir que Julia vuelva a usar Repaso: en los últimos exámenes no ha querido ni abrirlo. La parte de Miguel importa menos (queda al final, §7).

Las ideas del autor: que cada bloque sea **lo más corto posible**, **empezar por un test** para ver qué se sabe y qué no, **centrarse solo en lo que no se sepa**, y que ese test sea **como un juego**, parecido a los de Numeritis.

La investigación (Duolingo, Candy Crush, Khan Academy, Deci…) está en el documento de Numeritis y aquí solo se cita (**Numeritis §…**). **[Dato propio]** = medido en este repositorio el 11 de diciembre de 2026; **[Opinión]** = valoración mía; **[Suposición]** = sin comprobar.

## 0. En resumen

- **Tienes razón: es demasiado largo.** Para el último examen de Inglés, Julia tenía *Unit 2* y las *Fichas del aula virtual*: **24 lecciones, 184 pantallas y 165 preguntas**, cada una con tres toques (elegir, «Comprobar», «Continuar»), más 56 mensajes de chat que se pasan de uno en uno. Aunque cada lección es corta, el bloque entero es una montaña. Y lo hace todo, también lo que ya sabe.
- **La propuesta: darle la vuelta.** Primero, **«¿Cuánto sabes ya?»**, un test-juego de unos 8 minutos con dos preguntas de cada lección. Lo que acierta se pone en verde y **no lo tiene que hacer**. Lo que falla se queda como «por aprender», y su camino solo tiene eso. Después, una revancha solo con lo que falló, y el examen de prueba al final.
- **Lo que la engancha es que saber más significa terminar antes.** El premio es menos trabajo, y se gana sabiendo. Es lo que hacen Duolingo («salta a esta unidad») y Khan Academy (el reto del curso). Y con una **cuenta atrás al examen** («Faltan 4 días»), cada día tiene algo concreto y corto que hacer.
- **No hace falta escribir contenido nuevo:** las preguntas del test salen de las lecciones que ya hay, como ya hace el examen de prueba. Sirve para todas las asignaturas y para todas las unidades, también las que ya están hechas.
- **Para las unidades nuevas, bloques más cortos:** un tema por examen (no dos), unas 8 lecciones de una sola cosa y como mucho 5 pantallas cada una.
- **Lo demás de Numeritis, después:** quitar los premios al azar (los animales, que ya no le hacen ilusión) y la racha que se pierde.

## 1. Por qué se le hace largo

**[Dato propio]**, de los YAML de `contenido/`:

| Tema de Julia | Lecciones | Pantallas | Preguntas | Mensajes de chat |
|---|---|---|---|---|
| Inglés · *Unit 1* | 11 | 78 | 70 | 0 |
| Inglés · *Unit 2* | 14 | 110 | 98 | 49 |
| Inglés · *Unit 2 · Fichas* | 10 | 74 | 67 | 7 |
| Natural Sciences · *Unit 1* | 10 | 70 | 65 | 34 |
| Natural Sciences · *Unit 2* | 13 | 87 | 78 | 59 |
| Social Sciences · *Unit 1* | 12 | 86 | 76 | 72 |
| Matemáticas · *Unidades 1 y 2* | 12 | 95 | 83 | 72 |
| Lengua · *Universo Avatar* | 5 | 35 | 31 | 21 |

- **La regla de las 8 pantallas arregló la lección, pero no el bloque.** Desde el 2 de noviembre, cada lección es corta. Pero el tema ha crecido: de 11 lecciones en *Unit 1* a 24 entre las dos de *Unit 2*. Y lo que ve Julia al abrir el camino es la montaña entera.
- **Cada pregunta cuesta tres toques** (elegir, «Comprobar», «Continuar») y espera a que la voz lea la orden y la frase. En un test-juego sería un toque.
- **Todo es igual de obligatorio.** Si ya se sabe *some* y *any*, igualmente hay que hacer sus lecciones para llegar a las siguientes. Es lo que más aburre: hacer lo que ya sabes.
- **[Suposición]** A unos 20-30 segundos por pantalla, *Unit 2* con sus fichas son más de hora y media. No lo he medido: no hay tiempos guardados.

## 2. La propuesta: el test primero

### Cómo sería, para el próximo examen

1. **El primer día, «¿Cuánto sabes ya?»** En la página del tema, arriba, un botón grande: «Juega el test de la *Unit 3* · 8 minutos». Salen dos preguntas de cada lección, por rondas (§3).
2. **El resultado, en el camino.** Cada lección, en verde («¡Ya lo sabes!») o en ámbar («Por aprender»); nunca en rojo, como en los juegos de Numeritis. Arriba, en grande: «Ya sabes 9 de 14». El camino solo lleva a las de ámbar.
3. **Los días siguientes, solo lo que falta.** Cada lección en ámbar se hace como hoy (su chat y sus ejercicios). Si la termina con casi todo bien a la primera, se pone en verde.
4. **La revancha.** Cuando quiera, un test corto solo con lo que estaba en ámbar. Lo que acierta se pone en verde. Cada revancha es más corta que la anterior, y eso se ve.
5. **Al final, el examen de prueba**, como ya está: con nota, de todo el tema, y diciendo qué lecciones repasar.
6. **La cuenta atrás.** En la portada: «Examen de Inglés el martes · Te quedan 3 cosas por aprender». El `tema.yaml` lleva la fecha (`examen: 2026-12-15`).

Lo que está en verde no desaparece: se puede abrir igual. Y lo fallado en el test entra en «Repasa tus fallos», como ahora.

### Por qué creo que funcionará

- **Saber más = terminar antes.** Es un premio que no se gasta como el sobre, porque es justo lo que ella quiere (no estudiar lo que ya sabe) y se gana sabiendo, no haciendo (Numeritis §2.3, Deci).
- **Lo primero que ve es corto y es un juego**, no una lista de 24 lecciones.
- **Empieza por lo que sabe**: «Ya sabes 9 de 14» anima más que un camino vacío.
- **Practicar recordando** (contestar sin haber estudiado antes) ayuda a aprender, también cuando se falla: es la práctica de recuperación, una de las dos técnicas que Dunlosky y otros (2013) ponen por delante (Numeritis §2.3).

### Los riesgos

- **Acertar de chiripa.** Con tres opciones, se acierta una de cada tres sin saber. Con dos preguntas por lección, acertar las dos sin saber pasa una vez de cada nueve. Para bajarlo: en el test, mejor `ordenar` y `escribir` (huecos cortos) que `elegir`, y la lección solo se pone en verde con las dos bien. Y el examen de prueba del final pilla lo que se escape.
- **Que el test salga casi todo en ámbar** si lo hace antes de verlo en clase. Es para los días antes del examen, cuando ya lo ha dado. Si sale todo en ámbar, el texto no debe sonar a suspenso: «Te quedan 12 cosas. Vamos a por ellas».
- **Que se convierta en un examen más.** No hay nota en el test ni en la revancha, solo verde o ámbar. La nota, solo en el examen de prueba, que ya la tiene porque el del cole también.
- **Preguntas que no se entienden sueltas** (las del cuento de Mia, sin el cuento). Se marcan con `test: false` en el YAML, como `repaso: false` en Numeritis, y el validador comprueba que a cada lección le quedan al menos dos.

## 3. El test, como un juego

De los juegos de Numeritis (`src/juegos/motor/`) se puede traer casi todo:

- **Un toque por pregunta.** Al tocar una opción, suena, parpadea en verde o en ámbar y sale la siguiente. Sin «Comprobar» ni «Continuar». En `ordenar`, se corrige al colocar la última ficha. En `escribir`, con Intro.
- **Los fallos se explican al final**, todos juntos, con su `feedback` de siempre. No se corta el ritmo.
- **Por rondas, como los niveles.** *Unit 2* quedaría en tres o cuatro rondas de 7-8 preguntas («Ronda 1: la comida», «Ronda 2: *some* y *any*»…), en el orden del camino. Al acabar cada una, sus lecciones se iluminan en el mapa. Se puede parar entre rondas y seguir otro día.
- **Una racha dentro del juego:** «¡5 seguidas!», con un sonido distinto.

**Lo que no traería de los juegos:**

- **Las vidas.** En un juego, sin vidas se acaba la partida. En el test eso dejaría lecciones sin probar, justo las del final.
- **El reloj.** Julia aún lee despacio en inglés: el reloj mediría la velocidad de leer, no lo que sabe.

**[Opinión]** Las vidas y el reloj sí encajan en la **revancha**, si a Julia le gusta el reto: «Pásate lo que te queda con 3 vidas». Se puede probar después.

**Más adelante,** un juego de vocabulario puro a lo Numeritis, con niveles, vidas y reloj: «Escucha y elige» (🍎 🍌 🥕, ¿cuál es *carrot*?), que sale solo de las `palabras` de los chats, que ya tienen su audio.

## 4. Bloques más cortos, al escribir las unidades nuevas

Con el test, lo largo de un tema importa menos, porque solo se hace lo que falta. Aun así, para las unidades nuevas de Julia:

- **Un tema por examen.** Las fichas del aula virtual van dentro de la unidad, en la lección de su «cosa», no en un tema aparte.
- **Unas 8 lecciones por tema, cada una de una sola cosa** (*some/any*, *Is there any…?*, la comida), que es lo que el test pone en verde o en ámbar. Cada una, con **como mucho 5 pantallas**: un chat de 4 o 5 mensajes y 4 preguntas, que también sirven para el test.
- **Primero, los ejercicios de la ficha**; los parecidos, solo los justos para llegar a 4.
- **El validador** comprobaría las 5 pantallas, las 8 lecciones y que cada lección tiene al menos dos preguntas para el test.

**[Opinión]** No reescribiría los temas que ya pasaron su examen: el test funciona igual con ellos.

## 5. Lo demás de Numeritis que sirve para Julia

- **Los premios.** Los animales al azar del cofre son, por lo que cuentas, lo que se le gastó (Numeritis §1 habla de esto mismo). Propongo que el premio grande sea **acabar en verde**: todo el tema verde abre el cofre del tema. Las pegatinas, del tema y sin azar (las comidas con su voz en inglés), o fuera. Las gemas y los sobres, fuera: con el test ya no hace falta pagar por terminar. **[Opinión]** Si quieres algo de fuera de la pantalla («todo en verde antes del examen = eliges la cena del viernes»), que sea por acabar en verde, no por tiempo ni por lecciones hechas.
- **La racha.** La de hoy vuelve a 0 si un día no juega, y entre exámenes siempre está a 0. La cambiaría por la cuenta atrás al examen, que tiene principio y final.
- **El repaso espaciado** (Numeritis P1): lo que puso en verde hace una semana vuelve en la revancha siguiente, para ver que no se ha olvidado. Necesita guardar la fecha, que es lo mismo que necesita el test.

## 6. Qué haría y en qué orden

1. **Hablar con Julia.** Contarle la idea («si ya lo sabes, no lo haces») y preguntarle qué le aburría. Si dice «lo largo», vamos bien.
2. **El test y el camino en verde y ámbar (M)**, para todas las asignaturas, con las lecciones que ya hay:
   - `src/lib/progreso.ts`: guardar, por lección, si se sabe y la fecha, sin perder lo guardado.
   - Un modo nuevo en `Leccion.tsx`: un toque por pregunta, sin reintentos, por rondas y con las explicaciones al final. Las preguntas salen como en `prepararExamen` (`src/App.tsx`).
   - `Mapa.tsx`: el botón del test arriba, cada lección en verde o en ámbar, el «Ya sabes 9 de 14» y la revancha.
   - `test: false` en el esquema y la regla del validador.
3. **La cuenta atrás (S):** la fecha en el `tema.yaml` y el aviso en la portada.
4. **Probarlo con el próximo examen de Julia** y mirar si lo abre sola, cuánto tarda en el test y si llega al examen de prueba.
5. **Los premios y la racha (S-M)**, según lo que diga ella.
6. **Las reglas para escribir unidades más cortas (§4)**, en la siguiente que me mandes.
7. **El juego de vocabulario (M)**, si el test funciona.

## Lo que decidiste y lo que se hizo (11 de diciembre de 2026)

1. **El test y el camino en verde y ámbar: sí.** Hecho para todos los temas de Julia (los que no son `sinLeer`), con las lecciones que ya había. El test va por rondas de hasta 4 lecciones (2 preguntas de cada una; en *Vertebrate animals*, 4 rondas de unos 2 minutos). La lección con todo bien se pone en verde; con un fallo, en ámbar. Un toque contesta y la siguiente sale sola; los fallos, en ámbar y no en rojo, se explican al final de la ronda. Lo que no se entiende fuera de su lección (las preguntas del cuento) lleva `test: false`, y el validador pide al menos 2 preguntas por lección.
2. **El test, sin vidas ni reloj; y aparte, un juego con vidas y reloj, siempre disponible.** El juego mezcla todas las preguntas del tema: 3 vidas, un reloj por pregunta (que aprieta cada 5 aciertos; si se acaba, cuenta como fallo) y récord. Los fallos también se explican al final.
3. **El examen de la semana que viene:** como aún no está el material, todo se probó con los dos últimos temas, *Vertebrate animals* y *Fichas del aula virtual*. La cuenta atrás está lista: basta con poner `fechaExamen` en el `tema.yaml` del tema nuevo.
4. **Premios que tengan que ver con lo aprendido, con sorpresa y por hacer algo concreto:** en los temas de Julia ya no hay gemas, cofres ni sobres. Cada tema tiene 8 **cromos** de su contenido (en *Vertebrate animals*, un animal de cada grupo con lo que lo hace especial, como el murciélago, el único mamífero que vuela; en las *Fichas*, una comida con su *some*, *any*, *Is* o *Are*). Se ganan con **hazañas**: terminar una ronda, cinco seguidas, una lección sin fallos, pasar algo de ámbar a verde, un 9 en el examen, todo en verde, y dos secretas. No se sabe qué cromo va a salir: sale boca abajo y hay que darle la vuelta, y entonces el narrador lee el dato. El álbum, en «Mis cromos»; las pegatinas que ya tenía siguen ahí.

**El examen que venía (12 de diciembre de 2026):** Social Sciences, *Unidad 2 · La historia*, el primer tema escrito ya para el test: 12 lecciones de una sola cosa, de 5 a 7 pantallas, con sus 8 cromos y la cuenta atrás al miércoles 16. El test son 3 rondas de unos 2 minutos. El reloj del juego da ahora más tiempo a lo que tiene mucho que leer.

**Lo que queda:** hablar con Julia (§6, punto 1) y mirar si lo abre sola, cuánto tarda en el test y si llega al examen de prueba.

## 7. Miguel, más adelante

Lo medido, por si un día hace falta: el 94 % de sus preguntas son de elegir (589 de 626), y en *Mitología*, 27 de las 55 lecciones tienen exactamente el mismo orden (chat, elegir, elegir, chat, elegir, elegir, elegir). Las ideas baratas que salen de lo que ya está grabado:

- una curiosidad del día en su portada;
- al acabar una lección, una pregunta para hacerle a alguien de casa;
- más `ordenar`;
- el giro «¿Quién soy?», con tres pistas dichas.

El test del §2 también le serviría a él, pero no tiene examen: no corre prisa.
