import {
    _decorator,
    Component,
    Node,
    Label,
    Button,
    ScrollView,
    Prefab,
    instantiate,
    UITransform
} from "cc";
import { NetworkManager, NetworkEvents, EVENTO_ESTADO_ACTUALIZADO } from "../network/NetworkManager";
import { IEstadoSalaCliente } from "../../compartido/GameTypes";
import {
    esCartaGratisEsteTurno,
    esCartaGratisHastaJugar,
    obtenerCartaMejorada,
    obtenerDataCarta,
    obtenerEncantamientoCarta,
    obtenerReduccionCostoCombateCarta,
    obtenerReduccionDanioCombateCarta,
    puedeEncantarseCarta,
    puedeMejorarseCarta
} from "../../compartido/Cartas";
import {
    CATALOGO_ENCANTAMIENTOS,
    EncantamientoId
} from "../../compartido/CondicionesYEfectos";
import { CalculadoraCombate } from "../../compartido/CalculadoraCombate";
import { CardView } from "./CardView";

const { ccclass, property } = _decorator;

export type ModoVisorMazo =
    | "CONSULTA"
    | "FORJA"
    | "ELIMINAR"
    | "ENCANTAR"
    | "ELIMINAR_MULTI"
    | "SELECCION_MANO"
    | "PILA_ROBO"
    | "PILA_DESCARTE"
    | "PILA_AGOTADAS";

interface IEntradaMazoFiltrada {
    indiceRealEnMazo: number;
    cartaId: string;
}

@ccclass("DeckViewerController")
export class DeckViewerController extends Component {
    @property(Label) labelTitulo: Label = null!;
    @property(ScrollView) scrollViewMazo: ScrollView = null!;
    @property(Node) contentScroll: Node = null!;
    @property(Node) contenedorCartas: Node = null!;
    @property(Prefab) prefabCarta: Prefab = null!;
    @property(Node) btnCerrar: Node = null!;

    @property({
        type: Button,
        tooltip: "Botón opcional en el panel del visor para confirmar selecciones de 1 o varias cartas de tu mano."
    })
    btnConfirmarSeleccion: Button = null!;

    @property(Label) labelBtnConfirmarSeleccion: Label = null!;

    @property(Node) panelPrevisualizacion: Node = null!;
    @property(Label) labelTituloPrevisualizacion: Label = null!;
    @property(CardView) cartaPreviewIzquierda: CardView = null!;
    @property(Node) nodoFlechaMejora: Node = null!;
    @property(CardView) cartaPreviewDerecha: CardView = null!;
    @property(Button) btnConfirmarPrevisualizacion: Button = null!;
    @property(Label) labelBtnConfirmar: Label = null!;

    private readonly COLUMNAS = 4;
    private readonly ESPACIO_X = 185;
    private readonly ESPACIO_Y = 250;
    private readonly MARGEN_SUPERIOR = 140;

    private modoActual: ModoVisorMazo = "CONSULTA";
    private nodosInstanciados: Node[] = [];
    private entradasMostradas: IEntradaMazoFiltrada[] = [];
    private entradaSeleccionada: IEntradaMazoFiltrada | null = null;
    private indicesManoSeleccionados: number[] = [];
    private ultimaFirmaSeleccionMano: string = "";

    private alConfirmarCartaCallback: ((indiceMazo: number, cartaId: string) => void) | null = null;
    private alCancelarCallback: (() => void) | null = null;

    onEnable() {
        NetworkEvents.on(EVENTO_ESTADO_ACTUALIZADO, this.onEstadoCambiado, this);
    }

    onDisable() {
        NetworkEvents.off(EVENTO_ESTADO_ACTUALIZADO, this.onEstadoCambiado, this);
    }

    public esModoAccionReliquia(): boolean {
        return this.modoActual === "ENCANTAR" || this.modoActual === "ELIMINAR_MULTI";
    }

    public esModoSeleccionMano(): boolean {
        return this.modoActual === "SELECCION_MANO";
    }

