import { _decorator, Component, Node, Label, Button, instantiate, Vec3, Prefab, Layout } from "cc";
import {
    NetworkManager,
    NetworkEvents,
    EVENTO_ESTADO_ACTUALIZADO,
    EVENTO_SECUENCIA_COMBATE
} from "../network/NetworkManager";
import {
    IEstadoSalaCliente,
    IJugadorCliente,
    IEnemigoCliente,
    IMapaEstadosCliente,
    EventoVisualCombate,
    SubfaseCombate
} from "../../compartido/GameTypes";
import {
    esCartaGratisEsteTurno,
    esCartaGratisHastaJugar,
    obtenerDataCarta,
    obtenerEncantamientoCarta,
    obtenerReduccionCostoCombateCarta,
    obtenerReduccionDanioCombateCarta
} from "../../compartido/Cartas";
import { CalculadoraCombate } from "../../compartido/CalculadoraCombate";
import { NOMBRES_AMBIENTACION } from "../../compartido/Enemigos";
import { CardView } from "./CardView";
import { CombatEntityView } from "./CombatEntityView";
import { CombatSequencer } from "./CombatSequencer";
import { DeckViewerController } from "./DeckViewerController";
import { TooltipPopupView } from "./TooltipPopupView";
import { CardVfxController } from "../visual/CardVfxController";
import { IContextoVisualCartaVfx } from "../visual/CartaVisualVfx";

const { ccclass, property } = _decorator;

const NOMBRES_SUBFASE: Record<SubfaseCombate, string> = {
    FASE_CARTAS: "Fase de Cartas",
    PREGUNTA_PROXIMIDAD: "Pregunta de Proximidad",
    RESULTADO_PROXIMIDAD: "Resultado de Proximidad",
    RESOLUCION_ENEMIGO: "Turno del Enemigo",
    PREGUNTA_DEFENSA: "Pregunta de Defensa",
    RESULTADO_DEFENSA: "Resultado de Defensa"
};

@ccclass("CombatController")
export class CombatController extends Component {
    @property(Label) labelTurno: Label = null!;

    @property(Node) contenedorEnemigos: Node = null!;
    @property(Node) templateEnemigo: Node = null!;

    @property(Node) contenedorAliados: Node = null!;
    @property(Node) templateAliado: Node = null!;

    @property(Node) contenedorMano: Node = null!;
    @property(Prefab) templateCarta: Prefab = null!;

    @property(Button) btnTerminarTurno: Button = null!;
    @property(Label) labelBtnTerminarTurno: Label = null!;

    @property(Node) btnPilaDescarte: Node = null!;
    @property(Label) labelCantDescarte: Label = null!;

    @property(Node) btnPilaRobo: Node = null!;
    @property(Label) labelCantRobo: Label = null!;

    @property(Node) btnPilaAgotadas: Node = null!;
    @property(Label) labelCantAgotadas: Label = null!;

    @property(DeckViewerController) visorMazo: DeckViewerController = null!;
    @property(TooltipPopupView) tooltipCombate: TooltipPopupView = null!;
    @property(CardVfxController) vfxCartas: CardVfxController = null!;

    private vistasEnemigos: Map<string, CombatEntityView> = new Map();
    private vistasAliados: Map<string, CombatEntityView> = new Map();
    private datosEnemigosPorUid: Map<string, IEnemigoCliente> = new Map();
    private nodosCartas: Node[] = [];
    private secuenciador!: CombatSequencer;

    private ultimasPosicionesCartasMano: Vec3[] = [];
    private ultimaPosCartaJugadaMundo: { indiceMano: number; pos: Vec3; timestamp: number } | null = null;

    private cartasOcultasAlFinalMano: number = 0;
    private cartasEnVueloRobo: number = 0;
    private lotesRoboPendientes: string[][] = [];
    private estadoManoListoParaRobo: boolean = true;
    private ultimaFirmaMazoYMano: string = "";
    private timestampUltimoCambioMazo: number = 0;

    private indiceManoEsperandoObjetivoAliado: number = -1;
    private tipoObjetivoAliadoPendiente: "ALIADO" | "OBJETIVO_ALIADO" | null = null;
    private tipoObjetivoAliadoArrastrando: "ALIADO" | "OBJETIVO_ALIADO" | null = null;
    private posOrigenCartaObjetivoAliado: Vec3 | null = null;

