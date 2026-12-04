"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PERSONAJES_INFO = exports.ECONOMIA_CONFIG = exports.MENSAJES = exports.CONFIG_COMBATE_TRIVIA = void 0;
exports.CONFIG_COMBATE_TRIVIA = {
    ENERGIA_INICIAL_COMBATE: 0,
    ENERGIA_MAXIMA: 10,
    ENERGIA_POR_TURNO: 1,
    CARTAS_INICIALES_COMBATE: 3,
    CARTAS_POR_TURNO: 1,
    MANO_MAXIMA: 8,
    OPCIONES_DEFENSA_BASE: 4,
    OPCIONES_DEFENSA_MAX: 10,
    TIEMPO_PROXIMIDAD_SEG: 20,
    TIEMPO_DEFENSA_SEG: 20,
    PAUSA_RESULTADO_PROXIMIDAD_SEG: 4,
    PAUSA_RESULTADO_DEFENSA_SEG: 4,
    PREGUNTA_DORADA_ORO_ACIERTO: 10,
    PREGUNTA_DORADA_ORO_FALLO: 7,
    PRECISION_PORCENTAJE_DANIO_HP_MAX: 0.1
};
exports.MENSAJES = {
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
};
exports.ECONOMIA_CONFIG = {
    ORO_INICIAL: 100,
    ORO_COMBATE_NORMAL: 25,
    ORO_COMBATE_ELITE: 55,
    ORO_COMBATE_JEFE: 100,
    COSTO_ELIMINAR_CARTA_TIENDA: 75,
    PORCENTAJE_CURACION_FOGATA: 0.3
};
const MAZO_INICIAL_SHELLY = [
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
exports.PERSONAJES_INFO = {
    SHELLY: {
        id: "SHELLY",
        nombre: "Shelly",
        icono: "icono_shelly",
        hpMax: 90,
        danioBase: 20,
        energiaMax: exports.CONFIG_COMBATE_TRIVIA.ENERGIA_MAXIMA,
        oroInicial: exports.ECONOMIA_CONFIG.ORO_INICIAL,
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
        energiaMax: exports.CONFIG_COMBATE_TRIVIA.ENERGIA_MAXIMA,
        oroInicial: exports.ECONOMIA_CONFIG.ORO_INICIAL,
        descripcion: "Envenena a sus enemigos y lanza ataques precisos con alto daño base.",
        // Provisorio: incluye combate y ladrón mientras se diseñan sus cartas propias de veneno/asesino
        clases: ["combate", "ladron", "veneno", "asesino", "crow"],
        mazoInicial: [...MAZO_INICIAL_SHELLY],
        reliquiaInicial: "veneno"
    }
};
