import { Room, Client } from "colyseus";
import { SpireState, PlayerState } from "./schema/SpireState";
import {
    CONFIG_COMBATE_TRIVIA,
    MAX_JUGADORES_SALA,
    MENSAJES,
    PersonajeId,
    PERSONAJES_INFO,
    EventoVisualCombate,
    TipoAccionFogata,
    IPayloadAccionEvento
} from "../../../assets/cliente/compartido/GameTypes";
import { obtenerMazoInicial } from "../../../assets/cliente/compartido/Cartas";
import { CONFIG_MAPA, TipoNodoMapa } from "../../../assets/cliente/compartido/Mapa";
import { MapService } from "./services/MapService";
import { ChestService } from "./services/ChestService";
import { RewardService } from "./services/RewardService";
import { CampfireService } from "./services/CampfireService";
import { ShopService } from "./services/ShopService";
import { EventService } from "./services/EventService";
import { CombatCoordinator } from "./services/CombatCoordinator";
import { RelicEngine } from "../engine/RelicEngine";
import { CombatEngine } from "../engine/CombatEngine";
import { triviaServiceDefault } from "../engine/TriviaService";

export class SpireRoom extends Room<SpireState> {
    maxClients = MAX_JUGADORES_SALA;

    private mapService!: MapService;
    private chestService!: ChestService;
    private rewardService!: RewardService;
    private campfireService!: CampfireService;
    private shopService!: ShopService;
    private eventService!: EventService;
    private combatCoordinator!: CombatCoordinator;

    onCreate(): void {
        this.setState(new SpireState());

        const avanzarAlMapa = () => {
            if (this.state.esCombateJefe) {
                this.state.esCombateJefe = false;
                if (this.state.mapaActual < CONFIG_MAPA.TOTAL_MAPAS) {
                    this.mapService.avanzarAlSiguienteMapa();
                } else {
                    this.state.faseActual = "VICTORY";
                }
                return;
            }
            this.mapService.desbloquearSiguientesNodos();
            this.mapService.abrirFaseMapa();
        };

        this.mapService = new MapService(this.state, this.clock, (tipoNodo) =>
            this.alViajarANodo(tipoNodo)
        );
        this.chestService = new ChestService(this.state, this.clock, avanzarAlMapa);
        this.rewardService = new RewardService(this.state, avanzarAlMapa);
        this.campfireService = new CampfireService(this.state, avanzarAlMapa);
        this.shopService = new ShopService(this.state, avanzarAlMapa);
        this.eventService = new EventService(this.state, this.clock, avanzarAlMapa);

        this.combatCoordinator = new CombatCoordinator(
            this.state,
            this.clock,
            this.roomId,
            () => this.rewardService.prepararRecompensas(),
            (eventos: EventoVisualCombate[]) => this.broadcast(MENSAJES.SECUENCIA_COMBATE, eventos),
            triviaServiceDefault
        );

        this.registrarMensajes();
    }

    onJoin(client: Client, options: { nombre?: string }): void {
        if (this.state.faseActual !== "LOBBY") {
            throw new Error("La partida ya está en curso.");
        }

        const jugador = new PlayerState();
        jugador.sessionId = client.sessionId;
        jugador.nombre = options?.nombre || `Jugador ${this.clients.length}`;
        const primerPj = Object.keys(PERSONAJES_INFO)[0] as PersonajeId;
        jugador.aplicarDatosPersonaje(primerPj);

        this.state.jugadores.set(client.sessionId, jugador);
    }

    onLeave(client: Client): void {
        this.state.jugadores.delete(client.sessionId);
        this.state.triviaCombate.votosDefensa.delete(client.sessionId);
        if (this.state.jugadores.size === 0) {
            this.mapService.cancelarCuentaRegresiva();
            this.chestService.cancelarCuentaRegresiva();
            this.eventService.cancelarCuentaRegresiva();
            this.combatCoordinator.cancelarTimers();
            return;
        }

        switch (this.state.faseActual) {
            case "LOBBY":
                this.verificarInicioPartida();
                break;
            case "MAP":
                this.mapService.evaluarVotos();
                break;
            case "COMBAT":
                this.combatCoordinator.alDesconectarJugador();
                break;
            case "REWARD":
                this.rewardService.verificarFinRecompensas();
                break;
            case "CHEST":
                if (this.state.cofreAbierto) this.chestService.evaluarVotos();
                break;
            case "CAMPFIRE":
                this.campfireService.verificarFinFogata();
                break;
            case "SHOP":
                this.shopService.verificarFinTienda();
                break;
            case "EVENT":
                this.eventService.verificarFinEvento();
                break;
        }
    }

