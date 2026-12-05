import {
    _decorator,
    Component,
    Node,
    Label,
    Button,
    EditBox,
    Sprite,
    Color,
    UIOpacity,
    Layout,
    Prefab,
    ProgressBar,
    UITransform,
    instantiate
} from "cc";
import {
    NetworkManager,
    NetworkEvents,
    EVENTO_ESTADO_ACTUALIZADO,
    EVENTO_SECUENCIA_COMBATE
} from "../network/NetworkManager";
import {
    CONFIG_COMBATE_TRIVIA,
    EventoVisualCombate,
    IEstadoSalaCliente,
    IJugadorCliente,
    IOpcionDefensaCliente,
    PERSONAJES_INFO,
    PersonajeId,
    SubfaseCombate
} from "../../compartido/GameTypes";
import {
    CategoriaTrivia,
    DificultadTrivia,
    NOMBRES_CATEGORIA_TRIVIA,
    NOMBRES_DIFICULTAD_TRIVIA
} from "../../compartido/TriviaTypes";
import { SpriteManager } from "../utils/SpriteManager";

const { ccclass, property } = _decorator;

const MAX_OPCIONES_DEFENSA_POOL = 10;
const NOMBRE_NODO_CONTENEDOR_VOTOS = "ContenedorVotos";

const COLOR_FONDO_NORMAL = new Color(58, 74, 112, 255);
const COLOR_FONDO_SELECCIONADA = new Color(60, 128, 220, 255);
const COLOR_FONDO_ELIMINADA = new Color(56, 44, 48, 255);
const COLOR_FONDO_CORRECTA = new Color(42, 168, 78, 255);
const COLOR_FONDO_INCORRECTA = new Color(204, 54, 54, 255);
const COLOR_FONDO_NEUTRO_REVEAL = new Color(52, 58, 74, 255);

const COLOR_TEXTO_BLANCO = new Color(255, 255, 255, 255);
const COLOR_TEXTO_AMARILLO = new Color(255, 236, 130, 255);
const COLOR_TEXTO_VERDE = new Color(135, 255, 155, 255);
const COLOR_TEXTO_ROJO = new Color(255, 125, 125, 255);
const COLOR_TEXTO_ELIMINADA = new Color(165, 125, 125, 255);

@ccclass("TriviaPanelController")
export class TriviaPanelController extends Component {
    @property(Node) panelRaiz: Node = null!;

    // ================= PROXIMIDAD =================
    @property(Node) panelProximidad: Node = null!;
    @property(Label) labelCategoriaProximidad: Label = null!;
    @property(Label) labelDificultadProximidad: Label = null!;
    @property(Label) labelTimerProximidad: Label = null!;
    @property(ProgressBar) barraTiempoProximidad: ProgressBar = null!;
    @property(Label) labelEnunciadoProximidad: Label = null!;
    @property(Label) labelUnidadProximidad: Label = null!;
    @property(EditBox) inputProximidad: EditBox = null!;
    @property(Button) btnEnviarProximidad: Button = null!;
    @property(Label) labelEstadoJugadoresProximidad: Label = null!;
    @property(Node) panelResultadoProximidad: Node = null!;
    @property(Label) labelRespuestaCorrectaProximidad: Label = null!;
    @property(Label) labelDetalleResultadosProximidad: Label = null!;

    // ================= OPCIÓN MÚLTIPLE (DEFENSA) =================
    @property(Node) panelDefensa: Node = null!;
    @property(Label) labelCategoriaDefensa: Label = null!;
    @property(Label) labelDificultadDefensa: Label = null!;
    @property(Label) labelTimerDefensa: Label = null!;
    @property(ProgressBar) barraTiempoDefensa: ProgressBar = null!;
    @property(Label) labelEnunciadoDefensa: Label = null!;
    @property(Label) labelEstadoDefensa: Label = null!;
    @property(Node) contenedorOpcionesDefensa: Node = null!;
    @property(Node) templateBotonOpcion: Node = null!;
    @property(Prefab) prefabIconoVoto: Prefab = null!;
    @property tamanoIconoVoto: number = 32;

