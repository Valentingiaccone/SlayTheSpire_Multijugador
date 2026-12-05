import { EstadoId, FuenteDanio, TipoAccionSeleccionMano } from "./CondicionesYEfectos";
import { EstadoNodoMapa, TipoNodoMapa } from "./Mapa";
import { AmbientacionId, TipoIntencion } from "./Enemigos";
import { CategoriaTrivia, DificultadTrivia, TipoPreguntaTrivia } from "./TriviaTypes";

export type FaseSala =
    | "LOBBY"
    | "MAP"
    | "COMBAT"
    | "REWARD"
    | "CHEST"
    | "CAMPFIRE"
    | "SHOP"
    | "EVENT"
    | "VICTORY"
    | "DEFEAT";

export type SubfaseCombate =
    | "FASE_CARTAS"
    | "PREGUNTA_PROXIMIDAD"
    | "RESULTADO_PROXIMIDAD"
    | "RESOLUCION_ENEMIGO"
    | "PREGUNTA_DEFENSA"
    | "RESULTADO_DEFENSA";

export const MAX_JUGADORES_SALA = 6;

export const CONFIG_COMBATE_TRIVIA = {
    ENERGIA_INICIAL_COMBATE: 0,
    ENERGIA_MAXIMA: 10,
    ENERGIA_POR_TURNO: 2,
    CARTAS_INICIALES_COMBATE: 3,
    CARTAS_POR_TURNO: 1,
    MANO_MAXIMA: 8,
    OPCIONES_DEFENSA_BASE: 4,
    OPCIONES_DEFENSA_MAX: 10,
    TIEMPO_PROXIMIDAD_SEG: 30,
    TIEMPO_DEFENSA_SEG: 30,
    PAUSA_RESULTADO_PROXIMIDAD_SEG: 4,
    PAUSA_RESULTADO_DEFENSA_SEG: 4,
    PREGUNTA_DORADA_ORO_ACIERTO: 10,
    PREGUNTA_DORADA_ORO_FALLO: 7,
    PRECISION_PORCENTAJE_DANIO_HP_MAX: 0.1
} as const;

export const MENSAJES = {
    ELEGIR_PERSONAJE: "elegir_personaje",
    TOGGLE_LISTO: "toggle_listo",
    VOTAR_NODO: "votar_nodo",
    JUGAR_CARTA: "jugar_carta",
    TERMINAR_TURNO: "terminar_turno",
    RESPONDER_PROXIMIDAD: "responder_proximidad",
    RESPONDER_DEFENSA: "responder_defensa",
    ELEGIR_RECOMPENSA: "elegir_recompensa",
    ABRIR_COFRE: "abrir_cofre",
    VOTAR_RELIQUIA_COFRE: "votar_reliquia_cofre",
    ACCION_FOGATA: "accion_fogata",
    COMPRAR_CARTA_TIENDA: "comprar_carta_tienda",
    COMPRAR_RELIQUIA_TIENDA: "comprar_reliquia_tienda",
    ELIMINAR_CARTA_TIENDA: "eliminar_carta_tienda",
    SALIR_TIENDA: "salir_tienda",
    ACCION_EVENTO: "accion_evento",
    VOTAR_OPCION_EVENTO: "votar_opcion_evento",
    RESOLVER_ACCION_RELIQUIA: "resolver_accion_reliquia",
    RESOLVER_SELECCION_MANO: "resolver_seleccion_mano",
    REINICIAR_PARTIDA: "reiniciar_partida",
    SECUENCIA_COMBATE: "secuencia_combate"
} as const;

export const ECONOMIA_CONFIG = {
    ORO_INICIAL: 100,
    ORO_COMBATE_NORMAL: 25,
    ORO_COMBATE_ELITE: 55,
    ORO_COMBATE_JEFE: 100,
    COSTO_ELIMINAR_CARTA_TIENDA: 75,
    PORCENTAJE_CURACION_FOGATA: 0.3
} as const;

export type TipoAccionFogata =
    | { tipo: "CURAR_PROPIO" }
    | { tipo: "CURAR_ALIADO"; aliadoSessionId: string }
    | { tipo: "MEJORAR_CARTA"; indiceMazo: number };

export interface IPayloadAccionEvento {
    indiceOpcion: number;
    indiceCartaEliminar?: number;
}

export type TipoAccionReliquiaPendiente = "" | "ENCANTAR_CARTA" | "ELIMINAR_CARTAS";
export type TipoSeleccionManoPendiente = "" | TipoAccionSeleccionMano;