    onLoad() {
        if (this.templateEnemigo) this.templateEnemigo.active = false;
        if (this.templateAliado) this.templateAliado.active = false;

        this.secuenciador = new CombatSequencer(
            (id) => this.vistasEnemigos.get(id) || this.vistasAliados.get(id),
            () => {
                if (this.cartasEnVueloRobo === 0 && this.lotesRoboPendientes.length === 0) {
                    this.cartasOcultasAlFinalMano = 0;
                }
                const state = NetworkManager.instance?.room?.state;
                if (state) this.onEstadoCambiado(state);
            },
            (ev) => this.manejarEventoVfxCarta(ev)
        );
    }

    onEnable() {
        this.resetearEstadoVfxMano();
        NetworkEvents.on(EVENTO_ESTADO_ACTUALIZADO, this.onEstadoCambiado, this);
        NetworkEvents.on(EVENTO_SECUENCIA_COMBATE, this.onSecuenciaRecibida, this);
        if (NetworkManager.instance?.room?.state) {
            this.onEstadoCambiado(NetworkManager.instance.room.state);
        }
    }

    onDisable() {
        NetworkEvents.off(EVENTO_ESTADO_ACTUALIZADO, this.onEstadoCambiado, this);
        NetworkEvents.off(EVENTO_SECUENCIA_COMBATE, this.onSecuenciaRecibida, this);
        this.unscheduleAllCallbacks();
        this.secuenciador?.limpiar();
        this.tooltipCombate?.ocultar();
        this.vfxCartas?.limpiar();
        this.resetearEstadoVfxMano();
    }

    private resetearEstadoVfxMano(): void {
        this.cartasOcultasAlFinalMano = 0;
        this.cartasEnVueloRobo = 0;
        this.lotesRoboPendientes = [];
        this.estadoManoListoParaRobo = true;
        this.ultimaFirmaMazoYMano = "";
        this.timestampUltimoCambioMazo = 0;
        this.ultimaPosCartaJugadaMundo = null;
        this.ultimasPosicionesCartasMano = [];
        this.limpiarSeleccionObjetivoAliado();

        this.nodosCartas.forEach((nodo) => {
            if (nodo && nodo.isValid) {
                nodo.getComponent(CardView)?.setOcultoPorVfx(false);
            }
        });
    }

    private onSecuenciaRecibida(eventos: EventoVisualCombate[]) {
        const miId = NetworkManager.instance?.room?.sessionId;

        if (miId && this.vfxCartas && eventos && eventos.length > 0) {
            this.capturarPosicionesActualesMano();

            let totalRobosEnLote = 0;
            for (const ev of eventos) {
                if (ev.tipo === "CARTAS_ROBADAS" && ev.jugadorId === miId) {
                    totalRobosEnLote += ev.cartasIds?.length ?? ev.cantidad;
                }
            }

            if (totalRobosEnLote > 0) {
                this.cartasOcultasAlFinalMano += totalRobosEnLote;
                const patchRecienLlegado = Date.now() - this.timestampUltimoCambioMazo < 80;
                this.estadoManoListoParaRobo = patchRecienLlegado;

                if (patchRecienLlegado) {
                    const state = NetworkManager.instance?.room?.state;
                    const miJugador = state?.jugadores.get(miId);
                    if (miJugador) {
                        this.aplicarVisibilidadSlotsOcultos(miJugador.mano.length);
                    }
                }
            }
        }

        this.secuenciador.encolarLote(eventos);
    }

