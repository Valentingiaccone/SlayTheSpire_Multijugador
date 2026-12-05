import { _decorator, Component, Label, EventTouch, Vec3, Node, Sprite, Color, UIOpacity } from "cc";
import { ICartaData } from "../../compartido/Cartas";
import {
    CATALOGO_ENCANTAMIENTOS,
    EncantamientoId
} from "../../compartido/CondicionesYEfectos";
import {
    CalculadoraCombate,
    IContextoCalculoCarta,
    IMapaEstadosLectura
} from "../../compartido/CalculadoraCombate";
import { SpriteManager } from "../utils/SpriteManager";

const { ccclass, property } = _decorator;

@ccclass("CardView")
export class CardView extends Component {
    @property(Label) labelCosto: Label = null!;
    @property(Label) labelNombre: Label = null!;
    @property(Label) labelDescripcion: Label = null!;
    @property(Label) labelTipo: Label = null!;
    @property(Sprite) imagen: Sprite = null!;
    @property(Node) nodoEncantado: Node = null!;

    private indiceMano: number = -1;
    private cartaData: ICartaData | null = null;
    private ultimoSpriteEncantamiento: string = "";
    private posOriginal: Vec3 = new Vec3();
    private arrastrando: boolean = false;
    private desplazamientoTotalTouch: number = 0;
    private arrastreHabilitado: boolean = true;
    private ocultoPorVfx: boolean = false;
    private opacidadBase: number = 255;
    private uiOpacity: UIOpacity | null = null;

    private estadosLanzadorActual: IMapaEstadosLectura | undefined = undefined;
    private estadosEnemigoUnicoActual: IMapaEstadosLectura | undefined = undefined;
    private contextoExtraActual: IContextoCalculoCarta | undefined = undefined;
    private ultimoObjetivoHoverId: string | undefined = undefined;

    private onSolicitarJugar:
        | ((indiceMano: number, objetivoId?: string, posOrigenMundo?: Vec3) => void)
        | null = null;
    private buscarObjetivoEnPunto:
        | ((tipo: "ENEMIGO" | "ALIADO" | "OBJETIVO_ALIADO", touchPosWorld: Vec3) => string | undefined)
        | null = null;
    private obtenerEstadosObjetivo:
        | ((objetivoId: string) => IMapaEstadosLectura | undefined)
        | null = null;
    private onEstadoArrastreObjetivo:
        | ((tipoObjetivo: "ALIADO" | "OBJETIVO_ALIADO" | null, indiceMano: number) => void)
        | null = null;
    private onClickSeleccionarObjetivo:
        | ((indiceMano: number, posOrigenMundo: Vec3) => void)
        | null = null;

    public get estaArrastrando(): boolean {
        return this.arrastrando;
    }

    onLoad() {
        this.uiOpacity = this.node.getComponent(UIOpacity) || this.node.addComponent(UIOpacity);
        this.node.on(Node.EventType.TOUCH_START, this.onTouchStart, this);
        this.node.on(Node.EventType.TOUCH_MOVE, this.onTouchMove, this);
        this.node.on(Node.EventType.TOUCH_END, this.onTouchEnd, this);
        this.node.on(Node.EventType.TOUCH_CANCEL, this.onTouchEnd, this);
    }

    onDisable() {
        if (this.arrastrando) {
            this.onEstadoArrastreObjetivo?.(null, this.indiceMano);
        }
        this.arrastrando = false;
        this.ultimoObjetivoHoverId = undefined;
    }

    /**
     * Oculta visualmente la carta y bloquea el arrastre mientras su clon VFX vuela desde Robo,
     * manteniendo el nodo activo para que el Layout de ContenedorMano reserve su posición exacta.
     */
    public setOcultoPorVfx(oculto: boolean): void {
        this.ocultoPorVfx = oculto;
        this.aplicarOpacidadActual();

        if (oculto) {
            this.arrastrando = false;
            this.ultimoObjetivoHoverId = undefined;
        }
    }

    private aplicarOpacidadActual(): void {
        if (!this.uiOpacity) {
            this.uiOpacity = this.node.getComponent(UIOpacity) || this.node.addComponent(UIOpacity);
        }
        this.uiOpacity.opacity = this.ocultoPorVfx ? 0 : this.opacidadBase;
    }

