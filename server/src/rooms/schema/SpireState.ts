import { Schema, type, MapSchema, ArraySchema } from "@colyseus/schema";
import {
    CONFIG_COMBATE_TRIVIA,
    FaseSala,
    PersonajeId,
    PERSONAJES_INFO,
    ECONOMIA_CONFIG,
    SubfaseCombate,
    TipoAccionReliquiaPendiente,
    TipoSeleccionManoPendiente
} from "../../../../assets/cliente/compartido/GameTypes";
import { DescriptorEfecto } from "../../../../assets/cliente/compartido/CondicionesYEfectos";
import { EstadoNodoMapa, TipoNodoMapa } from "../../../../assets/cliente/compartido/Mapa";
import {
    AmbientacionId,
    IEfectoIntencionResuelto,
    TipoIntencion
} from "../../../../assets/cliente/compartido/Enemigos";
import {
    CategoriaTrivia,
    DificultadTrivia,
    TipoPreguntaTrivia
} from "../../../../assets/cliente/compartido/TriviaTypes";

export class OpcionDefensaState extends Schema {
    @type("string") id: string = "";
    @type("string") texto: string = "";
    @type("boolean") eliminada: boolean = false;
}

export class ResultadoProximidadJugadorState extends Schema {
    @type("string") sessionId: string = "";
    @type("boolean") respondio: boolean = false;
    @type("number") respuestaNumero: number = 0;
    @type("number") porcentaje: number = 0;
    @type("number") danioCalculado: number = 0;
}

export class ResultadoDefensaJugadorState extends Schema {
    @type("string") sessionId: string = "";
    @type("boolean") respondio: boolean = false;
    @type("string") opcionElegidaId: string = "";
    @type("boolean") acerto: boolean = false;
}

export class TriviaCombateState extends Schema {
    @type("string") preguntaId: string = "";
    @type("string") tipo: "" | TipoPreguntaTrivia = "";
    @type("string") categoria: "" | CategoriaTrivia = "";
    @type("string") dificultad: "" | DificultadTrivia = "";
    @type("string") enunciado: string = "";
    @type("string") unidad: string = "";
    @type([OpcionDefensaState]) opciones = new ArraySchema<OpcionDefensaState>();

    @type("boolean") revelada: boolean = false;
    @type("string") respuestaCorrectaTexto: string = "";
    @type("number") respuestaCorrectaNumero: number = 0;
    @type("number") margenTolerancia: number = 0;
    @type("string") opcionCorrectaId: string = "";

    @type({ map: ResultadoProximidadJugadorState })
    resultadosProximidad = new MapSchema<ResultadoProximidadJugadorState>();

    @type({ map: ResultadoDefensaJugadorState })
    resultadosDefensa = new MapSchema<ResultadoDefensaJugadorState>();

    /** Mapa sincronizado en tiempo real durante PREGUNTA_DEFENSA y RESULTADO_DEFENSA: sessionId -> indiceOpcion (-1 si no votó) */
    @type({ map: "number" })
    votosDefensa = new MapSchema<number>();

    /** Solo en memoria del servidor (sin @type): nunca se serializa ni envía al cliente antes de revelar */
    opcionCorrectaInterna: string = "";

    public limpiar(): void {
        this.preguntaId = "";
        this.tipo = "";
        this.categoria = "";
        this.dificultad = "";
        this.enunciado = "";
        this.unidad = "";
        this.opciones.clear();
        this.revelada = false;
        this.respuestaCorrectaTexto = "";
        this.respuestaCorrectaNumero = 0;
        this.margenTolerancia = 0;
        this.opcionCorrectaId = "";
        this.resultadosProximidad.clear();
        this.resultadosDefensa.clear();
        this.votosDefensa.clear();
        this.opcionCorrectaInterna = "";
    }
}

