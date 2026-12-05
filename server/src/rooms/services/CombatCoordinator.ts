import { Clock, Delayed } from "colyseus";
import {
    EnemyState,
    OpcionDefensaState,
    PlayerState,
    ResultadoDefensaJugadorState,
    ResultadoProximidadJugadorState,
    SpireState
} from "../schema/SpireState";
import { obtenerEncuentroAleatorio } from "../../../../assets/cliente/compartido/Enemigos";
import {
    CONFIG_COMBATE_TRIVIA,
    EventoVisualCombate
} from "../../../../assets/cliente/compartido/GameTypes";
import { EstadoId } from "../../../../assets/cliente/compartido/CondicionesYEfectos";
import { CalculadoraCombate } from "../../../../assets/cliente/compartido/CalculadoraCombate";
import { CombatEngine } from "../../engine/CombatEngine";
import { RelicEngine } from "../../engine/RelicEngine";
import {
    IPreguntaActivaOpcionMultiple,
    IPreguntaActivaProximidad,
    TriviaService,
    triviaServiceDefault
} from "../../engine/TriviaService";

export interface IConfigTiemposCombate {
    tiempoProximidadSeg: number;
    tiempoDefensaSeg: number;
    pausaResultadoProximidadSeg: number;
    pausaResultadoDefensaSeg: number;
}

export class CombatCoordinator {
    private timerSubfase: Delayed | null = null;
    private preguntaProximidadActiva: IPreguntaActivaProximidad | null = null;
    private preguntaDefensaActiva: IPreguntaActivaOpcionMultiple | null = null;
    private estadosDefensivosPreviosRonda: Map<string, Set<EstadoId>> = new Map();
    private enemigoTurnoActual: EnemyState | null = null;
    private tiempos: IConfigTiemposCombate;

    constructor(
        private state: SpireState,
        private clock: Clock,
        private salaId: string,
        private onEntrarEnFaseRecompensa: () => void,
        private onEmitirSecuenciaVisual: (eventos: EventoVisualCombate[]) => void,
        private triviaService: TriviaService = triviaServiceDefault,
        tiemposPersonalizados?: Partial<IConfigTiemposCombate>
    ) {
        this.tiempos = {
            tiempoProximidadSeg:
                tiemposPersonalizados?.tiempoProximidadSeg ??
                CONFIG_COMBATE_TRIVIA.TIEMPO_PROXIMIDAD_SEG,
            tiempoDefensaSeg:
                tiemposPersonalizados?.tiempoDefensaSeg ??
                CONFIG_COMBATE_TRIVIA.TIEMPO_DEFENSA_SEG,
            pausaResultadoProximidadSeg:
                tiemposPersonalizados?.pausaResultadoProximidadSeg ??
                CONFIG_COMBATE_TRIVIA.PAUSA_RESULTADO_PROXIMIDAD_SEG,
            pausaResultadoDefensaSeg:
                tiemposPersonalizados?.pausaResultadoDefensaSeg ??
                CONFIG_COMBATE_TRIVIA.PAUSA_RESULTADO_DEFENSA_SEG
        };
    }

    public cancelarTimers(): void {
        if (this.timerSubfase) {
            this.timerSubfase.clear();
            this.timerSubfase = null;
        }
        this.state.tiempoRestanteSubfase = 0;
    }

