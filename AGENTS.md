# AGENTS.md — Guía y Reglas Obligatorias del Proyecto

Este documento define la arquitectura, estructura y reglas **obligatorias** que debe seguir cualquier agente o desarrollador al trabajar en **SlayTheSpire_Multijugador**.

---

## Reglas Obligatorias

1. **Stack tecnológico**
   - **Cliente:** Cocos Creator (`3.8.3`, TypeScript) en `assets/cliente/scripts/`.
   - **Servidor:** Colyseus (`0.16.5`) + Node.js / Express + `@colyseus/schema` en `server/src/`.
   - **Código compartido (cliente y servidor):** `assets/cliente/compartido/`.

2. **Arquitectura desacoplada y data-driven**
   - Todo el contenido de juego (cartas, reliquias, enemigos, estados, encantamientos, eventos y efectos) debe definirse en sus **catálogos de datos** dentro de `assets/cliente/compartido/` y resolverse de forma genérica mediante el motor de servidor:
     - `CombatEngine` (`server/src/engine/CombatEngine.ts`)
     - `CombatActions` (`server/src/engine/CombatActions.ts`)
     - `RelicEngine` (`server/src/engine/RelicEngine.ts`)
     - `ActionQueue` (`server/src/engine/ActionQueue.ts`)
     - Apoyados por `CombatEventBus` (`server/src/engine/CombatEventBus.ts`) y `PlayerStatsHelper` (`server/src/engine/PlayerStatsHelper.ts`).
   - Evitar lógica hardcodeada por ID específico de carta, reliquia o enemigo dentro de controladores o del motor: preferir descriptores declarativos (`DescriptorEfecto`, `DescriptorCondicion`, `DescriptorEfectoAlRecoger`, `DescriptorModificadorPasivo`, `IIntencionPatron`, etc.).
   - Mantener la lógica autoritativa en el servidor; el cliente solo envía mensajes (`MENSAJES`), renderiza el estado sincronizado (`SpireState`) y reproduce la secuencia visual (`EventoVisualCombate` / `CombatSequencer`).

3. **PROHIBIDO tocar archivos de escena, prefabs, metadatos o configuración de Cocos Creator**
   - **NUNCA** crear, modificar ni eliminar archivos `.scene`, `.prefab`, `.meta` ni archivos de configuración internos de Cocos Creator (`settings/`, `profiles/`, `.creator/`, `library/`, `temp/`, `build/`, `tsconfig.json` de Cocos, etc.).
   - **Solo editar archivos `.ts`** (salvo que el usuario pida explícitamente editar un documento como `AGENTS.md`).

4. **Checklist obligatorio para cambios en Cocos Creator o sprites nuevos**
   - Si una tarea requiere cambios manuales en el editor de Cocos Creator (nodos, componentes, referencias en el Inspector, prefabs, escenas) o nuevos recursos visuales/sonoros (`.png`, audio), **listar todos los pasos pendientes en un checklist claro al final de la respuesta con rutas y nombres exactos**.
   - Rutas estándar de sprites cargados por `SpriteManager` (`assets/cliente/scripts/utils/SpriteManager.ts`):
     - Cartas: `assets/resources/cartas/<nombre>.png`
     - Reliquias: `assets/resources/reliquias/<nombre>.png`
     - Entidades (spritesheets de personajes y enemigos): `assets/resources/entidades/<archivo>.png` (registrados en `CatalogoAnimaciones.ts`)
     - Estados: `assets/resources/estados/<nombre>.png` (registrados en `CatalogoVisualCombate.ts`)
     - Intenciones: `assets/resources/intenciones/<nombre>.png` (registrados en `CatalogoVisualCombate.ts`)
     - Iconos de personajes/UI: `assets/resources/iconos/<nombre>.png`
     - Encantamientos: `assets/resources/encantamientos/<nombre>.png`