export type PersonajeId = "SHELLY" | "CROW" | "ALLY" | "EDDY_FENDER";
export type ClaseId =
    | "combate"
    | "ladron"
    | "shelly"
    | "veneno"
    | "asesino"
    | "crow"
    | "defensor"
    | "ally"
    | "eddy_fender"
    | "maldicion";

export interface IPersonajeInfo {
    id: PersonajeId;
    nombre: string;
    icono: string;
    hpMax: number;
    danioBase: number;
    energiaMax: number;
    oroInicial: number;
    descripcion: string;
    clases: ClaseId[];
    mazoInicial: string[];
    reliquiaInicial: string;
}

const MAZO_INICIAL_SHELLY: string[] = [
    "golpe",
    "golpe",
    "golpe",
    "escudo",
    "escudo",
    "escudo",
    "monedas",
    "monedas",
    "bash"
];

const MAZO_INICIAL_CROW: string[] = [
    "golpe",
    "golpe",
    "golpe",
    "escudo",
    "escudo",
    "escudo",
    "neutralizar",
    "daga_venenosa",
    "superviviente"
];

const MAZO_INICIAL_ALLY: string[] = [
    "golpe",
    "golpe",
    "golpe",
    "escudo",
    "escudo",
    "escudo",
    "bash",
    "danza_de_dagas",
    "superviviente"
];

const MAZO_INICIAL_EDDY_FENDER: string[] = [
    "golpe",
    "golpe",
    "golpe",
    "escudo",
    "escudo",
    "escudo",
    "bash",
    "muralla",
    "cobertura"
];

export const PERSONAJES_INFO: Record<PersonajeId, IPersonajeInfo> = {
    SHELLY: {
        id: "SHELLY",
        nombre: "Shelly",
        icono: "icono_shelly",
        hpMax: 90,
        danioBase: 20,
        energiaMax: CONFIG_COMBATE_TRIVIA.ENERGIA_MAXIMA,
        oroInicial: ECONOMIA_CONFIG.ORO_INICIAL,
        descripcion: "Personaje simple, tiene buen ataque, defensa y forma de ganar dinero.",
        clases: ["combate", "ladron", "shelly"],
        mazoInicial: [...MAZO_INICIAL_SHELLY],
        reliquiaInicial: "bandita"
    },
    CROW: {
        id: "CROW",
        nombre: "Crow",
        icono: "icono_crow",
        hpMax: 70,
        danioBase: 24,
        energiaMax: CONFIG_COMBATE_TRIVIA.ENERGIA_MAXIMA,
        oroInicial: ECONOMIA_CONFIG.ORO_INICIAL,
        descripcion: "Envenena a sus enemigos y lanza ataques precisos con alto daño base.",
        clases: ["veneno", "asesino", "crow"],
        mazoInicial: [...MAZO_INICIAL_CROW],
        reliquiaInicial: "veneno"
    },
    ALLY: {
        id: "ALLY",
        nombre: "Ally",
        icono: "icono_ally",
        hpMax: 70,
        danioBase: 23,
        energiaMax: CONFIG_COMBATE_TRIVIA.ENERGIA_MAXIMA,
        oroInicial: ECONOMIA_CONFIG.ORO_INICIAL,
        descripcion: "Asesina letal que presiona al enemigo cuando pierde vida y brilla con dagas y descartes.",
        clases: ["combate", "asesino", "ally"],
        mazoInicial: [...MAZO_INICIAL_ALLY],
        reliquiaInicial: "sangre_fria"
    },
    EDDY_FENDER: {
        id: "EDDY_FENDER",
        nombre: "Eddy Fender",
        icono: "icono_eddy_fender",
        hpMax: 60,
        danioBase: 18,
        energiaMax: CONFIG_COMBATE_TRIVIA.ENERGIA_MAXIMA,
        oroInicial: ECONOMIA_CONFIG.ORO_INICIAL,
        descripcion: "Defensor cooperativo que protege al equipo con bloqueos constantes desde el inicio de cada turno.",
        clases: ["defensor", "combate", "eddy_fender"],
        mazoInicial: [...MAZO_INICIAL_EDDY_FENDER],
        reliquiaInicial: "intento_de_abogado"
    }
};

export interface ICartaDescartadaVisual {
    indiceMano: number;
    cartaId: string;
}