    private manejarEventoVfxCarta(ev: EventoVisualCombate): number | void {
        if (!this.vfxCartas) return;
        const miId = NetworkManager.instance?.room?.sessionId;
        if (!miId) return;

        const contexto = this.construirContextoVisualCarta();

        switch (ev.tipo) {
            case "CARTA_JUGADA": {
                if (ev.jugadorId !== miId) return;

                let posOrigen: Vec3;
                const posReciente = this.ultimaPosCartaJugadaMundo;
                if (
                    posReciente &&
                    Date.now() - posReciente.timestamp < 1500 &&
                    (ev.indiceMano === undefined || posReciente.indiceMano === ev.indiceMano)
                ) {
                    posOrigen = posReciente.pos;
                    this.ultimaPosCartaJugadaMundo = null;
                } else if (typeof ev.indiceMano === "number") {
                    posOrigen = this.obtenerPosicionCartaEnMano(ev.indiceMano);
                } else {
                    posOrigen = this.contenedorMano
                        ? this.contenedorMano.worldPosition.clone()
                        : new Vec3();
                }

                if (ev.destinoCarta === "AGOTADAS") {
                    this.vfxCartas.reproducirCartaAgotada(ev.cartaId, posOrigen, 0, contexto);
                } else if (ev.destinoCarta === "PODER") {
                    const vistaMia = this.vistasAliados.get(miId);
                    if (vistaMia) {
                        this.vfxCartas.lanzarCartaHaciaPersonaje(
                            ev.cartaId,
                            posOrigen,
                            vistaMia.node.worldPosition.clone(),
                            0,
                            contexto
                        );
                    }
                } else {
                    this.vfxCartas.lanzarCartaHaciaDescarte(ev.cartaId, posOrigen, 0, contexto);
                }
                return;
            }

            case "CARTAS_DESCARTADAS": {
                if (ev.jugadorId !== miId) return;

                const mostrarSobreManoVieja = !this.estadoManoListoParaRobo;
                ev.cartas.forEach((item, orden) => {
                    const pos = this.obtenerPosicionCartaEnMano(item.indiceMano);
                    const delay = orden * 0.045;

                    if (mostrarSobreManoVieja) {
                        const nodo = this.nodosCartas[item.indiceMano];
                        if (nodo && nodo.isValid && nodo.active) {
                            nodo.getComponent(CardView)?.setOcultoPorVfx(true);
                        }
                    }

                    if (ev.destino === "AGOTADAS") {
                        this.vfxCartas.reproducirCartaAgotada(item.cartaId, pos, delay, contexto);
                    } else {
                        this.vfxCartas.lanzarCartaHaciaDescarte(item.cartaId, pos, delay, contexto);
                    }
                });
                return;
            }

            case "MAZO_MEZCLADO": {
                if (ev.jugadorId !== miId) return;
                const duracionSeg = this.vfxCartas.reproducirMezclaDescarteARobo(ev.cantidadCartas);
                return Math.ceil(duracionSeg * 1000);
            }

            case "CARTAS_ROBADAS": {
                if (ev.jugadorId !== miId) return;
                const ids = ev.cartasIds || [];
                if (ids.length === 0) return;

                this.lotesRoboPendientes.push(ids);

                if (this.estadoManoListoParaRobo) {
                    this.procesarLotesRoboPendientes();
                } else {
                    this.scheduleOnce(() => {
                        if (this.lotesRoboPendientes.length > 0) {
                            this.estadoManoListoParaRobo = true;
                            this.procesarLotesRoboPendientes();
                        }
                    }, 0.25);
                }
                return;
            }
        }
    }

    private procesarLotesRoboPendientes(): void {
        if (!this.estadoManoListoParaRobo || this.lotesRoboPendientes.length === 0) return;

        const state = NetworkManager.instance?.room?.state;
        const miId = NetworkManager.instance?.room?.sessionId;
        const miJugador = miId && state ? state.jugadores.get(miId) : undefined;
        if (!miJugador || !this.vfxCartas) {
            this.lotesRoboPendientes = [];
            this.cartasOcultasAlFinalMano = 0;
            this.cartasEnVueloRobo = 0;
            return;
        }

        this.contenedorMano?.getComponent(Layout)?.updateLayout(true);

        const totalMano = miJugador.mano.length;
        const contexto = this.construirContextoVisualCarta();

        while (this.lotesRoboPendientes.length > 0) {
            const cartasIds = this.lotesRoboPendientes.shift()!;

            for (let i = 0; i < cartasIds.length; i++) {
                const idxSlot = totalMano - this.cartasOcultasAlFinalMano + this.cartasEnVueloRobo;
                const nodoDestino = this.nodosCartas[idxSlot];

                if (idxSlot < 0 || idxSlot >= totalMano || !nodoDestino || !nodoDestino.active) {
                    this.cartasOcultasAlFinalMano = Math.max(0, this.cartasOcultasAlFinalMano - 1);
                    this.aplicarVisibilidadSlotsOcultos(totalMano);
                    continue;
                }

                const posDestino = nodoDestino.worldPosition.clone();
                const delay = i * (this.vfxCartas.delayEntreCartasSeg ?? 0.055);
                this.cartasEnVueloRobo += 1;

                this.vfxCartas.lanzarCartaDesdeRoboAMano(
                    cartasIds[i],
                    posDestino,
                    delay,
                    contexto,
                    () => this.alAterrizarCartaRobada()
                );
            }
        }
    }

    private alAterrizarCartaRobada(): void {
        this.cartasOcultasAlFinalMano = Math.max(0, this.cartasOcultasAlFinalMano - 1);
        this.cartasEnVueloRobo = Math.max(0, this.cartasEnVueloRobo - 1);

        const state = NetworkManager.instance?.room?.state;
        const miId = NetworkManager.instance?.room?.sessionId;
        const miJugador = miId && state ? state.jugadores.get(miId) : undefined;
        const totalMano = miJugador ? miJugador.mano.length : this.nodosCartas.length;

        this.aplicarVisibilidadSlotsOcultos(totalMano);
    }