export class MapNodeState extends Schema {
    @type("string") id: string = "";
    @type("number") piso: number = 1;
    @type("number") columna: number = 0;
    @type("string") tipo: TipoNodoMapa = "COMBATE";
    @type("string") estado: EstadoNodoMapa = "BLOQUEADO";
    @type(["string"]) siguientesIds = new ArraySchema<string>();

    tipoRealOculto?: TipoNodoMapa;
}

export class EnemyState extends Schema {
    @type("string") uid: string = "";
    @type("string") enemigoId: string = "";
    @type("string") nombre: string = "";
    @type("number") hp: number = 0;
    @type("number") hpMax: number = 0;
    @type("number") bloqueo: number = 0;
    @type("number") intencionValor: number = 0;
    @type("number") intencionGolpes: number = 1;
    @type("string") intencionInvocarId: string = "";
    @type("string") intencionTipo: TipoIntencion = "ATACAR";
    @type({ map: "number" }) estados = new MapSchema<number>();

    indicePatron: number = 0;
    intencionBloqueo: number = 0;
    intencionEfectos: IEfectoIntencionResuelto[] = [];
}

export interface ISeleccionManoPendienteInterna {
    tipo: TipoSeleccionManoPendiente;
    cantidad: number;
    titulo: string;
    efectosAlCompletar: DescriptorEfecto[];
    paramNumero?: number;
}

export class PlayerState extends Schema {
    @type("string") sessionId: string = "";
    @type("string") nombre: string = "";
    @type("string") personajeId: PersonajeId = "SHELLY";
    @type("boolean") listo: boolean = false;

    @type("number") hp: number = 80;
    @type("number") hpMax: number = 80;
    @type("number") danioBase: number = 20;
    @type("number") bloqueo: number = 0;
    @type("number") energia: number = CONFIG_COMBATE_TRIVIA.ENERGIA_INICIAL_COMBATE;
    @type("number") energiaMax: number = CONFIG_COMBATE_TRIVIA.ENERGIA_MAXIMA;
    @type("number") oro: number = ECONOMIA_CONFIG.ORO_INICIAL;
    @type("number") hpPerdidoCombate: number = 0;
    @type("number") ataquesJugadosTurno: number = 0;
    @type("number") cartasDescartadasTurno: number = 0;

    @type("boolean") turnoTerminado: boolean = false;
    @type("boolean") respondioTrivia: boolean = false;
    @type("string") nodoVotadoId: string = "";
    @type("string") reliquiaCofreVotadaId: string = "";

    @type("boolean") recompensaElegida: boolean = false;
    @type(["string"]) opcionesRecompensa = new ArraySchema<string>();
    @type("string") reliquiaRecompensa: string = "";
    @type("number") oroRecompensa: number = 0;

    @type("boolean") fogataCompletada: boolean = false;
    @type("boolean") tiendaCompletada: boolean = false;
    @type("boolean") tiendaEliminacionUsada: boolean = false;
    @type(["string"]) tiendaCartas = new ArraySchema<string>();
    @type(["string"]) tiendaReliquias = new ArraySchema<string>();

    @type("boolean") eventoCompletado: boolean = false;
    @type("number") eventoVotoOpcion: number = -1;
    @type(["string"]) eventoOpcionCartas = new ArraySchema<string>();
    @type(["string"]) eventoOpcionReliquias = new ArraySchema<string>();
    @type(["string"]) eventoOpcionMaldiciones = new ArraySchema<string>();

    @type(["string"]) mano = new ArraySchema<string>();
    @type(["string"]) mazoMaestro = new ArraySchema<string>();
    @type(["string"]) pilaRobo = new ArraySchema<string>();
    @type(["string"]) descarte = new ArraySchema<string>();
    @type(["string"]) agotadas = new ArraySchema<string>();
    @type(["string"]) reliquias = new ArraySchema<string>();
    @type({ map: "number" }) estados = new MapSchema<number>();

