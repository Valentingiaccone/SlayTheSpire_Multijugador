import { SpireState, PlayerState, EnemyState } from "../rooms/schema/SpireState";
import {
    esCartaGratisEsteTurno,
    esCartaGratisHastaJugar,
    incrementarReduccionCostoCarta,
    incrementarReduccionDanioCarta,
    limpiarMarcadoresTemporalesCarta,
    limpiarTodosMarcadoresTemporalesCarta,
    marcarCartaGratisEsteTurno,
    marcarCartaGratisHastaJugar,
    obtenerDataCarta,
    obtenerEncantamientoCarta,
    obtenerIdCartaMejoradaPreservandoExtras,
    obtenerPoderAleatorio,
    obtenerReduccionCostoCombateCarta,
    obtenerReduccionDanioCombateCarta,
    puedeMejorarseCarta
} from "../../../assets/cliente/compartido/Cartas";
import {
    DescriptorEfecto,
    EstadoId,
    FuenteDanio,
    TipoAccionSeleccionMano,
    TipoObjetivo
} from "../../../assets/cliente/compartido/CondicionesYEfectos";
import { CalculadoraCombate } from "../../../assets/cliente/compartido/CalculadoraCombate";
import {
    CONFIG_ENEMIGOS,
    ENEMIGOS_INFO,
    escalarVidaEnemigo,
    esIntencionDeAtaque,
    IEnemigoInfo,
    resolverIntencionPatron,
    sortearRangoEntero
} from "../../../assets/cliente/compartido/Enemigos";
import {
    CONFIG_COMBATE_TRIVIA,
    EventoVisualCombate,
    ICartaDescartadaVisual
} from "../../../assets/cliente/compartido/GameTypes";
import { ActionQueue } from "./ActionQueue";
import { CombatEventBus, EntidadCombate } from "./CombatEventBus";
import {
    AccionAgregarCartaADescarte,
    AccionAgregarCartaAManoODescarte,
    AccionAgregarCartaAPilaRobo,
    AccionAgotarCartaDescarteAzar,
    AccionAplicarDanio,
    AccionAplicarEstado,
    AccionCurarHp,
    AccionEliminarOpcionesIncorrectasDefensa,
    AccionGanarBloqueo,
    AccionGanarEnergia,
    AccionModificarOro,
    AccionPerderHp,
    AccionRobarCartas,
    AccionVerificarFinCombate
} from "./CombatActions";
import { RelicEngine } from "./RelicEngine";

export class CombatEngine {
    private static colaActiva: ActionQueue = new ActionQueue();
    private static busEventos: CombatEventBus = CombatEngine.crearBusConSistemas();
    private static bufferVisualSala: EventoVisualCombate[] = [];

    private static crearBusConSistemas(): CombatEventBus {
        const bus = new CombatEventBus();

        bus.suscribir("AL_INICIAR_COMBATE", ({ state, cola }) => {
            RelicEngine.dispararParaTodos("AL_INICIAR_COMBATE", state, {}, cola);
        });

        bus.suscribir("AL_INICIAR_TURNO", ({ state, cola, jugador }) => {
            RelicEngine.dispararParaJugador("AL_INICIAR_TURNO", state, jugador, {}, cola);
        });

        bus.suscribir("AL_TERMINAR_TURNO", ({ state, cola, jugador }) => {
            RelicEngine.dispararParaJugador("AL_TERMINAR_TURNO", state, jugador, {}, cola);
        });

        bus.suscribir("AL_JUGAR_CARTA", ({ state, cola, jugador, carta, objetivoId }) => {
            RelicEngine.dispararParaJugador(
                "AL_JUGAR_CARTA",
                state,
                jugador,
                { cartaJugada: carta, objetivoId },
                cola
            );

            if (jugador.hp > 0 && state.faseActual === "COMBAT") {
                const danioAlJugar =
                    (jugador.estados.get("ATACAR_AL_JUGAR") || 0) +
                    (jugador.estados.get("ATACAR_AL_JUGAR_TEMPORAL") || 0);
                if (danioAlJugar > 0) {
                    state.enemigos.forEach((enemigo) => {
                        if (enemigo.hp > 0) {
                            cola.encolarAlFinal(
                                new AccionAplicarDanio(
                                    jugador,
                                    enemigo,
                                    danioAlJugar,
                                    "EFECTO_DIRECTO"
                                )
                            );
                        }
                    });
                }

                const escudoAlJugar =
                    (jugador.estados.get("ESCUDO_AL_JUGAR") || 0) +
                    (jugador.estados.get("BLOQUEO_REGENERATIVO") || 0);
                if (escudoAlJugar > 0) {
                    cola.encolarAlFinal(new AccionGanarBloqueo(jugador, escudoAlJugar));
                }

                const manoDeFuego = jugador.estados.get("MANO_DE_FUEGO") || 0;
                if (manoDeFuego > 0) {
                    cola.encolarAlFinal({
                        ejecutar: (st, q) => {
                            if (
                                jugador.hp <= 0 ||
                                st.faseActual !== "COMBAT" ||
                                st.combateFinalizando ||
                                !st.enemigos.some((e) => e.hp > 0)
                            ) {
                                return;
                            }
                            q.encolarAlInicio(
                                new AccionAplicarDanio(
                                    undefined,
                                    jugador,
                                    manoDeFuego,
                                    "EFECTO_DIRECTO"
                                )
                            );
                        }
                    });
                }
            }
        });

        bus.suscribir("AL_INFLIGIR_DANIO", ({ state, cola, atacante, defensor, danioInfligido }) => {
            RelicEngine.dispararParaJugador(
                "AL_INFLIGIR_DANIO",
                state,
                atacante,
                { objetivoId: defensor.uid, danioInfligido },
                cola
            );
        });

        bus.suscribir("AL_RECIBIR_DANIO", ({ state, cola, defensor, atacante, danioRecibido }) => {
            RelicEngine.dispararParaJugador(
                "AL_RECIBIR_DANIO",
                state,
                defensor,
                {
                    atacante,
                    objetivoId: atacante instanceof EnemyState ? atacante.uid : undefined,
                    danioRecibido
                },
                cola
            );
        });

        bus.suscribir("AL_ENEMIGO_RECIBIR_DANIO", ({ state, cola, enemigo, danioRecibido, fuente }) => {
            if (danioRecibido <= 0 || enemigo.hp <= 0 || state.faseActual !== "COMBAT") return;

            if (fuente === "ATAQUE_CARTA" || fuente === "ATAQUE_PROXIMIDAD") {
                const enfurecer = enemigo.estados.get("ENFURECER") || 0;
                if (enfurecer > 0) {
                    cola.encolarAlInicio(new AccionAplicarEstado(enemigo, "FUERZA", enfurecer));
                }

                const furia = enemigo.estados.get("FURIA") || 0;
                if (furia > 0) {
                    cola.encolarAlInicio(
                        new AccionAplicarEstado(enemigo, "FUERZA_TEMPORAL", furia)
                    );
                    cola.encolarAlInicio(new AccionAplicarEstado(enemigo, "FUERZA", furia));
                }
            }

            const invocarLarry = enemigo.estados.get("INVOCAR_LARRY_AL_DANIO") || 0;
            if (invocarLarry > 0) {
                this.invocarEnemigosEnCombate(state, "larry", invocarLarry);
            }
        });

        bus.suscribir("AL_MORIR_ENTIDAD", ({ state, cola, entidadMuerta }) => {
            if (entidadMuerta instanceof EnemyState) {
                RelicEngine.dispararParaTodos(
                    "AL_MORIR_ENEMIGO",
                    state,
                    { objetivoId: entidadMuerta.uid },
                    cola
                );

                const cargasExplosion = entidadMuerta.estados.get("EXPLOSION_CORPORAL") || 0;
                if (cargasExplosion > 0 && entidadMuerta.hpMax > 0 && state.faseActual === "COMBAT") {
                    for (let c = 0; c < cargasExplosion; c++) {
                        state.enemigos.forEach((otroEnemigo) => {
                            if (otroEnemigo.hp > 0 && otroEnemigo.uid !== entidadMuerta.uid) {
                                cola.encolarAlFinal(
                                    new AccionAplicarDanio(
                                        entidadMuerta,
                                        otroEnemigo,
                                        entidadMuerta.hpMax,
                                        "EFECTO_DIRECTO"
                                    )
                                );
                            }
                        });
                    }
                }
            }
        });

        bus.suscribir("AL_FINALIZAR_COMBATE", ({ state, cola }) => {
            RelicEngine.dispararParaTodos("AL_FINALIZAR_COMBATE", state, {}, cola);
        });

        return bus;
    }

    public static obtenerColaActiva(): ActionQueue {
        return this.colaActiva;
    }

    public static obtenerBusEventos(): CombatEventBus {
        return this.busEventos;
    }

    public static procesarColaPendiente(state: SpireState): EventoVisualCombate[] {
        const nuevos = this.colaActiva.procesarTodo(state, this.busEventos);
        if (nuevos.length > 0) {
            this.bufferVisualSala.push(...nuevos);
        }
        return nuevos;
    }

    public static consumirEventosVisuales(): EventoVisualCombate[] {
        const copia = [...this.bufferVisualSala];
        this.bufferVisualSala = [];
        return copia;
    }

    public static obtenerEnemigoActivo(state: SpireState): EnemyState | undefined {
        return state.enemigos.find((e) => e.hp > 0);
    }

    public static calcularCantidadOpcionesDefensa(enemigo: EnemyState): number {
        const extra = enemigo.estados.get("OPCIONES_EXTRA") || 0;
        return Math.min(
            CONFIG_COMBATE_TRIVIA.OPCIONES_DEFENSA_MAX,
            Math.max(2, CONFIG_COMBATE_TRIVIA.OPCIONES_DEFENSA_BASE + extra)
        );
    }

    public static tieneOpcionesIncorrectasEliminables(state: SpireState): boolean {
        if (state.subfaseCombate !== "PREGUNTA_DEFENSA" || state.triviaCombate.revelada) {
            return false;
        }
        const correctaId = state.triviaCombate.opcionCorrectaInterna;
        for (let i = 0; i < state.triviaCombate.opciones.length; i++) {
            const op = state.triviaCombate.opciones[i];
            if (op && !op.eliminada && op.id !== correctaId) {
                return true;
            }
        }
        return false;
    }

    public static crearInstanciaEnemigo(
        enemigoId: string,
        state: SpireState,
        uid: string
    ): EnemyState | null {
        const info = ENEMIGOS_INFO[enemigoId];
        if (!info) return null;

        const cantidadJugadores = Math.max(1, state.jugadores.size);
        const numeroMapa = state.mapaActual || 1;
        const pisoActual = state.pisoActual || 1;

        const hpBaseSorteado = sortearRangoEntero(info.hpMin, info.hpMax);
        const hpEscaladoMapa = escalarVidaEnemigo(hpBaseSorteado, numeroMapa, pisoActual);

        const enemigo = new EnemyState();
        enemigo.uid = uid;
        enemigo.enemigoId = info.id;
        enemigo.nombre = info.nombre;
        enemigo.hpMax = hpEscaladoMapa * cantidadJugadores;
        enemigo.hp = enemigo.hpMax;
        enemigo.indicePatron = 0;

        if (info.estadosIniciales) {
            for (const [estadoKey, configValor] of Object.entries(info.estadosIniciales)) {
                if (configValor === undefined) continue;
                const valorFinal =
                    typeof configValor === "number"
                        ? configValor
                        : configValor.escalarPorJugadores
                        ? configValor.valor * cantidadJugadores
                        : configValor.valor;
                if (valorFinal !== 0) {
                    enemigo.estados.set(estadoKey as EstadoId, valorFinal);
                }
            }
        }

        this.asignarIntencionSorteada(enemigo, info, 0, numeroMapa);
        return enemigo;
    }

    public static asignarIntencionSorteada(
        enemigo: EnemyState,
        info: IEnemigoInfo,
        indicePatron: number,
        numeroMapa: number
    ): void {
        const resuelta = resolverIntencionPatron(info, indicePatron, numeroMapa);
        enemigo.intencionTipo = resuelta.tipo;
        enemigo.intencionValor = resuelta.valor;
        enemigo.intencionBloqueo = resuelta.bloqueo;
        enemigo.intencionGolpes = resuelta.golpes;
        enemigo.intencionInvocarId = resuelta.invocarEnemigoId;
        enemigo.intencionEfectos = resuelta.efectos;
    }

    public static invocarEnemigosEnCombate(
        state: SpireState,
        enemigoIdAInvocar: string,
        cantidad: number
    ): void {
        let vivosActuales = 0;
        state.enemigos.forEach((e) => {
            if (e.hp > 0) vivosActuales++;
        });

        for (let i = 0; i < cantidad; i++) {
            if (vivosActuales >= CONFIG_ENEMIGOS.MAX_ENEMIGOS_SIMULTANEOS_EN_PANTALLA) {
                break;
            }
            const uid = `inv_${enemigoIdAInvocar}_${Date.now()}_${Math.floor(Math.random() * 10000)}_${i}`;
            const nuevo = this.crearInstanciaEnemigo(enemigoIdAInvocar, state, uid);
            if (nuevo) {
                state.enemigos.push(nuevo);
                vivosActuales++;
            }
        }
    }

    public static contarAtaquesEnMano(jugador: PlayerState): number {
        let cant = 0;
        for (let i = 0; i < jugador.mano.length; i++) {
            const c = obtenerDataCarta(jugador.mano[i]);
            if (c?.tipo === "ATAQUE") cant++;
        }
        return cant;
    }

    public static contarHabilidadesEnMano(jugador: PlayerState): number {
        let cant = 0;
        for (let i = 0; i < jugador.mano.length; i++) {
            const c = obtenerDataCarta(jugador.mano[i]);
            if (c?.tipo === "HABILIDAD") cant++;
        }
        return cant;
    }