    public iniciarCombate(tipoCombate: "COMBATE" | "ELITE" | "JEFE" = "COMBATE"): void {
        this.cancelarTimers();
        this.preguntaProximidadActiva = null;
        this.preguntaDefensaActiva = null;
        this.enemigoTurnoActual = null;
        this.estadosDefensivosPreviosRonda.clear();
        this.state.triviaCombate.limpiar();

        this.state.combateFinalizando = false;
        this.state.faseActual = "COMBAT";
        this.state.subfaseCombate = "FASE_CARTAS";
        this.state.tiempoRestanteSubfase = 0;
        this.state.turnoNumero = 1;
        this.state.esCombateElite = tipoCombate === "ELITE";
        this.state.esCombateJefe = tipoCombate === "JEFE";
        this.state.enemigos.clear();

        // Regla de enemigo único: siempre 1 solo enemigo por combate (HP base * cantidadJugadores)
        const idsEnemigos = obtenerEncuentroAleatorio(
            tipoCombate,
            this.state.ambientacionActual
        );
        const enemigoPrincipalId = idsEnemigos[0] || "robot_puno";
        const enemigo = CombatEngine.crearInstanciaEnemigo(
            enemigoPrincipalId,
            this.state,
            `enemigo_0_${Date.now()}`
        );
        if (enemigo) {
            this.state.enemigos.push(enemigo);
        }

        // Inicio de combate: energía = 0 (tope 10) y robo inicial de 3 cartas
        this.state.jugadores.forEach((j) => {
            CombatEngine.limpiarSeleccionesManoPendientes(j);
            j.respondioTrivia = false;
            j.respuestaProximidadInterna = null;
            j.respuestaDefensaInterna = "";

            if (j.hp > 0) {
                CombatEngine.prepararMazoCombate(j);
                RelicEngine.reiniciarContadoresCombate(j);
                j.energiaMax = CONFIG_COMBATE_TRIVIA.ENERGIA_MAXIMA;
                j.energia = CONFIG_COMBATE_TRIVIA.ENERGIA_INICIAL_COMBATE;
                j.turnoTerminado = false;

                const cantInicial = Math.min(
                    CONFIG_COMBATE_TRIVIA.MANO_MAXIMA,
                    Math.max(
                        CONFIG_COMBATE_TRIVIA.CARTAS_INICIALES_COMBATE,
                        CombatEngine.contarInnatasEnPila(j)
                    )
                );
                CombatEngine.robarCartas(j, cantInicial);
            } else {
                j.turnoTerminado = true;
                j.respondioTrivia = true;
            }
        });

        RelicEngine.dispararParaTodos("AL_INICIAR_COMBATE", this.state);
        CombatEngine.verificarVictoriaCombate(this.state);

        // Turno 1 entra a FASE_CARTAS: suma +1 energía (queda en 1) y conserva las 3 cartas iniciales
        this.iniciarFaseCartas(true);
        this.despacharVisualesYRecompensas();
    }

    public jugarCarta(sessionId: string, indiceMano: number, objetivoId?: string): void {
        if (this.state.faseActual !== "COMBAT") return;
        const jugador = this.state.jugadores.get(sessionId);
        if (!jugador) return;

        const jugadaExitosa = CombatEngine.jugarCarta(this.state, jugador, indiceMano, objetivoId);
        if (!jugadaExitosa) return;

        if (this.state.faseActual !== "COMBAT") {
            this.cancelarTimers();
        } else if (this.state.subfaseCombate === "PREGUNTA_DEFENSA") {
            this.verificarFinPreguntaDefensa();
            return;
        }

        this.despacharVisualesYRecompensas();
    }

    public resolverSeleccionMano(sessionId: string, indicesMano: number[]): void {
        if (this.state.faseActual !== "COMBAT") return;
        const jugador = this.state.jugadores.get(sessionId);
        if (!jugador) return;

        const resuelto = CombatEngine.resolverSeleccionMano(this.state, jugador, indicesMano);
        if (resuelto) {
            if (this.state.faseActual !== "COMBAT") {
                this.cancelarTimers();
            }
            this.despacharVisualesYRecompensas();
        }
    }

    public terminarTurnoJugador(sessionId: string): void {
        if (this.state.faseActual !== "COMBAT" || this.state.subfaseCombate !== "FASE_CARTAS") {
            return;
        }
        const jugador = this.state.jugadores.get(sessionId);
        if (!jugador || jugador.hp <= 0 || jugador.turnoTerminado) return;
        if (jugador.seleccionManoPendienteTipo) return;

        jugador.turnoTerminado = true;
        RelicEngine.dispararParaJugador("AL_TERMINAR_TURNO", this.state, jugador);
        CombatEngine.verificarVictoriaCombate(this.state);

        if (this.state.faseActual !== "COMBAT") {
            this.cancelarTimers();
        } else {
            this.verificarFinFaseCartas();
        }

        this.despacharVisualesYRecompensas();
    }

