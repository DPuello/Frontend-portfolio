# Portafolio de Juan Daniel Castañeda Puello · Plan de ejecución para GPT Luna

**Encargo.** Rediseña el portafolio existente de ingeniería móvil y frontend como una costa voxel que se recorre con el scroll. Que en diez segundos se entiendan el nombre, la especialidad, las apps publicadas y cómo contactar. Quien se quede a explorar descubrirá una isla jugable, edificios con oficio propio y una ruta que conecta la trayectoria con los proyectos. Los dos recorridos comparten el mismo HTML y la misma página.

## 0. Cómo trabajar con este archivo

Lee el documento completo antes de editar. Trabaja desde la carpeta que contiene package.json y components/portfolio. Ejecuta las fases en orden. Marca cada casilla únicamente con evidencia. Si retomas el trabajo, consulta el registro al final y el diff real. No termines en la primera maqueta. Por cada fase, implementa, ejecuta, inspecciona, corrige y repite la prueba fallida. Si un recurso externo falla, continúa con lo independiente y registra el bloqueo exacto.

- Conserva Next.js, React, TypeScript y Three.js, los idiomas / y /es, anclas, CV, juegos, enlaces y contenido profesional verificable. Mantén el renderizado de servidor de los textos. No inventes logros, fechas, nivel de inglés ni cifras.
- Trabaja en el checkout indicado por el usuario. Hay cambios previos y puede haber otra copia para despliegue. Comprueba git status --short, git remote -v, git log -1 y git diff antes de editar. Protege archivos nuevos sin seguimiento. No restaures en bloque, no fuerces push, no mezcles el radar de empleos, credenciales ni automatizaciones.
- Se permiten cambios estructurales. Evita montar otra portada o página de juego. Usa geometría creada en código, sin fondos ilustrados, renders prerenderizados ni sprites que sustituyan el 3D. Mantén iconos funcionales sencillos donde mejoren la lectura.
- Prioridad de resolución si dos objetivos chocan: acceso al contenido y navegación, legibilidad, continuidad de estados, rendimiento, detalle ambiental. Recorta partículas antes que interacción.
- Ningún fondo de página, sección, tarjeta, banda o pseudoelemento de pantalla completa llevará degradado. Solo se admiten gradientes locales recortados a un efecto del objeto voxel, por ejemplo la luz del faro, un reflejo en agua o sombra de contacto. Deben moverse con su emisor y poder apagarse.

## 1. Diagnóstico y línea base

- [ ] Arranca npm run dev. Revisa la versión local y la publicada en https://frontend-portfolio-weld.vercel.app/es. Documenta diferencias antes de asumir que coinciden. Captura inicio, poblado, proyectos, archivo abierto, experiencia, biografía y contacto en ambos idiomas a 390 y 1440 px. Registra consola, dimensiones, JS transferido, tiempos y un perfil de 15 s al recorrer la página.
- [ ] Sigue los imports desde components/portfolio/portfolio.tsx y document.tsx. Identifica qué componentes se montan realmente. Revisa el orden de globals.css, portfolio.css, coastal.css, portfolio-motion.css y arcade.css en styles/. Busca reglas ganadoras con estilos calculados, incluidas media queries y pseudoelementos. Elimina duplicados al migrar cada sección. Evita añadir otra capa de excepciones al final.
- [ ] En coastal.css hay varias definiciones de .hero, cuadrículas con linear-gradient, franjas repetidas y posiciones de .world-map con bottom fijo. Sustituye su causa por flujo y áreas de grid. Comprueba que una capa transparente del contenido no bloquee el raycast del mapa.
- [ ] world-map.tsx ya contiene cámara ortográfica, selección, observadores y movimiento. terrain-transition.tsx tiene 48 spans en dos filas que comparten progreso. action-drawer.tsx ya anima altura y opacidad. Reutiliza lo que funcione. Inspecciona también viewport-motion.tsx, voxel-objects.tsx, arcade.tsx, career-map.tsx y project-shelf.tsx. Localiza el motor de la isla desde island.tsx, island-view.ts y cat-island.ts. Contrasta con map-world.ts, world-terrain.ts y landmark-model.ts antes de duplicar generadores.
- [ ] Reproduce y registra los problemas con pasos precisos. Prueba cierre durante apertura, cambio de tamaño a mitad del gesto, marcha atrás, carga lenta, zoom, títulos largos y navegación directa por hash. Anota el elemento que salta y qué propiedad cambia.