    private static procesarDescartePorEfecto(
        state: SpireState,
        cola: ActionQueue,
        jugador: PlayerState,
        cartasDescartadasIds: string[]
    ): void {
        if (cartasDescartadasIds.length === 0) return;

        jugador.descartoEnTurno = true;
        jugador.cartasDescartadasTurno += cartasDescartadasIds.length;

        for (const rawId of cartasDescartadasIds) {
            const data = obtenerDataCarta(rawId);
            if (data?.efectosAlDescartar && data.efectosAlDescartar.length > 0) {
                this.encolarEfectos(
                    state,
                    cola,
                    jugador,
                    data.efectosAlDescartar,
                    undefined,
                    undefined,
                    "EFECTO_DIRECTO"
                );
            }
        }
    }

    public static manoTieneSoloAtaques(jugador: PlayerState): boolean {
        for (let i = 0; i < jugador.mano.length; i++) {
            const c = obtenerDataCarta(jugador.mano[i]);
            if (!c || c.tipo !== "ATAQUE") return false;
        }
        return jugador.mano.length > 0;
    }

    public static contarInnatasEnPila(jugador: PlayerState): number {
        let cant = 0;
        for (const id of jugador.pilaRoboInterna) {
            if (obtenerDataCarta(id)?.innato) cant++;
        }
        return cant;
    }

    public static limpiarSeleccionesManoPendientes(jugador: PlayerState): void {
        jugador.seleccionManoPendienteTipo = "";
        jugador.seleccionManoPendienteCantidad = 0;
        jugador.seleccionManoPendienteTitulo = "";
        jugador.seleccionManoPendienteEfectosAlCompletar = [];
        jugador.seleccionManoPendienteParamNumero = 0;
        jugador.colaSeleccionesManoPendientes = [];
    }

    public static resolverObjetivos(
        state: SpireState,
        lanzador: PlayerState,
        tipo: TipoObjetivo,
        objetivoId?: string,
        atacanteContexto?: EntidadCombate
    ): EntidadCombate[] {
        switch (tipo) {
            case "PROPIO":
                return lanzador.hp > 0 ? [lanzador] : [];
            case "ATACANTE":
                return atacanteContexto && atacanteContexto.hp > 0 ? [atacanteContexto] : [];
            case "ENEMIGO": {
                const enemigo = objetivoId
                    ? state.enemigos.find((e) => e.uid === objetivoId && e.hp > 0)
                    : state.enemigos.find((e) => e.hp > 0);
                return enemigo ? [enemigo] : [];
            }
            case "ENEMIGO_ALEATORIO": {
                const vivos = state.enemigos.filter((e) => e.hp > 0);
                if (vivos.length === 0) return [];
                const indiceAleatorio = Math.floor(Math.random() * vivos.length);
                return [vivos[indiceAleatorio]];
            }
            case "TODOS_ENEMIGOS":
                return state.enemigos.filter((e) => e.hp > 0);
            case "ALIADO": {
                if (!objetivoId || objetivoId === lanzador.sessionId) return [];
                const aliado = state.jugadores.get(objetivoId);
                return aliado && aliado.hp > 0 ? [aliado] : [];
            }
            case "OBJETIVO_ALIADO": {
                const targetId = objetivoId || lanzador.sessionId;
                const aliado = state.jugadores.get(targetId);
                return aliado && aliado.hp > 0 ? [aliado] : [];
            }
            case "TODOS_ALIADOS": {
                const vivos: PlayerState[] = [];
                state.jugadores.forEach((j) => {
                    if (j.hp > 0) vivos.push(j);
                });
                return vivos;
            }
            default:
                return [];
        }
    }