    private nodosOpcionesDefensa: Node[] = [];
    private poolIconosVotoPorBoton: Map<Node, Node[]> = new Map();
    private firmaVotosPorBoton: Map<Node, string> = new Map();
    private claveSpriteDeseadaPorIcono: WeakMap<Node, string> = new WeakMap();
    private claveSpriteCargadaPorIcono: WeakMap<Node, string> = new WeakMap();
    private ultimaPreguntaId: string = "";
    private ultimaSubfase: SubfaseCombate | "" = "";
    private opcionLocalElegidaId: string = "";
    private servidorConfirmoMiRespuesta: boolean = false;
    private avisoOpcionEliminada: boolean = false;
    private avisoErrorInput: string = "";

    onLoad() {
        if (this.templateBotonOpcion) {
            this.templateBotonOpcion.active = false;
        }
        if (this.panelRaiz) {
            this.panelRaiz.active = false;
        }
        if (this.inputProximidad) {
            this.inputProximidad.node.on("editing-return", this.onClickEnviarProximidad, this);
        }
        if (this.btnEnviarProximidad && this.btnEnviarProximidad.clickEvents.length === 0) {
            this.btnEnviarProximidad.node.on(
                Button.EventType.CLICK,
                this.onClickEnviarProximidad,
                this
            );
        }
    }

    onEnable() {
        this.resetearEstadoLocal();
        NetworkEvents.on(EVENTO_ESTADO_ACTUALIZADO, this.onEstadoCambiado, this);
        NetworkEvents.on(EVENTO_SECUENCIA_COMBATE, this.onSecuenciaCombate, this);

        const state = NetworkManager.instance?.room?.state;
        if (state) {
            this.onEstadoCambiado(state);
        }
    }

    onDisable() {
        NetworkEvents.off(EVENTO_ESTADO_ACTUALIZADO, this.onEstadoCambiado, this);
        NetworkEvents.off(EVENTO_SECUENCIA_COMBATE, this.onSecuenciaCombate, this);
        this.resetearEstadoLocal();
    }

    private resetearEstadoLocal(): void {
        this.ultimaPreguntaId = "";
        this.ultimaSubfase = "";
        this.opcionLocalElegidaId = "";
        this.servidorConfirmoMiRespuesta = false;
        this.avisoOpcionEliminada = false;
        this.avisoErrorInput = "";
        if (this.inputProximidad) {
            this.inputProximidad.string = "";
        }
        this.limpiarTodosLosContenedoresVotos();
        if (this.panelRaiz) {
            this.panelRaiz.active = false;
        }
    }

    private onSecuenciaCombate(eventos: EventoVisualCombate[]): void {
        if (!eventos || eventos.length === 0) return;
        const miId = NetworkManager.instance?.room?.sessionId;
        if (!miId) return;

        let limpiarSeleccionLocal = false;
        for (const ev of eventos) {
            if (ev.tipo === "OPCIONES_DEFENSA_ELIMINADAS") {
                if (ev.jugadoresReiniciadosIds.includes(miId)) {
                    limpiarSeleccionLocal = true;
                }
            }
        }

        if (limpiarSeleccionLocal) {
            this.opcionLocalElegidaId = "";
            this.servidorConfirmoMiRespuesta = false;
            this.avisoOpcionEliminada = true;
            const state = NetworkManager.instance?.room?.state;
            if (state) {
                this.onEstadoCambiado(state);
            }
        }
    }

    private onEstadoCambiado(state: IEstadoSalaCliente): void {
        if (!this.panelRaiz) return;

        const subfase = state.subfaseCombate;
        const esSubfaseTrivia =
            state.faseActual === "COMBAT" &&
            (subfase === "PREGUNTA_PROXIMIDAD" ||
                subfase === "RESULTADO_PROXIMIDAD" ||
                subfase === "PREGUNTA_DEFENSA" ||
                subfase === "RESULTADO_DEFENSA");

        if (!esSubfaseTrivia || !state.triviaCombate) {
            this.panelRaiz.active = false;
            this.ultimaSubfase = subfase || "";
            return;
        }

        this.panelRaiz.active = true;

        const trivia = state.triviaCombate;
        const cambioPregunta =
            trivia.preguntaId !== this.ultimaPreguntaId ||
            (subfase === "PREGUNTA_PROXIMIDAD" && this.ultimaSubfase !== "PREGUNTA_PROXIMIDAD") ||
            (subfase === "PREGUNTA_DEFENSA" && this.ultimaSubfase !== "PREGUNTA_DEFENSA");

        if (cambioPregunta) {
            this.ultimaPreguntaId = trivia.preguntaId;
            this.opcionLocalElegidaId = "";
            this.servidorConfirmoMiRespuesta = false;
            this.avisoOpcionEliminada = false;
            this.avisoErrorInput = "";
            this.limpiarTodosLosContenedoresVotos();
            if (this.inputProximidad) {
                this.inputProximidad.string = "";
            }
        }
        this.ultimaSubfase = subfase;

        const miId = NetworkManager.instance?.room?.sessionId;
        const miJugador = miId ? state.jugadores.get(miId) : undefined;

        const esProximidad =
            subfase === "PREGUNTA_PROXIMIDAD" || subfase === "RESULTADO_PROXIMIDAD";

        if (this.panelProximidad) this.panelProximidad.active = esProximidad;
        if (this.panelDefensa) this.panelDefensa.active = !esProximidad;

        if (esProximidad) {
            this.renderizarProximidad(state, miJugador);
        } else {
            this.renderizarDefensa(state, miJugador);
        }
    }