**Salida de fase:** tabla de problemas con ruta, ancho, captura antes, causa y prueba de regresión. No cambies aún la información profesional.

## 2. Dirección artística y composición

**Escena objetivo.** Mañana despejada junto al agua. El nombre ocupa un claro del cielo. A la derecha se ve la isla de Miga y, más abajo, el embarcadero conecta con un pequeño poblado escalonado. Un sendero de adoquines gira entre edificios. Al bajar, la hierba deja paso al suelo del taller. El mismo sendero reaparece en la trayectoria, sube hasta un observatorio y termina junto al faro. Al volver arriba se recorre el cambio en sentido inverso.

| Uso | Color inicial | Aplicación |
| --- | --- | --- |
| Cielo | #BDEBFA | Plano limpio detrás del nombre |
| Mar | #62C9CD | Superficie de cubos con crestas claras |
| Prado | #9BD477 | Caras superiores, matas y ribera |
| Follaje en sombra | #307762 | Copas y profundidad, sin texto pequeño encima |
| Caliza | #F8F5E8 | Lectura de casos y claros del camino |
| Terracota | #D56745 | Tejados, veletas, detalles de interacción |
| Luz | #FFD16A | Ventanas y acción principal con tinta oscura |
| Tinta | #123844 | Texto, bordes de foco claros y caras profundas |

- [ ] Define tokens CSS y una paleta compartida con la escena. Valida el color renderizado tras iluminación y conversión sRGB. Usa luz solar lateral constante, relleno del cielo y sombra de contacto bajo cada masa. Cada material debe distinguir cara superior, frontal y lateral. Evita cubos de colores aleatorios, contornos negros por bloque y brillo permanente.
- [ ] Usa la familia legible existente para títulos y cuerpo, monoespaciada solo en fechas o indicadores breves. Referencia inicial: h1 clamp(2.6rem, 6.4vw, 6.8rem), h2 clamp(2rem, 4vw, 4.5rem), cuerpo 1–1.125rem, interlínea 1.55, 50–68 caracteres por línea. Ajusta con «Castañeda», «Lanzamientos» y el título más largo en inglés. Permite saltos naturales, sin truncar ni partir palabras normales.
- [ ] El paisaje usa todo el ancho. Reserva una zona tranquila detrás del texto con la misma superficie plana del entorno. Usa espacios de 4/8/12/16/24/32/48/72 px y márgenes fluidos. Limita el ancho de lectura por columna. Evita una sucesión de paneles, cápsulas, marcos con sombra y botones idénticos. El énfasis visual máximo pertenece al nombre y a los proyectos.
- [ ] Entrega primero un corte funcional desde el encabezado hasta el primer caso. Inspecciónalo a 360, 820 y 1440 px antes de propagar el sistema. Deben verse profundidad, sendero y una interacción comprensible sin instrucciones largas.

## 3. Construir el poblado como navegación real

En world-map.tsx separa construcción del modelo, cámara, interacción y ciclo de render. Crea módulos pequeños dentro de components/portfolio solo donde ayuden. Conserva los destinos projects, experience y about. El pueblo tendrá tres siluetas inequívocas incluso visto en miniatura y sin color.

| Destino | Construcción y entorno | Al acercarse o enfocar | Al activar y regresar |
| --- | --- | --- | --- |
| Taller de proyectos | Nave baja, techo de tejas escalonado, lucernario, toldo a rayas de cubos, mesa con móvil y cajas de envío, muelle lateral | El toldo se despliega por bisagra, la ventana se ilumina y aparece una pieza en la mesa | La persiana sube, el camino se enciende hacia proyectos. Al volver se recoge suavemente |
| Molino de experiencia | Torre de piedra que se estrecha, aspas con eje, pasarela de madera, canal y rueda hidráulica | Las aspas ganan velocidad conservando su ángulo, el agua mueve la rueda | Un carro sigue la curva de fechas. Al salir frena sin reiniciar la rotación |
| Casa observatorio | Volúmenes escalonados, azotea, cúpula segmentada, telescopio articulado, enredadera y huerto | El tubo sigue el puntero con límites. En foco apunta a una estrella de latón | La cúpula se abre y el telescopio señala «Sobre mí». Al cerrar vuelve por la misma trayectoria |