    public static encolarEfectos(
        state: SpireState,
        cola: ActionQueue,
        lanzador: PlayerState,
        efectos: DescriptorEfecto[],
        objetivoId?: string,
        atacanteContexto?: EntidadCombate,
        fuentePorDefecto: FuenteDanio = "ATAQUE_CARTA",
        contextoJuego?: {
            energiaGastadaX?: number;
            ataquesPreviosTurno?: number;
            reduccionDanioCombate?: number;
            esCartaDaga?: boolean;
        }
    ): void {
        for (const efecto of efectos) {
            switch (efecto.tipo) {
                case "DANIO": {
                    let golpes = Math.max(1, efecto.repeticiones || 1);
                    if (efecto.repeticionesDinamicas === "ATAQUES_JUGADOS_TURNO") {
                        golpes = Math.max(
                            0,
                            contextoJuego?.ataquesPreviosTurno ?? lanzador.ataquesJugadosTurno
                        );
                    } else if (efecto.repeticionesDinamicas === "HABILIDADES_EN_MANO") {
                        golpes = this.contarHabilidadesEnMano(lanzador);
                    } else if (efecto.repeticionesDinamicas === "ENERGIA_X") {
                        golpes = Math.max(0, contextoJuego?.energiaGastadaX ?? 0);
                    }

                    const fuente = efecto.fuente || fuentePorDefecto;

                    for (let hit = 1; hit <= golpes; hit++) {
                        cola.encolarAlFinal({
                            ejecutar: (st, q) => {
                                const objetivos = this.resolverObjetivos(
                                    st,
                                    lanzador,
                                    efecto.objetivo,
                                    objetivoId,
                                    atacanteContexto
                                );

                                let valorBase = efecto.danioIgualABloqueo
                                    ? lanzador.bloqueo
                                    : efecto.valor;

                                if (
                                    contextoJuego?.reduccionDanioCombate &&
                                    !efecto.danioIgualABloqueo
                                ) {
                                    valorBase = Math.max(
                                        0,
                                        valorBase - contextoJuego.reduccionDanioCombate
                                    );
                                }

                                if (efecto.danioExtraPorAtaqueEnMano) {
                                    valorBase +=
                                        this.contarAtaquesEnMano(lanzador) *
                                        efecto.danioExtraPorAtaqueEnMano;
                                }

                                for (const obj of objetivos) {
                                    const objId = obj instanceof PlayerState ? obj.sessionId : obj.uid;
                                    if (fuente === "ATAQUE_CARTA") {
                                        q.emitirVisual({
                                            tipo: "ATAQUE_EJECUTADO",
                                            atacanteId: lanzador.sessionId,
                                            objetivoId: objId,
                                            indiceGolpe: hit,
                                            totalGolpes: golpes
                                        });
                                    }
                                    q.encolarAlInicio(
                                        new AccionAplicarDanio(lanzador, obj, valorBase, fuente, {
                                            oroPorGolpeAlHp: efecto.oroPorGolpeAlHp,
                                            oroSiMata: efecto.oroSiMata,
                                            multiplicadorFuerza: efecto.multiplicadorFuerza,
                                            esDaga: Boolean(
                                                efecto.esDaga || contextoJuego?.esCartaDaga
                                            )
                                        })
                                    );
                                }
                            }
                        });
                    }
                    break;
                }
                case "BLOQUEO": {
                    const aplicaDestreza = fuentePorDefecto === "ATAQUE_CARTA" ? lanzador : undefined;
                    const objetivos = this.resolverObjetivos(
                        state,
                        lanzador,
                        efecto.objetivo,
                        objetivoId,
                        atacanteContexto
                    );
                    for (const obj of objetivos) {
                        cola.encolarAlFinal(new AccionGanarBloqueo(obj, efecto.valor, aplicaDestreza));
                    }
                    break;
                }
                case "DUPLICAR_BLOQUEO": {
                    cola.encolarAlFinal({
                        ejecutar: (st, q) => {
                            const objetivos = this.resolverObjetivos(
                                st,
                                lanzador,
                                efecto.objetivo,
                                objetivoId,
                                atacanteContexto
                            );
                            for (const obj of objetivos) {
                                if (obj.hp > 0 && obj.bloqueo > 0) {
                                    q.encolarAlInicio(new AccionGanarBloqueo(obj, obj.bloqueo));
                                }
                            }
                        }
                    });
                    break;
                }
                case "APLICAR_ESTADO": {
                    const repeticiones = Math.max(1, efecto.repeticiones || 1);
                    for (let rep = 0; rep < repeticiones; rep++) {
                        cola.encolarAlFinal({
                            ejecutar: (st, q) => {
                                const objetivos = this.resolverObjetivos(
                                    st,
                                    lanzador,
                                    efecto.objetivo,
                                    objetivoId,
                                    atacanteContexto
                                );
                                let valorAplicar = efecto.valor;
                                if (efecto.valorDinamico === "ENERGIA_X") {
                                    const baseX =
                                        Math.max(0, contextoJuego?.energiaGastadaX ?? 0) +
                                        (efecto.bonoValorX || 0);
                                    valorAplicar = efecto.negativo ? -baseX : baseX;
                                }
                                // Esquivar y rodar: la Destreza suma también al bloqueo del siguiente turno
                                if (
                                    efecto.estadoId === "BLOQUEO_SIGUIENTE_TURNO" &&
                                    fuentePorDefecto === "ATAQUE_CARTA"
                                ) {
                                    valorAplicar = CalculadoraCombate.calcularBloqueo(
                                        efecto.valor,
                                        lanzador.estados
                                    );
                                }
                                for (const obj of objetivos) {
                                    q.encolarAlInicio(
                                        new AccionAplicarEstado(obj, efecto.estadoId, valorAplicar)
                                    );
                                }
                            }
                        });
                    }
                    break;
                }
                case "REDUCIR_FUERZA_TEMPORAL": {
                    cola.encolarAlFinal({
                        ejecutar: (st, q) => {
                            if (efecto.valor <= 0) return;
                            const objetivos = this.resolverObjetivos(
                                st,
                                lanzador,
                                efecto.objetivo,
                                objetivoId,
                                atacanteContexto
                            );
                            for (const obj of objetivos) {
                                q.encolarAlInicio(
                                    new AccionAplicarEstado(obj, "RECUPERAR_FUERZA", efecto.valor)
                                );
                                q.encolarAlInicio(
                                    new AccionAplicarEstado(obj, "FUERZA", -efecto.valor)
                                );
                            }
                        }
                    });
                    break;
                }
                case "MULTIPLICAR_ESTADO": {
                    cola.encolarAlFinal({
                        ejecutar: (st, q) => {
                            if (efecto.multiplicador <= 1) return;
                            const objetivos = this.resolverObjetivos(
                                st,
                                lanzador,
                                efecto.objetivo,
                                objetivoId,
                                atacanteContexto
                            );
                            for (const obj of objetivos) {
                                const actual = obj.estados.get(efecto.estadoId) || 0;
                                if (actual > 0) {
                                    const agregado = actual * (efecto.multiplicador - 1);
                                    q.encolarAlInicio(
                                        new AccionAplicarEstado(obj, efecto.estadoId, agregado)
                                    );
                                }
                            }
                        }
                    });
                    break;
                }
                case "ROBAR_CARTA": {
                    const objetivos = this.resolverObjetivos(
                        state,
                        lanzador,
                        efecto.objetivo,
                        objetivoId,
                        atacanteContexto
                    );
                    for (const obj of objetivos) {
                        if (obj instanceof PlayerState) {
                            cola.encolarAlFinal(
                                new AccionRobarCartas(
                                    obj,
                                    efecto.valor,
                                    (arr) => this.mezclarArray(arr),
                                    (j) => this.actualizarContadoresMazo(j)
                                )
                            );
                        }
                    }
                    break;
                }
                case "ROBAR_Y_SI_ES_TIPO": {
                    cola.encolarAlFinal({
                        ejecutar: (st, q) => {
                            if (lanzador.hp <= 0) return;
                            const cantAntes = lanzador.mano.length;
                            const accionRobo = new AccionRobarCartas(
                                lanzador,
                                1,
                                (arr) => this.mezclarArray(arr),
                                (j) => this.actualizarContadoresMazo(j)
                            );
                            accionRobo.ejecutar(st, q);
                            if (lanzador.mano.length > cantAntes) {
                                const cartaRobadaId = lanzador.mano[cantAntes];
                                const dataRobada = obtenerDataCarta(cartaRobadaId);
                                if (
                                    dataRobada?.tipo === efecto.tipoCarta &&
                                    efecto.valorBloqueo > 0
                                ) {
                                    const aplicaDestreza =
                                        fuentePorDefecto === "ATAQUE_CARTA" ? lanzador : undefined;
                                    q.encolarAlInicio(
                                        new AccionGanarBloqueo(
                                            lanzador,
                                            efecto.valorBloqueo,
                                            aplicaDestreza
                                        )
                                    );
                                }
                            }
                        }
                    });
                    break;
                }
                case "ROBAR_HASTA_MANO": {
                    cola.encolarAlFinal({
                        ejecutar: (_st, q) => {
                            if (lanzador.hp <= 0) return;
                            const objetivo = Math.min(
                                CONFIG_COMBATE_TRIVIA.MANO_MAXIMA,
                                Math.max(0, efecto.objetivoMano)
                            );
                            const faltan = Math.max(0, objetivo - lanzador.mano.length);
                            if (faltan > 0) {
                                q.encolarAlInicio(
                                    new AccionRobarCartas(
                                        lanzador,
                                        faltan,
                                        (arr) => this.mezclarArray(arr),
                                        (j) => this.actualizarContadoresMazo(j)
                                    )
                                );
                            }
                        }
                    });
                    break;
                }
                case "SELECCIONAR_CARTAS_PILA_ROBO": {
                    cola.encolarAlFinal({
                        ejecutar: (st, q) => {
                            if (lanzador.hp <= 0 || st.faseActual !== "COMBAT") return;
                            if (
                                lanzador.pilaRoboInterna.length === 0 ||
                                lanzador.mano.length >= CONFIG_COMBATE_TRIVIA.MANO_MAXIMA
                            ) {
                                return;
                            }
                            const espacioMano = Math.max(
                                0,
                                CONFIG_COMBATE_TRIVIA.MANO_MAXIMA - lanzador.mano.length
                            );
                            const cantNecesaria = Math.min(
                                Math.max(1, efecto.cantidad),
                                lanzador.pilaRoboInterna.length,
                                espacioMano
                            );
                            if (cantNecesaria <= 0) return;

                            if (lanzador.pilaRoboInterna.length <= cantNecesaria) {
                                const todosIndices = lanzador.pilaRoboInterna.map((_, idx) => idx);
                                this.aplicarAccionSobreIndicesMano(
                                    st,
                                    q,
                                    lanzador,
                                    efecto.accion,
                                    todosIndices,
                                    []
                                );
                                return;
                            }

                            const titulo = this.construirTituloSeleccionMano(
                                efecto.accion,
                                cantNecesaria
                            );
                            this.encolarSeleccionManoPendiente(
                                lanzador,
                                efecto.accion,
                                cantNecesaria,
                                titulo,
                                []
                            );
                        }
                    });
                    break;
                }
                case "AGREGAR_CARTA_A_MANO": {
                    cola.encolarAlFinal({
                        ejecutar: () => {
                            const copias = Math.max(1, efecto.cantidad || 1);
                            const manoTemp = [...lanzador.mano];
                            for (let i = 0; i < copias; i++) {
                                if (manoTemp.length < CONFIG_COMBATE_TRIVIA.MANO_MAXIMA) {
                                    manoTemp.push(efecto.cartaId);
                                } else {
                                    // Igual que en Slay the Spire: el sobrante va al descarte
                                    lanzador.descarteInterno.push(
                                        limpiarMarcadoresTemporalesCarta(efecto.cartaId)
                                    );
                                }
                            }
                            this.sincronizarArraySchema(lanzador.mano, manoTemp);
                            this.actualizarContadoresMazo(lanzador);
                        }
                    });
                    break;
                }
                case "LLENAR_MANO_CON_CARTA": {
                    cola.encolarAlFinal({
                        ejecutar: (st, q) => {
                            const tipoObj = efecto.objetivo || "PROPIO";
                            const objetivos = this.resolverObjetivos(
                                st,
                                lanzador,
                                tipoObj,
                                objetivoId,
                                atacanteContexto
                            );
                            const limite = Math.min(
                                CONFIG_COMBATE_TRIVIA.MANO_MAXIMA,
                                Math.max(0, efecto.limiteMano ?? CONFIG_COMBATE_TRIVIA.MANO_MAXIMA)
                            );

                            for (const obj of objetivos) {
                                if (!(obj instanceof PlayerState) || obj.hp <= 0) continue;
                                const manoTemp = [...obj.mano];
                                let agregadas = 0;
                                while (manoTemp.length < limite) {
                                    manoTemp.push(efecto.cartaId);
                                    agregadas++;
                                }
                                if (agregadas > 0) {
                                    this.sincronizarArraySchema(obj.mano, manoTemp);
                                    this.actualizarContadoresMazo(obj);
                                    q.emitirVisual({
                                        tipo: "CARTA_AGREGADA_MANO",
                                        jugadorId: obj.sessionId,
                                        cartaId: efecto.cartaId,
                                        cantidad: agregadas
                                    });
                                }
                            }
                        }
                    });
                    break;
                }
                case "AGREGAR_PODER_ALEATORIO_GRATIS_MANO": {
                    cola.encolarAlFinal({
                        ejecutar: (st) => {
                            const copias = Math.max(1, efecto.cantidad || 1);
                            const manoTemp = [...lanzador.mano];
                            const cantJugadores = Math.max(1, st.jugadores.size);

                            for (let i = 0; i < copias; i++) {
                                const poderId = obtenerPoderAleatorio(
                                    lanzador.personajeId,
                                    cantJugadores
                                );
                                if (!poderId) break;

                                if (manoTemp.length < CONFIG_COMBATE_TRIVIA.MANO_MAXIMA) {
                                    manoTemp.push(marcarCartaGratisEsteTurno(poderId));
                                } else {
                                    lanzador.descarteInterno.push(poderId);
                                }
                            }
                            this.sincronizarArraySchema(lanzador.mano, manoTemp);
                            this.actualizarContadoresMazo(lanzador);
                        }
                    });
                    break;
                }
                case "DESCARTAR_CARTA_MANO_AZAR": {
                    cola.encolarAlFinal({
                        ejecutar: (st, q) => {
                            const manoTemp = [...lanzador.mano];
                            const indicesOriginales = manoTemp.map((_, idx) => idx);
                            const cartasDescartadas: ICartaDescartadaVisual[] = [];

                            for (let i = 0; i < efecto.cantidad; i++) {
                                if (manoTemp.length === 0) break;
                                const idxAzar = Math.floor(Math.random() * manoTemp.length);
                                const descartada = manoTemp.splice(idxAzar, 1)[0];
                                const idxOrig = indicesOriginales.splice(idxAzar, 1)[0];
                                if (descartada) {
                                    lanzador.descarteInterno.push(
                                        limpiarMarcadoresTemporalesCarta(descartada)
                                    );
                                    cartasDescartadas.push({
                                        indiceMano: idxOrig,
                                        cartaId: descartada
                                    });
                                }
                            }

                            this.sincronizarArraySchema(lanzador.mano, manoTemp);
                            this.actualizarContadoresMazo(lanzador);

                            if (cartasDescartadas.length > 0) {
                                q.emitirVisual({
                                    tipo: "CARTAS_DESCARTADAS",
                                    jugadorId: lanzador.sessionId,
                                    cartas: cartasDescartadas,
                                    destino: "DESCARTE"
                                });
                                this.procesarDescartePorEfecto(
                                    st,
                                    q,
                                    lanzador,
                                    cartasDescartadas.map((c) => c.cartaId)
                                );
                            }
                        }
                    });
                    break;
                }
                case "DESCARTAR_TODA_LA_MANO_Y_ROBAR": {
                    cola.encolarAlFinal({
                        ejecutar: (st, q) => {
                            const manoActual = [...lanzador.mano];
                            const cantidad = manoActual.length;
                            if (cantidad === 0) return;

                            const cartasDescartadas: ICartaDescartadaVisual[] = [];
                            for (let i = 0; i < manoActual.length; i++) {
                                const c = manoActual[i];
                                lanzador.descarteInterno.push(limpiarMarcadoresTemporalesCarta(c));
                                cartasDescartadas.push({ indiceMano: i, cartaId: c });
                            }

                            this.sincronizarArraySchema(lanzador.mano, []);
                            this.actualizarContadoresMazo(lanzador);

                            q.emitirVisual({
                                tipo: "CARTAS_DESCARTADAS",
                                jugadorId: lanzador.sessionId,
                                cartas: cartasDescartadas,
                                destino: "DESCARTE"
                            });

                            q.encolarAlInicio(
                                new AccionRobarCartas(
                                    lanzador,
                                    cantidad,
                                    (arr) => this.mezclarArray(arr),
                                    (j) => this.actualizarContadoresMazo(j)
                                )
                            );

                            this.procesarDescartePorEfecto(
                                st,
                                q,
                                lanzador,
                                cartasDescartadas.map((c) => c.cartaId)
                            );
                        }
                    });
                    break;
                }
                case "DESCARTAR_MANO_Y_AGREGAR_CARTAS": {
                    cola.encolarAlFinal({
                        ejecutar: (st, q) => {
                            const manoActual = [...lanzador.mano];
                            const cantidad = manoActual.length;
                            if (cantidad === 0) return;

                            const cartasDescartadas: ICartaDescartadaVisual[] = [];
                            for (let i = 0; i < manoActual.length; i++) {
                                const c = manoActual[i];
                                lanzador.descarteInterno.push(limpiarMarcadoresTemporalesCarta(c));
                                cartasDescartadas.push({ indiceMano: i, cartaId: c });
                            }

                            this.sincronizarArraySchema(lanzador.mano, []);
                            this.actualizarContadoresMazo(lanzador);

                            q.emitirVisual({
                                tipo: "CARTAS_DESCARTADAS",
                                jugadorId: lanzador.sessionId,
                                cartas: cartasDescartadas,
                                destino: "DESCARTE"
                            });

                            q.encolarAlInicio(
                                new AccionAgregarCartaAManoODescarte(
                                    lanzador,
                                    efecto.cartaId,
                                    cantidad
                                )
                            );

                            this.procesarDescartePorEfecto(
                                st,
                                q,
                                lanzador,
                                cartasDescartadas.map((c) => c.cartaId)
                            );
                        }
                    });
                    break;
                }
                case "DESCARTAR_CARTAS_MANO_NO_TIPO": {
                    cola.encolarAlFinal({
                        ejecutar: (st, q) => {
                            const manoActual = [...lanzador.mano];
                            const conservadas: string[] = [];
                            const cartasDescartadas: ICartaDescartadaVisual[] = [];

                            for (let i = 0; i < manoActual.length; i++) {
                                const c = manoActual[i];
                                const data = obtenerDataCarta(c);
                                if (data?.tipo === efecto.tipoConservar) {
                                    conservadas.push(c);
                                } else {
                                    lanzador.descarteInterno.push(
                                        limpiarMarcadoresTemporalesCarta(c)
                                    );
                                    cartasDescartadas.push({ indiceMano: i, cartaId: c });
                                }
                            }

                            if (cartasDescartadas.length === 0) return;

                            this.sincronizarArraySchema(lanzador.mano, conservadas);
                            this.actualizarContadoresMazo(lanzador);

                            q.emitirVisual({
                                tipo: "CARTAS_DESCARTADAS",
                                jugadorId: lanzador.sessionId,
                                cartas: cartasDescartadas,
                                destino: "DESCARTE"
                            });

                            this.procesarDescartePorEfecto(
                                st,
                                q,
                                lanzador,
                                cartasDescartadas.map((c) => c.cartaId)
                            );
                        }
                    });
                    break;
                }
                case "SELECCIONAR_CARTAS_MANO": {
                    cola.encolarAlFinal({
                        ejecutar: (st, q) => {
                            if (lanzador.hp <= 0 || st.faseActual !== "COMBAT") return;

                            const elegibles = this.obtenerIndicesElegiblesMano(
                                lanzador,
                                efecto.accion
                            );
                            const cantNecesaria = Math.max(1, efecto.cantidad);
                            const paramNumero = efecto.copias || 0;

                            if (elegibles.length === 0) {
                                if (efecto.efectosAlCompletar && efecto.efectosAlCompletar.length > 0) {
                                    this.encolarEfectos(
                                        st,
                                        q,
                                        lanzador,
                                        efecto.efectosAlCompletar,
                                        undefined,
                                        undefined,
                                        "EFECTO_DIRECTO"
                                    );
                                }
                                return;
                            }

                            // Si la cantidad elegible es igual o menor a N, se resuelve automáticamente
                            if (elegibles.length <= cantNecesaria) {
                                this.aplicarAccionSobreIndicesMano(
                                    st,
                                    q,
                                    lanzador,
                                    efecto.accion,
                                    elegibles,
                                    efecto.efectosAlCompletar || [],
                                    paramNumero
                                );
                                return;
                            }

                            const titulo = this.construirTituloSeleccionMano(
                                efecto.accion,
                                cantNecesaria,
                                paramNumero
                            );
                            this.encolarSeleccionManoPendiente(
                                lanzador,
                                efecto.accion,
                                cantNecesaria,
                                titulo,
                                efecto.efectosAlCompletar || [],
                                paramNumero
                            );
                        }
                    });
                    break;
                }
                case "GANAR_ENERGIA": {
                    const objetivos = this.resolverObjetivos(
                        state,
                        lanzador,
                        efecto.objetivo,
                        objetivoId,
                        atacanteContexto
                    );
                    for (const obj of objetivos) {
                        if (obj instanceof PlayerState) {
                            cola.encolarAlFinal(new AccionGanarEnergia(obj, efecto.valor));
                        }
                    }
                    break;
                }
                case "CURAR_HP": {
                    const objetivos = this.resolverObjetivos(
                        state,
                        lanzador,
                        efecto.objetivo,
                        objetivoId,
                        atacanteContexto
                    );
                    for (const obj of objetivos) {
                        cola.encolarAlFinal(new AccionCurarHp(obj, efecto.valor));
                    }
                    break;
                }
                case "PERDER_HP": {
                    const objetivos = this.resolverObjetivos(
                        state,
                        lanzador,
                        efecto.objetivo,
                        objetivoId,
                        atacanteContexto
                    );
                    for (const obj of objetivos) {
                        cola.encolarAlFinal(new AccionPerderHp(obj, efecto.valor, lanzador));
                    }
                    break;
                }
                case "GANAR_ORO": {
                    cola.encolarAlFinal(new AccionModificarOro(lanzador, efecto.valor));
                    break;
                }
                case "APUESTA_ORO": {
                    cola.encolarAlFinal({
                        ejecutar: (_st, q) => {
                            const gano = Math.random() * 100 < efecto.probabilidadExito;
                            const delta = gano ? efecto.oroGanado : -efecto.oroPerdido;
                            q.encolarAlInicio(new AccionModificarOro(lanzador, delta));
                        }
                    });
                    break;
                }
                case "REPARTIR_ORO_ALIADOS": {
                    cola.encolarAlFinal({
                        ejecutar: (st, q) => {
                            const otrosAliados: PlayerState[] = [];
                            st.jugadores.forEach((j) => {
                                if (j.sessionId !== lanzador.sessionId && j.hp > 0) {
                                    otrosAliados.push(j);
                                }
                            });
                            if (otrosAliados.length === 0 || lanzador.oro <= 0) return;

                            const oroARepartir = Math.floor(lanzador.oro * efecto.porcentaje);
                            if (oroARepartir <= 0) return;

                            const porAliado = Math.floor(oroARepartir / otrosAliados.length);
                            const gastoTotal = porAliado * otrosAliados.length;
                            if (gastoTotal <= 0) return;

                            q.encolarAlInicio(new AccionModificarOro(lanzador, -gastoTotal));
                            for (const aliado of otrosAliados) {
                                q.encolarAlInicio(new AccionModificarOro(aliado, porAliado));
                            }
                        }
                    });
                    break;
                }
                case "ORO_IGUAL_A_BLOQUEO": {
                    cola.encolarAlFinal({
                        ejecutar: (_st, q) => {
                            if (lanzador.bloqueo > 0) {
                                q.encolarAlInicio(new AccionModificarOro(lanzador, lanzador.bloqueo));
                            }
                        }
                    });
                    break;
                }
                case "FUERZA_POR_CADA_ORO": {
                    cola.encolarAlFinal({
                        ejecutar: (_st, q) => {
                            if (efecto.cadaCuantoOro <= 0) return;
                            const tramos = Math.floor(lanzador.oro / efecto.cadaCuantoOro);
                            const fuerzaTotal = tramos * efecto.fuerzaGanada;
                            if (fuerzaTotal > 0) {
                                q.encolarAlInicio(
                                    new AccionAplicarEstado(lanzador, "FUERZA", fuerzaTotal)
                                );
                            }
                        }
                    });
                    break;
                }
                case "BLOQUEO_POR_ORO": {
                    cola.encolarAlFinal({
                        ejecutar: (_st, q) => {
                            if (efecto.cadaCuantoOro <= 0) return;
                            const tramos = Math.floor(lanzador.oro / efecto.cadaCuantoOro);
                            const blq = tramos * efecto.bloqueoPorTramo;
                            if (blq > 0) {
                                q.encolarAlInicio(new AccionGanarBloqueo(lanzador, blq));
                            }
                        }
                    });
                    break;
                }
                case "BLOQUEO_POR_CARTAS_MAZO": {
                    cola.encolarAlFinal({
                        ejecutar: (_st, q) => {
                            if (efecto.cadaCuantasCartas <= 0) return;
                            const tramos = Math.floor(lanzador.mazoMaestro.length / efecto.cadaCuantasCartas);
                            const blq = tramos * efecto.bloqueoPorTramo;
                            if (blq > 0) {
                                q.encolarAlInicio(new AccionGanarBloqueo(lanzador, blq));
                            }
                        }
                    });
                    break;
                }
                case "HACER_CARTA_MANO_GRATIS_TURNO": {
                    cola.encolarAlFinal({
                        ejecutar: () => {
                            const manoTemp = [...lanzador.mano];
                            const elegibles: number[] = [];
                            for (let i = 0; i < manoTemp.length; i++) {
                                const cData = obtenerDataCarta(manoTemp[i]);
                                if (!cData || cData.injugable) continue;
                                const costoActual = CalculadoraCombate.calcularCostoCarta(
                                    cData.costo,
                                    cData.reduccionCostoPorHpPerdido,
                                    lanzador.hpPerdidoCombate,
                                    obtenerEncantamientoCarta(manoTemp[i]),
                                    esCartaGratisEsteTurno(manoTemp[i]),
                                    cData.reduccionCostoPorDescarteTurno,
                                    lanzador.cartasDescartadasTurno,
                                    esCartaGratisHastaJugar(manoTemp[i]),
                                    Boolean(cData.esCostoX),
                                    obtenerReduccionCostoCombateCarta(manoTemp[i])
                                );
                                if (costoActual > 0) elegibles.push(i);
                            }
                            this.mezclarIndices(elegibles);
                            const limite = Math.min(efecto.cantidad, elegibles.length);
                            for (let k = 0; k < limite; k++) {
                                const idx = elegibles[k];
                                manoTemp[idx] = marcarCartaGratisEsteTurno(manoTemp[idx]);
                            }
                            this.sincronizarArraySchema(lanzador.mano, manoTemp);
                        }
                    });
                    break;
                }
                case "HACER_TODA_LA_MANO_GRATIS_TURNO": {
                    cola.encolarAlFinal({
                        ejecutar: () => {
                            const manoTemp = [...lanzador.mano];
                            for (let i = 0; i < manoTemp.length; i++) {
                                const cData = obtenerDataCarta(manoTemp[i]);
                                if (!cData || cData.injugable || cData.esCostoX) continue;
                                manoTemp[i] = marcarCartaGratisEsteTurno(manoTemp[i]);
                            }
                            this.sincronizarArraySchema(lanzador.mano, manoTemp);
                        }
                    });
                    break;
                }
                case "ORO_POR_HP_FALTANTE_ENEMIGO": {
                    cola.encolarAlFinal({
                        ejecutar: (st, q) => {
                            const enemigo = st.enemigos.find((e) => e.uid === objetivoId);
                            if (!enemigo) return;
                            const hpFaltante = Math.max(0, enemigo.hpMax - enemigo.hp);
                            const oroGanado = Math.min(
                                efecto.maximoOro,
                                hpFaltante * efecto.oroPorHp
                            );
                            if (oroGanado > 0) {
                                q.encolarAlInicio(new AccionModificarOro(lanzador, oroGanado));
                            }
                        }
                    });
                    break;
                }
                case "INTERES_ORO": {
                    cola.encolarAlFinal({
                        ejecutar: (_st, q) => {
                            if (efecto.cadaCuantoOro <= 0) return;
                            const tramos = Math.floor(lanzador.oro / efecto.cadaCuantoOro);
                            const ganancia = tramos * efecto.oroGanado;
                            if (ganancia > 0) {
                                q.encolarAlInicio(new AccionModificarOro(lanzador, ganancia));
                            }
                        }
                    });
                    break;
                }
                case "DUPLICAR_ORO": {
                    cola.encolarAlFinal({
                        ejecutar: (_st, q) => {
                            if (lanzador.oro > 0) {
                                q.encolarAlInicio(new AccionModificarOro(lanzador, lanzador.oro));
                            }
                        }
                    });
                    break;
                }
                case "BLOQUEO_POR_ORO_GASTADO": {
                    cola.encolarAlFinal({
                        ejecutar: (_st, q) => {
                            const oroAGastar = Math.min(efecto.maximoOro, lanzador.oro);
                            if (oroAGastar <= 0) return;
                            q.encolarAlInicio(new AccionGanarBloqueo(lanzador, oroAGastar));
                            q.encolarAlInicio(new AccionModificarOro(lanzador, -oroAGastar));
                        }
                    });
                    break;
                }
                case "COPIAR_CARTA_A_DESCARTE": {
                    cola.encolarAlFinal({
                        ejecutar: () => {
                            const copias = Math.max(1, efecto.cantidad || 1);
                            for (let i = 0; i < copias; i++) {
                                lanzador.descarteInterno.push(efecto.cartaId);
                            }
                            this.actualizarContadoresMazo(lanzador);
                        }
                    });
                    break;
                }
                case "MEJORAR_CARTAS_MANO": {
                    cola.encolarAlFinal({
                        ejecutar: () => {
                            const indicesMejorables: number[] = [];
                            for (let i = 0; i < lanzador.mano.length; i++) {
                                if (puedeMejorarseCarta(lanzador.mano[i])) {
                                    indicesMejorables.push(i);
                                }
                            }
                            if (indicesMejorables.length === 0) return;

                            const manoTemp = [...lanzador.mano];
                            if (efecto.cantidad === "TODAS") {
                                for (const idx of indicesMejorables) {
                                    const mejoradaId = obtenerIdCartaMejoradaPreservandoExtras(manoTemp[idx]);
                                    if (mejoradaId) manoTemp[idx] = mejoradaId;
                                }
                            } else {
                                this.mezclarIndices(indicesMejorables);
                                const limite = Math.min(efecto.cantidad, indicesMejorables.length);
                                for (let i = 0; i < limite; i++) {
                                    const idx = indicesMejorables[i];
                                    const mejoradaId = obtenerIdCartaMejoradaPreservandoExtras(manoTemp[idx]);
                                    if (mejoradaId) manoTemp[idx] = mejoradaId;
                                }
                            }
                            this.sincronizarArraySchema(lanzador.mano, manoTemp);
                        }
                    });
                    break;
                }
                case "AGOTAR_CARTA_MANO_AZAR": {
                    cola.encolarAlFinal({
                        ejecutar: (_st, q) => {
                            const manoTemp = [...lanzador.mano];
                            const indicesOriginales = manoTemp.map((_, idx) => idx);
                            const cartasAgotadas: ICartaDescartadaVisual[] = [];

                            for (let i = 0; i < efecto.cantidad; i++) {
                                if (manoTemp.length === 0) break;
                                const idxAzar = Math.floor(Math.random() * manoTemp.length);
                                const agotada = manoTemp.splice(idxAzar, 1)[0];
                                const idxOrig = indicesOriginales.splice(idxAzar, 1)[0];
                                if (agotada) {
                                    lanzador.agotadasInterno.push(limpiarMarcadoresTemporalesCarta(agotada));
                                    cartasAgotadas.push({ indiceMano: idxOrig, cartaId: agotada });
                                }
                            }

                            if (cartasAgotadas.length > 0) {
                                q.emitirVisual({
                                    tipo: "CARTAS_DESCARTADAS",
                                    jugadorId: lanzador.sessionId,
                                    cartas: cartasAgotadas,
                                    destino: "AGOTADAS"
                                });
                            }

                            this.sincronizarArraySchema(lanzador.mano, manoTemp);
                            this.actualizarContadoresMazo(lanzador);
                        }
                    });
                    break;
                }
                case "ELIMINAR_OPCIONES_INCORRECTAS_DEFENSA": {
                    cola.encolarAlFinal(
                        new AccionEliminarOpcionesIncorrectasDefensa(lanzador, efecto.cantidad)
                    );
                    break;
                }
                case "MEJORAR_CARTA_MAZO_MAESTRO_AZAR": {
                    cola.encolarAlFinal({
                        ejecutar: () => {
                            const indicesCandidatos: number[] = [];
                            for (let i = 0; i < lanzador.mazoMaestro.length; i++) {
                                const rawId = lanzador.mazoMaestro[i];
                                if (!puedeMejorarseCarta(rawId)) continue;
                                if (efecto.filtroTipo !== "CUALQUIERA") {
                                    const cData = obtenerDataCarta(rawId);
                                    if (cData?.tipo !== efecto.filtroTipo) continue;
                                }
                                indicesCandidatos.push(i);
                            }
                            this.mezclarIndices(indicesCandidatos);
                            const limite = Math.min(
                                Math.max(1, efecto.cantidad),
                                indicesCandidatos.length
                            );
                            for (let k = 0; k < limite; k++) {
                                const idx = indicesCandidatos[k];
                                const nuevoId = obtenerIdCartaMejoradaPreservandoExtras(
                                    lanzador.mazoMaestro[idx]
                                );
                                if (nuevoId) lanzador.mazoMaestro[idx] = nuevoId;
                            }
                        }
                    });
                    break;
                }
                case "CONDICIONAL": {
                    cola.encolarAlFinal({
                        ejecutar: (st, q) => {
                            const cumple = RelicEngine.evaluarCondicion(
                                efecto.condicion,
                                st,
                                lanzador,
                                { objetivoId, atacante: atacanteContexto }
                            );
                            const rama = cumple
                                ? efecto.efectosSiCumple
                                : efecto.efectosSiNoCumple || [];
                            if (rama.length > 0) {
                                this.encolarEfectos(
                                    st,
                                    q,
                                    lanzador,
                                    rama,
                                    objetivoId,
                                    atacanteContexto,
                                    fuentePorDefecto
                                );
                            }
                        }
                    });
                    break;
                }
            }
        }
    }