    private aplicarVisibilidadSlotsOcultos(totalMano: number): void {
        const ocultasEfectivas = Math.min(this.cartasOcultasAlFinalMano, totalMano);
        const inicioOcultas = Math.max(0, totalMano - ocultasEfectivas);

        for (let i = 0; i < totalMano; i++) {
            const nodo = this.nodosCartas[i];
            if (!nodo || !nodo.isValid) continue;
            nodo.getComponent(CardView)?.setOcultoPorVfx(i >= inicioOcultas);
        }
    }

    private capturarPosicionesActualesMano(): void {
        this.nodosCartas.forEach((nodo, idx) => {
            if (nodo && nodo.isValid && nodo.active) {
                this.ultimasPosicionesCartasMano[idx] = nodo.worldPosition.clone();
            }
        });
    }

    private construirContextoVisualCarta(): IContextoVisualCartaVfx | undefined {
        const state = NetworkManager.instance?.room?.state;
        const miId = NetworkManager.instance?.room?.sessionId;
        const miJugador = miId && state ? state.jugadores.get(miId) : undefined;
        if (!miJugador) return undefined;

        return {
            estadosLanzador: miJugador.estados,
            contextoExtra: {
                bloqueoLanzador: miJugador.bloqueo,
                hpPerdidoCombate: miJugador.hpPerdidoCombate || 0
            }
        };
    }

    private obtenerPosicionCartaEnMano(indiceMano: number): Vec3 {
        if (this.ultimasPosicionesCartasMano[indiceMano]) {
            return this.ultimasPosicionesCartasMano[indiceMano].clone();
        }
        const nodo = this.nodosCartas[indiceMano];
        if (nodo && nodo.isValid && nodo.active) {
            return nodo.worldPosition.clone();
        }
        return this.contenedorMano ? this.contenedorMano.worldPosition.clone() : new Vec3();
    }

    private onEstadoCambiado(state: IEstadoSalaCliente) {
        if (state.faseActual !== "COMBAT" && state.faseActual !== "DEFEAT") return;

        if (this.labelTurno) {
            const mundoTxt = NOMBRES_AMBIENTACION[state.ambientacionActual] || "";
            const subfaseTxt = NOMBRES_SUBFASE[state.subfaseCombate] || "";
            this.labelTurno.string =
                state.faseActual === "DEFEAT"
                    ? "¡DERROTA! Todos cayeron"
                    : `Mapa ${state.mapaActual || 1}/3 (${mundoTxt}) — Piso ${state.pisoActual} — Turno ${state.turnoNumero}${
                          subfaseTxt ? ` (${subfaseTxt})` : ""
                      }`;
        }

        const miId = NetworkManager.instance?.room?.sessionId;
        const miJugador = miId ? state.jugadores.get(miId) : undefined;
        const animando = this.secuenciador.estaReproduciendo;

        const enemigoActivo = this.renderizarEnemigos(state.enemigos, animando, miJugador?.estados);
        this.renderizarAliados(state, animando, enemigoActivo);
    }

    private renderizarEnemigos(
        enemigos: IEstadoSalaCliente["enemigos"],
        bloquearHpYBloqueo: boolean,
        estadosMiJugador?: IMapaEstadosCliente
    ): IEnemigoCliente | undefined {
        if (!this.contenedorEnemigos || !this.templateEnemigo) return undefined;

        const idsPresentes = new Set<string>();
        this.datosEnemigosPorUid.clear();

        // Regla de enemigo único: renderizamos el primer enemigo activo del combate
        let enemigoUnico: IEnemigoCliente | undefined = undefined;
        enemigos.forEach((e: IEnemigoCliente) => {
            if (!enemigoUnico || (enemigoUnico.hp <= 0 && e.hp > 0)) {
                enemigoUnico = e;
            }
        });

        if (enemigoUnico) {
            const enemigo: IEnemigoCliente = enemigoUnico;
            idsPresentes.add(enemigo.uid);
            this.datosEnemigosPorUid.set(enemigo.uid, enemigo);

            let vista = this.vistasEnemigos.get(enemigo.uid);

            if (!vista) {
                const nodo = instantiate(this.templateEnemigo);
                nodo.parent = this.contenedorEnemigos;
                vista = nodo.getComponent(CombatEntityView) || nodo.addComponent(CombatEntityView);
                this.vistasEnemigos.set(enemigo.uid, vista);
                vista.vincularTooltip((nodoOrigen, titulo, desc) =>
                    this.tooltipCombate?.mostrar(nodoOrigen, titulo, desc)
                );
                vista.sincronizarEnemigo(enemigo, false, estadosMiJugador);
            } else {
                vista.sincronizarEnemigo(enemigo, bloquearHpYBloqueo, estadosMiJugador);
            }
        }

        this.vistasEnemigos.forEach((vista, uid) => {
            if (!idsPresentes.has(uid)) {
                vista.node.active = false;
            }
        });

        return enemigoUnico;
    }