    public responderProximidad(sessionId: string, respuestaNumero: number): void {
        if (
            this.state.faseActual !== "COMBAT" ||
            this.state.subfaseCombate !== "PREGUNTA_PROXIMIDAD"
        ) {
            return;
        }
        if (typeof respuestaNumero !== "number" || !Number.isFinite(respuestaNumero)) {
            return;
        }

        const jugador = this.state.jugadores.get(sessionId);
        if (!jugador || jugador.hp <= 0 || jugador.respondioTrivia) return;

        jugador.respuestaProximidadInterna = respuestaNumero;
        jugador.respondioTrivia = true;

        this.verificarFinPreguntaProximidad();
    }

    public responderDefensa(sessionId: string, opcionId: string): void {
        if (
            this.state.faseActual !== "COMBAT" ||
            this.state.subfaseCombate !== "PREGUNTA_DEFENSA"
        ) {
            return;
        }
        if (typeof opcionId !== "string" || opcionId.trim().length === 0) {
            return;
        }

        const jugador = this.state.jugadores.get(sessionId);
        if (!jugador || jugador.hp <= 0) return;

        const indiceOpcion = this.state.triviaCombate.opciones.findIndex((o) => o.id === opcionId);
        if (indiceOpcion < 0) return;

        const opcion = this.state.triviaCombate.opciones[indiceOpcion];
        if (!opcion || opcion.eliminada) return;

        // Permite cambiar de opción libremente mientras siga abierta PREGUNTA_DEFENSA
        if (jugador.respondioTrivia && jugador.respuestaDefensaInterna === opcionId) {
            return;
        }

        jugador.respuestaDefensaInterna = opcionId;
        jugador.respondioTrivia = true;
        this.state.triviaCombate.votosDefensa.set(sessionId, indiceOpcion);

        this.verificarFinPreguntaDefensa();
    }

    public alDesconectarJugador(): void {
        if (this.state.faseActual !== "COMBAT") return;

        CombatEngine.verificarVictoriaCombate(this.state);
        if (this.state.faseActual !== "COMBAT") {
            this.cancelarTimers();
            this.despacharVisualesYRecompensas();
            return;
        }

        switch (this.state.subfaseCombate) {
            case "FASE_CARTAS":
                this.verificarFinFaseCartas();
                this.despacharVisualesYRecompensas();
                break;
            case "PREGUNTA_PROXIMIDAD":
                this.verificarFinPreguntaProximidad();
                break;
            case "PREGUNTA_DEFENSA":
                this.verificarFinPreguntaDefensa();
                break;
        }
    }

    /** Compatibilidad con llamadas existentes desde SpireRoom */
    public verificarFinTurnoJugadores(): void {
        this.alDesconectarJugador();
    }