- [ ] Modela por módulos reutilizables de 0.20–0.25 unidades como referencia. Empieza con masas grandes y prueba siluetas. Añade huecos retranqueados, aleros, vigas, contraventanas, barandillas, chimeneas, escalones y uno o dos detalles narrativos por edificio. Diferencia altura, orientación y distancia al camino. Evita tres casas clonadas a intervalos iguales.
- [ ] Construye costa irregular por niveles, roca visible, arena húmeda, espuma en tramos, juncos y flores en grupos. Añade un primer plano que enmarque los extremos, un plano medio navegable y nubes de bloques al fondo. Mantén despejadas fachadas, nombres y botones. Generación determinista con semilla fija para evitar parpadeos.
- [ ] Agrupa piezas inmóviles por material y región con InstancedMesh y colores por instancia. Mantén puertas, aspas y telescopio en pivotes independientes. Usa volúmenes de selección simples etiquetados por destino. Calcula raycast solo cuando cambien puntero o cámara, como máximo una vez por fotograma. No recorras cada teja.
- [ ] Vincula cada edificio a un único enlace HTML visible, con nombre claro y href real. Proyecta un anclaje 3D hacia el DOM o reserva una fila alineada con el paisaje. Si dos etiquetas se cruzan, pasa las tres a una fila en flujo o lista vertical. Hover y focus-visible deben destacar la misma construcción. El toque único navega. Arrastrar para hacer scroll nunca activa el enlace. Evita duplicar paradas de Tab en canvas y DOM.
- [ ] Puntero fino: normaliza dentro del canvas a [-1,1]. Prueba giro horizontal máximo ±4°, elevación ±2° y profundidad por capas. Al salir, vuelve al centro amortiguando. Scroll: mueve la cámara por un arco corto que revele el embarcadero y el taller. Combina ambos aportes sobre una pose base, nunca sumes al ángulo del fotograma anterior. Desactiva seguimiento de puntero en táctil. No secuestres la rueda ni el gesto vertical.
- [ ] Ajusta la cámara a la caja envolvente del conjunto con margen para aspas girando y rótulos. En teléfono compacto reordena edificios en una curva poco profunda y simplifica vegetación. Si se vuelven demasiado pequeños, eleva la cámara y aumenta el alto del escenario antes de reducir texto.

**Prueba de salida:** activar las tres casas con ratón, teclado y toque conduce al encabezado correcto sin taparlo. Una persona debe poder distinguir el taller, el molino y el observatorio con los rótulos ocultos en una captura de prueba.

## 4. La transición la hace el terreno

- [ ] Sustituye la franja de spans por una malla persistente de bloques con identidad estable por coordenada. Comparte los bordes con el suelo del poblado. Mantén una sola capa de terreno para los cambios de sección, recortada a la unión visible. Reutiliza el renderer del mundo si encaja con la isla. Evita crear un contexto WebGL por separador. No recrees geometría al cruzar una sección.
- [ ] Cada unión tiene superficie de origen y destino, dirección, altura final, máscara de camino y amplitud. Prueba prado → caliza del taller, caliza → ribera del molino, ribera → jardín del observatorio y jardín → costa del faro. Cambia la forma del borde según la geografía. Nunca repitas la misma cortina rectangular.
- [ ] Para cada unión mide un ancla en flujo. Empieza cuando el borde llega al 90% de la ventana y termina al 20%. Calcula el progreso desde la posición absoluta actual, también al cargar con hash. El color del bloque cambia en el tiempo. En cada instante las caras se leen como áreas planas, sin degradado de fondo. Usa el siguiente esquema como guía.