    public static ejecutarEfecto(
        state: SpireState,
        lanzador: PlayerState,
        efecto: DescriptorEfecto,
        objetivoId?: string
    ): void {
        this.encolarEfectos(state, this.colaActiva, lanzador, [efecto], objetivoId);
        this.procesarColaPendiente(state);
    }

    public static jugarCarta(
        state: SpireState,
        jugador: PlayerState,
        indiceMano: number,
        objetivoId?: string
    ): boolean {
        if (state.faseActual !== "COMBAT" || jugador.hp <= 0) return false;
        if (jugador.seleccionManoPendienteTipo) return false;
        if (indiceMano < 0 || indiceMano >= jugador.mano.length) return false;

        const cartaId = jugador.mano[indiceMano];
        const cartaData = obtenerDataCarta(cartaId);
        if (!cartaData || cartaData.injugable) return false;

        const momentoCarta = cartaData.momentoJuego || "FASE_CARTAS";
        if (state.subfaseCombate === "FASE_CARTAS") {
            if (jugador.turnoTerminado) return false;
            if (momentoCarta !== "FASE_CARTAS" && momentoCarta !== "CUALQUIERA") return false;
        } else if (state.subfaseCombate === "PREGUNTA_DEFENSA") {
            if (momentoCarta !== "EN_PREGUNTA_DEFENSA" && momentoCarta !== "CUALQUIERA") {
                return false;
            }
            const eliminaOpciones = cartaData.efectos.some(
                (ef) => ef.tipo === "ELIMINAR_OPCIONES_INCORRECTAS_DEFENSA"
            );
            if (eliminaOpciones && !this.tieneOpcionesIncorrectasEliminables(state)) {
                return false;
            }
        } else {
            return false;
        }

        if (cartaData.requiereManoSoloAtaques && !this.manoTieneSoloAtaques(jugador)) {
            return false;
        }

        if (cartaData.requierePilaRoboVacia && jugador.pilaRoboInterna.length > 0) {
            return false;
        }

        if (
            cartaData.minimoOtrasCartasEnMano &&
            jugador.mano.length - 1 < cartaData.minimoOtrasCartasEnMano
        ) {
            return false;
        }

        if (
            cartaData.requiereEnemigoHpMaximo !== undefined ||
            cartaData.requiereEnemigoHpPorcentajeMaximo !== undefined
        ) {
            const enemigoActivo = this.obtenerEnemigoActivo(state);
            if (!enemigoActivo) return false;
            if (
                cartaData.requiereEnemigoHpMaximo !== undefined &&
                enemigoActivo.hp > cartaData.requiereEnemigoHpMaximo
            ) {
                return false;
            }
            if (
                cartaData.requiereEnemigoHpPorcentajeMaximo !== undefined &&
                (enemigoActivo.hpMax <= 0 ||
                    enemigoActivo.hp * 100 >
                        enemigoActivo.hpMax * cartaData.requiereEnemigoHpPorcentajeMaximo)
            ) {
                return false;
            }
        }

        const costoRealEnergia = CalculadoraCombate.calcularCostoCarta(
            cartaData.costo,
            cartaData.reduccionCostoPorHpPerdido,
            jugador.hpPerdidoCombate,
            obtenerEncantamientoCarta(cartaId),
            esCartaGratisEsteTurno(cartaId),
            cartaData.reduccionCostoPorDescarteTurno,
            jugador.cartasDescartadasTurno,
            esCartaGratisHastaJugar(cartaId),
            Boolean(cartaData.esCostoX),
            obtenerReduccionCostoCombateCarta(cartaId)
        );

        if (!cartaData.esCostoX && jugador.energia < costoRealEnergia) return false;
        if (cartaData.costoOro && jugador.oro < cartaData.costoOro) return false;

        let objetivoFinalId = objetivoId;
        if (cartaData.objetivoSeleccion === "ENEMIGO") {
            const enemigoObjetivo = objetivoFinalId
                ? state.enemigos.find((e) => e.uid === objetivoFinalId && e.hp > 0)
                : this.obtenerEnemigoActivo(state);
            if (!enemigoObjetivo) return false;
            objetivoFinalId = enemigoObjetivo.uid;
        } else if (cartaData.objetivoSeleccion === "ALIADO") {
            if (!objetivoFinalId || objetivoFinalId === jugador.sessionId) return false;
            const aliado = state.jugadores.get(objetivoFinalId);
            if (!aliado || aliado.hp <= 0) return false;
        } else if (cartaData.objetivoSeleccion === "OBJETIVO_ALIADO") {
            const targetId = objetivoFinalId || jugador.sessionId;
            const aliado = state.jugadores.get(targetId);
            if (!aliado || aliado.hp <= 0) return false;
            objetivoFinalId = aliado.sessionId;
        }

        const energiaGastadaX = cartaData.esCostoX ? Math.max(0, jugador.energia) : 0;
        if (cartaData.esCostoX) {
            jugador.energia = 0;
        } else {
            jugador.energia -= costoRealEnergia;
        }

        const nuevaMano = [...jugador.mano];
        nuevaMano.splice(indiceMano, 1);
        this.sincronizarArraySchema(jugador.mano, nuevaMano);

        if (cartaData.costoOro && cartaData.costoOro > 0) {
            this.colaActiva.encolarAlFinal(new AccionModificarOro(jugador, -cartaData.costoOro));
        }

        const ataquesPreviosTurno = jugador.ataquesJugadosTurno;
        jugador.cartasJugadasTurno += 1;
        jugador.cartasJugadasCombate += 1;
        if (cartaData.tipo === "ATAQUE") {
            jugador.ataquesJugadosTurno += 1;
        }

        const destinoCarta: "DESCARTE" | "AGOTADAS" | "PODER" =
            cartaData.tipo === "PODER"
                ? "PODER"
                : cartaData.agotar || cartaData.eterea
                ? "AGOTADAS"
                : "DESCARTE";

        this.colaActiva.emitirVisual({
            tipo: "CARTA_JUGADA",
            jugadorId: jugador.sessionId,
            cartaId,
            objetivoId: objetivoFinalId,
            indiceMano,
            destinoCarta
        });

        const reduccionDanioCombate = obtenerReduccionDanioCombateCarta(cartaId);
        const contextoJuego = {
            energiaGastadaX,
            ataquesPreviosTurno,
            reduccionDanioCombate,
            esCartaDaga: Boolean(cartaData.esDaga)
        };

        let duplicarEfectos = false;
        if (cartaData.tipo === "HABILIDAD") {
            const cargasDoble = jugador.estados.get("DOBLE_HABILIDAD_TURNO") || 0;
            if (cargasDoble > 0) {
                duplicarEfectos = true;
                if (cargasDoble > 1) {
                    jugador.estados.set("DOBLE_HABILIDAD_TURNO", cargasDoble - 1);
                } else {
                    jugador.estados.delete("DOBLE_HABILIDAD_TURNO");
                }
            }
        }

        this.encolarEfectos(
            state,
            this.colaActiva,
            jugador,
            cartaData.efectos,
            objetivoFinalId,
            undefined,
            "ATAQUE_CARTA",
            contextoJuego
        );

        if (duplicarEfectos) {
            this.encolarEfectos(
                state,
                this.colaActiva,
                jugador,
                cartaData.efectos,
                objetivoFinalId,
                undefined,
                "ATAQUE_CARTA",
                contextoJuego
            );
        }

        this.busEventos.emitir("AL_JUGAR_CARTA", {
            state,
            cola: this.colaActiva,
            jugador,
            carta: cartaData,
            objetivoId: objetivoFinalId
        });

        let cartaLimpia = limpiarTodosMarcadoresTemporalesCarta(cartaId);
        if (cartaData.reduccionDanioAlJugar && cartaData.reduccionDanioAlJugar > 0) {
            cartaLimpia = incrementarReduccionDanioCarta(
                cartaLimpia,
                cartaData.reduccionDanioAlJugar
            );
        }
        if (destinoCarta === "PODER") {
            // Los poderes se consumen al jugarse
        } else if (destinoCarta === "AGOTADAS") {
            jugador.agotadasInterno.push(cartaLimpia);
        } else {
            jugador.descarteInterno.push(cartaLimpia);
        }

        this.actualizarContadoresMazo(jugador);
        this.colaActiva.encolarAlFinal(new AccionVerificarFinCombate());
        this.procesarColaPendiente(state);

        return true;
    }