    // =========================================================================
    // PROXIMIDAD (NUMÉRICA)
    // =========================================================================

    private renderizarProximidad(
        state: IEstadoSalaCliente,
        miJugador?: IJugadorCliente
    ): void {
        const trivia = state.triviaCombate;
        const esResultado = state.subfaseCombate === "RESULTADO_PROXIMIDAD" || trivia.revelada;

        if (this.labelCategoriaProximidad) {
            this.labelCategoriaProximidad.string = this.formatearCategoria(trivia.categoria);
        }
        if (this.labelDificultadProximidad) {
            this.labelDificultadProximidad.string = this.formatearDificultad(trivia.dificultad);
        }
        if (this.labelTimerProximidad) {
            this.labelTimerProximidad.string = esResultado
                ? `Siguiente fase en ${state.tiempoRestanteSubfase}s`
                : `⏱ ${state.tiempoRestanteSubfase}s`;
            this.labelTimerProximidad.color =
                !esResultado && state.tiempoRestanteSubfase <= 5
                    ? COLOR_TEXTO_ROJO
                    : COLOR_TEXTO_BLANCO;
        }
        this.actualizarBarraTiempo(
            this.barraTiempoProximidad,
            state.tiempoRestanteSubfase,
            esResultado
                ? CONFIG_COMBATE_TRIVIA.PAUSA_RESULTADO_PROXIMIDAD_SEG
                : CONFIG_COMBATE_TRIVIA.TIEMPO_PROXIMIDAD_SEG
        );
        if (this.labelEnunciadoProximidad) {
            this.labelEnunciadoProximidad.string = trivia.enunciado || "";
        }
        if (this.labelUnidadProximidad) {
            const tieneUnidad = Boolean(trivia.unidad && trivia.unidad.trim().length > 0);
            this.labelUnidadProximidad.node.active = tieneUnidad;
            if (tieneUnidad) {
                this.labelUnidadProximidad.string = `Unidad: ${trivia.unidad}`;
            }
        }

        const puedoResponder =
            !esResultado && Boolean(miJugador && miJugador.hp > 0 && !miJugador.respondioTrivia);

        if (this.inputProximidad) {
            this.inputProximidad.enabled = puedoResponder;
        }
        if (this.btnEnviarProximidad) {
            this.btnEnviarProximidad.interactable = puedoResponder;
            this.btnEnviarProximidad.node.active = !esResultado;
        }

        if (this.labelEstadoJugadoresProximidad) {
            if (!esResultado) {
                const estados: string[] = [];
                state.jugadores.forEach((j: IJugadorCliente) => {
                    if (j.hp <= 0) {
                        estados.push(`${j.nombre}: 💀 Caído`);
                    } else if (j.respondioTrivia) {
                        estados.push(`${j.nombre}: ✓ Listo`);
                    } else {
                        estados.push(`${j.nombre}: ⏳ Pensando...`);
                    }
                });

                let encabezado = "";
                if (this.avisoErrorInput) {
                    encabezado = `⚠️ ${this.avisoErrorInput}\n`;
                } else if (miJugador && miJugador.hp <= 0) {
                    encabezado = "Estás caído (modo espectador)\n";
                } else if (miJugador?.respondioTrivia) {
                    encabezado = "✓ Respuesta enviada. Esperando a los demás...\n";
                }
                const textoEstados = this.formatearListaEstados(estados, estados.length > 3 ? 2 : 3);
                this.labelEstadoJugadoresProximidad.string = `${encabezado}${textoEstados}`;
            } else {
                this.labelEstadoJugadoresProximidad.string = "Resultados de aproximación:";
            }
        }

        if (this.panelResultadoProximidad) {
            this.panelResultadoProximidad.active = esResultado;
        }

        if (esResultado) {
            const sufijoUnidad = trivia.unidad ? ` ${trivia.unidad}` : "";
            if (this.labelRespuestaCorrectaProximidad) {
                this.labelRespuestaCorrectaProximidad.string = `Respuesta correcta: ${trivia.respuestaCorrectaNumero}${sufijoUnidad}`;
            }
            if (this.labelDetalleResultadosProximidad) {
                const lineas: string[] = [];
                state.jugadores.forEach((j: IJugadorCliente) => {
                    const res = trivia.resultadosProximidad?.get(j.sessionId);
                    if (!res) return;
                    const respTxt = res.respondio
                        ? `${res.respuestaNumero}${sufijoUnidad}`
                        : "Sin respuesta";
                    lineas.push(
                        `${j.nombre}: ${respTxt}  →  ${res.porcentaje}%  (${res.danioCalculado} daño)`
                    );
                });
                this.labelDetalleResultadosProximidad.string = lineas.join("\n");
            }
        }
    }