    public esModoObligatorio(): boolean {
        return this.esModoAccionReliquia() || this.esModoSeleccionMano();
    }

    public abrirModoConsulta(): void {
        this.configurarYAbrir("CONSULTA", null, null);
    }

    public abrirModoPilaCombate(tipoPila: "ROBO" | "DESCARTE" | "AGOTADAS"): void {
        const modo: ModoVisorMazo =
            tipoPila === "ROBO"
                ? "PILA_ROBO"
                : tipoPila === "DESCARTE"
                ? "PILA_DESCARTE"
                : "PILA_AGOTADAS";
        this.configurarYAbrir(modo, null, null);
    }

    public abrirModoForja(
        alConfirmarMejora: (indiceMazo: number, cartaId: string) => void,
        alVolver: () => void
    ): void {
        this.configurarYAbrir("FORJA", alConfirmarMejora, alVolver);
    }

    public abrirModoEliminar(
        alConfirmarEliminar: (indiceMazo: number, cartaId: string) => void,
        alVolver: () => void
    ): void {
        this.configurarYAbrir("ELIMINAR", alConfirmarEliminar, alVolver);
    }

    public abrirModoEncantarReliquia(): void {
        this.configurarYAbrir("ENCANTAR", null, null);
    }

    public abrirModoEliminarMultipleReliquia(): void {
        this.configurarYAbrir("ELIMINAR_MULTI", null, null);
    }

    public abrirModoSeleccionMano(): void {
        this.indicesManoSeleccionados = [];
        this.ultimaFirmaSeleccionMano = "";
        this.configurarYAbrir("SELECCION_MANO", null, null);
    }

    public cerrarVisor(): void {
        if (this.panelPrevisualizacion) this.panelPrevisualizacion.active = false;
        if (this.btnConfirmarSeleccion) this.btnConfirmarSeleccion.node.active = false;
        this.entradaSeleccionada = null;
        this.indicesManoSeleccionados = [];
        this.ultimaFirmaSeleccionMano = "";
        this.modoActual = "CONSULTA";
        this.node.active = false;
    }

    private configurarYAbrir(
        modo: ModoVisorMazo,
        onConfirmar: ((indiceMazo: number, cartaId: string) => void) | null,
        onCancelar: (() => void) | null
    ): void {
        this.modoActual = modo;
        this.alConfirmarCartaCallback = onConfirmar;
        this.alCancelarCallback = onCancelar;
        this.entradaSeleccionada = null;

        this.node.active = true;
        if (this.panelPrevisualizacion) {
            this.panelPrevisualizacion.active = false;
        }
        if (this.btnCerrar) {
            this.btnCerrar.active = modo !== "ENCANTAR" && modo !== "SELECCION_MANO";
        }
        if (this.btnConfirmarSeleccion) {
            this.btnConfirmarSeleccion.node.active = modo === "SELECCION_MANO";
        }

        const state = NetworkManager.instance?.room?.state;
        if (state) {
            this.renderizarMazo(state);
        }

        this.scheduleOnce(() => {
            this.scrollViewMazo?.scrollToTop(0.05);
        }, 0);
    }

    private onEstadoCambiado(state: IEstadoSalaCliente) {
        if (!this.node.active) return;
        this.renderizarMazo(state);
    }