    onDispose(): void {
        this.mapService?.cancelarCuentaRegresiva();
        this.chestService?.cancelarCuentaRegresiva();
        this.eventService?.cancelarCuentaRegresiva();
        this.combatCoordinator?.cancelarTimers();
        triviaServiceDefault.limpiarHistorialSala(this.roomId);
    }

    private registrarMensajes(): void {
        this.onMessage(MENSAJES.ELEGIR_PERSONAJE, (client, data: { personajeId: PersonajeId }) => {
            if (this.state.faseActual !== "LOBBY") return;
            const jugador = this.state.jugadores.get(client.sessionId);
            if (!jugador || !PERSONAJES_INFO[data?.personajeId]) return;

            jugador.aplicarDatosPersonaje(data.personajeId);
            jugador.listo = false;
        });

        this.onMessage(MENSAJES.TOGGLE_LISTO, (client) => {
            if (this.state.faseActual !== "LOBBY") return;
            const jugador = this.state.jugadores.get(client.sessionId);
            if (!jugador) return;

            jugador.listo = !jugador.listo;
            this.verificarInicioPartida();
        });

        this.onMessage(MENSAJES.VOTAR_NODO, (client, data: { nodoId: string }) => {
            this.mapService.registrarVoto(client.sessionId, data?.nodoId);
        });

        this.onMessage(MENSAJES.TERMINAR_TURNO, (client) => {
            this.combatCoordinator.terminarTurnoJugador(client.sessionId);
        });

        this.onMessage(
            MENSAJES.RESPONDER_PROXIMIDAD,
            (client, data: { respuesta?: number }) => {
                if (typeof data?.respuesta !== "number") return;
                this.combatCoordinator.responderProximidad(client.sessionId, data.respuesta);
            }
        );

        this.onMessage(
            MENSAJES.RESPONDER_DEFENSA,
            (client, data: { opcionId?: string }) => {
                if (typeof data?.opcionId !== "string") return;
                this.combatCoordinator.responderDefensa(client.sessionId, data.opcionId);
            }
        );

        this.onMessage(
            MENSAJES.JUGAR_CARTA,
            (client, data: { indiceMano: number; objetivoId?: string; targetSessionId?: string }) => {
                if (!data || typeof data.indiceMano !== "number") return;
                const objetivo = data.targetSessionId || data.objetivoId;
                this.combatCoordinator.jugarCarta(client.sessionId, data.indiceMano, objetivo);
            }
        );

        this.onMessage(
            MENSAJES.RESOLVER_SELECCION_MANO,
            (client, data: { indicesMano?: number[] }) => {
                if (!Array.isArray(data?.indicesMano)) return;
                this.combatCoordinator.resolverSeleccionMano(client.sessionId, data.indicesMano);
            }
        );

        this.onMessage(
            MENSAJES.ELEGIR_RECOMPENSA,
            (
                client,
                data: { cartaId: string | null; tomarReliquia?: boolean; tomarOro?: boolean }
            ) => {
                this.rewardService.elegirRecompensa(
                    client.sessionId,
                    data?.cartaId ?? null,
                    Boolean(data?.tomarReliquia),
                    Boolean(data?.tomarOro)
                );
            }
        );

        this.onMessage(MENSAJES.ABRIR_COFRE, (client) => {
            this.chestService.abrirCofre(client.sessionId);
        });

        this.onMessage(MENSAJES.VOTAR_RELIQUIA_COFRE, (client, data: { reliquiaId: string }) => {
            if (!data?.reliquiaId) return;
            this.chestService.votarReliquia(client.sessionId, data.reliquiaId);
        });

        this.onMessage(MENSAJES.ACCION_FOGATA, (client, data: TipoAccionFogata) => {
            this.campfireService.procesarAccionFogata(client.sessionId, data);
        });

        this.onMessage(MENSAJES.COMPRAR_CARTA_TIENDA, (client, data: { indiceTienda: number }) => {
            if (typeof data?.indiceTienda !== "number") return;
            this.shopService.comprarCarta(client.sessionId, data.indiceTienda);
        });

        this.onMessage(MENSAJES.COMPRAR_RELIQUIA_TIENDA, (client, data: { indiceReliquia: number }) => {
            if (typeof data?.indiceReliquia !== "number") return;
            this.shopService.comprarReliquia(client.sessionId, data.indiceReliquia);
        });

        this.onMessage(MENSAJES.ELIMINAR_CARTA_TIENDA, (client, data: { indiceMazo: number }) => {
            if (typeof data?.indiceMazo !== "number") return;
            this.shopService.eliminarCartaMazo(client.sessionId, data.indiceMazo);
        });

        this.onMessage(MENSAJES.SALIR_TIENDA, (client) => {
            this.shopService.salirTienda(client.sessionId);
        });

        this.onMessage(MENSAJES.ACCION_EVENTO, (client, data: IPayloadAccionEvento) => {
            this.eventService.procesarAccionIndividual(client.sessionId, data);
        });

        this.onMessage(MENSAJES.VOTAR_OPCION_EVENTO, (client, data: { indiceOpcion: number }) => {
            if (typeof data?.indiceOpcion !== "number") return;
            this.eventService.registrarVotoComunitario(client.sessionId, data.indiceOpcion);
        });

        this.onMessage(
            MENSAJES.RESOLVER_ACCION_RELIQUIA,
            (client, data: { indiceMazo?: number; terminar?: boolean }) => {
                const jugador = this.state.jugadores.get(client.sessionId);
                if (!jugador) return;
                RelicEngine.resolverAccionPendiente(jugador, data || {});
            }
        );

        this.onMessage(MENSAJES.REINICIAR_PARTIDA, (client) => {
            if (!this.state.jugadores.has(client.sessionId)) return;
            if (this.state.faseActual !== "VICTORY" && this.state.faseActual !== "DEFEAT") return;

            this.mapService.cancelarCuentaRegresiva();
            this.chestService.cancelarCuentaRegresiva();
            this.eventService.cancelarCuentaRegresiva();
            this.combatCoordinator.cancelarTimers();
            triviaServiceDefault.limpiarHistorialSala(this.roomId);
            this.state.subfaseCombate = "FASE_CARTAS";
            this.state.tiempoRestanteSubfase = 0;
            this.state.triviaCombate.limpiar();
            this.state.mapaActual = 1;
            this.state.pisoActual = 1;
            this.state.turnoNumero = 1;
            this.state.nodoActualId = "";
            this.state.esCombateElite = false;
            this.state.esCombateJefe = false;
            this.state.combateFinalizando = false;
            this.state.nodosMapa.clear();
            this.state.enemigos.clear();

            this.state.jugadores.forEach((j) => {
                j.listo = false;
                j.respondioTrivia = false;
                j.respuestaProximidadInterna = null;
                j.respuestaDefensaInterna = "";
                j.nodoVotadoId = "";
                j.reliquiaCofreVotadaId = "";
                j.fogataCompletada = false;
                j.tiendaCompletada = false;
                j.tiendaEliminacionUsada = false;
                j.eventoCompletado = false;
                j.eventoVotoOpcion = -1;
                j.tiendaCartas.clear();
                j.tiendaReliquias.clear();
                j.eventoOpcionCartas.clear();
                j.eventoOpcionReliquias.clear();
                j.eventoOpcionMaldiciones.clear();
                j.reliquias.clear();
                j.contadoresReliquias.clear();
                j.accionReliquiaPendienteTipo = "";
                j.accionReliquiaPendienteParam = "";
                j.accionReliquiaPendienteRestantes = 0;
                j.colaAccionesReliquiaPendientes = [];
                CombatEngine.limpiarSeleccionesManoPendientes(j);
                j.aplicarDatosPersonaje(j.personajeId);
            });

            this.state.faseActual = "LOBBY";
        });

        this.onMessage("debug_comando", (client, data: { accion: string }) => {
            if (!SpireRoom.esModoAdminPermitido()) return;

            const jugador = this.state.jugadores.get(client.sessionId);
            if (!jugador || !data?.accion) return;

            switch (data.accion) {
                case "IR_FOGATA":
                    this.campfireService.iniciarEventoFogata();
                    break;
                case "IR_TIENDA":
                    jugador.oro += 300;
                    this.shopService.iniciarEventoTienda();
                    break;
                case "IR_COFRE":
                    this.chestService.iniciarEventoCofre();
                    break;
                case "GANAR_COMBATE":
                    if (this.state.faseActual === "COMBAT") {
                        this.combatCoordinator.cancelarTimers();
                        this.state.enemigos.forEach((e) => {
                            e.hp = 0;
                        });
                        if (this.state.esCombateJefe && this.state.mapaActual >= CONFIG_MAPA.TOTAL_MAPAS) {
                            this.state.faseActual = "VICTORY";
                        } else {
                            this.rewardService.prepararRecompensas();
                            this.state.faseActual = "REWARD";
                        }
                    }
                    break;
                case "BUFF_TEST":
                    jugador.energia = Math.min(
                        CONFIG_COMBATE_TRIVIA.ENERGIA_MAXIMA,
                        jugador.energia + 5
                    );
                    jugador.oro += 100;
                    jugador.estados.set("FUERZA", (jugador.estados.get("FUERZA") || 0) + 10);
                    break;
                case "IR_EVENTO":
                    this.eventService.iniciarEventoAleatorio();
                    break;
            }
        });
    }