    public static iniciarSeleccionRetencionFinTurno(
        jugador: PlayerState,
        maxRetener: number
    ): boolean {
        if (jugador.hp <= 0 || maxRetener <= 0) return false;
        const elegibles = this.obtenerIndicesElegiblesMano(jugador, "RETENER");
        if (elegibles.length === 0) return false;

        const limite = Math.min(maxRetener, elegibles.length);
        const titulo = this.construirTituloSeleccionMano("RETENER", limite);
        this.encolarSeleccionManoPendiente(jugador, "RETENER", limite, titulo, []);
        return true;
    }

    public static resolverSeleccionRetencion(
        state: SpireState,
        jugador: PlayerState,
        indicesMano: number[]
    ): Set<number> | null {
        if (state.faseActual !== "COMBAT" || jugador.hp <= 0) return null;
        if (jugador.seleccionManoPendienteTipo !== "RETENER") return null;

        const elegibles = this.obtenerIndicesElegiblesMano(jugador, "RETENER");
        const setElegibles = new Set<number>(elegibles);
        const maxPermitido = Math.min(jugador.seleccionManoPendienteCantidad, elegibles.length);

        const retenidas = new Set<number>();
        for (const idx of indicesMano) {
            if (typeof idx !== "number" || !Number.isInteger(idx)) continue;
            if (!setElegibles.has(idx) || retenidas.has(idx)) continue;
            retenidas.add(idx);
        }

        if (retenidas.size > maxPermitido) return null;

        this.avanzarSiguienteSeleccionMano(jugador);
        return retenidas;
    }

    public static resolverSeleccionMano(
        state: SpireState,
        jugador: PlayerState,
        indicesMano: number[]
    ): boolean {
        if (state.faseActual !== "COMBAT" || jugador.hp <= 0) return false;
        const accion = jugador.seleccionManoPendienteTipo;
        if (!accion || accion === "RETENER") return false;

        const elegibles = this.obtenerIndicesElegiblesMano(jugador, accion);
        const setElegibles = new Set<number>(elegibles);
        const limiteEspacio =
            accion === "TRAER_DE_PILA_ROBO_GRATIS"
                ? Math.max(0, CONFIG_COMBATE_TRIVIA.MANO_MAXIMA - jugador.mano.length)
                : elegibles.length;
        const cantEsperada = Math.min(
            jugador.seleccionManoPendienteCantidad,
            elegibles.length,
            limiteEspacio
        );

        const indicesUnicos: number[] = [];
        const vistos = new Set<number>();
        for (const idx of indicesMano) {
            if (typeof idx !== "number" || !Number.isInteger(idx)) continue;
            if (!setElegibles.has(idx) || vistos.has(idx)) continue;
            vistos.add(idx);
            indicesUnicos.push(idx);
        }

        if (indicesUnicos.length !== cantEsperada) return false;

        const efectosAlCompletar = [...jugador.seleccionManoPendienteEfectosAlCompletar];
        const paramNumero = jugador.seleccionManoPendienteParamNumero;
        this.avanzarSiguienteSeleccionMano(jugador);

        this.aplicarAccionSobreIndicesMano(
            state,
            this.colaActiva,
            jugador,
            accion,
            indicesUnicos,
            efectosAlCompletar,
            paramNumero
        );

        this.colaActiva.encolarAlFinal(new AccionVerificarFinCombate());
        this.procesarColaPendiente(state);
        return true;
    }

    private static obtenerIndicesElegiblesMano(
        jugador: PlayerState,
        accion: TipoAccionSeleccionMano
    ): number[] {
        const res: number[] = [];
        if (accion === "TRAER_DE_PILA_ROBO_GRATIS") {
            for (let i = 0; i < jugador.pilaRoboInterna.length; i++) {
                res.push(i);
            }
            return res;
        }

        for (let i = 0; i < jugador.mano.length; i++) {
            const rawId = jugador.mano[i];
            if (accion === "MEJORAR") {
                if (puedeMejorarseCarta(rawId)) res.push(i);
            } else if (accion === "HACER_GRATIS") {
                const cData = obtenerDataCarta(rawId);
                if (!cData || cData.injugable) continue;
                const costoActual = CalculadoraCombate.calcularCostoCarta(
                    cData.costo,
                    cData.reduccionCostoPorHpPerdido,
                    jugador.hpPerdidoCombate,
                    obtenerEncantamientoCarta(rawId),
                    esCartaGratisEsteTurno(rawId),
                    cData.reduccionCostoPorDescarteTurno,
                    jugador.cartasDescartadasTurno,
                    esCartaGratisHastaJugar(rawId),
                    Boolean(cData.esCostoX),
                    obtenerReduccionCostoCombateCarta(rawId)
                );
                if (costoActual > 0) res.push(i);
            } else if (accion === "RETENER") {
                const cData = obtenerDataCarta(rawId);
                if (!cData || cData.eterea || cData.eterno) continue;
                res.push(i);
            } else {
                res.push(i);
            }
        }
        return res;
    }

    private static construirTituloSeleccionMano(
        accion: TipoAccionSeleccionMano,
        cantidad: number,
        paramNumero: number = 0
    ): string {
        const sufijo = cantidad === 1 ? "1 carta" : `${cantidad} cartas`;
        switch (accion) {
            case "DESCARTAR":
                return `♻️ Seleccioná ${sufijo} de tu mano para descartar`;
            case "AGOTAR":
                return `🔥 Seleccioná ${sufijo} de tu mano para agotar`;
            case "MEJORAR":
                return `🔨 Seleccioná ${sufijo} de tu mano para mejorar`;
            case "HACER_GRATIS":
                return `✨ Seleccioná ${sufijo} de tu mano para que cueste 0 este turno`;
            case "TRAER_DE_PILA_ROBO_GRATIS":
                return `🎯 Elegí ${sufijo} de tu pila de robo (costará 0 hasta jugarla)`;
            case "RETENER":
                return `📌 Elegí hasta ${sufijo} para retener para el próximo turno`;
            case "COPIAR_PROXIMO_TURNO": {
                const copias = Math.max(1, paramNumero || 3);
                return `🌙 Elegí ${sufijo} para recibir ${copias} copias el próximo turno`;
            }
            case "COPIAR_A_PILA_ROBO": {
                const copias = Math.max(1, paramNumero || 3);
                return `🌙 Elegí ${sufijo} para mezclar ${copias} copias en tu pila de robo`;
            }
        }
    }

    private static encolarSeleccionManoPendiente(
        jugador: PlayerState,
        tipo: TipoAccionSeleccionMano,
        cantidad: number,
        titulo: string,
        efectosAlCompletar: DescriptorEfecto[],
        paramNumero: number = 0
    ): void {
        if (!jugador.seleccionManoPendienteTipo) {
            jugador.seleccionManoPendienteTipo = tipo;
            jugador.seleccionManoPendienteCantidad = cantidad;
            jugador.seleccionManoPendienteTitulo = titulo;
            jugador.seleccionManoPendienteEfectosAlCompletar = [...efectosAlCompletar];
            jugador.seleccionManoPendienteParamNumero = paramNumero;
        } else {
            jugador.colaSeleccionesManoPendientes.push({
                tipo,
                cantidad,
                titulo,
                efectosAlCompletar: [...efectosAlCompletar],
                paramNumero
            });
        }
    }

    private static avanzarSiguienteSeleccionMano(jugador: PlayerState): void {
        const sig = jugador.colaSeleccionesManoPendientes.shift();
        if (sig) {
            jugador.seleccionManoPendienteTipo = sig.tipo;
            jugador.seleccionManoPendienteCantidad = sig.cantidad;
            jugador.seleccionManoPendienteTitulo = sig.titulo;
            jugador.seleccionManoPendienteEfectosAlCompletar = [...sig.efectosAlCompletar];
            jugador.seleccionManoPendienteParamNumero = sig.paramNumero || 0;
        } else {
            jugador.seleccionManoPendienteTipo = "";
            jugador.seleccionManoPendienteCantidad = 0;
            jugador.seleccionManoPendienteTitulo = "";
            jugador.seleccionManoPendienteEfectosAlCompletar = [];
            jugador.seleccionManoPendienteParamNumero = 0;
        }
    }