    public onClickEnviarProximidad(): void {
        const state = NetworkManager.instance?.room?.state as IEstadoSalaCliente | undefined;
        if (!state || state.faseActual !== "COMBAT" || state.subfaseCombate !== "PREGUNTA_PROXIMIDAD") {
            return;
        }

        const miId = NetworkManager.instance?.room?.sessionId;
        const miJugador = miId ? state.jugadores.get(miId) : undefined;
        if (!miJugador || miJugador.hp <= 0 || miJugador.respondioTrivia) return;

        const textoRaw = this.inputProximidad?.string ?? "";
        const textoLimpio = textoRaw.trim().replace(",", ".");
        const valor = Number(textoLimpio);

        if (textoLimpio.length === 0 || !Number.isFinite(valor)) {
            this.avisoErrorInput = "Ingresá un número válido.";
            this.renderizarProximidad(state, miJugador);
            return;
        }

        this.avisoErrorInput = "";
        if (this.btnEnviarProximidad) this.btnEnviarProximidad.interactable = false;
        if (this.inputProximidad) this.inputProximidad.enabled = false;

        NetworkManager.instance?.responderProximidad(valor);
    }

    // =========================================================================
    // OPCIÓN MÚLTIPLE (DEFENSA)
    // =========================================================================

    private renderizarDefensa(
        state: IEstadoSalaCliente,
        miJugador?: IJugadorCliente
    ): void {
        const trivia = state.triviaCombate;
        const esResultado = state.subfaseCombate === "RESULTADO_DEFENSA" || trivia.revelada;
        const opciones: IOpcionDefensaCliente[] = [];
        for (let i = 0; i < trivia.opciones.length && i < MAX_OPCIONES_DEFENSA_POOL; i++) {
            const op = trivia.opciones[i];
            if (op) opciones.push(op);
        }

        const miId = miJugador?.sessionId;
        const votoServidorLocal = miId ? trivia.votosDefensa?.get(miId) : undefined;

        if (!esResultado) {
            if (typeof votoServidorLocal === "number") {
                if (
                    votoServidorLocal >= 0 &&
                    votoServidorLocal < opciones.length &&
                    !opciones[votoServidorLocal].eliminada
                ) {
                    this.servidorConfirmoMiRespuesta = true;
                    if (!this.opcionLocalElegidaId) {
                        this.opcionLocalElegidaId = opciones[votoServidorLocal].id;
                    }
                } else if (votoServidorLocal < 0 && this.servidorConfirmoMiRespuesta) {
                    this.avisoOpcionEliminada = true;
                    this.opcionLocalElegidaId = "";
                    this.servidorConfirmoMiRespuesta = false;
                }
            } else if (miJugador?.respondioTrivia) {
                this.servidorConfirmoMiRespuesta = true;
            }
        }

        // Si la opción que el jugador local había elegido fue eliminada por Soborno/Corrupción/Oso en punto, limpiar selección
        if (!esResultado && this.opcionLocalElegidaId) {
            const elegidaState = opciones.find((o) => o.id === this.opcionLocalElegidaId);
            const fueEliminada = Boolean(elegidaState && elegidaState.eliminada);
            const servidorLimpioRespuesta =
                this.servidorConfirmoMiRespuesta && Boolean(miJugador && !miJugador.respondioTrivia);

            if (fueEliminada || servidorLimpioRespuesta) {
                this.avisoOpcionEliminada = true;
                this.opcionLocalElegidaId = "";
                this.servidorConfirmoMiRespuesta = false;
            }
        }

        if (this.labelCategoriaDefensa) {
            this.labelCategoriaDefensa.string = this.formatearCategoria(trivia.categoria);
        }
        if (this.labelDificultadDefensa) {
            this.labelDificultadDefensa.string = this.formatearDificultad(trivia.dificultad);
        }
        if (this.labelTimerDefensa) {
            this.labelTimerDefensa.string = esResultado
                ? `Siguiente turno en ${state.tiempoRestanteSubfase}s`
                : `⏱ ${state.tiempoRestanteSubfase}s`;
            this.labelTimerDefensa.color =
                !esResultado && state.tiempoRestanteSubfase <= 5
                    ? COLOR_TEXTO_ROJO
                    : COLOR_TEXTO_BLANCO;
        }
        this.actualizarBarraTiempo(
            this.barraTiempoDefensa,
            state.tiempoRestanteSubfase,
            esResultado
                ? CONFIG_COMBATE_TRIVIA.PAUSA_RESULTADO_DEFENSA_SEG
                : CONFIG_COMBATE_TRIVIA.TIEMPO_DEFENSA_SEG
        );
        if (this.labelEnunciadoDefensa) {
            this.labelEnunciadoDefensa.string = trivia.enunciado || "";
        }

        // Permite elegir o cambiar de opción libremente durante PREGUNTA_DEFENSA mientras el jugador esté vivo
        const puedoElegir = !esResultado && Boolean(miJugador && miJugador.hp > 0);

        const miResultado = miJugador ? trivia.resultadosDefensa?.get(miJugador.sessionId) : undefined;
        const idElegidoParaReveal = miResultado?.opcionElegidaId || this.opcionLocalElegidaId;

        const votantesPorIndiceOpcion: Map<number, PersonajeId[]> = new Map();
        if (trivia.votosDefensa) {
            state.jugadores.forEach((j: IJugadorCliente, sessionId: string) => {
                const idxVoto = trivia.votosDefensa.get(sessionId);
                if (
                    typeof idxVoto !== "number" ||
                    idxVoto < 0 ||
                    idxVoto >= opciones.length ||
                    opciones[idxVoto]?.eliminada
                ) {
                    return;
                }
                const lista = votantesPorIndiceOpcion.get(idxVoto) || [];
                lista.push(j.personajeId);
                votantesPorIndiceOpcion.set(idxVoto, lista);
            });
        }

        this.asegurarPoolBotonesDefensa(opciones.length);

        for (let i = 0; i < this.nodosOpcionesDefensa.length; i++) {
            const nodo = this.nodosOpcionesDefensa[i];
            if (i >= opciones.length) {
                this.actualizarIconosVotosEnBoton(nodo, []);
                nodo.active = false;
                continue;
            }

            const op = opciones[i];
            nodo.active = true;
            this.estilizarBotonOpcionDefensa(
                nodo,
                op,
                esResultado,
                puedoElegir,
                trivia.opcionCorrectaId,
                idElegidoParaReveal
            );
            this.actualizarIconosVotosEnBoton(nodo, votantesPorIndiceOpcion.get(i) || []);
        }

        this.contenedorOpcionesDefensa?.getComponent(Layout)?.updateLayout(true);

        if (this.labelEstadoDefensa) {
            if (esResultado) {
                const resumenes: string[] = [];
                state.jugadores.forEach((j: IJugadorCliente) => {
                    const res = trivia.resultadosDefensa?.get(j.sessionId);
                    if (!res) return;
                    resumenes.push(
                        res.acerto ? `${j.nombre}: ✓ Esquivó` : `${j.nombre}: ✗ Recibe ataque`
                    );
                });

                const encabezadoLocal = miResultado
                    ? miResultado.acerto
                        ? "✓ ¡Correcto! Esquivaste el ataque.\n"
                        : "✗ ¡Incorrecto! Recibís el ataque enemigo.\n"
                    : "";

                const textoResumenes = this.formatearListaEstados(
                    resumenes,
                    resumenes.length > 3 ? 2 : 3
                );
                this.labelEstadoDefensa.string = `${encabezadoLocal}${textoResumenes}`;
                this.labelEstadoDefensa.color = miResultado
                    ? miResultado.acerto
                        ? COLOR_TEXTO_VERDE
                        : COLOR_TEXTO_ROJO
                    : COLOR_TEXTO_BLANCO;
            } else if (this.avisoOpcionEliminada) {
                this.labelEstadoDefensa.string =
                    "⚠️ ¡Tu opción fue eliminada! Podés volver a elegir otra opción.";
                this.labelEstadoDefensa.color = COLOR_TEXTO_AMARILLO;
            } else if (miJugador && miJugador.hp <= 0) {
                this.labelEstadoDefensa.string = "Estás caído (modo espectador)";
                this.labelEstadoDefensa.color = COLOR_TEXTO_ROJO;
            } else if (miJugador?.respondioTrivia || this.opcionLocalElegidaId) {
                const estados: string[] = [];
                state.jugadores.forEach((j: IJugadorCliente) => {
                    if (j.hp <= 0) return;
                    estados.push(`${j.nombre}: ${j.respondioTrivia ? "✓" : "⏳"}`);
                });
                const textoEstados = this.formatearListaEstados(estados, estados.length > 3 ? 3 : 4);
                this.labelEstadoDefensa.string = `✓ Respuesta marcada (podés cambiar de opción).\n${textoEstados}`;
                this.labelEstadoDefensa.color = COLOR_TEXTO_VERDE;
            } else {
                this.labelEstadoDefensa.string =
                    "Elegí la respuesta correcta para esquivar (podés usar Soborno o Corrupción).";
                this.labelEstadoDefensa.color = COLOR_TEXTO_BLANCO;
            }
        }
    }