~~~ts
// Datos estables preparados al crear la malla. u, v y ruido están en [0, 1].
const delay = 0.52 * u + 0.21 * v + 0.07 * ruido
const p = clamp((0.90 * viewportHeight - anchorTop) / (0.70 * viewportHeight), 0, 1)
const t = smoothstep(0, 1, clamp((p - delay) / 0.20, 0, 1))
const y = lerp(baseY, nextY, t) + Math.sin(Math.PI * t) * lift
// Interpolar en espacio lineal sobre la misma instancia y conservar la luz por cara.
color.copy(from).lerp(to, t)
~~~

- [ ] Mantén el levantamiento por debajo de medio bloque. Un desfase en diagonal o siguiendo el camino muestra el cambio por zonas. El acabado al 0% y al 100% debe coincidir con el suelo adyacente sin costura, hueco blanco ni destello. Da al terreno una base sólida que cubra los resquicios. Evita oscurecer texto al pasar por debajo.
- [ ] En calidad alta pasa progreso y atributos al shader si las mediciones lo justifican. En la ruta simple actualiza matrices y colores de instancias visibles y marca needsUpdate una vez por lote. No generes objetos ni actualices React en cada scroll. Si el mundo está fuera de vista, no dibujes. Recalcula anclas después de expandir contenido, cambiar fuentes, rotar pantalla o restaurar historial.
- [ ] Si falta WebGL, usa el mismo perfil de terreno en SVG isométrico ligero con caras sólidas o un borde escalonado CSS. Con movimiento reducido deja el relieve quieto y cambia discretamente el material. Mantén siempre destinos HTML disponibles.
- [ ] Captura cada borde a 0/25/50/75/100% y de vuelta. Compara ida y vuelta en la misma posición. Verifica que el identificador de la malla y el número de instancias sean estables, que no se acumule deriva y que un salto directo a contacto deje el color correcto.

## 5. Contrato de movimiento para cualquier cambio de estado

Inventaría cada control, incluidos los que solo cambian un icono. Para cada uno registra reposo, foco, puntero, pulsación, activo, salida, cancelación, indisponibilidad y carga/error cuando apliquen. Cada cambio visible debe tener tratamiento de ida y de vuelta. Los indicadores críticos de foco y el estado accesible se actualizan de inmediato. El movimiento nunca demora la acción.

| Interacción | Transición propuesta | Interrupción o salida |
| --- | --- | --- |
| Enlaces, navegación y CTA | 100–160 ms de relieve y sombra, indicador de sección que se desliza | 140–200 ms hasta reposo, foco visible aunque el ratón salga |
| Objeto del mapa | 220–420 ms, articulación antes que rebote | Retomar desde la pose actual y amortiguar al perder foco y hover |
| Caso, archivo, mapa y herramientas | 260–380 ms de altura natural, opacidad y gesto sincronizado | 200–300 ms de cierre, con contenido montado hasta terminar |
| Carrusel de archivo | Pista con scroll-snap y flechas que reflejen los límites | El arrastre toma control inmediato, conserva el elemento visible al redimensionar |
| Cambio de idioma | Conservar destino equivalente, actualizar texto y reajustar altura | Volver con historial restaura destino y posición. Usar transición nativa solo si está soportada |
| Isla, selector y contador | Señal local al elegir acción, anticipación, trayectoria, contacto y recuperación | Sustituir objetivo desde la pose actual. Contador al comer, sin reiniciar animales |
| Carga, error o WebGL perdido | Reservar dimensiones, reemplazo suave por vista funcional | Recuperar la escena sin duplicarla ni desplazar el contenido |