    private renderizarMazo(state: IEstadoSalaCliente) {
        const miId = NetworkManager.instance?.room?.sessionId;
        const miJugador = miId ? state.jugadores.get(miId) : undefined;
        if (!miJugador || !this.contenedorCartas || !this.prefabCarta) return;

        const esRetencionOpcional =
            this.modoActual === "SELECCION_MANO" &&
            miJugador.seleccionManoPendienteTipo === "RETENER";

        if (this.btnCerrar) {
            this.btnCerrar.active =
                this.modoActual !== "ENCANTAR" &&
                (this.modoActual !== "SELECCION_MANO" || esRetencionOpcional);
        }
        if (this.btnConfirmarSeleccion) {
            this.btnConfirmarSeleccion.node.active = this.modoActual === "SELECCION_MANO";
        }

        this.entradasMostradas = [];

        if (this.modoActual === "SELECCION_MANO") {
            const tipoSel = miJugador.seleccionManoPendienteTipo;
            const esDesdePilaRobo = tipoSel === "TRAER_DE_PILA_ROBO_GRATIS";
            const listaOrigen = esDesdePilaRobo
                ? Array.from(miJugador.pilaRobo || [])
                : Array.from(miJugador.mano || []);
            const firmaActual = `${tipoSel}|${miJugador.seleccionManoPendienteCantidad}|${listaOrigen.join(",")}`;

            if (firmaActual !== this.ultimaFirmaSeleccionMano) {
                this.ultimaFirmaSeleccionMano = firmaActual;
                this.indicesManoSeleccionados = [];
                if (this.panelPrevisualizacion) this.panelPrevisualizacion.active = false;
            }

            if (esDesdePilaRobo) {
                // Ordenamos alfabéticamente preservando el índice real de pilaRobo para no revelar el orden de robo
                const entradasRobo: IEntradaMazoFiltrada[] = listaOrigen.map((cartaId, indiceReal) => ({
                    indiceRealEnMazo: indiceReal,
                    cartaId
                }));
                entradasRobo.sort((a, b) => {
                    const nomA = obtenerDataCarta(a.cartaId)?.nombre || a.cartaId;
                    const nomB = obtenerDataCarta(b.cartaId)?.nombre || b.cartaId;
                    return nomA.localeCompare(nomB);
                });
                this.entradasMostradas.push(...entradasRobo);
            } else {
                listaOrigen.forEach((cartaId, indiceReal) => {
                    if (tipoSel === "MEJORAR") {
                        if (puedeMejorarseCarta(cartaId)) {
                            this.entradasMostradas.push({ indiceRealEnMazo: indiceReal, cartaId });
                        }
                    } else if (tipoSel === "HACER_GRATIS") {
                        const cData = obtenerDataCarta(cartaId);
                        if (cData && !cData.injugable) {
                            const costo = CalculadoraCombate.calcularCostoCarta(
                                cData.costo,
                                cData.reduccionCostoPorHpPerdido,
                                miJugador.hpPerdidoCombate || 0,
                                obtenerEncantamientoCarta(cartaId),
                                esCartaGratisEsteTurno(cartaId),
                                cData.reduccionCostoPorDescarteTurno,
                                miJugador.cartasDescartadasTurno || 0,
                                esCartaGratisHastaJugar(cartaId),
                                Boolean(cData.esCostoX),
                                obtenerReduccionCostoCombateCarta(cartaId)
                            );
                            if (costo > 0) {
                                this.entradasMostradas.push({ indiceRealEnMazo: indiceReal, cartaId });
                            }
                        }
                    } else if (tipoSel === "RETENER") {
                        const cData = obtenerDataCarta(cartaId);
                        if (cData && !cData.eterea && !cData.eterno) {
                            this.entradasMostradas.push({ indiceRealEnMazo: indiceReal, cartaId });
                        }
                    } else {
                        this.entradasMostradas.push({ indiceRealEnMazo: indiceReal, cartaId });
                    }
                });
            }
        } else if (this.modoActual === "PILA_ROBO") {
            const copiaRobo = Array.from(miJugador.pilaRobo || []);
            copiaRobo.sort((a, b) => {
                const nomA = obtenerDataCarta(a)?.nombre || a;
                const nomB = obtenerDataCarta(b)?.nombre || b;
                return nomA.localeCompare(nomB);
            });
            copiaRobo.forEach((cartaId, idx) => {
                this.entradasMostradas.push({ indiceRealEnMazo: idx, cartaId });
            });
        } else if (this.modoActual === "PILA_DESCARTE") {
            Array.from(miJugador.descarte || []).forEach((cartaId, idx) => {
                this.entradasMostradas.push({ indiceRealEnMazo: idx, cartaId });
            });
        } else if (this.modoActual === "PILA_AGOTADAS") {
            Array.from(miJugador.agotadas || []).forEach((cartaId, idx) => {
                this.entradasMostradas.push({ indiceRealEnMazo: idx, cartaId });
            });
        } else {
            const mazoCompleto: string[] = Array.from(miJugador.mazoMaestro || []);
            mazoCompleto.forEach((cartaId, indiceReal) => {
                if (this.modoActual === "FORJA") {
                    if (puedeMejorarseCarta(cartaId)) {
                        this.entradasMostradas.push({ indiceRealEnMazo: indiceReal, cartaId });
                    }
                } else if (this.modoActual === "ENCANTAR") {
                    if (puedeEncantarseCarta(cartaId)) {
                        this.entradasMostradas.push({ indiceRealEnMazo: indiceReal, cartaId });
                    }
                } else {
                    this.entradasMostradas.push({ indiceRealEnMazo: indiceReal, cartaId });
                }
            });
        }

        const cantRequeridaMano =
            this.modoActual === "SELECCION_MANO"
                ? Math.min(miJugador.seleccionManoPendienteCantidad || 1, this.entradasMostradas.length)
                : 0;

        if (this.labelTitulo) {
            switch (this.modoActual) {
                case "CONSULTA":
                    this.labelTitulo.string = `📚 Tu Mazo Total (${this.entradasMostradas.length} cartas)`;
                    break;
                case "PILA_ROBO":
                    this.labelTitulo.string = `🎴 Pila de Robo — Cartas por salir (${this.entradasMostradas.length})`;
                    break;
                case "PILA_DESCARTE":
                    this.labelTitulo.string = `♻️ Pila de Descarte (${this.entradasMostradas.length})`;
                    break;
                case "PILA_AGOTADAS":
                    this.labelTitulo.string = `🔥 Cartas Agotadas en este combate (${this.entradasMostradas.length})`;
                    break;
                case "FORJA":
                    this.labelTitulo.string =
                        this.entradasMostradas.length > 0
                            ? `🔨 Seleccioná una carta para mejorar (${this.entradasMostradas.length} disponibles)`
                            : "⚠️ No tenés cartas mejorables en tu mazo";
                    break;
                case "ELIMINAR":
                    this.labelTitulo.string = `🗑️ Seleccioná una carta para eliminar de tu mazo (${this.entradasMostradas.length} cartas)`;
                    break;
                case "ENCANTAR": {
                    const encId = (miJugador.accionReliquiaPendienteParam || "GRATIS") as EncantamientoId;
                    const nomEnc = CATALOGO_ENCANTAMIENTOS[encId]?.nombre || encId;
                    this.labelTitulo.string = `✨ Pasaporte — Elegí una carta para encantar con "${nomEnc}" (${this.entradasMostradas.length} disponibles)`;
                    break;
                }
                case "ELIMINAR_MULTI":
                    this.labelTitulo.string = `🗑️ Tacho de basura — Podés eliminar hasta ${miJugador.accionReliquiaPendienteRestantes} carta(s) más (Cerrá para terminar)`;
                    break;
                case "SELECCION_MANO": {
                    const tituloBase =
                        miJugador.seleccionManoPendienteTitulo ||
                        `Seleccioná ${cantRequeridaMano} carta(s) de tu mano`;
                    this.labelTitulo.string = `${tituloBase} (${this.indicesManoSeleccionados.length}/${cantRequeridaMano})`;
                    break;
                }
            }
        }

        if (this.modoActual === "SELECCION_MANO" && this.btnConfirmarSeleccion) {
            const listo = esRetencionOpcional
                ? this.indicesManoSeleccionados.length <= cantRequeridaMano
                : cantRequeridaMano > 0 &&
                  this.indicesManoSeleccionados.length === cantRequeridaMano;
            this.btnConfirmarSeleccion.interactable = listo;
            if (this.labelBtnConfirmarSeleccion) {
                if (esRetencionOpcional) {
                    this.labelBtnConfirmarSeleccion.string =
                        this.indicesManoSeleccionados.length === 0
                            ? "No retener (Terminar turno)"
                            : `Retener (${this.indicesManoSeleccionados.length}/${cantRequeridaMano})`;
                } else {
                    this.labelBtnConfirmarSeleccion.string = listo
                        ? `Confirmar (${this.indicesManoSeleccionados.length}/${cantRequeridaMano})`
                        : `Elegí ${cantRequeridaMano - this.indicesManoSeleccionados.length} más`;
                }
            }
        }

        const totalFilas = Math.max(1, Math.ceil(this.entradasMostradas.length / this.COLUMNAS));
        const altoNecesario = totalFilas * this.ESPACIO_Y + this.MARGEN_SUPERIOR * 2;
        const uiContent = this.contentScroll?.getComponent(UITransform);
        if (uiContent) {
            uiContent.setContentSize(uiContent.width, Math.max(600, altoNecesario));
        }

        while (this.nodosInstanciados.length < this.entradasMostradas.length) {
            const idxSlot = this.nodosInstanciados.length;
            const nodo = instantiate(this.prefabCarta);
            this.contenedorCartas.addChild(nodo);
            if (!nodo.getComponent(Button)) {
                nodo.addComponent(Button);
            }
            nodo.on(
                Button.EventType.CLICK,
                () => this.onClickCartaEnGrilla(idxSlot),
                this
            );
            this.nodosInstanciados.push(nodo);
        }

        this.nodosInstanciados.forEach((nodo, i) => {
            if (i >= this.entradasMostradas.length) {
                nodo.active = false;
                return;
            }

            const entrada = this.entradasMostradas[i];
            const data = obtenerDataCarta(entrada.cartaId);
            if (!data) {
                nodo.active = false;
                return;
            }

            nodo.active = true;
            const fila = Math.floor(i / this.COLUMNAS);
            const col = i % this.COLUMNAS;
            const colCentrada = col - (this.COLUMNAS - 1) / 2;

            const seleccionadaEnMano =
                this.modoActual === "SELECCION_MANO" &&
                this.indicesManoSeleccionados.includes(entrada.indiceRealEnMazo);

            const x = colCentrada * this.ESPACIO_X;
            const y = -(this.MARGEN_SUPERIOR + fila * this.ESPACIO_Y) + (seleccionadaEnMano ? 22 : 0);
            nodo.setPosition(x, y, 0);

            const enc = obtenerEncantamientoCarta(entrada.cartaId);
            const cardView = nodo.getComponent(CardView);

            if (this.modoActual === "SELECCION_MANO") {
                const gratis = esCartaGratisEsteTurno(entrada.cartaId);
                const gratisHastaJugar = esCartaGratisHastaJugar(entrada.cartaId);
                const redDanio = obtenerReduccionDanioCombateCarta(entrada.cartaId);
                const redCosto = obtenerReduccionCostoCombateCarta(entrada.cartaId);
                cardView?.setOcultoPorVfx(false);
                cardView?.configurar(
                    -1,
                    data,
                    true,
                    () => {},
                    () => undefined,
                    miJugador.estados,
                    undefined,
                    false,
                    {
                        bloqueoLanzador: miJugador.bloqueo,
                        hpPerdidoCombate: miJugador.hpPerdidoCombate || 0,
                        cartasDescartadasTurno: miJugador.cartasDescartadasTurno || 0,
                        ataquesJugadosTurno: miJugador.ataquesJugadosTurno || 0,
                        reduccionDanioCombate: redDanio,
                        reduccionCostoCombate: redCosto,
                        esCartaDaga: Boolean(data.esDaga)
                    },
                    enc,
                    gratis,
                    gratisHastaJugar
                );
                const escala = seleccionadaEnMano ? 1.04 : 0.86;
                nodo.setScale(escala, escala, 1);
            } else {
                const redDanio = obtenerReduccionDanioCombateCarta(entrada.cartaId);
                cardView?.configurarModoEstatico(data, 0.88, enc, redDanio);
            }
        });
    }