    private renderizarAliados(
        state: IEstadoSalaCliente,
        bloquearHpYBloqueo: boolean,
        enemigoActivo?: IEnemigoCliente
    ) {
        if (!this.contenedorAliados || !this.templateAliado) return;

        const jugadores = state.jugadores;
        const miId = NetworkManager.instance?.room?.sessionId;
        const idsPresentes = new Set<string>();
        let hayOtroAliadoVivo = false;

        jugadores.forEach((j: IJugadorCliente) => {
            if (j.sessionId !== miId && j.hp > 0) {
                hayOtroAliadoVivo = true;
            }
        });

        const subfase: SubfaseCombate = state.subfaseCombate || "FASE_CARTAS";
        const esFaseCartas = state.faseActual === "COMBAT" && subfase === "FASE_CARTAS";

        jugadores.forEach((j: IJugadorCliente) => {
            idsPresentes.add(j.sessionId);
            const esYo = j.sessionId === miId;
            let vista = this.vistasAliados.get(j.sessionId);

            if (!vista) {
                const nodo = instantiate(this.templateAliado);
                nodo.parent = this.contenedorAliados;
                vista = nodo.getComponent(CombatEntityView) || nodo.addComponent(CombatEntityView);
                this.vistasAliados.set(j.sessionId, vista);
                vista.vincularTooltip((nodoOrigen, titulo, desc) =>
                    this.tooltipCombate?.mostrar(nodoOrigen, titulo, desc)
                );
                vista.vincularClickObjetivo((targetId) => this.alClickearAliadoObjetivo(targetId));
                vista.sincronizarAliado(j, esYo, false, subfase);
            } else {
                vista.sincronizarAliado(j, esYo, bloquearHpYBloqueo, subfase);
            }

            if (esYo) {
                const esperandoSeleccion = Boolean(j.seleccionManoPendienteTipo);
                if (this.btnTerminarTurno) {
                    this.btnTerminarTurno.node.active = esFaseCartas;
                    this.btnTerminarTurno.interactable =
                        esFaseCartas && !j.turnoTerminado && j.hp > 0 && !esperandoSeleccion;
                }
                if (this.labelBtnTerminarTurno && esFaseCartas) {
                    this.labelBtnTerminarTurno.string = esperandoSeleccion
                        ? "Elegí tus cartas..."
                        : j.turnoTerminado
                        ? "Esperando aliados..."
                        : "Listo";
                }
                this.actualizarBotonesPilas(j);
                this.renderizarMano(j, hayOtroAliadoVivo, state, enemigoActivo);
            }
        });

        this.vistasAliados.forEach((vista, sessionId) => {
            if (!idsPresentes.has(sessionId)) {
                vista.setResaltadoObjetivo(false);
                vista.node.active = false;
            }
        });

        this.contenedorAliados.getComponent(Layout)?.updateLayout(true);
        this.actualizarResaltadoObjetivosAliados(state);
    }

    private actualizarBotonesPilas(miJugador: IJugadorCliente) {
        if (this.labelCantDescarte) {
            this.labelCantDescarte.string = `${miJugador.cantDescarte || 0}`;
        }
        if (this.labelCantRobo) {
            this.labelCantRobo.string = `${miJugador.cantPilaRobo || 0}`;
        }

        const cantAgotadas = miJugador.cantAgotadas || 0;
        if (this.btnPilaAgotadas) {
            this.btnPilaAgotadas.active = cantAgotadas > 0;
        }
        if (this.labelCantAgotadas) {
            this.labelCantAgotadas.string = `${cantAgotadas}`;
        }
    }