- [ ] Usa CSS para estados simples, Web Animations API para dimensiones interrumpibles y reloj del render para 3D. Evita transition: all. Como punto de partida usa cubic-bezier(.22,.8,.24,1) para llegada y cubic-bezier(.4,0,.7,1) para salida. En 3D usa 1 - exp(-k * dt) con dt en segundos acotado al volver de otra pestaña.
- [ ] En ActionDrawer verifica cerrado → abriendo → abierto → cerrando. Captura altura, opacidad y pose visibles antes de cancelar la animación. Ignora callbacks obsoletos con identidad de animación. Escala duración según distancia pendiente. Anima una envoltura sin padding y mide un hijo interior con espaciado. Libera altura fija al terminar. Si el contenido diferido cambia, ajusta el destino con ResizeObserver sin bucle de medición.
- [ ] Sincroniza cofre y archivo, telescopio y herramientas con una única fuente de verdad. Cambia «Abrir» por «Cerrar» cuando corresponda en ambos idiomas. Impide que cerrar un panel dispare otro scroll. Si se cierra con foco dentro, devuélvelo al control. Conserva details/summary funcionales sin JavaScript.
- [ ] Separa los gestos que producen un evento de los que mantienen estado. La flecha impacta y la diana oscila, al cerrar se recupera el arco. La piñata gira por inercia y caen pocos confetis que se retiran. El tren frena al llegar y vuelve al cerrar. La cámara recoge el objetivo. Nada debe reaparecer en su pose inicial de golpe ni repetir el efecto por pasar el ratón.
- [ ] Prueba pulsaciones en 0, 80 y 160 ms, cierre a mitad de carga, salida del puntero mientras hay foco y cambio de preferencia de movimiento en vivo. Con prefers-reduced-motion elimina desplazamientos automáticos, oscilaciones, partículas y paralaje. Mantén la información de estado por texto, forma y contraste.

## 6. Rediseñar el recorrido completo

- [ ] **Cabecera e inicio.** Marca compacta de bloques y navegación directa. Conserva nombre como h1, especialidad, una frase de trabajo real, proyectos, CV y contacto. Elimina la repetición de Bogotá. Resume publicaciones en una línea con enlaces verificables. Evita que el árbol o la isla invadan la descarga del CV. Usa scroll-margin-top según altura real del encabezado.
- [ ] **Isla de Miga.** Integra el muelle con la costa y reduce la duplicación entre selector y botón «Dar empanada». Distingue elegir herramienta de usarla. Permite tierra, agua, árbol y techo mediante toque y teclado. Prueba persecución, nado, escalada, ovillo, saciedad, sueño y relevo. Conserva el progreso al navegar por anclas. El juego es opcional y nunca bloquea el CV.
- [ ] **Proyectos.** Ordena primero las apps publicadas. Una columna editorial con problema, decisión, contribución y resultado comprobable, acompañada de una pequeña demostración vinculada al caso. Axxus puede iluminar una unidad de un edificio, Obra conservar un formulario sin red, SIGAPP mostrar lectura NFC, Rab2b componer módulos y CintIA recorrer una consulta. Identifica las simulaciones. Evita cinco diagramas o dispositivos clonados. Los enlaces a tienda se ven antes de abrir detalles.
- [ ] **Archivo.** La piñata abre una estantería navegable por tacto y teclado. Da pistas del siguiente proyecto sin cortar el texto del activo. Conserva el índice al cerrar. Desactiva las flechas correctamente en extremos y evita dos carruseles anidados.
- [ ] **Experiencia.** Haz que las fechas formen estaciones del sendero. El molino marca la estación visible y el tren conecta hitos solo al interactuar. La lista cronológica HTML permanece legible aunque el mapa esté cerrado. Resume cada trabajo con responsabilidad y evidencia, sin ocultar empresa ni fechas.
- [ ] **Sobre mí.** El observatorio enmarca una biografía directa, formación, idiomas y herramientas por uso. Relaciona herramientas con proyectos reales. Evita listados interminables de insignias. Mantén el telescopio fuera de la caja de texto incluso al girar.
- [ ] **Contacto.** El faro proyecta un haz local sobre el agua. Correo, LinkedIn, GitHub, CV y volver arriba se distinguen claramente. Si agregas copiar correo, comunica éxito solo después de resolver el portapapeles y ofrece selección manual si falla. Mantén mailto funcional.
- [ ] **Reclutadores y agentes.** Desde HTML inicial se accede a especialidad, ubicación, idiomas, experiencia, proyectos y contacto. Revisa un solo h1, jerarquía h2/h3, links rastreables, lang, canonical, hreflang y datos Person coherentes con content.ts. Verifica los PDF de ambos idiomas contra los datos visibles. Añade estilos de impresión que expandan texto útil y oculten canvas y controles decorativos. No incluyas datos privados nuevos.