    private static aplicarAccionSobreIndicesMano(
        state: SpireState,
        cola: ActionQueue,
        jugador: PlayerState,
        accion: TipoAccionSeleccionMano,
        indicesSeleccionados: number[],
        efectosAlCompletar: DescriptorEfecto[],
        paramNumero: number = 0
    ): void {
        const manoTemp = [...jugador.mano];
        const ordenAsc = [...indicesSeleccionados].sort((a, b) => a - b);
        const ordenDesc = [...ordenAsc].reverse();

        if (accion === "DESCARTAR" || accion === "AGOTAR") {
            const visuales: ICartaDescartadaVisual[] = [];
            for (const idx of ordenAsc) {
                const carta = manoTemp[idx];
                if (carta) {
                    visuales.push({ indiceMano: idx, cartaId: carta });
                }
            }

            for (const idx of ordenDesc) {
                const extraida = manoTemp.splice(idx, 1)[0];
                if (!extraida) continue;
                const limpia = limpiarMarcadoresTemporalesCarta(extraida);
                if (accion === "AGOTAR") {
                    jugador.agotadasInterno.push(limpia);
                } else {
                    jugador.descarteInterno.push(limpia);
                }
            }

            this.sincronizarArraySchema(jugador.mano, manoTemp);
            this.actualizarContadoresMazo(jugador);

            if (visuales.length > 0) {
                cola.emitirVisual({
                    tipo: "CARTAS_DESCARTADAS",
                    jugadorId: jugador.sessionId,
                    cartas: visuales,
                    destino: accion === "AGOTAR" ? "AGOTADAS" : "DESCARTE"
                });
                if (accion === "DESCARTAR") {
                    this.procesarDescartePorEfecto(
                        state,
                        cola,
                        jugador,
                        visuales.map((v) => v.cartaId)
                    );
                }
            }
        } else if (accion === "MEJORAR") {
            for (const idx of ordenAsc) {
                const mejoradaId = obtenerIdCartaMejoradaPreservandoExtras(manoTemp[idx]);
                if (mejoradaId) manoTemp[idx] = mejoradaId;
            }
            this.sincronizarArraySchema(jugador.mano, manoTemp);
        } else if (accion === "HACER_GRATIS") {
            for (const idx of ordenAsc) {
                if (manoTemp[idx]) {
                    manoTemp[idx] = marcarCartaGratisEsteTurno(manoTemp[idx]);
                }
            }
            this.sincronizarArraySchema(jugador.mano, manoTemp);
        } else if (accion === "TRAER_DE_PILA_ROBO_GRATIS") {
            for (const idx of ordenDesc) {
                if (manoTemp.length >= CONFIG_COMBATE_TRIVIA.MANO_MAXIMA) break;
                const extraida = jugador.pilaRoboInterna.splice(idx, 1)[0];
                if (!extraida) continue;
                const marcada = marcarCartaGratisHastaJugar(extraida);
                manoTemp.push(marcada);
                cola.emitirVisual({
                    tipo: "CARTA_AGREGADA_MANO",
                    jugadorId: jugador.sessionId,
                    cartaId: marcada,
                    cantidad: 1
                });
            }
            this.sincronizarArraySchema(jugador.mano, manoTemp);
            this.actualizarContadoresMazo(jugador);
        } else if (accion === "COPIAR_PROXIMO_TURNO") {
            const copias = Math.max(1, paramNumero || 3);
            for (const idx of ordenAsc) {
                const elegida = manoTemp[idx];
                if (!elegida) continue;
                const copiaLimpia = limpiarMarcadoresTemporalesCarta(elegida);
                jugador.pesadillasPendientes.push({ cartaId: copiaLimpia, cantidad: copias });
                cola.encolarAlFinal(new AccionAplicarEstado(jugador, "PESADILLA", copias));
            }
        } else if (accion === "COPIAR_A_PILA_ROBO") {
            const copias = Math.max(1, paramNumero || 3);
            for (const idx of ordenAsc) {
                const elegida = manoTemp[idx];
                if (!elegida) continue;
                const copiaExacta = limpiarTodosMarcadoresTemporalesCarta(elegida);
                cola.encolarAlFinal(new AccionAgregarCartaAPilaRobo(jugador, copiaExacta, copias));
            }
        }

        if (efectosAlCompletar.length > 0) {
            this.encolarEfectos(
                state,
                cola,
                jugador,
                efectosAlCompletar,
                undefined,
                undefined,
                "EFECTO_DIRECTO"
            );
        }
    }

    public static aplicarDanio(
        state: SpireState,
        atacante: EntidadCombate,
        defensor: EntidadCombate,
        danioBase: number,
        fuente: FuenteDanio = "ATAQUE_CARTA"
    ): void {
        this.colaActiva.encolarAlFinal(new AccionAplicarDanio(atacante, defensor, danioBase, fuente));
        this.procesarColaPendiente(state);
    }

    public static prepararMazoCombate(jugador: PlayerState): void {
        jugador.estados.clear();
        this.limpiarSeleccionesManoPendientes(jugador);
        this.sincronizarArraySchema(jugador.mano, []);
        jugador.bloqueo = 0;
        jugador.hpPerdidoCombate = 0;
        jugador.descarteInterno = [];
        jugador.agotadasInterno = [];
        jugador.pesadillasPendientes = [];
        jugador.cartasJugadasTurno = 0;
        jugador.ataquesJugadosTurno = 0;
        jugador.cartasDescartadasTurno = 0;
        jugador.cartasJugadasCombate = 0;
        jugador.descartoEnTurno = false;

        // Las cartas "Innato" se colocan al tope de la pila (el final del array, porque pop() roba del final)
        const innatas: string[] = [];
        const normales: string[] = [];
        for (const id of jugador.mazoMaestro) {
            if (obtenerDataCarta(id)?.innato) {
                innatas.push(id);
            } else {
                normales.push(id);
            }
        }
        this.mezclarArray(normales);
        this.mezclarArray(innatas);
        jugador.pilaRoboInterna = [...normales, ...innatas];

        this.actualizarContadoresMazo(jugador);
    }

    public static robarCartas(jugador: PlayerState, cantidad: number): void {
        const accion = new AccionRobarCartas(
            jugador,
            cantidad,
            (arr) => this.mezclarArray(arr),
            (j) => this.actualizarContadoresMazo(j)
        );
        accion.ejecutar(undefined, this.colaActiva);
    }

    /**
     * Al iniciar FASE_CARTAS (desde Turno 2, antes de robar), reduce el coste por el resto del combate (~C)
     * de las cartas que permanecieron en mano y tengan reduccionCostoPorTurnoEnMano.
     */
    public static procesarDescuentoCostoEnManoInicioTurno(jugador: PlayerState): void {
        if (jugador.hp <= 0 || jugador.mano.length === 0) return;

        const manoTemp = [...jugador.mano];
        let huboCambios = false;
        for (let i = 0; i < manoTemp.length; i++) {
            const rawId = manoTemp[i];
            const data = obtenerDataCarta(rawId);
            if (data?.reduccionCostoPorTurnoEnMano && data.reduccionCostoPorTurnoEnMano > 0) {
                manoTemp[i] = incrementarReduccionCostoCarta(
                    rawId,
                    data.reduccionCostoPorTurnoEnMano
                );
                huboCambios = true;
            }
        }

        if (huboCambios) {
            this.sincronizarArraySchema(jugador.mano, manoTemp);
        }
    }

    public static descartarMano(
        jugador: PlayerState,
        state?: SpireState,
        indicesRetener?: Set<number>
    ): void {
        this.limpiarSeleccionesManoPendientes(jugador);

        if (state && jugador.hp > 0) {
            for (let i = 0; i < jugador.mano.length; i++) {
                const cartaId = jugador.mano[i];
                const data = obtenerDataCarta(cartaId);
                if (data?.efectosFinTurnoEnMano && data.efectosFinTurnoEnMano.length > 0) {
                    this.encolarEfectos(
                        state,
                        this.colaActiva,
                        jugador,
                        data.efectosFinTurnoEnMano,
                        undefined,
                        undefined,
                        "EFECTO_DIRECTO"
                    );
                }
            }

            const fuerzaTemp = jugador.estados.get("FUERZA_TEMPORAL") || 0;
            if (fuerzaTemp > 0) {
                jugador.estados.delete("FUERZA_TEMPORAL");
                this.colaActiva.encolarAlFinal(
                    new AccionAplicarEstado(jugador, "FUERZA", -fuerzaTemp)
                );
            }

            const recupFuerza = jugador.estados.get("RECUPERAR_FUERZA") || 0;
            if (recupFuerza > 0) {
                jugador.estados.delete("RECUPERAR_FUERZA");
                this.colaActiva.encolarAlFinal(
                    new AccionAplicarEstado(jugador, "FUERZA", recupFuerza)
                );
            }

            if (jugador.estados.has("SIN_ROBO")) {
                jugador.estados.delete("SIN_ROBO");
            }

            if (jugador.estados.has("DOBLE_HABILIDAD_TURNO")) {
                jugador.estados.delete("DOBLE_HABILIDAD_TURNO");
            }

            const dobleDanioActual = jugador.estados.get("DOBLE_DANIO_TURNO") || 0;
            if (dobleDanioActual > 1) {
                jugador.estados.set("DOBLE_DANIO_TURNO", dobleDanioActual - 1);
            } else if (dobleDanioActual === 1) {
                jugador.estados.delete("DOBLE_DANIO_TURNO");
            }

            const deterioro = jugador.estados.get("DETERIORO") || 0;
            if (deterioro > 0 && jugador.hp > 0) {
                this.colaActiva.encolarAlFinal(
                    new AccionAplicarEstado(jugador, "DESTREZA", -deterioro)
                );
            }

            this.procesarColaPendiente(state);
        }

        const cartasActuales = [...jugador.mano];
        const retenidasEnMano: string[] = [];
        const cartasDescarte: ICartaDescartadaVisual[] = [];
        const cartasAgotadas: ICartaDescartadaVisual[] = [];

        for (let i = 0; i < cartasActuales.length; i++) {
            const carta = cartasActuales[i];
            if (!carta) continue;
            const data = obtenerDataCarta(carta);
            const cartaLimpia = limpiarMarcadoresTemporalesCarta(carta);
            if (data?.eterea) {
                jugador.agotadasInterno.push(cartaLimpia);
                cartasAgotadas.push({ indiceMano: i, cartaId: carta });
            } else if (data?.eterno || indicesRetener?.has(i)) {
                retenidasEnMano.push(cartaLimpia);
            } else {
                jugador.descarteInterno.push(cartaLimpia);
                cartasDescarte.push({ indiceMano: i, cartaId: carta });
            }
        }

        if (cartasDescarte.length > 0) {
            this.colaActiva.emitirVisual({
                tipo: "CARTAS_DESCARTADAS",
                jugadorId: jugador.sessionId,
                cartas: cartasDescarte,
                destino: "DESCARTE"
            });
        }

        if (cartasAgotadas.length > 0) {
            this.colaActiva.emitirVisual({
                tipo: "CARTAS_DESCARTADAS",
                jugadorId: jugador.sessionId,
                cartas: cartasAgotadas,
                destino: "AGOTADAS"
            });
        }

        if (state && (cartasDescarte.length > 0 || cartasAgotadas.length > 0)) {
            this.procesarColaPendiente(state);
        }

        this.sincronizarArraySchema(jugador.mano, retenidasEnMano);
        this.actualizarContadoresMazo(jugador);
    }

    public static reducirEstadosPorTurno(entidad: EntidadCombate): void {
        const estadosAReducir: EstadoId[] =
            entidad instanceof PlayerState
                ? ["DEBIL", "FRAGIL"]
                : ["VULNERABLE", "DEBIL", "FRAGIL"];

        estadosAReducir.forEach((estado) => {
            const val = entidad.estados.get(estado) || 0;
            if (val > 1) entidad.estados.set(estado, val - 1);
            else if (val === 1) entidad.estados.delete(estado);
        });
    }

    /** Captura los debuffs por turno que cada jugador vivo ya poseía antes de actuar el enemigo */
    public static capturarEstadosDefensivosPrevios(state: SpireState): Map<string, Set<EstadoId>> {
        const mapa = new Map<string, Set<EstadoId>>();
        const estadosRevisar: EstadoId[] = ["DEBIL", "VULNERABLE", "FRAGIL"];

        state.jugadores.forEach((j) => {
            if (j.hp <= 0) return;
            const presentes = new Set<EstadoId>();
            for (const est of estadosRevisar) {
                if ((j.estados.get(est) || 0) > 0) {
                    presentes.add(est);
                }
            }
            mapa.set(j.sessionId, presentes);
        });

        return mapa;
    }

    /**
     * Ejecuta los ataques por pregunta de proximidad de cada jugador vivo contra el único enemigo
     * y, si el enemigo sobrevive y posee PRECISION, aplica el castigo bloqueable del 10% HP máx.
     */
    public static ejecutarAtaquesProximidad(
        state: SpireState,
        resultados: { jugador: PlayerState; porcentaje: number }[]
    ): void {
        if (state.faseActual !== "COMBAT") return;
        const enemigo = this.obtenerEnemigoActivo(state);
        if (!enemigo) {
            this.verificarVictoriaCombate(state);
            return;
        }

        for (const { jugador, porcentaje } of resultados) {
            if (state.faseActual !== "COMBAT" || enemigo.hp <= 0) break;
            if (jugador.hp <= 0 || porcentaje <= 0) continue;

            const danioEstimado = CalculadoraCombate.calcularDanioProximidad(
                jugador.danioBase,
                porcentaje,
                jugador.estados,
                enemigo.estados
            );
            if (danioEstimado <= 0) continue;

            this.colaActiva.emitirVisual({
                tipo: "ATAQUE_EJECUTADO",
                atacanteId: jugador.sessionId,
                objetivoId: enemigo.uid,
                indiceGolpe: 1,
                totalGolpes: 1
            });
            this.colaActiva.encolarAlFinal(
                new AccionAplicarDanio(jugador, enemigo, jugador.danioBase, "ATAQUE_PROXIMIDAD", {
                    porcentajeProximidad: porcentaje
                })
            );
            this.procesarColaPendiente(state);
        }

        // Estado BUEN_GOLPE: si el jugador logró >= 75% de precisión en proximidad, añade X Dagas a su mano (rebalse a descarte)
        if (state.faseActual === "COMBAT") {
            for (const { jugador, porcentaje } of resultados) {
                if (state.faseActual !== "COMBAT" || jugador.hp <= 0) continue;
                const buenGolpe = jugador.estados.get("BUEN_GOLPE") || 0;
                if (buenGolpe > 0 && porcentaje >= 75) {
                    this.colaActiva.encolarAlFinal(
                        new AccionAgregarCartaAManoODescarte(jugador, "daga", buenGolpe)
                    );
                }
            }
            this.procesarColaPendiente(state);
        }

        // Castigo de PRECISION del enemigo si sigue vivo tras los ataques de proximidad
        if (enemigo.hp > 0 && state.faseActual === "COMBAT") {
            const umbralPrecision = enemigo.estados.get("PRECISION") || 0;
            if (umbralPrecision > 0) {
                for (const { jugador, porcentaje } of resultados) {
                    if (state.faseActual !== "COMBAT" || enemigo.hp <= 0) break;
                    if (jugador.hp <= 0) continue;
                    if (porcentaje <= umbralPrecision) {
                        const danioCastigo = Math.max(
                            1,
                            Math.round(
                                jugador.hpMax *
                                    CONFIG_COMBATE_TRIVIA.PRECISION_PORCENTAJE_DANIO_HP_MAX
                            )
                        );
                        this.colaActiva.emitirVisual({
                            tipo: "ATAQUE_EJECUTADO",
                            atacanteId: enemigo.uid,
                            objetivoId: jugador.sessionId,
                            indiceGolpe: 1,
                            totalGolpes: 1
                        });
                        this.colaActiva.encolarAlFinal(
                            new AccionAplicarDanio(enemigo, jugador, danioCastigo, "EFECTO_DIRECTO")
                        );
                        this.procesarColaPendiente(state);
                    }
                }
            }
        }

        this.verificarVictoriaCombate(state);
    }