    private onClickCartaEnGrilla(indiceSlot: number) {
        if (this.modoActual === "SELECCION_MANO") {
            this.manejarClickSeleccionMano(indiceSlot);
            return;
        }

        if (
            this.modoActual !== "FORJA" &&
            this.modoActual !== "ELIMINAR" &&
            this.modoActual !== "ENCANTAR" &&
            this.modoActual !== "ELIMINAR_MULTI"
        ) {
            return;
        }

        const entrada = this.entradasMostradas[indiceSlot];
        if (!entrada) return;

        const dataActual = obtenerDataCarta(entrada.cartaId);
        if (!dataActual) return;

        const encActual = obtenerEncantamientoCarta(entrada.cartaId);
        this.entradaSeleccionada = entrada;

        if (this.modoActual === "FORJA") {
            const dataMejorada = obtenerCartaMejorada(entrada.cartaId);
            if (!dataMejorada) return;

            if (this.panelPrevisualizacion) {
                this.panelPrevisualizacion.active = true;
                if (this.labelTituloPrevisualizacion) {
                    this.labelTituloPrevisualizacion.string = `🔨 ¿Mejorar ${dataActual.nombre} a ${dataMejorada.nombre}?`;
                }
                if (this.cartaPreviewIzquierda) {
                    this.cartaPreviewIzquierda.node.active = true;
                    this.cartaPreviewIzquierda.configurarModoEstatico(dataActual, 1, encActual);
                }
                if (this.nodoFlechaMejora) {
                    this.nodoFlechaMejora.active = true;
                }
                if (this.cartaPreviewDerecha) {
                    this.cartaPreviewDerecha.node.active = true;
                    this.cartaPreviewDerecha.configurarModoEstatico(dataMejorada, 1.05, encActual);
                }
                if (this.labelBtnConfirmar) {
                    this.labelBtnConfirmar.string = "Continuar (Forjar)";
                }
            } else {
                this.onClickConfirmarPrevisualizacion();
            }
        } else if (this.modoActual === "ENCANTAR") {
            const state = NetworkManager.instance?.room?.state;
            const miId = NetworkManager.instance?.room?.sessionId;
            const miJugador = miId && state ? state.jugadores.get(miId) : undefined;
            const encDestino = (miJugador?.accionReliquiaPendienteParam || "GRATIS") as EncantamientoId;
            const nomEnc = CATALOGO_ENCANTAMIENTOS[encDestino]?.nombre || encDestino;

            if (this.panelPrevisualizacion) {
                this.panelPrevisualizacion.active = true;
                if (this.labelTituloPrevisualizacion) {
                    this.labelTituloPrevisualizacion.string = `✨ ¿Encantar ${dataActual.nombre} con "${nomEnc}"?`;
                }
                if (this.cartaPreviewIzquierda) {
                    this.cartaPreviewIzquierda.node.active = true;
                    this.cartaPreviewIzquierda.configurarModoEstatico(dataActual, 1, encActual);
                }
                if (this.nodoFlechaMejora) {
                    this.nodoFlechaMejora.active = true;
                }
                if (this.cartaPreviewDerecha) {
                    this.cartaPreviewDerecha.node.active = true;
                    this.cartaPreviewDerecha.configurarModoEstatico(dataActual, 1.05, encDestino);
                }
                if (this.labelBtnConfirmar) {
                    this.labelBtnConfirmar.string = "Confirmar Encantamiento";
                }
            } else {
                this.onClickConfirmarPrevisualizacion();
            }
        } else if (this.modoActual === "ELIMINAR" || this.modoActual === "ELIMINAR_MULTI") {
            if (this.panelPrevisualizacion) {
                this.panelPrevisualizacion.active = true;
                if (this.labelTituloPrevisualizacion) {
                    this.labelTituloPrevisualizacion.string = `🗑️ ¿Eliminar ${dataActual.nombre} de tu mazo?`;
                }
                if (this.cartaPreviewIzquierda) {
                    this.cartaPreviewIzquierda.node.active = true;
                    this.cartaPreviewIzquierda.configurarModoEstatico(dataActual, 1, encActual);
                }
                if (this.nodoFlechaMejora) {
                    this.nodoFlechaMejora.active = false;
                }
                if (this.cartaPreviewDerecha) {
                    this.cartaPreviewDerecha.node.active = false;
                }
                if (this.labelBtnConfirmar) {
                    this.labelBtnConfirmar.string = "Continuar (Eliminar)";
                }
            } else {
                this.onClickConfirmarPrevisualizacion();
            }
        }
    }