    private iniciarFaseCartas(esPrimerTurno: boolean): void {
        if (this.state.faseActual !== "COMBAT") return;

        this.cancelarTimers();
        this.preguntaProximidadActiva = null;
        this.preguntaDefensaActiva = null;
        this.enemigoTurnoActual = null;
        this.estadosDefensivosPreviosRonda.clear();
        this.state.triviaCombate.limpiar();

        this.state.subfaseCombate = "FASE_CARTAS";
        this.state.tiempoRestanteSubfase = 0;

        this.state.jugadores.forEach((j) => {
            if (j.hp <= 0) {
                j.turnoTerminado = true;
                j.respondioTrivia = true;
                j.respuestaProximidadInterna = null;
                j.respuestaDefensaInterna = "";
                return;
            }

            j.turnoTerminado = false;
            j.respondioTrivia = false;
            j.respuestaProximidadInterna = null;
            j.respuestaDefensaInterna = "";
            j.cartasJugadasTurno = 0;
            j.ataquesJugadosTurno = 0;
            j.cartasDescartadasTurno = 0;
            j.descartoEnTurno = false;

            j.energiaMax = CONFIG_COMBATE_TRIVIA.ENERGIA_MAXIMA;
            j.energia = Math.min(j.energiaMax, j.energia + CONFIG_COMBATE_TRIVIA.ENERGIA_POR_TURNO);

            RelicEngine.actualizarContadoresInicioTurno(j, this.state.turnoNumero);
            CombatEngine.procesarInicioTurno(j, this.state);
            if (j.hp <= 0) return;

            // Turno 1 mantiene las 3 cartas iniciales; desde Turno 2 aplica descuento en mano ANTES de robar
            if (!esPrimerTurno) {
                CombatEngine.procesarDescuentoCostoEnManoInicioTurno(j);

                const roboExtra = j.estados.get("ROBAR_SIGUIENTE_TURNO") || 0;
                if (roboExtra > 0) {
                    j.estados.delete("ROBAR_SIGUIENTE_TURNO");
                }

                const cantRobar = CONFIG_COMBATE_TRIVIA.CARTAS_POR_TURNO + roboExtra;
                CombatEngine.robarCartas(j, cantRobar);

                const cantTrade = j.estados.get("TRADE") || 0;
                if (cantTrade > 0) {
                    CombatEngine.iniciarTradeInicioTurno(this.state, j, cantTrade);
                }
            }
        });

        CombatEngine.verificarVictoriaCombate(this.state);
        if (this.state.faseActual !== "COMBAT") return;

        RelicEngine.dispararParaTodos("AL_INICIAR_TURNO", this.state);
        CombatEngine.verificarVictoriaCombate(this.state);
    }

    private verificarFinFaseCartas(): void {
        if (this.state.faseActual !== "COMBAT" || this.state.subfaseCombate !== "FASE_CARTAS") {
            return;
        }

        let hayVivo = false;
        let todosTerminaron = true;
        this.state.jugadores.forEach((j) => {
            if (j.hp > 0) {
                hayVivo = true;
                if (!j.turnoTerminado) todosTerminaron = false;
            }
        });

        if (!hayVivo) {
            CombatEngine.verificarVictoriaCombate(this.state);
            return;
        }
        if (!todosTerminaron) return;

        // Dispara efectos de cartas en mano al cierre de FASE_CARTAS (ej. Quemadura) antes de proximidad
        CombatEngine.procesarFinFaseCartas(this.state);
        if (this.state.faseActual !== "COMBAT") {
            this.cancelarTimers();
            return;
        }

        let quedaVivoTrasCierre = false;
        this.state.jugadores.forEach((j) => {
            if (j.hp > 0) quedaVivoTrasCierre = true;
        });
        if (!quedaVivoTrasCierre) {
            CombatEngine.verificarVictoriaCombate(this.state);
            if (this.state.faseActual !== "COMBAT") {
                this.cancelarTimers();
            }
            return;
        }

        this.iniciarPreguntaProximidad();
    }

    private iniciarPreguntaProximidad(): void {
        if (this.state.faseActual !== "COMBAT") return;

        this.cancelarTimers();
        this.preguntaDefensaActiva = null;

        this.state.jugadores.forEach((j) => {
            CombatEngine.limpiarSeleccionesManoPendientes(j);
            j.respondioTrivia = j.hp <= 0;
            j.respuestaProximidadInterna = null;
            j.respuestaDefensaInterna = "";
        });

        const pregunta = this.triviaService.obtenerPreguntaProximidad(this.salaId, {
            ambientacion: this.state.ambientacionActual,
            pisoActual: this.state.pisoActual,
            numeroMapa: this.state.mapaActual
        });

        if (!pregunta) {
            this.iniciarResolucionEnemigo();
            return;
        }

        this.preguntaProximidadActiva = pregunta;
        const trivia = this.state.triviaCombate;
        trivia.limpiar();
        trivia.preguntaId = pregunta.preguntaCliente.id;
        trivia.tipo = "PROXIMIDAD";
        trivia.categoria = pregunta.preguntaCliente.categoria;
        trivia.dificultad = pregunta.preguntaCliente.dificultad;
        trivia.enunciado = pregunta.preguntaCliente.enunciado;
        trivia.unidad = pregunta.preguntaCliente.unidad || "";
        trivia.revelada = false;

        this.state.subfaseCombate = "PREGUNTA_PROXIMIDAD";
        this.iniciarTimerSubfase(this.tiempos.tiempoProximidadSeg, () => {
            this.resolverPreguntaProximidad();
            this.despacharVisualesYRecompensas();
        });
    }