    /**
     * Ejecuta los efectos de cierre de FASE_CARTAS antes de pasar a PREGUNTA_PROXIMIDAD:
     * - BLINDAJE en jugadores: otorga bloqueo igual a su valor y reduce Blindaje en 1 (protege de Quemadura)
     * - Limpia ATACAR_AL_JUGAR_TEMPORAL
     * - Dispara efectosFinTurnoEnMano (Quemadura, Decaimiento, Duda)
     */
    public static procesarFinFaseCartas(state: SpireState): void {
        if (state.faseActual !== "COMBAT") return;

        state.jugadores.forEach((jugador) => {
            if (jugador.hp <= 0 || state.faseActual !== "COMBAT") return;

            this.limpiarSeleccionesManoPendientes(jugador);

            const blindaje = jugador.estados.get("BLINDAJE") || 0;
            if (blindaje > 0) {
                this.colaActiva.encolarAlFinal(new AccionGanarBloqueo(jugador, blindaje));
                if (blindaje > 1) {
                    jugador.estados.set("BLINDAJE", blindaje - 1);
                } else {
                    jugador.estados.delete("BLINDAJE");
                }
                this.procesarColaPendiente(state);
            }

            if (jugador.estados.has("ATACAR_AL_JUGAR_TEMPORAL")) {
                jugador.estados.delete("ATACAR_AL_JUGAR_TEMPORAL");
            }

            for (let i = 0; i < jugador.mano.length; i++) {
                const cartaId = jugador.mano[i];
                const data = obtenerDataCarta(cartaId);
                if (data?.efectosFinTurnoEnMano && data.efectosFinTurnoEnMano.length > 0) {
                    this.encolarEfectos(
                        state,
                        this.colaActiva,
                        jugador,
                        data.efectosFinTurnoEnMano,
                        undefined,
                        undefined,
                        "EFECTO_DIRECTO"
                    );
                }
            }

            this.procesarColaPendiente(state);
        });

        this.verificarVictoriaCombate(state);
    }

    /**
     * Limpieza de fin de ronda (después del turno del enemigo):
     * - Conserva las cartas en mano (solo agota etéreas y limpia marcadores ~0 de este turno)
     * - Procesa estados temporales y bloqueo
     * - Decrementa DEBIL, VULNERABLE y FRAGIL que el jugador ya tenía antes de actuar el enemigo
     */
    public static procesarFinDeRonda(
        state: SpireState,
        estadosDefensivosPrevios: Map<string, Set<EstadoId>>
    ): void {
        if (state.faseActual !== "COMBAT") return;

        state.jugadores.forEach((jugador) => {
            if (jugador.hp <= 0 || state.faseActual !== "COMBAT") return;

            this.limpiarSeleccionesManoPendientes(jugador);

            const fuerzaTemp = jugador.estados.get("FUERZA_TEMPORAL") || 0;
            if (fuerzaTemp > 0) {
                jugador.estados.delete("FUERZA_TEMPORAL");
                this.colaActiva.encolarAlFinal(
                    new AccionAplicarEstado(jugador, "FUERZA", -fuerzaTemp)
                );
            }

            const recupFuerza = jugador.estados.get("RECUPERAR_FUERZA") || 0;
            if (recupFuerza > 0) {
                jugador.estados.delete("RECUPERAR_FUERZA");
                this.colaActiva.encolarAlFinal(
                    new AccionAplicarEstado(jugador, "FUERZA", recupFuerza)
                );
            }

            if (jugador.estados.has("SIN_ROBO")) {
                jugador.estados.delete("SIN_ROBO");
            }

            if (jugador.estados.has("DOBLE_HABILIDAD_TURNO")) {
                jugador.estados.delete("DOBLE_HABILIDAD_TURNO");
            }

            const dobleDanioActual = jugador.estados.get("DOBLE_DANIO_TURNO") || 0;
            if (dobleDanioActual > 1) {
                jugador.estados.set("DOBLE_DANIO_TURNO", dobleDanioActual - 1);
            } else if (dobleDanioActual === 1) {
                jugador.estados.delete("DOBLE_DANIO_TURNO");
            }

            const deterioro = jugador.estados.get("DETERIORO") || 0;
            if (deterioro > 0 && jugador.hp > 0) {
                this.colaActiva.encolarAlFinal(
                    new AccionAplicarEstado(jugador, "DESTREZA", -deterioro)
                );
            }

            this.procesarColaPendiente(state);
            if (jugador.hp <= 0 || state.faseActual !== "COMBAT") return;

            // La mano NO se descarta: solo se agotan cartas etéreas y se limpian marcadores ~0
            const cartasActuales = [...jugador.mano];
            const conservadas: string[] = [];
            const cartasAgotadas: ICartaDescartadaVisual[] = [];

            for (let i = 0; i < cartasActuales.length; i++) {
                const carta = cartasActuales[i];
                if (!carta) continue;
                const data = obtenerDataCarta(carta);
                const cartaLimpia = limpiarMarcadoresTemporalesCarta(carta);
                if (data?.eterea) {
                    jugador.agotadasInterno.push(cartaLimpia);
                    cartasAgotadas.push({ indiceMano: i, cartaId: carta });
                } else {
                    conservadas.push(cartaLimpia);
                }
            }

            if (cartasAgotadas.length > 0) {
                this.colaActiva.emitirVisual({
                    tipo: "CARTAS_DESCARTADAS",
                    jugadorId: jugador.sessionId,
                    cartas: cartasAgotadas,
                    destino: "AGOTADAS"
                });
                this.procesarColaPendiente(state);
            }

            this.sincronizarArraySchema(jugador.mano, conservadas);
            this.actualizarContadoresMazo(jugador);

            // Limpiar bloqueo del jugador (salvo MANTENER_BLOQUEO)
            const mantenerBloqueo = jugador.estados.get("MANTENER_BLOQUEO") || 0;
            if (mantenerBloqueo > 0) {
                if (mantenerBloqueo > 1) {
                    jugador.estados.set("MANTENER_BLOQUEO", mantenerBloqueo - 1);
                } else {
                    jugador.estados.delete("MANTENER_BLOQUEO");
                }
            } else {
                jugador.bloqueo = 0;
            }

            const intangible = jugador.estados.get("INTANGIBLE") || 0;
            if (intangible > 1) {
                jugador.estados.set("INTANGIBLE", intangible - 1);
            } else if (intangible === 1) {
                jugador.estados.delete("INTANGIBLE");
            }

            // Reducir DEBIL, VULNERABLE y FRAGIL que ya estaban antes de la acción enemiga
            const previos = estadosDefensivosPrevios.get(jugador.sessionId);
            if (previos) {
                previos.forEach((est) => {
                    const val = jugador.estados.get(est) || 0;
                    if (val > 1) jugador.estados.set(est, val - 1);
                    else if (val === 1) jugador.estados.delete(est);
                });
            }
        });

        this.verificarVictoriaCombate(state);
    }

    public static procesarInicioTurno(entidad: EntidadCombate, state?: SpireState): void {
        if (entidad.hp <= 0) return;

        const veneno = entidad.estados.get("VENENO") || 0;
        if (veneno > 0) {
            if (veneno > 1) {
                entidad.estados.set("VENENO", veneno - 1);
            } else {
                entidad.estados.delete("VENENO");
            }

            if (state) {
                this.colaActiva.encolarAlFinal(new AccionAplicarDanio(undefined, entidad, veneno, "VENENO"));
                this.procesarColaPendiente(state);
            } else {
                entidad.hp = Math.max(0, entidad.hp - veneno);
            }
        }

        if (entidad.hp <= 0) return;

        if (entidad instanceof PlayerState && state) {
            const cargasCombustion = entidad.estados.get("COMBUSTION") || 0;
            if (cargasCombustion > 0 && entidad.hp > 0) {
                this.colaActiva.encolarAlFinal(
                    new AccionPerderHp(entidad, cargasCombustion, entidad)
                );
                const danioCombustion = cargasCombustion * 15;
                state.enemigos.forEach((enemigo) => {
                    if (enemigo.hp > 0) {
                        this.colaActiva.encolarAlFinal(
                            new AccionAplicarDanio(
                                entidad,
                                enemigo,
                                danioCombustion,
                                "EFECTO_DIRECTO"
                            )
                        );
                    }
                });
            }

            const bloqueoSiguiente = entidad.estados.get("BLOQUEO_SIGUIENTE_TURNO") || 0;
            if (bloqueoSiguiente > 0) {
                entidad.estados.delete("BLOQUEO_SIGUIENTE_TURNO");
                this.colaActiva.encolarAlFinal(new AccionGanarBloqueo(entidad, bloqueoSiguiente));
            }

            const energiaSiguiente = entidad.estados.get("ENERGIA_SIGUIENTE_TURNO") || 0;
            if (energiaSiguiente > 0) {
                entidad.estados.delete("ENERGIA_SIGUIENTE_TURNO");
                this.colaActiva.encolarAlFinal(new AccionGanarEnergia(entidad, energiaSiguiente));
            }

            const oroPorTramo = entidad.estados.get("ARRIESGAR_GANAR") || 0;
            if (oroPorTramo > 0) {
                const tramosDeVeinte = Math.floor(entidad.oro / 20);
                const oroGanado = tramosDeVeinte * oroPorTramo;

                this.colaActiva.encolarAlFinal(new AccionPerderHp(entidad, 3, entidad));
                if (oroGanado > 0) {
                    this.colaActiva.encolarAlFinal(new AccionModificarOro(entidad, oroGanado));
                }
            }

            const dagasInicio =
                (entidad.estados.get("AGREGAR_DAGA") || 0) +
                (entidad.estados.get("INVOCACION_DE_DAGA") || 0);
            if (dagasInicio > 0) {
                this.colaActiva.encolarAlFinal(
                    new AccionAgregarCartaAManoODescarte(entidad, "daga", dagasInicio)
                );
            }

            const venenoTodos =
                (entidad.estados.get("ENVENENAR_A_TODOS") || 0) +
                (entidad.estados.get("VENENO_INICIAL") || 0);
            if (venenoTodos > 0) {
                state.enemigos.forEach((enemigo) => {
                    if (enemigo.hp > 0) {
                        this.colaActiva.encolarAlFinal(
                            new AccionAplicarEstado(enemigo, "VENENO", venenoTodos)
                        );
                    }
                });
            }

            const dobleProx = entidad.estados.get("DOBLE_DANIO_PROXIMO_TURNO") || 0;
            if (dobleProx > 0) {
                if (dobleProx > 1) {
                    entidad.estados.set("DOBLE_DANIO_PROXIMO_TURNO", dobleProx - 1);
                } else {
                    entidad.estados.delete("DOBLE_DANIO_PROXIMO_TURNO");
                }
                this.colaActiva.encolarAlFinal(
                    new AccionAplicarEstado(entidad, "DOBLE_DANIO_TURNO", 1)
                );
            }

            if (entidad.pesadillasPendientes.length > 0) {
                const pendientes = [...entidad.pesadillasPendientes];
                entidad.pesadillasPendientes = [];
                entidad.estados.delete("PESADILLA");
                for (const item of pendientes) {
                    this.colaActiva.encolarAlFinal(
                        new AccionAgregarCartaAManoODescarte(entidad, item.cartaId, item.cantidad)
                    );
                }
            }

            this.procesarColaPendiente(state);
        }
    }

    public static iniciarTradeInicioTurno(
        state: SpireState,
        jugador: PlayerState,
        cantidad: number
    ): void {
        if (jugador.hp <= 0 || cantidad <= 0 || state.faseActual !== "COMBAT") return;
        this.robarCartas(jugador, cantidad);
        this.encolarEfectos(
            state,
            this.colaActiva,
            jugador,
            [{ tipo: "SELECCIONAR_CARTAS_MANO", accion: "DESCARTAR", cantidad }],
            undefined,
            undefined,
            "EFECTO_DIRECTO"
        );
        this.procesarColaPendiente(state);
    }

    /**
     * Inicia el turno del enemigo único: limpia su bloqueo y ejecuta estados de inicio de turno (ej. Veneno).
     * Devuelve el enemigo activo y si su intención requiere disparar PREGUNTA_DEFENSA.
     */
    public static iniciarTurnoEnemigo(state: SpireState): {
        enemigo: EnemyState | null;
        requierePreguntaDefensa: boolean;
    } {
        if (state.faseActual !== "COMBAT") {
            return { enemigo: null, requierePreguntaDefensa: false };
        }

        const enemigo = this.obtenerEnemigoActivo(state);
        if (!enemigo) {
            this.verificarVictoriaCombate(state);
            return { enemigo: null, requierePreguntaDefensa: false };
        }

        enemigo.bloqueo = 0;
        this.procesarInicioTurno(enemigo, state);
        this.verificarVictoriaCombate(state);

        if (enemigo.hp <= 0 || state.faseActual !== "COMBAT") {
            return { enemigo: null, requierePreguntaDefensa: false };
        }

        return {
            enemigo,
            requierePreguntaDefensa: esIntencionDeAtaque(enemigo.intencionTipo)
        };
    }