    private manejarClickSeleccionMano(indiceSlot: number): void {
        const state = NetworkManager.instance?.room?.state;
        const miId = NetworkManager.instance?.room?.sessionId;
        const miJugador = miId && state ? state.jugadores.get(miId) : undefined;
        if (!miJugador || !miJugador.seleccionManoPendienteTipo) return;

        const entrada = this.entradasMostradas[indiceSlot];
        if (!entrada) return;

        const cantRequerida = Math.min(
            miJugador.seleccionManoPendienteCantidad || 1,
            this.entradasMostradas.length
        );
        const posEnLista = this.indicesManoSeleccionados.indexOf(entrada.indiceRealEnMazo);

        if (posEnLista !== -1) {
            this.indicesManoSeleccionados.splice(posEnLista, 1);
        } else {
            if (cantRequerida === 1) {
                this.indicesManoSeleccionados = [entrada.indiceRealEnMazo];
            } else if (this.indicesManoSeleccionados.length < cantRequerida) {
                this.indicesManoSeleccionados.push(entrada.indiceRealEnMazo);
            }
        }

        this.renderizarMazo(state);

        // Si todavía no conectaste btnConfirmarSeleccion en el editor, abre el panel de previsualización al completar N
        if (
            !this.btnConfirmarSeleccion &&
            this.indicesManoSeleccionados.length === cantRequerida
        ) {
            this.abrirConfirmacionFallbackSeleccionMano(miJugador.seleccionManoPendienteTipo);
        }
    }