## 7. Adaptación y rendimiento

| Ancho | Distribución objetivo |
| --- | --- |
| 320–479 | Una columna, nombre y CTA primero, isla y poblado en flujo, destinos apilables, casos con lectura completa |
| 480–767 | Aprovechar horizontal para controles, mantener mapa legible y áreas táctiles separadas |
| 768–1023 | Dos columnas solo si cada una conserva espacio para texto y escena. Probar 820 y paisaje corto |
| 1024–1599 | Composición asimétrica, poblado panorámico y camino editorial continuo |
| ≥1600 | Extender paisaje por los lados y mantener la lectura estable, sin estirar modelos ni párrafos |

- [ ] Usa grid, minmax(0,1fr), min-width:0 y consultas de contenedor donde convenga. Evita alturas rígidas para texto, offsets ligados a una traducción y overflow-x:hidden para encubrir errores. Reserva aspect-ratio del canvas y considera safe-area, zoom 200%, teclado virtual y barras móviles. El scroll horizontal solo vive dentro del archivo cuando sea intencional.
- [ ] Objetivos de accesibilidad: contraste 4.5:1 para texto normal, 3:1 para texto grande y controles, superficies táctiles de 44 × 44 px, foco visible en orden natural, enlace de salto y alternativas de teclado. Los eventos ambientales no se anuncian continuamente a lectores de pantalla.
- [ ] Carga Three.js de forma diferida. Evita que el texto y CTA esperen al motor. Comparte dependencias, materiales y geometrías. Usa un coordinador de fotogramas para escenas activas. Pausa con IntersectionObserver y visibilitychange. En reposo sin cambios no renders continuos. Ante fallo de import o contexto, muestra alternativa y registra diagnóstico en desarrollo. Limpia listeners, GPU, observers y rAF al desmontar.
- [ ] Calibra según tiempo de fotograma observado. Punto de partida: alta 60 fps y DPR máximo 1.75, media 45–60 y 1.35, ahorro 30 y 1.0. Si se excede el presupuesto durante 2 s, reduce primero partículas, sombras dinámicas y densidad, luego resolución. Recupera gradualmente tras 8 s sostenidos con margen. No cambies calidad cada frame ni elimines edificios o controles. Ahorro de datos evita extras no esenciales.
- [ ] Metas iniciales de producción: LCP ≤2.5 s, CLS ≤0.1, INP ≤200 ms en percentil 75 cuando haya datos de campo. En laboratorio toma mediana de tres cargas frías, registra LCP, CLS, TBT y latencia de interacciones aparte. No presentes TBT como INP. Mide tiempos p95 de fotograma en recorrido idéntico, llamadas de dibujo y memoria después de diez aperturas. Apunta a ≤20 ms en escritorio y ≤35 ms en ahorro. Documenta hardware y límites de emulación.
- [ ] Confirma que bajar resolución no modifique las coordenadas de toque. Verifica que no haya dos bucles tras remontar, que la GPU quede inactiva fuera de pantalla y que la memoria se estabilice tras repetir el recorrido.

## 8. Pruebas, entrega y criterio de cierre

Añade pruebas reproducibles con la infraestructura disponible. Si falta un runner de navegador, usa Playwright como dependencia de desarrollo aislada y documenta el comando exacto. Evita ejecutar npm run lint sin revisar el script, pues puede modificar archivos ajenos con --fix.