    public configurar(
        indice: number,
        data: ICartaData,
        puedePagarse: boolean,
        onJugar: (indiceMano: number, objetivoId?: string, posOrigenMundo?: Vec3) => void,
        buscarObjetivo: (
            tipo: "ENEMIGO" | "ALIADO" | "OBJETIVO_ALIADO",
            pos: Vec3
        ) => string | undefined,
        estadosLanzador?: IMapaEstadosLectura,
        obtenerEstadosObjetivo?: (objetivoId: string) => IMapaEstadosLectura | undefined,
        permitirArrastre: boolean = true,
        contextoExtra?: IContextoCalculoCarta,
        encantamiento?: EncantamientoId,
        gratisEsteTurno: boolean = false,
        gratisHastaJugar: boolean = false,
        estadosEnemigoUnico?: IMapaEstadosLectura,
        resaltarEspecial: boolean = false,
        atenuarSiNoJugable: boolean = true,
        onEstadoArrastreObjetivo?: (
            tipoObjetivo: "ALIADO" | "OBJETIVO_ALIADO" | null,
            indiceMano: number
        ) => void,
        onClickSeleccionarObjetivo?: (indiceMano: number, posOrigenMundo: Vec3) => void
    ) {
        this.indiceMano = indice;
        this.onSolicitarJugar = onJugar;
        this.buscarObjetivoEnPunto = buscarObjetivo;
        this.estadosLanzadorActual = estadosLanzador;
        this.estadosEnemigoUnicoActual = estadosEnemigoUnico;
        this.contextoExtraActual = contextoExtra;
        this.obtenerEstadosObjetivo = obtenerEstadosObjetivo || null;
        this.onEstadoArrastreObjetivo = onEstadoArrastreObjetivo || null;
        this.onClickSeleccionarObjetivo = onClickSeleccionarObjetivo || null;
        this.arrastreHabilitado = permitirArrastre && !data.injugable;

        if (this.arrastrando && this.cartaData?.id === data.id) {
            this.refrescarTextoDinamico(this.estadosEnemigoUnicoActual);
            return;
        }

        const cambioDeSprite = this.cartaData?.sprite !== data.sprite;
        this.cartaData = data;

        const costoMostrado = CalculadoraCombate.calcularCostoCarta(
            data.costo,
            data.reduccionCostoPorHpPerdido,
            contextoExtra?.hpPerdidoCombate || 0,
            encantamiento,
            gratisEsteTurno,
            data.reduccionCostoPorDescarteTurno,
            contextoExtra?.cartasDescartadasTurno || 0,
            gratisHastaJugar,
            Boolean(data.esCostoX),
            contextoExtra?.reduccionCostoCombate || 0
        );

        if (this.labelCosto) {
            this.labelCosto.string = data.injugable
                ? "-"
                : data.esCostoX
                ? "X"
                : `${costoMostrado}`;
            this.labelCosto.color =
                !data.esCostoX && costoMostrado < data.costo
                    ? new Color(130, 255, 140)
                    : new Color(255, 255, 255);
        }

        if (this.labelNombre) {
            this.labelNombre.string = data.nombre;
            if (resaltarEspecial) {
                this.labelNombre.color = new Color(255, 230, 95);
            } else if (data.tipo === "MALDICION") {
                this.labelNombre.color = new Color(215, 120, 255);
            } else if (data.esMejorada) {
                this.labelNombre.color = new Color(130, 255, 140);
            } else {
                this.labelNombre.color = new Color(255, 255, 255);
            }
        }

        if (this.labelTipo) this.labelTipo.string = data.tipo;

        this.actualizarVisualEncantamiento(encantamiento);
        this.refrescarTextoDinamico(this.estadosEnemigoUnicoActual);

        const jugableVisual = puedePagarse && !data.injugable;
        const escala = resaltarEspecial ? 1.07 : jugableVisual ? 1 : 0.9;
        this.node.setScale(escala, escala, 1);

        this.opacidadBase = !atenuarSiNoJugable || jugableVisual ? 255 : 125;
        this.aplicarOpacidadActual();

        if (cambioDeSprite) {
            void SpriteManager.aplicarSprite(this.imagen, "cartas", data.sprite, "carta_vacia");
        }
    }

    public configurarModoEstatico(
        data: ICartaData,
        escala: number = 1,
        encantamiento?: EncantamientoId,
        reduccionDanioCombate: number = 0
    ) {
        this.arrastrando = false;
        this.ultimoObjetivoHoverId = undefined;
        this.setOcultoPorVfx(false);
        this.configurar(
            -1,
            data,
            true,
            () => {},
            () => undefined,
            undefined,
            undefined,
            false,
            reduccionDanioCombate > 0 ? { reduccionDanioCombate } : undefined,
            encantamiento,
            false,
            false,
            undefined,
            false,
            false
        );
        this.node.setScale(escala, escala, 1);
    }