    private abrirConfirmacionFallbackSeleccionMano(tipoAccion: string): void {
        if (!this.panelPrevisualizacion) {
            this.onClickConfirmarSeleccionMano();
            return;
        }

        const nombresElegidas = this.indicesManoSeleccionados
            .map((idxReal) => {
                const ent = this.entradasMostradas.find((e) => e.indiceRealEnMazo === idxReal);
                return ent ? obtenerDataCarta(ent.cartaId)?.nombre || ent.cartaId : "";
            })
            .filter(Boolean);

        const verbo =
            tipoAccion === "AGOTAR"
                ? "agotar"
                : tipoAccion === "MEJORAR"
                ? "mejorar"
                : tipoAccion === "HACER_GRATIS"
                ? "volver gratis este turno"
                : tipoAccion === "TRAER_DE_PILA_ROBO_GRATIS"
                ? "traer a tu mano (coste 0)"
                : tipoAccion === "RETENER"
                ? "retener para el próximo turno"
                : tipoAccion === "COPIAR_PROXIMO_TURNO"
                ? "copiar para el próximo turno"
                : tipoAccion === "COPIAR_A_PILA_ROBO"
                ? "mezclar copias en tu pila de robo"
                : "descartar";

        this.panelPrevisualizacion.active = true;
        if (this.labelTituloPrevisualizacion) {
            this.labelTituloPrevisualizacion.string = `¿Confirmar ${verbo}: ${nombresElegidas.join(", ")}?`;
        }

        const ultimoIdx = this.indicesManoSeleccionados[this.indicesManoSeleccionados.length - 1];
        const ultimaEntrada = this.entradasMostradas.find((e) => e.indiceRealEnMazo === ultimoIdx);
        const dataUltima = ultimaEntrada ? obtenerDataCarta(ultimaEntrada.cartaId) : undefined;
        const encUltima = ultimaEntrada ? obtenerEncantamientoCarta(ultimaEntrada.cartaId) : undefined;

        if (this.cartaPreviewIzquierda) {
            this.cartaPreviewIzquierda.node.active = Boolean(dataUltima);
            if (dataUltima) {
                this.cartaPreviewIzquierda.configurarModoEstatico(dataUltima, 1, encUltima);
            }
        }
        if (this.nodoFlechaMejora) this.nodoFlechaMejora.active = false;
        if (this.cartaPreviewDerecha) this.cartaPreviewDerecha.node.active = false;
        if (this.labelBtnConfirmar) this.labelBtnConfirmar.string = "Confirmar";
    }