    private renderizarMano(
        miJugador: IJugadorCliente,
        hayOtroAliadoVivo: boolean,
        state: IEstadoSalaCliente,
        enemigoActivo?: IEnemigoCliente
    ) {
        if (!this.contenedorMano || !this.templateCarta) return;

        const estadosEnemigoUnico = enemigoActivo?.estados;

        const turnoNumero = state.turnoNumero;
        const subfase: SubfaseCombate = state.subfaseCombate || "FASE_CARTAS";
        const firmaActual = `${turnoNumero}|${miJugador.cantPilaRobo}|${miJugador.cantDescarte}|${miJugador.cantAgotadas}|${Array.from(miJugador.mano).join(",")}`;
        const cambioMazoOMano = firmaActual !== this.ultimaFirmaMazoYMano;

        if (!cambioMazoOMano) {
            this.capturarPosicionesActualesMano();
        }

        while (this.nodosCartas.length < miJugador.mano.length) {
            const nodo = instantiate(this.templateCarta);
            this.contenedorMano.addChild(nodo);
            this.nodosCartas.push(nodo);
        }

        let totalAtaquesEnMano = 0;
        let totalHabilidadesEnMano = 0;
        let todasSonAtaque = miJugador.mano.length > 0;
        for (let i = 0; i < miJugador.mano.length; i++) {
            const c = obtenerDataCarta(miJugador.mano[i]);
            if (c?.tipo === "ATAQUE") {
                totalAtaquesEnMano++;
            } else {
                todasSonAtaque = false;
                if (c?.tipo === "HABILIDAD") {
                    totalHabilidadesEnMano++;
                }
            }
        }

        // En PREGUNTA_DEFENSA, mientras queden > 1 opciones no eliminadas, hay al menos 1 incorrecta eliminable
        let opcionesActivasDefensa = 0;
        if (subfase === "PREGUNTA_DEFENSA" && state.triviaCombate && !state.triviaCombate.revelada) {
            for (const op of state.triviaCombate.opciones) {
                if (op && !op.eliminada) opcionesActivasDefensa++;
            }
        }
        const hayOpcionesIncorrectasEliminables = opcionesActivasDefensa > 1;
        const bloqueadoPorSeleccion = Boolean(miJugador.seleccionManoPendienteTipo);

        if (cambioMazoOMano || subfase !== "FASE_CARTAS" || bloqueadoPorSeleccion || miJugador.turnoTerminado) {
            this.limpiarSeleccionObjetivoAliado();
        }

        this.nodosCartas.forEach((nodo, i) => {
            if (i >= miJugador.mano.length) {
                nodo.active = false;
                return;
            }

            const rawCartaId: string = miJugador.mano[i];
            const data = obtenerDataCarta(rawCartaId);
            if (!data) {
                nodo.active = false;
                return;
            }

            nodo.active = true;
            const cardView = nodo.getComponent(CardView);
            const encantamiento = obtenerEncantamientoCarta(rawCartaId);
            const gratisEsteTurno = esCartaGratisEsteTurno(rawCartaId);
            const gratisHastaJugar = esCartaGratisHastaJugar(rawCartaId);
            const reduccionCostoCombate = obtenerReduccionCostoCombateCarta(rawCartaId);

            const costoReal = CalculadoraCombate.calcularCostoCarta(
                data.costo,
                data.reduccionCostoPorHpPerdido,
                miJugador.hpPerdidoCombate || 0,
                encantamiento,
                gratisEsteTurno,
                data.reduccionCostoPorDescarteTurno,
                miJugador.cartasDescartadasTurno || 0,
                gratisHastaJugar,
                Boolean(data.esCostoX),
                reduccionCostoCombate
            );

            const momentoCarta = data.momentoJuego || "FASE_CARTAS";
            const eliminaOpcionesDefensa = data.efectos.some(
                (ef) => ef.tipo === "ELIMINAR_OPCIONES_INCORRECTAS_DEFENSA"
            );

            let cumpleSubfase = false;
            if (state.faseActual === "COMBAT") {
                if (subfase === "FASE_CARTAS") {
                    cumpleSubfase =
                        !miJugador.turnoTerminado &&
                        (momentoCarta === "FASE_CARTAS" || momentoCarta === "CUALQUIERA");
                } else if (subfase === "PREGUNTA_DEFENSA") {
                    cumpleSubfase =
                        (momentoCarta === "EN_PREGUNTA_DEFENSA" || momentoCarta === "CUALQUIERA") &&
                        (!eliminaOpcionesDefensa || hayOpcionesIncorrectasEliminables);
                }
            }

            const alcanzaEnergia = Boolean(data.esCostoX) || miJugador.energia >= costoReal;
            const alcanzaOro = !data.costoOro || miJugador.oro >= data.costoOro;
            const cumpleObjetivoAliado =
                data.objetivoSeleccion !== "ALIADO" || hayOtroAliadoVivo;
            const cumpleRequisitoClash =
                !data.requiereManoSoloAtaques || todasSonAtaque;
            const cumplePilaRoboVacia =
                !data.requierePilaRoboVacia || (miJugador.cantPilaRobo || 0) === 0;
            const cumpleMinimoOtrasCartas =
                !data.minimoOtrasCartasEnMano ||
                miJugador.mano.length - 1 >= data.minimoOtrasCartasEnMano;
            const cumpleHpEnemigo =
                (data.requiereEnemigoHpMaximo === undefined ||
                    Boolean(
                        enemigoActivo &&
                            enemigoActivo.hp > 0 &&
                            enemigoActivo.hp <= data.requiereEnemigoHpMaximo
                    )) &&
                (data.requiereEnemigoHpPorcentajeMaximo === undefined ||
                    Boolean(
                        enemigoActivo &&
                            enemigoActivo.hp > 0 &&
                            enemigoActivo.hpMax > 0 &&
                            enemigoActivo.hp * 100 <=
                                enemigoActivo.hpMax * data.requiereEnemigoHpPorcentajeMaximo
                    ));

            const puedePagarse =
                miJugador.hp > 0 &&
                cumpleSubfase &&
                !bloqueadoPorSeleccion &&
                !data.injugable &&
                alcanzaEnergia &&
                alcanzaOro &&
                cumpleObjetivoAliado &&
                cumpleRequisitoClash &&
                cumplePilaRoboVacia &&
                cumpleMinimoOtrasCartas &&
                cumpleHpEnemigo;

            const resaltarEspecial =
                (subfase === "PREGUNTA_DEFENSA" && puedePagarse) ||
                (i === this.indiceManoEsperandoObjetivoAliado && puedePagarse);

            const otrosAtaquesEnMano =
                data.tipo === "ATAQUE"
                    ? Math.max(0, totalAtaquesEnMano - 1)
                    : totalAtaquesEnMano;
            const otrasHabilidadesEnMano =
                data.tipo === "HABILIDAD"
                    ? Math.max(0, totalHabilidadesEnMano - 1)
                    : totalHabilidadesEnMano;

            cardView?.configurar(
                i,
                data,
                puedePagarse,
                (indice, objetivoId, posOrigenMundo) => {
                    if (posOrigenMundo) {
                        this.ultimaPosCartaJugadaMundo = {
                            indiceMano: indice,
                            pos: posOrigenMundo.clone(),
                            timestamp: Date.now()
                        };
                    }
                    NetworkManager.instance?.jugarCarta(indice, objetivoId);
                },
                (tipo, touchPos) => this.detectarObjetivoBajoCursor(tipo, touchPos),
                miJugador.estados,
                (objetivoId) => this.datosEnemigosPorUid.get(objetivoId)?.estados,
                puedePagarse,
                {
                    bloqueoLanzador: miJugador.bloqueo,
                    ataquesEnMano: otrosAtaquesEnMano,
                    habilidadesEnMano: otrasHabilidadesEnMano,
                    ataquesJugadosTurno: miJugador.ataquesJugadosTurno || 0,
                    cartasDescartadasTurno: miJugador.cartasDescartadasTurno || 0,
                    hpPerdidoCombate: miJugador.hpPerdidoCombate || 0,
                    energiaActual: miJugador.energia,
                    reduccionDanioCombate: obtenerReduccionDanioCombateCarta(rawCartaId),
                    reduccionCostoCombate,
                    esCartaDaga: Boolean(data.esDaga)
                },
                encantamiento,
                gratisEsteTurno,
                gratisHastaJugar,
                estadosEnemigoUnico,
                resaltarEspecial,
                true,
                (tipoObj) => this.alCambiarArrastreObjetivoAliado(tipoObj),
                (indiceClick, posOrigen) =>
                    this.alAlternarSeleccionObjetivoAliado(
                        indiceClick,
                        data.objetivoSeleccion === "ALIADO" ||
                            data.objetivoSeleccion === "OBJETIVO_ALIADO"
                            ? data.objetivoSeleccion
                            : null,
                        posOrigen
                    )
            );
        });

        this.contenedorMano.getComponent(Layout)?.updateLayout(true);
        this.aplicarVisibilidadSlotsOcultos(miJugador.mano.length);

        if (cambioMazoOMano) {
            this.ultimaFirmaMazoYMano = firmaActual;
            this.timestampUltimoCambioMazo = Date.now();
            this.estadoManoListoParaRobo = true;
            this.procesarLotesRoboPendientes();
        }
    }