    private verificarFinPreguntaProximidad(): void {
        if (
            this.state.faseActual !== "COMBAT" ||
            this.state.subfaseCombate !== "PREGUNTA_PROXIMIDAD"
        ) {
            return;
        }

        let todosRespondieron = true;
        this.state.jugadores.forEach((j) => {
            if (j.hp > 0 && !j.respondioTrivia) {
                todosRespondieron = false;
            }
        });

        if (!todosRespondieron) return;

        this.resolverPreguntaProximidad();
        this.despacharVisualesYRecompensas();
    }

    private resolverPreguntaProximidad(): void {
        if (
            this.state.faseActual !== "COMBAT" ||
            this.state.subfaseCombate !== "PREGUNTA_PROXIMIDAD"
        ) {
            return;
        }

        this.cancelarTimers();
        const activa = this.preguntaProximidadActiva;
        if (!activa) {
            this.iniciarResolucionEnemigo();
            return;
        }

        const trivia = this.state.triviaCombate;
        trivia.revelada = true;
        trivia.respuestaCorrectaNumero = activa.respuestaCorrecta;
        trivia.respuestaCorrectaTexto = String(activa.respuestaCorrecta);
        trivia.margenTolerancia = activa.margenTolerancia;
        trivia.resultadosProximidad.clear();

        this.state.subfaseCombate = "RESULTADO_PROXIMIDAD";

        const enemigo = CombatEngine.obtenerEnemigoActivo(this.state);
        const resultadosParaMotor: { jugador: PlayerState; porcentaje: number }[] = [];

        this.state.jugadores.forEach((j) => {
            if (j.hp <= 0) return;

            const respondio = j.respuestaProximidadInterna !== null;
            const respNum = respondio ? (j.respuestaProximidadInterna as number) : 0;
            const porcentaje = respondio
                ? TriviaService.validarRespuestaProximidad(activa, respNum).porcentaje
                : 0;
            const danioCalculado = CalculadoraCombate.calcularDanioProximidad(
                j.danioBase,
                porcentaje,
                j.estados,
                enemigo?.estados
            );

            const resState = new ResultadoProximidadJugadorState();
            resState.sessionId = j.sessionId;
            resState.respondio = respondio;
            resState.respuestaNumero = respNum;
            resState.porcentaje = porcentaje;
            resState.danioCalculado = danioCalculado;
            trivia.resultadosProximidad.set(j.sessionId, resState);

            resultadosParaMotor.push({ jugador: j, porcentaje });
        });

        CombatEngine.ejecutarAtaquesProximidad(this.state, resultadosParaMotor);

        // Reliquias que disparan tras responder proximidad (ej. Mancuernas: >= 85% -> +1 Fuerza para ataques futuros)
        if (this.state.faseActual === "COMBAT") {
            for (const { jugador, porcentaje } of resultadosParaMotor) {
                if (jugador.hp > 0 && this.state.faseActual === "COMBAT") {
                    RelicEngine.dispararParaJugador("AL_RESPONDER_PROXIMIDAD", this.state, jugador, {
                        porcentajeProximidad: porcentaje
                    });
                }
            }
            CombatEngine.verificarVictoriaCombate(this.state);
        }

        if (this.state.faseActual !== "COMBAT") {
            this.cancelarTimers();
            return;
        }

        this.iniciarTimerSubfase(this.tiempos.pausaResultadoProximidadSeg, () => {
            this.iniciarResolucionEnemigo();
            this.despacharVisualesYRecompensas();
        });
    }