    /** Conectar al Click Events del botón opcional btnConfirmarSeleccion */
    public onClickConfirmarSeleccionMano(): void {
        if (this.modoActual !== "SELECCION_MANO") return;
        const state = NetworkManager.instance?.room?.state;
        const miId = NetworkManager.instance?.room?.sessionId;
        const miJugador = miId && state ? state.jugadores.get(miId) : undefined;
        if (!miJugador) return;

        const esRetencionOpcional = miJugador.seleccionManoPendienteTipo === "RETENER";
        const cantRequerida = Math.min(
            miJugador.seleccionManoPendienteCantidad || 1,
            this.entradasMostradas.length
        );
        if (esRetencionOpcional) {
            if (this.indicesManoSeleccionados.length > cantRequerida) return;
        } else if (this.indicesManoSeleccionados.length !== cantRequerida) {
            return;
        }

        const indicesEnviar = [...this.indicesManoSeleccionados];
        this.indicesManoSeleccionados = [];
        if (this.panelPrevisualizacion) this.panelPrevisualizacion.active = false;

        NetworkManager.instance?.resolverSeleccionMano(indicesEnviar);
    }

    public onClickConfirmarPrevisualizacion() {
        if (this.modoActual === "SELECCION_MANO") {
            this.onClickConfirmarSeleccionMano();
            return;
        }

        if (!this.entradaSeleccionada) return;
        const { indiceRealEnMazo, cartaId } = this.entradaSeleccionada;

        if (this.modoActual === "ENCANTAR" || this.modoActual === "ELIMINAR_MULTI") {
            this.entradaSeleccionada = null;
            if (this.panelPrevisualizacion) {
                this.panelPrevisualizacion.active = false;
            }
            NetworkManager.instance?.resolverAccionReliquia(indiceRealEnMazo, false);
            return;
        }

        const callback = this.alConfirmarCartaCallback;
        this.cerrarVisor();
        callback?.(indiceRealEnMazo, cartaId);
    }