    private actualizarVisualEncantamiento(encantamiento?: EncantamientoId) {
        if (!this.nodoEncantado) return;

        const infoEnc = encantamiento ? CATALOGO_ENCANTAMIENTOS[encantamiento] : undefined;
        if (!infoEnc) {
            this.nodoEncantado.active = false;
            return;
        }

        this.nodoEncantado.active = true;
        if (this.ultimoSpriteEncantamiento !== infoEnc.sprite) {
            this.ultimoSpriteEncantamiento = infoEnc.sprite;
            const spEnc =
                this.nodoEncantado.getComponent(Sprite) ||
                this.nodoEncantado.getComponentInChildren(Sprite);
            if (spEnc) {
                void SpriteManager.aplicarSprite(
                    spEnc,
                    "encantamientos",
                    infoEnc.sprite,
                    "generico"
                );
            }
        }
    }

    private refrescarTextoDinamico(estadosObjetivo?: IMapaEstadosLectura) {
        if (!this.cartaData || !this.labelDescripcion) return;

        const contextoConDaga: IContextoCalculoCarta | undefined = this.cartaData.esDaga
            ? { ...(this.contextoExtraActual || {}), esCartaDaga: true }
            : this.contextoExtraActual;

        const resultado = CalculadoraCombate.formatearDescripcionCarta(
            this.cartaData.descripcion,
            this.cartaData.efectos,
            this.estadosLanzadorActual,
            estadosObjetivo,
            contextoConDaga
        );

        this.labelDescripcion.string = resultado.texto;

        if (resultado.estadoDanio === "AUMENTADO" || resultado.estadoBloqueo === "AUMENTADO") {
            this.labelDescripcion.color = new Color(135, 255, 145);
        } else if (resultado.estadoDanio === "REDUCIDO" || resultado.estadoBloqueo === "REDUCIDO") {
            this.labelDescripcion.color = new Color(255, 130, 130);
        } else {
            this.labelDescripcion.color = new Color(255, 255, 255);
        }
    }

    private onTouchStart() {
        if (!this.arrastreHabilitado || this.ocultoPorVfx) return;
        this.arrastrando = true;
        this.desplazamientoTotalTouch = 0;
        this.ultimoObjetivoHoverId = undefined;
        this.posOriginal.set(this.node.position);

        if (
            this.cartaData?.objetivoSeleccion === "ALIADO" ||
            this.cartaData?.objetivoSeleccion === "OBJETIVO_ALIADO"
        ) {
            this.onEstadoArrastreObjetivo?.(this.cartaData.objetivoSeleccion, this.indiceMano);
        }
    }

    private onTouchMove(event: EventTouch) {
        if (!this.arrastrando || !this.cartaData) return;
        const delta = event.getUIDelta();
        this.desplazamientoTotalTouch += Math.hypot(delta.x, delta.y);
        this.node.setPosition(this.node.position.x + delta.x, this.node.position.y + delta.y, 0);
    }

    private onTouchEnd(event: EventTouch) {
        if (!this.arrastrando || !this.cartaData) return;
        this.arrastrando = false;
        this.ultimoObjetivoHoverId = undefined;
        this.refrescarTextoDinamico(this.estadosEnemigoUnicoActual);

        const posSoltadoMundo = this.node.worldPosition.clone();
        const desplazamientoY = this.node.position.y - this.posOriginal.y;
        this.node.setPosition(this.posOriginal);

        const esObjetivoAliado =
            this.cartaData.objetivoSeleccion === "ALIADO" ||
            this.cartaData.objetivoSeleccion === "OBJETIVO_ALIADO";

        if (esObjetivoAliado) {
            this.onEstadoArrastreObjetivo?.(null, this.indiceMano);

            // Click corto sobre la carta: activa/desactiva modo selección de aliado por click
            if (this.desplazamientoTotalTouch < 25 && desplazamientoY < 90) {
                this.onClickSeleccionarObjetivo?.(this.indiceMano, posSoltadoMundo);
                return;
            }
        }

        if (desplazamientoY < 90) return;

        if (
            this.cartaData.objetivoSeleccion === "ALIADO" ||
            this.cartaData.objetivoSeleccion === "OBJETIVO_ALIADO"
        ) {
            const uiPos = event.getUILocation();
            const objetivoId = this.buscarObjetivoEnPunto?.(
                this.cartaData.objetivoSeleccion,
                new Vec3(uiPos.x, uiPos.y, 0)
            );
            if (objetivoId) {
                this.onSolicitarJugar?.(this.indiceMano, objetivoId, posSoltadoMundo);
            }
        } else {
            // Sin objetivo o ENEMIGO único: arrastrar hacia arriba juega directamente sin tener que apuntar
            this.onSolicitarJugar?.(this.indiceMano, undefined, posSoltadoMundo);
        }
    }
}