    private iniciarResolucionEnemigo(): void {
        if (this.state.faseActual !== "COMBAT") return;

        this.cancelarTimers();
        this.state.subfaseCombate = "RESOLUCION_ENEMIGO";
        this.estadosDefensivosPreviosRonda = CombatEngine.capturarEstadosDefensivosPrevios(
            this.state
        );

        const { enemigo, requierePreguntaDefensa } = CombatEngine.iniciarTurnoEnemigo(this.state);
        if (!enemigo || this.state.faseActual !== "COMBAT") {
            this.cancelarTimers();
            return;
        }

        this.enemigoTurnoActual = enemigo;

        if (!requierePreguntaDefensa) {
            CombatEngine.resolverIntencionEnemigoSinAtaque(this.state, enemigo);
            if (this.state.faseActual !== "COMBAT") {
                this.cancelarTimers();
                return;
            }
            this.finalizarRondaYComenzarSiguienteTurno();
            return;
        }

        this.iniciarPreguntaDefensa(enemigo);
    }

    private iniciarPreguntaDefensa(enemigo: EnemyState): void {
        if (this.state.faseActual !== "COMBAT") return;

        this.cancelarTimers();
        const cantidadOpciones = CombatEngine.calcularCantidadOpcionesDefensa(enemigo);
        const pregunta = this.triviaService.obtenerPreguntaOpcionMultiple(this.salaId, {
            ambientacion: this.state.ambientacionActual,
            pisoActual: this.state.pisoActual,
            numeroMapa: this.state.mapaActual,
            cantidadOpciones
        });

        if (!pregunta) {
            const todosFallan: { jugador: PlayerState; acerto: boolean }[] = [];
            this.state.jugadores.forEach((j) => {
                if (j.hp > 0) todosFallan.push({ jugador: j, acerto: false });
            });
            CombatEngine.resolverIntencionEnemigoConDefensa(this.state, enemigo, todosFallan);
            if (this.state.faseActual === "COMBAT") {
                this.finalizarRondaYComenzarSiguienteTurno();
            }
            return;
        }

        this.preguntaDefensaActiva = pregunta;
        const trivia = this.state.triviaCombate;
        trivia.limpiar();
        trivia.preguntaId = pregunta.preguntaCliente.id;
        trivia.tipo = "OPCION_MULTIPLE";
        trivia.categoria = pregunta.preguntaCliente.categoria;
        trivia.dificultad = pregunta.preguntaCliente.dificultad;
        trivia.enunciado = pregunta.preguntaCliente.enunciado;
        trivia.revelada = false;
        trivia.opcionCorrectaInterna = pregunta.opcionCorrectaId;

        for (const opt of pregunta.preguntaCliente.opciones) {
            const opState = new OpcionDefensaState();
            opState.id = opt.id;
            opState.texto = opt.texto;
            opState.eliminada = false;
            trivia.opciones.push(opState);
        }

        this.state.jugadores.forEach((j) => {
            j.respondioTrivia = j.hp <= 0;
            j.respuestaDefensaInterna = "";
            if (j.hp > 0) {
                trivia.votosDefensa.set(j.sessionId, -1);
            }
        });

        this.state.subfaseCombate = "PREGUNTA_DEFENSA";

        // Reliquias que actúan al abrir la pregunta de defensa (ej. Oso en punto en turno 8)
        RelicEngine.dispararParaTodos("AL_INICIAR_PREGUNTA_DEFENSA", this.state);

        this.iniciarTimerSubfase(this.tiempos.tiempoDefensaSeg, () => {
            this.resolverPreguntaDefensa();
            this.despacharVisualesYRecompensas();
        });
    }

    private verificarFinPreguntaDefensa(): void {
        if (
            this.state.faseActual !== "COMBAT" ||
            this.state.subfaseCombate !== "PREGUNTA_DEFENSA"
        ) {
            return;
        }

        let todosRespondieron = true;
        this.state.jugadores.forEach((j) => {
            if (j.hp > 0 && !j.respondioTrivia) {
                todosRespondieron = false;
            }
        });

        if (!todosRespondieron) {
            this.despacharVisualesYRecompensas();
            return;
        }

        this.resolverPreguntaDefensa();
        this.despacharVisualesYRecompensas();
    }