5. **Verificación de compilación obligatoria**
   - Después de **cada** modificación de código, ejecutar `npm run build` dentro de `server/` para verificar que compila sin errores de TypeScript.
   - Nota: `server/tsconfig.json` incluye tanto `server/src/**/*` como `../assets/cliente/compartido/**/*` con `"strict": true`, por lo que `npm run build` valida tanto el servidor como el código compartido.

6. **Proceso para tareas grandes**
   - Ante cualquier tarea grande o de impacto transversal:
     1. Revisar primero el código existente relacionado.
     2. Plantear dudas concretas al usuario si existen ambigüedades de diseño o comportamiento.
     3. Proponer un plan claro de cambios **antes** de editar archivos.

---

## Estructura del Proyecto

```text
SlayTheSpire_Multijugador/
├── AGENTS.md
├── assets/
│   ├── scene.scene                         # [NO TOCAR] Escena principal de Cocos Creator
│   ├── cliente/
│   │   ├── compartido/                     # Código compartido (cliente + servidor)
│   │   │   ├── GameTypes.ts                # Fases, MENSAJES, economía, PERSONAJES_INFO, EventoVisualCombate
│   │   │   ├── CondicionesYEfectos.ts      # EstadoId, TipoObjetivo, FuenteDanio, EncantamientoId, DescriptorCondicion, DescriptorEfecto
│   │   │   ├── Cartas.ts                   # Catálogo consolidado de cartas, mejoras (+), encantamientos, generación
│   │   │   ├── AlmacenCartas/              # Definiciones de cartas por arquetipo (Combate, Veneno, Ladron, Asesino, Maldicion)
│   │   │   ├── Reliquias.ts                # Catálogo consolidado de reliquias, triggers, contadores, pasivas y probabilidades
│   │   │   ├── AlmacenReliquias/           # Definiciones de reliquias (Iniciales, Neutrales, Combate, Ladron, Asesino)
│   │   │   ├── Enemigos.ts                 # Ambientaciones, escalado por mapa y catálogo ENEMIGOS_INFO con patrones
│   │   │   ├── Eventos.ts                  # Catálogo de eventos individuales/comunitarios (CATALOGO_EVENTOS)
│   │   │   ├── Mapa.ts                     # Configuración y reglas de generación de nodos/pisos del mapa
│   │   │   └── CalculadoraCombate.ts       # Fórmulas compartidas de daño, bloqueo, costos y descripciones dinámicas
│   │   ├── libs/
│   │   │   └── colyseus.js                 # SDK cliente de Colyseus
│   │   ├── prefabs/                        # [NO TOCAR] Prefabs de Cocos Creator
│   │   └── scripts/                        # Código cliente de Cocos Creator (.ts)
│   │       ├── audio/                      # MusicManager.ts
│   │       ├── network/                    # NetworkManager.ts (conexión Colyseus y envío/recepción de mensajes)
│   │       ├── prefabs/                    # ElegirPersonaje.ts
│   │       ├── ui/                         # Controladores de pantalla y vistas (UIManager, CombatController, CombatSequencer,
│   │       │                               #   CombatEntityView, CardView, MapController, MapNodeView, LobbyController,
│   │       │                               #   RewardController, ShopController, CampfireController, ChestController,
│   │       │                               #   EventController, DeckViewerController, RelicTopBarController,
│   │       │                               #   IconoCombateView, TooltipPopupView)
│   │       ├── utils/                      # SpriteManager.ts (carga y caché desde assets/resources/)
│   │       └── visual/                     # CatalogoVisualCombate.ts, CatalogoAnimaciones.ts, SpriteSheetAnimator.ts,
│   │                                       #   CardVfxController.ts, CartaVisualVfx.ts, CartaAgotadaVfx.ts
│   └── resources/                          # Sprites y audio cargados dinámicamente (cartas, reliquias, entidades, estados, intenciones, iconos, encantamientos, botones, audio)
└── server/
    ├── package.json                        # Scripts: build (`tsc`), dev (`nodemon`), start
    ├── tsconfig.json                       # Strict TS; compila src/ y ../assets/cliente/compartido/
    └── src/
        ├── index.ts                        # Servidor Express + Colyseus (define sala "spire_room")
        ├── engine/                         # Motor de combate y reliquias (autoridad del servidor)
        │   ├── ActionQueue.ts              # Cola secuencial de IAccionCombate (límite de seguridad 500) + buffer de EventoVisualCombate
        │   ├── CombatActions.ts            # Acciones atómicas (daño, pérdida HP, bloqueo, estados, robo, energía, oro, muerte, fin de combate)
        │   ├── CombatEngine.ts             # Orquestador del combate, resolución de DescriptorEfecto, turnos y enemigos
        │   ├── CombatEventBus.ts           # Bus de eventos internos de combate (AL_INICIAR_COMBATE, AL_JUGAR_CARTA, etc.)
        │   ├── RelicEngine.ts              # Otorgamiento, triggers, condiciones, contadores y acciones pendientes de reliquias
        │   └── PlayerStatsHelper.ts        # Modificación centralizada de oro y pérdida de HP (evalúa pasivas de reliquias)
        └── rooms/
            ├── SpireRoom.ts                # Sala Colyseus (hasta 4 jugadores), registro de mensajes y coordinación de servicios
            ├── schema/
            │   └── SpireState.ts           # Esquemas sincronizados: SpireState, PlayerState, EnemyState, MapNodeState
            └── services/                   # Servicios desacoplados por fase/sistema
                ├── CombatCoordinator.ts
                ├── MapService.ts
                ├── RewardService.ts
                ├── ChestService.ts
                ├── CampfireService.ts
                ├── ShopService.ts
                └── EventService.ts
```