export type EventoVisualCombate =
    | {
          tipo: "CARTA_JUGADA";
          jugadorId: string;
          cartaId: string;
          objetivoId?: string;
          indiceMano?: number;
          destinoCarta?: "DESCARTE" | "AGOTADAS" | "PODER";
      }
    | {
          tipo: "CARTAS_DESCARTADAS";
          jugadorId: string;
          cartas: ICartaDescartadaVisual[];
          destino: "DESCARTE" | "AGOTADAS";
      }
    | {
          tipo: "MAZO_MEZCLADO";
          jugadorId: string;
          cantidadCartas: number;
      }
    | {
          tipo: "CARTAS_ROBADAS";
          jugadorId: string;
          cantidad: number;
          cartasIds: string[];
      }
    | {
          tipo: "ATAQUE_EJECUTADO";
          atacanteId: string;
          objetivoId: string;
          indiceGolpe: number;
          totalGolpes: number;
      }
    | {
          tipo: "IMPACTO_DANIO";
          objetivoId: string;
          atacanteId?: string;
          danioAlHp: number;
          danioBloqueado: number;
          hpRestante: number;
          bloqueoRestante: number;
          fuente: FuenteDanio;
      }
    | {
          tipo: "BLOQUEO_GANADO";
          entidadId: string;
          cantidad: number;
          bloqueoTotal: number;
      }
    | {
          tipo: "ESTADO_APLICADO";
          entidadId: string;
          estadoId: EstadoId;
          valorAgregado: number;
          valorTotal: number;
      }
    | {
          tipo: "CURACION_RECIBIDA";
          entidadId: string;
          cantidad: number;
          hpActual: number;
      }
    | {
          tipo: "ORO_CAMBIADO";
          jugadorId: string;
          delta: number;
          oroTotal: number;
      }
    | {
          tipo: "RELIQUIA_ACTIVADA";
          jugadorId: string;
          reliquiaId: string;
      }
    | {
          tipo: "CARTA_AGREGADA_PILA_ROBO";
          jugadorId: string;
          cartaId: string;
          cantidad: number;
      }
    | {
          tipo: "CARTA_AGREGADA_DESCARTE";
          jugadorId: string;
          cartaId: string;
          cantidad: number;
      }
    | {
          tipo: "CARTA_AGREGADA_MANO";
          jugadorId: string;
          cartaId: string;
          cantidad: number;
      }
    | {
          tipo: "CARTA_AGOTADA_DESCARTE";
          jugadorId: string;
          cartaId: string;
          cantidad: number;
      }
    | {
          tipo: "OPCIONES_DEFENSA_ELIMINADAS";
          jugadorId: string;
          opcionesIds: string[];
          jugadoresReiniciadosIds: string[];
      }
    | {
          tipo: "ATAQUE_ESQUIVADO";
          atacanteId: string;
          objetivoId: string;
      }
    | {
          tipo: "ENTIDAD_MURIO";
          entidadId: string;
          esEnemigo: boolean;
      };

export interface IMapaEstadosCliente {
    get(clave: EstadoId | string): number | undefined;
    forEach(cb: (valor: number, clave: string) => void): void;
}

export interface IJugadorCliente {
    sessionId: string;
    nombre: string;
    personajeId: PersonajeId;
    listo: boolean;
    hp: number;
    hpMax: number;
    danioBase: number;
    bloqueo: number;
    energia: number;
    energiaMax: number;
    oro: number;
    oroRecompensa: number;
    hpPerdidoCombate: number;
    ataquesJugadosTurno: number;
    cartasDescartadasTurno: number;
    turnoTerminado: boolean;
    respondioTrivia: boolean;
    nodoVotadoId: string;
    reliquiaCofreVotadaId: string;
    recompensaElegida: boolean;
    reliquiaRecompensa: string;
    fogataCompletada: boolean;
    tiendaCompletada: boolean;
    tiendaEliminacionUsada: boolean;
    eventoCompletado: boolean;
    eventoVotoOpcion: number;
    cantPilaRobo: number;
    cantDescarte: number;
    cantAgotadas: number;
    mano: Iterable<string> & { length: number; [index: number]: string };
    mazoMaestro: Iterable<string> & { length: number; [index: number]: string };
    pilaRobo: Iterable<string> & { length: number; [index: number]: string };
    descarte: Iterable<string> & { length: number; [index: number]: string };
    agotadas: Iterable<string> & { length: number; [index: number]: string };
    opcionesRecompensa: Iterable<string> & { length: number; [index: number]: string };
    reliquias: Iterable<string> & { length: number; [index: number]: string };
    tiendaCartas: Iterable<string> & { length: number; [index: number]: string };
    tiendaReliquias: Iterable<string> & { length: number; [index: number]: string };
    eventoOpcionCartas: Iterable<string> & { length: number; [index: number]: string };
    eventoOpcionReliquias: Iterable<string> & { length: number; [index: number]: string };
    eventoOpcionMaldiciones: Iterable<string> & { length: number; [index: number]: string };
    estados: IMapaEstadosCliente;
    contadoresReliquias: IMapaEstadosCliente;
    accionReliquiaPendienteTipo: TipoAccionReliquiaPendiente;
    accionReliquiaPendienteParam: string;
    accionReliquiaPendienteRestantes: number;
    seleccionManoPendienteTipo: TipoSeleccionManoPendiente;
    seleccionManoPendienteCantidad: number;
    seleccionManoPendienteTitulo: string;
}