    private asegurarPoolBotonesDefensa(cantidadNecesaria: number): void {
        if (!this.contenedorOpcionesDefensa || !this.templateBotonOpcion) return;
        const limite = Math.min(MAX_OPCIONES_DEFENSA_POOL, cantidadNecesaria);

        while (this.nodosOpcionesDefensa.length < limite) {
            const idx = this.nodosOpcionesDefensa.length;
            const nodo = instantiate(this.templateBotonOpcion);
            this.contenedorOpcionesDefensa.addChild(nodo);
            nodo.on(Button.EventType.CLICK, () => this.onClickOpcionDefensa(idx));
            this.nodosOpcionesDefensa.push(nodo);
        }
    }

    private onClickOpcionDefensa(indiceOpcion: number): void {
        const state = NetworkManager.instance?.room?.state as IEstadoSalaCliente | undefined;
        if (!state || state.faseActual !== "COMBAT" || state.subfaseCombate !== "PREGUNTA_DEFENSA") {
            return;
        }
        if (state.triviaCombate?.revelada) return;

        const miId = NetworkManager.instance?.room?.sessionId;
        const miJugador = miId ? state.jugadores.get(miId) : undefined;
        if (!miJugador || miJugador.hp <= 0) return;

        const op = state.triviaCombate.opciones[indiceOpcion];
        if (!op || op.eliminada) return;
        if (this.opcionLocalElegidaId === op.id) return;

        this.opcionLocalElegidaId = op.id;
        this.avisoOpcionEliminada = false;
        NetworkManager.instance?.responderDefensa(indiceOpcion);

        this.renderizarDefensa(state, miJugador);
    }