    private resolverPreguntaDefensa(): void {
        if (
            this.state.faseActual !== "COMBAT" ||
            this.state.subfaseCombate !== "PREGUNTA_DEFENSA"
        ) {
            return;
        }

        this.cancelarTimers();
        const activa = this.preguntaDefensaActiva;
        const enemigo = this.enemigoTurnoActual || CombatEngine.obtenerEnemigoActivo(this.state);

        if (!activa || !enemigo || enemigo.hp <= 0) {
            CombatEngine.verificarVictoriaCombate(this.state);
            if (this.state.faseActual === "COMBAT") {
                this.finalizarRondaYComenzarSiguienteTurno();
            }
            return;
        }

        const trivia = this.state.triviaCombate;
        trivia.revelada = true;
        trivia.opcionCorrectaId = activa.opcionCorrectaId;
        trivia.respuestaCorrectaTexto = activa.respuestaCorrectaTexto;
        trivia.resultadosDefensa.clear();

        this.state.subfaseCombate = "RESULTADO_DEFENSA";

        const resultadosParaMotor: { jugador: PlayerState; acerto: boolean }[] = [];
        this.state.jugadores.forEach((j) => {
            if (j.hp <= 0) return;

            const opcionElegidaId = j.respuestaDefensaInterna || "";
            const respondio = opcionElegidaId.length > 0;
            const acerto =
                respondio &&
                TriviaService.validarRespuestaOpcionMultiple(activa, opcionElegidaId).esCorrecta;

            const resState = new ResultadoDefensaJugadorState();
            resState.sessionId = j.sessionId;
            resState.respondio = respondio;
            resState.opcionElegidaId = opcionElegidaId;
            resState.acerto = acerto;
            trivia.resultadosDefensa.set(j.sessionId, resState);

            resultadosParaMotor.push({ jugador: j, acerto });
        });

        CombatEngine.resolverIntencionEnemigoConDefensa(this.state, enemigo, resultadosParaMotor);

        if (this.state.faseActual !== "COMBAT") {
            this.cancelarTimers();
            return;
        }

        this.iniciarTimerSubfase(this.tiempos.pausaResultadoDefensaSeg, () => {
            this.finalizarRondaYComenzarSiguienteTurno();
            this.despacharVisualesYRecompensas();
        });
    }

    private finalizarRondaYComenzarSiguienteTurno(): void {
        if (this.state.faseActual !== "COMBAT") return;

        this.cancelarTimers();
        CombatEngine.procesarFinDeRonda(this.state, this.estadosDefensivosPreviosRonda);
        if (this.state.faseActual !== "COMBAT") {
            this.cancelarTimers();
            return;
        }

        this.state.turnoNumero += 1;
        this.iniciarFaseCartas(false);
    }

    private iniciarTimerSubfase(segundos: number, alExpirar: () => void): void {
        this.cancelarTimers();
        const total = Math.max(0, Math.floor(segundos));
        if (total <= 0) {
            this.state.tiempoRestanteSubfase = 0;
            alExpirar();
            return;
        }

        this.state.tiempoRestanteSubfase = total;
        this.timerSubfase = this.clock.setInterval(() => {
            this.state.tiempoRestanteSubfase = Math.max(0, this.state.tiempoRestanteSubfase - 1);
            if (this.state.tiempoRestanteSubfase <= 0) {
                this.cancelarTimers();
                alExpirar();
            }
        }, 1000);
    }

    private despacharVisualesYRecompensas(): void {
        const eventos = CombatEngine.consumirEventosVisuales();
        if (eventos.length > 0) {
            this.onEmitirSecuenciaVisual(eventos);
        }

        if (this.state.faseActual === "REWARD") {
            this.cancelarTimers();
            this.state.jugadores.forEach((j) => CombatEngine.limpiarSeleccionesManoPendientes(j));
            this.onEntrarEnFaseRecompensa();
        }
    }
}