| Prueba | Pasos mínimos | Resultado exigido |
| --- | --- | --- |
| Composición | / y /es a 320, 360, 390, 430, 768, 820, 1024, 1280, 1440 y 1920. Añadir 844 × 390 y zoom 200% | Sin títulos cortados, objetos sobre texto, dobles barras ni controles inaccesibles |
| Continuidad | Grabar scroll lento, rápido, inversión y saltos por ancla. Revisar cuadros intermedios | Mismos bloques en ambos sentidos, sin gradientes de página, parpadeo ni saltos al cargar |
| Interrupciones | Abrir/cerrar cada panel diez veces, alternar gesto y resumen, cambiar tamaño durante carga | Estado final correcto, foco recuperable, sin altura residual ni scroll inesperado |
| Navegación | Enlaces directos, atrás/adelante, idioma, Tab, Enter, espacio y toque | Cada destino visible bajo cabecera y cada acción accesible sin hover |
| Resiliencia | JS apagado, WebGL denegado, red lenta, contexto perdido, movimiento reducido | CV, proyectos, trayectoria y contacto accesibles, sin huecos gigantes |
| Juego | Comida en cuatro zonas, ovillo, rotación, sueño y llegada de otro animal | Animales llegan al objetivo, contador coherente, scroll táctil libre |
| Publicación | Compilar, iniciar servidor de producción, probar enlaces y PDF, revisar consola | Sin errores nuevos, ambas rutas válidas, archivos correctos y versión identificada |

- [ ] Automatiza comprobaciones de ancho del documento y colisiones de pares relevantes con rectángulos reales de texto y controles. Para el canvas proyecta los límites de edificios y etiquetas en modo de prueba. Revisa visualmente capturas y vídeo, porque el DOM por sí solo no detecta una rama sobre un título.
- [ ] Ejecuta npx tsc --noEmit, pruebas añadidas, npm run build y npm run start -- -p 3233 o un puerto libre. Revisa git diff --check, archivos sin seguimiento y diferencias frente a la línea base. Corrige fallos nuevos y documenta advertencias preexistentes. No desactives reglas de compilación para pasar.
- [ ] Haz una pasada como reclutador sin jugar: identifica rol, abre una app, consulta una decisión técnica, revisa fechas, descarga el CV y encuentra el correo. Haz otra como visitante que explora únicamente por edificios. Ambas deben funcionar.
- [ ] Para cada defecto, guarda reproducción, corrige la causa, repite el caso y vuelve a probar tamaños vecinos y el otro idioma. Cierra tras dos recorridos completos consecutivos sin errores bloqueantes ni regresiones visuales conocidas. Si una prueba no se pudo ejecutar, márcala pendiente y explica por qué.
- [ ] Para una entrega con publicación autorizada, integra solo los cambios revisados sobre la versión remota vigente. Comprueba que el commit desplegado por Vercel corresponde a la versión probada. Abre / y /es en el dominio público y repite navegación, terreno, cofre, mapa, contacto y CV. Si falla, registra el error y conserva disponible la última versión funcional.

## Registro para continuar entre sesiones

Duplica una fila por iteración. No marques aprobado por haber escrito código.

| Fase y fecha | Archivos cambiados | Prueba, idioma y dispositivo | Evidencia antes/después | Fallos pendientes y siguiente acción |
| --- | --- | --- | --- | --- |
| Línea base | Pendiente | Pendiente | Pendiente | Empezar por la sección 1 |

### Iteración de implementación

- Se reconstruyó el poblado con terreno instanciado, tres edificios diferenciados y articulaciones vinculadas al foco y al puntero.
- Se colocó el poblado en el flujo del documento y se añadió una alternativa SVG para equipos sin WebGL.
- Se incorporaron cuatro transiciones de terreno reversibles y se eliminó el degradado de fondo del inicio.
- La compilación de producción terminó correctamente. Pasaron 18 pruebas de Chrome en ambos idiomas, siete anchos, navegación, cierre de paneles, movimiento reducido y alternativa sin WebGL.
- Las capturas locales de 390 y 1440 px se generan con `node scripts/portfolio-preview.cjs` usando el servidor en el puerto 3244. La carpeta de evidencias queda fuera de Git.
- La auditoría de dependencias se corrigió hasta eliminar avisos críticos y altos en la instalación. Persisten avisos moderados.
- Quedan por medir los indicadores de campo, el rendimiento en hardware físico de gama baja y una grabación de movimiento. Los resultados de Chrome emulado cubren una parte de la validación visual.

**Entrega final de Luna.** Incluye enlace verificado si se publicó, commit, capturas comparables de escritorio y móvil, una grabación corta del poblado y el cierre interrumpido, métricas antes/después con condiciones de prueba, comandos ejecutados y limitaciones reales. Distingue siempre dispositivos físicos de emulación.