    public onClickCancelarPrevisualizacion() {
        if (this.modoActual === "SELECCION_MANO") {
            this.indicesManoSeleccionados.pop();
            if (this.panelPrevisualizacion) this.panelPrevisualizacion.active = false;
            const state = NetworkManager.instance?.room?.state;
            if (state) this.renderizarMazo(state);
            return;
        }

        this.entradaSeleccionada = null;
        if (this.panelPrevisualizacion) {
            this.panelPrevisualizacion.active = false;
        }
    }

    public onClickCerrarVisor() {
        if (this.modoActual === "ENCANTAR") return;

        if (this.modoActual === "SELECCION_MANO") {
            const state = NetworkManager.instance?.room?.state;
            const miId = NetworkManager.instance?.room?.sessionId;
            const miJugador = miId && state ? state.jugadores.get(miId) : undefined;
            if (miJugador?.seleccionManoPendienteTipo === "RETENER") {
                this.indicesManoSeleccionados = [];
                if (this.panelPrevisualizacion) this.panelPrevisualizacion.active = false;
                NetworkManager.instance?.resolverSeleccionMano([]);
            }
            return;
        }

        if (this.modoActual === "ELIMINAR_MULTI") {
            NetworkManager.instance?.resolverAccionReliquia(undefined, true);
            this.cerrarVisor();
            return;
        }

        const callbackCancelar = this.alCancelarCallback;
        this.cerrarVisor();
        callbackCancelar?.();
    }
}