    @type({ map: "number" }) contadoresReliquias = new MapSchema<number>();
    @type("string") accionReliquiaPendienteTipo: TipoAccionReliquiaPendiente = "";
    @type("string") accionReliquiaPendienteParam: string = "";
    @type("number") accionReliquiaPendienteRestantes: number = 0;

    @type("string") seleccionManoPendienteTipo: TipoSeleccionManoPendiente = "";
    @type("number") seleccionManoPendienteCantidad: number = 0;
    @type("string") seleccionManoPendienteTitulo: string = "";

    @type("number") cantPilaRobo: number = 0;
    @type("number") cantDescarte: number = 0;
    @type("number") cantAgotadas: number = 0;

    pilaRoboInterna: string[] = [];
    descarteInterno: string[] = [];
    agotadasInterno: string[] = [];
    cartasJugadasTurno: number = 0;
    cartasJugadasCombate: number = 0;
    descartoEnTurno: boolean = false;
    respuestaProximidadInterna: number | null = null;
    respuestaDefensaInterna: string = "";

    colaAccionesReliquiaPendientes: {
        tipo: TipoAccionReliquiaPendiente;
        param: string;
        restantes: number;
    }[] = [];

    seleccionManoPendienteEfectosAlCompletar: DescriptorEfecto[] = [];
    seleccionManoPendienteParamNumero: number = 0;
    colaSeleccionesManoPendientes: ISeleccionManoPendienteInterna[] = [];
    pesadillasPendientes: { cartaId: string; cantidad: number }[] = [];

    public aplicarDatosPersonaje(personajeId: PersonajeId) {
        const info = PERSONAJES_INFO[personajeId];
        if (!info) return;
        this.personajeId = personajeId;
        this.hpMax = info.hpMax;
        this.hp = info.hpMax;
        this.danioBase = info.danioBase;
        this.energiaMax = info.energiaMax;
        this.energia = CONFIG_COMBATE_TRIVIA.ENERGIA_INICIAL_COMBATE;
        this.oro = info.oroInicial ?? ECONOMIA_CONFIG.ORO_INICIAL;
        this.bloqueo = 0;
    }
}

export class SpireState extends Schema {
    @type("string") faseActual: FaseSala = "LOBBY";
    @type("string") subfaseCombate: SubfaseCombate = "FASE_CARTAS";
    @type("number") tiempoRestanteSubfase: number = 0;
    @type(TriviaCombateState) triviaCombate = new TriviaCombateState();
    @type("number") mapaActual: number = 1;
    @type("string") ambientacionActual: AmbientacionId = "BRAWL_STARS";
    @type("number") pisoActual: number = 1;
    @type("number") turnoNumero: number = 1;
    @type("string") nodoActualId: string = "";

    @type("string") nodoGanadorMapaId: string = "";
    @type("number") tiempoCuentaRegresivaMapa: number = 0;
    @type("boolean") hayEmpateMapa: boolean = false;

    @type("boolean") esCombateElite: boolean = false;
    @type("boolean") esCombateJefe: boolean = false;

    @type("boolean") cofreAbierto: boolean = false;
    @type("boolean") hayConflictoCofre: boolean = false;
    @type("number") tiempoCuentaRegresivaCofre: number = 0;
    @type(["string"]) reliquiasCofre = new ArraySchema<string>();

    @type("string") eventoActualId: string = "";
    @type("boolean") hayEmpateEvento: boolean = false;
    @type("number") opcionGanadoraEventoIdx: number = -1;
    @type("number") tiempoCuentaRegresivaEvento: number = 0;

    @type({ map: PlayerState }) jugadores = new MapSchema<PlayerState>();
    @type([EnemyState]) enemigos = new ArraySchema<EnemyState>();
    @type([MapNodeState]) nodosMapa = new ArraySchema<MapNodeState>();

    ordenAmbientacionesRun: AmbientacionId[] = ["BRAWL_STARS", "CLASH_ROYALE", "POKEMON"];
    combateFinalizando: boolean = false;
}