    private detectarObjetivoBajoCursor(
        tipo: "ENEMIGO" | "ALIADO" | "OBJETIVO_ALIADO",
        touchPos: Vec3
    ): string | undefined {
        const room = NetworkManager.instance?.room;
        const miId: string | undefined = room?.sessionId;
        const state: IEstadoSalaCliente | undefined = room?.state;
        const mapaVistas = tipo === "ENEMIGO" ? this.vistasEnemigos : this.vistasAliados;

        for (const [id, vista] of mapaVistas.entries()) {
            if (tipo === "ALIADO" && id === miId) continue;
            if (tipo !== "ENEMIGO" && state) {
                const j = state.jugadores.get(id);
                if (!j || j.hp <= 0) continue;
            }

            if (vista.contienePuntoMundo(touchPos)) {
                return id;
            }
        }

        // En solitario (sin otros aliados vivos), OBJETIVO_ALIADO se aplica directo al propio jugador
        if (tipo === "OBJETIVO_ALIADO" && miId && state) {
            let otrosVivos = 0;
            state.jugadores.forEach((j, id) => {
                if (id !== miId && j.hp > 0) otrosVivos++;
            });
            const yo = state.jugadores.get(miId);
            if (otrosVivos === 0 && yo && yo.hp > 0) {
                return miId;
            }
        }

        return undefined;
    }