---

## Convenciones Clave al Agregar Contenido

- **Nueva carta:** agregar la definición en el archivo correspondiente dentro de `assets/cliente/compartido/AlmacenCartas/` usando `DescriptorEfecto` existentes (o extendiendo `CondicionesYEfectos.ts` + `CombatEngine.ts` si requiere un nuevo tipo de efecto). Si introduce un sprite nuevo, listarlo en el checklist con ruta `assets/resources/cartas/<sprite>.png`.
- **Nueva reliquia:** agregar la definición en `assets/cliente/compartido/AlmacenReliquias/` usando `TriggerReliquia`, `DescriptorCondicion`, `DescriptorEfecto`, `efectosAlRecoger` o `modificadorPasivo`. Extender `RelicEngine.ts` / `PlayerStatsHelper.ts` solo si se agrega un nuevo tipo de trigger, condición o pasiva. Listar `assets/resources/reliquias/<icono>.png` en el checklist si aplica.
- **Nuevo enemigo:** registrar en `ENEMIGOS_INFO` (`assets/cliente/compartido/Enemigos.ts`), agregar su configuración de spritesheet en `CATALOGO_ANIMACIONES_ENTIDADES` (`assets/cliente/scripts/visual/CatalogoAnimaciones.ts`) cuando corresponda, y listar el PNG `assets/resources/entidades/<archivo>.png` en el checklist.
- **Nuevo estado o intención:** agregar el ID en `CondicionesYEfectos.ts` o `Enemigos.ts`, su lógica en `CombatEngine.ts` / `CombatActions.ts` / `CalculadoraCombate.ts`, su metadata visual en `CatalogoVisualCombate.ts`, y el PNG correspondiente en el checklist.
- **Fórmulas compartidas:** cualquier cálculo que el cliente necesite previsualizar (daño, bloqueo, costo de cartas, descripciones dinámicas) debe vivir en `CalculadoraCombate.ts` para evitar desincronización entre UI y servidor.
- **Estado sincronizado y red:** nuevos mensajes de red van en `MENSAJES` (`GameTypes.ts`), nuevos campos sincronizados en `SpireState.ts` con decoradores `@type(...)`, y nuevos eventos visuales en la unión discriminada `EventoVisualCombate` (`GameTypes.ts`) consumidos por `CombatSequencer.ts`.