    private static esModoAdminPermitido(): boolean {
        const envFlag = process.env.HABILITAR_MODO_ADMIN?.trim().toLowerCase();
        if (envFlag === "true") return true;
        if (envFlag === "false") return false;

        const enProduccion = process.env.NODE_ENV?.trim().toLowerCase() === "production";
        const enHostRemoto = Boolean(
            process.env.RENDER ||
                process.env.RENDER_SERVICE_ID ||
                process.env.RENDER_EXTERNAL_URL ||
                process.env.RAILWAY_ENVIRONMENT ||
                process.env.FLY_APP_NAME ||
                process.env.DYNO ||
                process.env.VERCEL
        );

        return !enProduccion && !enHostRemoto;
    }

    private verificarInicioPartida(): void {
        if (this.state.jugadores.size === 0) return;
        let todosListos = true;
        this.state.jugadores.forEach((j) => {
            if (!j.listo) todosListos = false;
        });

        if (!todosListos) return;

        this.state.jugadores.forEach((j) => {
            j.aplicarDatosPersonaje(j.personajeId);
            j.mazoMaestro.clear();
            obtenerMazoInicial(j.personajeId).forEach((id) => j.mazoMaestro.push(id));

            j.reliquias.clear();
            j.contadoresReliquias.clear();
            j.accionReliquiaPendienteTipo = "";
            j.accionReliquiaPendienteParam = "";
            j.accionReliquiaPendienteRestantes = 0;
            j.colaAccionesReliquiaPendientes = [];
            CombatEngine.limpiarSeleccionesManoPendientes(j);

            const info = PERSONAJES_INFO[j.personajeId];
            if (info?.reliquiaInicial) {
                RelicEngine.otorgarReliquia(this.state, j, info.reliquiaInicial, false);
            }
            j.nodoVotadoId = "";
        });

        this.mapService.inicializarMapaNuevaRun();
    }

    private alViajarANodo(tipoNodo: TipoNodoMapa): void {
        switch (tipoNodo) {
            case "JEFE":
                this.combatCoordinator.iniciarCombate("JEFE");
                break;
            case "ELITE":
                this.combatCoordinator.iniciarCombate("ELITE");
                break;
            case "COFRE":
                this.chestService.iniciarEventoCofre();
                break;
            case "HOGUERA":
                this.campfireService.iniciarEventoFogata();
                break;
            case "TIENDA":
                this.shopService.iniciarEventoTienda();
                break;
            case "EVENTO":
                this.eventService.iniciarEventoAleatorio();
                break;
            case "COMBATE":
            default:
                this.combatCoordinator.iniciarCombate("COMBATE");
                break;
        }
    }
}