    private limpiarSeleccionObjetivoAliado(): void {
        this.indiceManoEsperandoObjetivoAliado = -1;
        this.tipoObjetivoAliadoPendiente = null;
        this.tipoObjetivoAliadoArrastrando = null;
        this.posOrigenCartaObjetivoAliado = null;
        this.vistasAliados.forEach((vista) => vista.setResaltadoObjetivo(false));
    }

    private alCambiarArrastreObjetivoAliado(tipo: "ALIADO" | "OBJETIVO_ALIADO" | null): void {
        this.tipoObjetivoAliadoArrastrando = tipo;
        const state = NetworkManager.instance?.room?.state;
        if (state) {
            this.actualizarResaltadoObjetivosAliados(state);
        }
    }

    private alAlternarSeleccionObjetivoAliado(
        indiceMano: number,
        tipo: "ALIADO" | "OBJETIVO_ALIADO" | null,
        posOrigen: Vec3
    ): void {
        if (!tipo) return;
        const state = NetworkManager.instance?.room?.state;
        if (!state) return;

        if (this.indiceManoEsperandoObjetivoAliado === indiceMano) {
            this.limpiarSeleccionObjetivoAliado();
        } else {
            this.indiceManoEsperandoObjetivoAliado = indiceMano;
            this.tipoObjetivoAliadoPendiente = tipo;
            this.posOrigenCartaObjetivoAliado = posOrigen.clone();
        }

        this.onEstadoCambiado(state);
    }

    private alClickearAliadoObjetivo(targetSessionId: string): void {
        const idx = this.indiceManoEsperandoObjetivoAliado;
        const tipo = this.tipoObjetivoAliadoPendiente;
        if (idx < 0 || !tipo) return;

        const room = NetworkManager.instance?.room;
        const miId: string | undefined = room?.sessionId;
        const state: IEstadoSalaCliente | undefined = room?.state;
        if (!state || !miId) return;

        if (tipo === "ALIADO" && targetSessionId === miId) return;
        const objetivo = state.jugadores.get(targetSessionId);
        if (!objetivo || objetivo.hp <= 0) return;

        if (this.posOrigenCartaObjetivoAliado) {
            this.ultimaPosCartaJugadaMundo = {
                indiceMano: idx,
                pos: this.posOrigenCartaObjetivoAliado.clone(),
                timestamp: Date.now()
            };
        }

        this.limpiarSeleccionObjetivoAliado();
        NetworkManager.instance?.jugarCarta(idx, targetSessionId);
    }

    private actualizarResaltadoObjetivosAliados(state: IEstadoSalaCliente): void {
        const modo = this.tipoObjetivoAliadoArrastrando || this.tipoObjetivoAliadoPendiente;
        const miId = NetworkManager.instance?.room?.sessionId;

        this.vistasAliados.forEach((vista, sessionId) => {
            if (!modo) {
                vista.setResaltadoObjetivo(false);
                return;
            }
            const jugador = state.jugadores.get(sessionId);
            const esValido =
                Boolean(jugador && jugador.hp > 0) &&
                (modo === "OBJETIVO_ALIADO" || sessionId !== miId);
            vista.setResaltadoObjetivo(esValido);
        });
    }

    public onClickTerminarTurno() {
        NetworkManager.instance?.terminarTurno();
    }

    public onClickAbrirPilaDescarte() {
        this.visorMazo?.abrirModoPilaCombate("DESCARTE");
    }

    public onClickAbrirPilaRobo() {
        this.visorMazo?.abrirModoPilaCombate("ROBO");
    }

    public onClickAbrirPilaAgotadas() {
        this.visorMazo?.abrirModoPilaCombate("AGOTADAS");
    }
}