    private estilizarBotonOpcionDefensa(
        nodo: Node,
        op: IOpcionDefensaCliente,
        esResultado: boolean,
        puedoElegir: boolean,
        opcionCorrectaId: string,
        opcionLocalElegidaId: string
    ): void {
        const btn = nodo.getComponent(Button);
        const sprite = nodo.getComponent(Sprite);
        const lbl = this.obtenerLabelTextoOpcion(nodo);
        const uiOpacity = nodo.getComponent(UIOpacity) || nodo.addComponent(UIOpacity);

        let colorFondo = COLOR_FONDO_NORMAL;
        let colorTexto = COLOR_TEXTO_BLANCO;
        let opacidad = 255;
        let prefijo = "";
        let interactuable = false;

        if (esResultado) {
            const esCorrecta = opcionCorrectaId !== "" && op.id === opcionCorrectaId;
            const esIncorrectaElegida =
                !esCorrecta && opcionLocalElegidaId !== "" && op.id === opcionLocalElegidaId;

            if (esCorrecta) {
                colorFondo = COLOR_FONDO_CORRECTA;
                colorTexto = COLOR_TEXTO_BLANCO;
                prefijo = "✓ ";
                opacidad = 255;
            } else if (esIncorrectaElegida) {
                colorFondo = COLOR_FONDO_INCORRECTA;
                colorTexto = COLOR_TEXTO_BLANCO;
                prefijo = "✗ ";
                opacidad = 255;
            } else if (op.eliminada) {
                colorFondo = COLOR_FONDO_ELIMINADA;
                colorTexto = COLOR_TEXTO_ELIMINADA;
                prefijo = "✖ ";
                opacidad = 105;
            } else {
                colorFondo = COLOR_FONDO_NEUTRO_REVEAL;
                colorTexto = COLOR_TEXTO_BLANCO;
                opacidad = 135;
            }
            interactuable = false;
        } else if (op.eliminada) {
            colorFondo = COLOR_FONDO_ELIMINADA;
            colorTexto = COLOR_TEXTO_ELIMINADA;
            prefijo = "✖ ";
            opacidad = 110;
            interactuable = false;
        } else if (opcionLocalElegidaId !== "" && op.id === opcionLocalElegidaId) {
            colorFondo = COLOR_FONDO_SELECCIONADA;
            colorTexto = COLOR_TEXTO_AMARILLO;
            prefijo = "▶ ";
            opacidad = 255;
            interactuable = false;
        } else {
            colorFondo = COLOR_FONDO_NORMAL;
            colorTexto = COLOR_TEXTO_BLANCO;
            opacidad = puedoElegir ? 255 : 175;
            interactuable = puedoElegir;
        }

        if (lbl) {
            lbl.string = `${prefijo}${op.texto}`;
            lbl.color = colorTexto;
        }

        if (sprite) {
            sprite.color = colorFondo;
        }

        if (btn) {
            // Sincronizar también colores de Transition.COLOR para que disabledColor no tape verde/rojo/eliminada
            btn.normalColor = colorFondo;
            btn.disabledColor = colorFondo;
            btn.hoverColor = interactuable
                ? new Color(
                      Math.min(255, colorFondo.r + 22),
                      Math.min(255, colorFondo.g + 22),
                      Math.min(255, colorFondo.b + 22),
                      255
                  )
                : colorFondo;
            btn.pressedColor = colorFondo;
            btn.interactable = interactuable;
        }

        uiOpacity.opacity = opacidad;
    }