    /** Ejecuta una intención enemiga que NO es de ataque (gratis, sin pregunta de defensa) y cierra su turno */
    public static resolverIntencionEnemigoSinAtaque(
        state: SpireState,
        enemigo: EnemyState
    ): void {
        if (enemigo.hp <= 0 || state.faseActual !== "COMBAT") return;

        switch (enemigo.intencionTipo) {
            case "BLOQUEAR": {
                this.colaActiva.encolarAlFinal(
                    new AccionGanarBloqueo(enemigo, enemigo.intencionValor)
                );
                this.procesarColaPendiente(state);
                break;
            }
            case "EFECTO": {
                this.aplicarEfectoIntencionEnemigo(state, enemigo);
                break;
            }
            case "GANAR_FUERZA": {
                this.colaActiva.encolarAlFinal(
                    new AccionAplicarEstado(enemigo, "FUERZA", enemigo.intencionValor)
                );
                this.procesarColaPendiente(state);
                break;
            }
            case "GANAR_ESPINAS": {
                this.colaActiva.encolarAlFinal(
                    new AccionAplicarEstado(enemigo, "ESPINAS", enemigo.intencionValor)
                );
                this.procesarColaPendiente(state);
                break;
            }
            case "APLICAR_VULNERABLE": {
                state.jugadores.forEach((jugador) => {
                    if (jugador.hp > 0) {
                        this.colaActiva.encolarAlFinal(
                            new AccionAplicarEstado(jugador, "VULNERABLE", enemigo.intencionValor)
                        );
                    }
                });
                this.procesarColaPendiente(state);
                break;
            }
            case "APLICAR_DEBIL": {
                state.jugadores.forEach((jugador) => {
                    if (jugador.hp > 0) {
                        this.colaActiva.encolarAlFinal(
                            new AccionAplicarEstado(jugador, "DEBIL", enemigo.intencionValor)
                        );
                    }
                });
                this.procesarColaPendiente(state);
                break;
            }
            case "CURAR_ALIADOS": {
                state.enemigos.forEach((aliadoEnemigo) => {
                    if (aliadoEnemigo.hp > 0) {
                        this.colaActiva.encolarAlFinal(
                            new AccionCurarHp(aliadoEnemigo, enemigo.intencionValor)
                        );
                    }
                });
                this.procesarColaPendiente(state);
                break;
            }
            case "INVOCAR": {
                if (enemigo.intencionInvocarId) {
                    this.invocarEnemigosEnCombate(
                        state,
                        enemigo.intencionInvocarId,
                        enemigo.intencionValor
                    );
                }
                break;
            }
            case "ESTUNEADO": {
                break;
            }
        }

        this.finalizarTurnoEnemigo(state, enemigo);
    }

    /**
     * Resuelve una intención enemiga de ataque tras la PREGUNTA_DEFENSA:
     * - Aplica PREGUNTA_DORADA (+10 oro al acertar, -7 oro al fallar por carga)
     * - Quien acertó esquiva el ataque y cualquier debuff/maldición asociado (ATACAR_Y_EFECTO)
     * - Quien falló o no respondió recibe todos los golpes (multi-hit incluido) y debuffs asociados
     * - Los buffs/bloqueo propios del enemigo se ejecutan siempre si sigue vivo
     */
    public static resolverIntencionEnemigoConDefensa(
        state: SpireState,
        enemigo: EnemyState,
        resultadosDefensa: { jugador: PlayerState; acerto: boolean }[]
    ): void {
        if (enemigo.hp <= 0 || state.faseActual !== "COMBAT") return;

        // 1. PREGUNTA_DORADA (estado permanente en jugador)
        for (const { jugador, acerto } of resultadosDefensa) {
            if (jugador.hp <= 0) continue;
            const cargasDorada = jugador.estados.get("PREGUNTA_DORADA") || 0;
            if (cargasDorada > 0) {
                const deltaOro = acerto
                    ? cargasDorada * CONFIG_COMBATE_TRIVIA.PREGUNTA_DORADA_ORO_ACIERTO
                    : -(cargasDorada * CONFIG_COMBATE_TRIVIA.PREGUNTA_DORADA_ORO_FALLO);
                this.colaActiva.encolarAlFinal(new AccionModificarOro(jugador, deltaOro));
            }
        }
        this.procesarColaPendiente(state);

        // 2. Separar esquivadores vs alcanzados
        const jugadoresAlcanzados: PlayerState[] = [];
        for (const { jugador, acerto } of resultadosDefensa) {
            if (jugador.hp <= 0) continue;
            if (acerto) {
                this.colaActiva.emitirVisual({
                    tipo: "ATAQUE_ESQUIVADO",
                    atacanteId: enemigo.uid,
                    objetivoId: jugador.sessionId
                });
            } else {
                jugadoresAlcanzados.push(jugador);
            }
        }
        this.procesarColaPendiente(state);

        // 3. Ejecutar ataque (incluyendo multi-golpe) solo contra quienes fallaron
        if (jugadoresAlcanzados.length > 0 && enemigo.hp > 0 && state.faseActual === "COMBAT") {
            this.ejecutarAtaqueEnemigoContraObjetivos(state, enemigo, jugadoresAlcanzados);
        }

        // 4. Efectos secundarios según intención (bloqueo/buffs propios siempre; debuffs solo a alcanzados)
        if (enemigo.hp > 0 && state.faseActual === "COMBAT") {
            if (enemigo.intencionTipo === "ATACAR_Y_BLOQUEAR") {
                this.colaActiva.encolarAlFinal(
                    new AccionGanarBloqueo(enemigo, enemigo.intencionBloqueo)
                );
                this.procesarColaPendiente(state);
            } else if (enemigo.intencionTipo === "ATACAR_Y_EFECTO") {
                this.aplicarEfectoIntencionEnemigo(state, enemigo, jugadoresAlcanzados);
            }
        }

        this.finalizarTurnoEnemigo(state, enemigo);
    }

    /** Cierre del turno enemigo: Blindaje, reducción de estados, recuperación de fuerza y siguiente intención */
    public static finalizarTurnoEnemigo(state: SpireState, enemigo: EnemyState): void {
        if (enemigo.hp > 0 && state.faseActual === "COMBAT") {
            const blindaje = enemigo.estados.get("BLINDAJE") || 0;
            if (blindaje > 0) {
                this.colaActiva.encolarAlFinal(new AccionGanarBloqueo(enemigo, blindaje));
                if (blindaje > 1) {
                    enemigo.estados.set("BLINDAJE", blindaje - 1);
                } else {
                    enemigo.estados.delete("BLINDAJE");
                }
                this.procesarColaPendiente(state);
            }
        }

        if (enemigo.hp > 0 && state.faseActual === "COMBAT") {
            this.reducirEstadosPorTurno(enemigo);

            const fuerzaTemp = enemigo.estados.get("FUERZA_TEMPORAL") || 0;
            if (fuerzaTemp > 0) {
                enemigo.estados.delete("FUERZA_TEMPORAL");
                this.colaActiva.encolarAlFinal(
                    new AccionAplicarEstado(enemigo, "FUERZA", -fuerzaTemp)
                );
                this.procesarColaPendiente(state);
            }

            const recupFuerza = enemigo.estados.get("RECUPERAR_FUERZA") || 0;
            if (recupFuerza > 0) {
                enemigo.estados.delete("RECUPERAR_FUERZA");
                this.colaActiva.encolarAlFinal(
                    new AccionAplicarEstado(enemigo, "FUERZA", recupFuerza)
                );
                this.procesarColaPendiente(state);
            }

            const info = ENEMIGOS_INFO[enemigo.enemigoId];
            if (info && info.patron.length > 0) {
                enemigo.indicePatron = (enemigo.indicePatron + 1) % info.patron.length;
                this.asignarIntencionSorteada(
                    enemigo,
                    info,
                    enemigo.indicePatron,
                    state.mapaActual || 1
                );
            }
        }

        this.verificarVictoriaCombate(state);
    }

    /** Compatibilidad directa para pruebas sin trivia: ejecuta el turno enemigo asumiendo que nadie esquiva */
    public static ejecutarTurnoEnemigos(state: SpireState): void {
        const previos = this.capturarEstadosDefensivosPrevios(state);
        const { enemigo, requierePreguntaDefensa } = this.iniciarTurnoEnemigo(state);
        if (enemigo) {
            if (requierePreguntaDefensa) {
                const todosFallan: { jugador: PlayerState; acerto: boolean }[] = [];
                state.jugadores.forEach((j) => {
                    if (j.hp > 0) todosFallan.push({ jugador: j, acerto: false });
                });
                this.resolverIntencionEnemigoConDefensa(state, enemigo, todosFallan);
            } else {
                this.resolverIntencionEnemigoSinAtaque(state, enemigo);
            }
        }

        state.jugadores.forEach((j) => {
            if (j.hp > 0 && previos.get(j.sessionId)?.has("VULNERABLE")) {
                const val = j.estados.get("VULNERABLE") || 0;
                if (val > 1) j.estados.set("VULNERABLE", val - 1);
                else if (val === 1) j.estados.delete("VULNERABLE");
            }
        });

        this.verificarVictoriaCombate(state);
    }

    private static ejecutarAtaqueEnemigoContraObjetivos(
        state: SpireState,
        enemigo: EnemyState,
        objetivos: PlayerState[]
    ): void {
        const golpes = Math.max(1, enemigo.intencionGolpes || 1);
        for (let hit = 1; hit <= golpes; hit++) {
            for (const jugador of objetivos) {
                if (enemigo.hp > 0 && jugador.hp > 0 && state.faseActual === "COMBAT") {
                    this.colaActiva.emitirVisual({
                        tipo: "ATAQUE_EJECUTADO",
                        atacanteId: enemigo.uid,
                        objetivoId: jugador.sessionId,
                        indiceGolpe: hit,
                        totalGolpes: golpes
                    });
                    this.colaActiva.encolarAlFinal(
                        new AccionAplicarDanio(
                            enemigo,
                            jugador,
                            enemigo.intencionValor,
                            "ATAQUE_ENEMIGO"
                        )
                    );
                    this.procesarColaPendiente(state);
                }
            }
        }
    }

    private static aplicarEfectoIntencionEnemigo(
        state: SpireState,
        enemigo: EnemyState,
        jugadoresObjetivos?: PlayerState[]
    ): void {
        const efectos = enemigo.intencionEfectos;
        if (!efectos || efectos.length === 0 || enemigo.hp <= 0 || state.faseActual !== "COMBAT") {
            return;
        }

        const listaJugadores =
            jugadoresObjetivos !== undefined
                ? jugadoresObjetivos
                : Array.from(state.jugadores.values());

        for (const efecto of efectos) {
            if (enemigo.hp <= 0 || state.faseActual !== "COMBAT") break;

            switch (efecto.tipo) {
                case "APLICAR_ESTADO": {
                    if (efecto.valor === 0) break;
                    switch (efecto.objetivo) {
                        case "PROPIO": {
                            this.colaActiva.encolarAlFinal(
                                new AccionAplicarEstado(enemigo, efecto.estadoId, efecto.valor)
                            );
                            break;
                        }
                        case "TODOS_ENEMIGOS": {
                            state.enemigos.forEach((aliadoEnemigo) => {
                                if (aliadoEnemigo.hp > 0) {
                                    this.colaActiva.encolarAlFinal(
                                        new AccionAplicarEstado(
                                            aliadoEnemigo,
                                            efecto.estadoId,
                                            efecto.valor
                                        )
                                    );
                                }
                            });
                            break;
                        }
                        case "TODOS_JUGADORES": {
                            for (const jugador of listaJugadores) {
                                if (jugador.hp > 0) {
                                    this.colaActiva.encolarAlFinal(
                                        new AccionAplicarEstado(
                                            jugador,
                                            efecto.estadoId,
                                            efecto.valor
                                        )
                                    );
                                }
                            }
                            break;
                        }
                    }
                    break;
                }
                case "AGREGAR_CARTA_JUGADORES": {
                    if (efecto.cantidad <= 0) break;
                    for (const jugador of listaJugadores) {
                        if (jugador.hp <= 0) continue;
                        if (efecto.destino === "PILA_ROBO") {
                            this.colaActiva.encolarAlFinal(
                                new AccionAgregarCartaAPilaRobo(
                                    jugador,
                                    efecto.cartaId,
                                    efecto.cantidad
                                )
                            );
                        } else if (efecto.destino === "DESCARTE") {
                            this.colaActiva.encolarAlFinal(
                                new AccionAgregarCartaADescarte(
                                    jugador,
                                    efecto.cartaId,
                                    efecto.cantidad
                                )
                            );
                        } else {
                            this.colaActiva.encolarAlFinal(
                                new AccionAgregarCartaAManoODescarte(
                                    jugador,
                                    efecto.cartaId,
                                    efecto.cantidad
                                )
                            );
                        }
                    }
                    break;
                }
                case "AGOTAR_DESCARTE_AZAR_JUGADORES": {
                    if (efecto.cantidad <= 0) break;
                    for (const jugador of listaJugadores) {
                        if (jugador.hp > 0) {
                            this.colaActiva.encolarAlFinal(
                                new AccionAgotarCartaDescarteAzar(jugador, efecto.cantidad)
                            );
                        }
                    }
                    break;
                }
            }
        }

        this.procesarColaPendiente(state);
    }

    public static verificarVictoriaCombate(state: SpireState): void {
        this.colaActiva.encolarAlFinal(new AccionVerificarFinCombate());
        this.procesarColaPendiente(state);
    }

    public static sincronizarArraySchema(schemaArr: any, nuevoContenido: string[]): void {
        while (schemaArr.length > nuevoContenido.length) {
            schemaArr.pop();
        }
        for (let i = 0; i < nuevoContenido.length; i++) {
            if (i < schemaArr.length) {
                if (schemaArr[i] !== nuevoContenido[i]) {
                    schemaArr[i] = nuevoContenido[i];
                }
            } else {
                schemaArr.push(nuevoContenido[i]);
            }
        }
    }

    private static actualizarContadoresMazo(jugador: PlayerState): void {
        jugador.cantPilaRobo = jugador.pilaRoboInterna.length;
        jugador.cantDescarte = jugador.descarteInterno.length;
        jugador.cantAgotadas = jugador.agotadasInterno.length;

        this.sincronizarArraySchema(jugador.pilaRobo, jugador.pilaRoboInterna);
        this.sincronizarArraySchema(jugador.descarte, jugador.descarteInterno);
        this.sincronizarArraySchema(jugador.agotadas, jugador.agotadasInterno);
    }

    private static mezclarArray(arr: string[]): void {
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
    }

    private static mezclarIndices(arr: number[]): void {
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
    }
}