export interface IEnemigoCliente {
    uid: string;
    enemigoId: string;
    nombre: string;
    hp: number;
    hpMax: number;
    bloqueo: number;
    intencionTipo: TipoIntencion;
    intencionValor: number;
    intencionGolpes: number;
    intencionInvocarId: string;
    estados: IMapaEstadosCliente;
}

export interface INodoMapaCliente {
    id: string;
    piso: number;
    columna: number;
    tipo: TipoNodoMapa;
    estado: EstadoNodoMapa;
    siguientesIds: Iterable<string>;
}

export interface IOpcionDefensaCliente {
    id: string;
    texto: string;
    eliminada: boolean;
}

export interface IResultadoProximidadJugadorCliente {
    sessionId: string;
    respondio: boolean;
    respuestaNumero: number;
    porcentaje: number;
    danioCalculado: number;
}

export interface IResultadoDefensaJugadorCliente {
    sessionId: string;
    respondio: boolean;
    opcionElegidaId: string;
    acerto: boolean;
}

export interface ITriviaCombateCliente {
    preguntaId: string;
    tipo: "" | TipoPreguntaTrivia;
    categoria: "" | CategoriaTrivia;
    dificultad: "" | DificultadTrivia;
    enunciado: string;
    unidad: string;
    opciones: Iterable<IOpcionDefensaCliente> & {
        length: number;
        [index: number]: IOpcionDefensaCliente;
    };
    revelada: boolean;
    respuestaCorrectaTexto: string;
    respuestaCorrectaNumero: number;
    margenTolerancia: number;
    opcionCorrectaId: string;
    resultadosProximidad: {
        get(sessionId: string): IResultadoProximidadJugadorCliente | undefined;
        forEach(cb: (res: IResultadoProximidadJugadorCliente, sessionId: string) => void): void;
    };
    resultadosDefensa: {
        get(sessionId: string): IResultadoDefensaJugadorCliente | undefined;
        forEach(cb: (res: IResultadoDefensaJugadorCliente, sessionId: string) => void): void;
    };
    votosDefensa: {
        get(sessionId: string): number | undefined;
        forEach(cb: (indiceOpcion: number, sessionId: string) => void): void;
    };
}

export interface IEstadoSalaCliente {
    faseActual: FaseSala;
    subfaseCombate: SubfaseCombate;
    tiempoRestanteSubfase: number;
    triviaCombate: ITriviaCombateCliente;
    mapaActual: number;
    ambientacionActual: AmbientacionId;
    pisoActual: number;
    turnoNumero: number;
    nodoActualId: string;
    nodoGanadorMapaId: string;
    tiempoCuentaRegresivaMapa: number;
    hayEmpateMapa: boolean;
    esCombateElite: boolean;
    esCombateJefe: boolean;
    cofreAbierto: boolean;
    hayConflictoCofre: boolean;
    tiempoCuentaRegresivaCofre: number;
    reliquiasCofre: Iterable<string>;
    eventoActualId: string;
    hayEmpateEvento: boolean;
    opcionGanadoraEventoIdx: number;
    tiempoCuentaRegresivaEvento: number;
    jugadores: {
        get(sessionId: string): IJugadorCliente | undefined;
        forEach(cb: (jugador: IJugadorCliente, sessionId: string) => void): void;
        size?: number;
    };
    enemigos: Iterable<IEnemigoCliente> & {
        length: number;
        [index: number]: IEnemigoCliente;
        forEach(cb: (enemigo: IEnemigoCliente, index: number) => void): void;
    };
    nodosMapa: Iterable<INodoMapaCliente> & {
        length: number;
        forEach(cb: (nodo: INodoMapaCliente, index: number) => void): void;
    };
}