    private actualizarBarraTiempo(
        barra: ProgressBar | null,
        restanteSeg: number,
        duracionTotalSeg: number
    ): void {
        if (!barra) return;
        const total = Math.max(1, duracionTotalSeg);
        barra.progress = Math.max(0, Math.min(1, restanteSeg / total));
    }

    private obtenerLabelTextoOpcion(nodoBoton: Node): Label | null {
        const lblRaiz = nodoBoton.getComponent(Label);
        if (lblRaiz) return lblRaiz;

        const nodoLabel = nodoBoton.getChildByName("Label");
        const lblDirecto = nodoLabel?.getComponent(Label);
        if (lblDirecto) return lblDirecto;

        const contenedorVotos = nodoBoton.getChildByName(NOMBRE_NODO_CONTENEDOR_VOTOS);
        for (const hijo of nodoBoton.children) {
            if (hijo === contenedorVotos) continue;
            const lbl = hijo.getComponent(Label) || hijo.getComponentInChildren(Label);
            if (lbl) return lbl;
        }
        return null;
    }

    private limpiarTodosLosContenedoresVotos(): void {
        this.firmaVotosPorBoton.clear();
        for (const nodoBoton of this.nodosOpcionesDefensa) {
            if (!nodoBoton || !nodoBoton.isValid) continue;
            this.actualizarIconosVotosEnBoton(nodoBoton, []);
        }
    }

    private actualizarIconosVotosEnBoton(
        nodoBoton: Node,
        personajesVotantes: PersonajeId[]
    ): void {
        const contenedorVotos = nodoBoton.getChildByName(NOMBRE_NODO_CONTENEDOR_VOTOS);
        if (!contenedorVotos) return;

        const firma = personajesVotantes.join(",");
        if (this.firmaVotosPorBoton.get(nodoBoton) === firma) {
            return;
        }
        this.firmaVotosPorBoton.set(nodoBoton, firma);

        let pool = this.poolIconosVotoPorBoton.get(nodoBoton) || [];
        pool = pool.filter((n) => Boolean(n && n.isValid));
        this.poolIconosVotoPorBoton.set(nodoBoton, pool);

        while (pool.length < personajesVotantes.length) {
            const nodoIcono = this.crearNodoIconoVoto(pool.length);
            contenedorVotos.addChild(nodoIcono);
            pool.push(nodoIcono);
        }

        for (let i = 0; i < pool.length; i++) {
            const nodoIcono = pool[i];
            if (i >= personajesVotantes.length) {
                nodoIcono.active = false;
                continue;
            }

            nodoIcono.active = true;
            const personajeId = personajesVotantes[i];
            const spriteComp = this.obtenerSpriteIconoVoto(nodoIcono);
            if (spriteComp) {
                void this.aplicarSpritePersonajeVoto(nodoIcono, spriteComp, personajeId);
            }
        }

        // Refresca el Layout configurado en el editor sin modificar ninguna propiedad de ContenedorVotos
        contenedorVotos.getComponent(Layout)?.updateLayout(true);
    }

    private crearNodoIconoVoto(indice: number): Node {
        if (this.prefabIconoVoto) {
            const nodoPrefab = instantiate(this.prefabIconoVoto);
            nodoPrefab.name = `IconoVoto_${indice}`;
            return nodoPrefab;
        }

        // Fallback defensivo solo si no se asignó prefabIconoVoto en el Inspector
        const nodo = new Node(`IconoVoto_${indice}`);
        const uiTrans = nodo.addComponent(UITransform);
        const tam = Math.max(8, this.tamanoIconoVoto || 32);
        uiTrans.setContentSize(tam, tam);
        const sprite = nodo.addComponent(Sprite);
        sprite.sizeMode = Sprite.SizeMode.CUSTOM;
        return nodo;
    }

    private obtenerSpriteIconoVoto(nodoIcono: Node): Sprite | null {
        const hijoIcono =
            nodoIcono.getChildByName("Icono") || nodoIcono.getChildByName("SpriteIcono");
        if (hijoIcono) {
            const spHijo = hijoIcono.getComponent(Sprite);
            if (spHijo) return spHijo;
        }
        return nodoIcono.getComponent(Sprite) || nodoIcono.getComponentInChildren(Sprite);
    }

    private async aplicarSpritePersonajeVoto(
        nodoIcono: Node,
        spriteComp: Sprite,
        personajeId: PersonajeId
    ): Promise<void> {
        const clave = String(personajeId);
        this.claveSpriteDeseadaPorIcono.set(nodoIcono, clave);
        if (this.claveSpriteCargadaPorIcono.get(nodoIcono) === clave && spriteComp.spriteFrame) {
            return;
        }

        const infoPj = PERSONAJES_INFO[personajeId];
        const nombreBase = personajeId.toLowerCase();
        const nombreIcono = infoPj?.icono || `icono_${nombreBase}`;

        let frame = await SpriteManager.obtenerSprite("iconos", nombreIcono, nombreBase);
        if (!frame) {
            frame = await SpriteManager.obtenerSprite("entidades", nombreBase);
        }

        if (
            frame &&
            nodoIcono.isValid &&
            spriteComp.isValid &&
            this.claveSpriteDeseadaPorIcono.get(nodoIcono) === clave
        ) {
            spriteComp.spriteFrame = frame;
            this.claveSpriteCargadaPorIcono.set(nodoIcono, clave);
        }
    }

    private formatearListaEstados(items: string[], porLinea: number): string {
        if (items.length <= porLinea) return items.join("   |   ");
        const lineas: string[] = [];
        for (let i = 0; i < items.length; i += porLinea) {
            lineas.push(items.slice(i, i + porLinea).join("   |   "));
        }
        return lineas.join("\n");
    }

    private formatearCategoria(categoria: "" | CategoriaTrivia): string {
        if (!categoria) return "";
        return NOMBRES_CATEGORIA_TRIVIA[categoria] || categoria;
    }

    private formatearDificultad(dificultad: "" | DificultadTrivia): string {
        if (!dificultad) return "";
        return NOMBRES_DIFICULTAD_TRIVIA[dificultad] || dificultad;
    }
}
