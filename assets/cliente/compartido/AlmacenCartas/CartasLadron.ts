import { ICartaData } from "../Cartas";

export const CARTAS_LADRON: ICartaData[] = [
    // ================= COMUNES =================
    {
        id: "monedas",
        nombre: "Monedas",
        costo: 1,
        agotar: true,
        sprite: "monedas",
        clase: "ladron",
        calidad: "COMUN",
        esInicial: true,
        enPoolRecompensa: false,
        tipo: "HABILIDAD",
        descripcion: "Gana 6 de oro. Se agota.",
        efectos: [{ tipo: "GANAR_ORO", valor: 6 }],
        mejora: {
            descripcion: "Gana 9 de oro. Se agota.",
            efectos: [{ tipo: "GANAR_ORO", valor: 9 }]
        }
    },
    {
        id: "bolsa_de_monedas",
        nombre: "Bolsa de monedas",
        costo: 3,
        agotar: true,
        sprite: "bolsa_de_monedas",
        clase: "ladron",
        calidad: "COMUN",
        enPoolRecompensa: true,
        tipo: "HABILIDAD",
        descripcion: "Gana 18 de oro. Se agota.",
        efectos: [{ tipo: "GANAR_ORO", valor: 18 }],
        mejora: {
            descripcion: "Gana 22 de oro. Se agota.",
            efectos: [{ tipo: "GANAR_ORO", valor: 22 }]
        }
    },
    {
        id: "tesoro_de_monedas",
        nombre: "Tesoro de monedas",
        costo: 7,
        agotar: true,
        sprite: "tesoro",
        clase: "ladron",
        calidad: "COMUN",
        enPoolRecompensa: true,
        tipo: "HABILIDAD",
        descripcion: "Gana 50 de oro. Se agota.",
        efectos: [{ tipo: "GANAR_ORO", valor: 50 }],
        mejora: {
            descripcion: "Gana 60 de oro. Se agota.",
            efectos: [{ tipo: "GANAR_ORO", valor: 60 }]
        }
    },

    // ================= ÉPICAS =================
    {
        id: "soborno",
        nombre: "Soborno",
        costo: 4,
        costoOro: 20,
        sprite: "soborno",
        clase: "ladron",
        calidad: "EPICA",
        tipo: "HABILIDAD",
        momentoJuego: "EN_PREGUNTA_DEFENSA",
        enPoolRecompensa: true,
        descripcion:
            "Solo en pregunta de defensa. Gasta 20 de oro y elimina 1 opción incorrecta para todos los jugadores.",
        efectos: [{ tipo: "ELIMINAR_OPCIONES_INCORRECTAS_DEFENSA", cantidad: 1 }],
        mejora: {
            costoOro: 10,
            descripcion:
                "Solo en pregunta de defensa. Gasta 10 de oro y elimina 1 opción incorrecta para todos los jugadores.",
            efectos: [{ tipo: "ELIMINAR_OPCIONES_INCORRECTAS_DEFENSA", cantidad: 1 }]
        }
    },
    {
        id: "bloque_de_oro",
        nombre: "Bloque de oro",
        costo: 3,
        agotar: true,
        sprite: "bloque_de_oro",
        clase: "ladron",
        calidad: "EPICA",
        tipo: "HABILIDAD",
        enPoolRecompensa: true,
        descripcion: "Gana {B} de bloqueo y luego gana oro igual a tu bloqueo actual. Se agota.",
        efectos: [
            { tipo: "BLOQUEO", valor: 8, objetivo: "PROPIO" },
            { tipo: "ORO_IGUAL_A_BLOQUEO" }
        ],
        mejora: {
            descripcion: "Gana {B} de bloqueo y luego gana oro igual a tu bloqueo actual. Se agota.",
            efectos: [
                { tipo: "BLOQUEO", valor: 11, objetivo: "PROPIO" },
                { tipo: "ORO_IGUAL_A_BLOQUEO" }
            ]
        }
    },

    // ================= LEGENDARIAS =================
    {
        id: "corrupcion",
        nombre: "Corrupción",
        costo: 6,
        costoOro: 45,
        sprite: "corrupcion",
        clase: "ladron",
        calidad: "LEGENDARIA",
        tipo: "HABILIDAD",
        momentoJuego: "EN_PREGUNTA_DEFENSA",
        enPoolRecompensa: true,
        descripcion:
            "Solo en pregunta de defensa. Gasta 45 de oro y elimina 6 opciones incorrectas para todos los jugadores.",
        efectos: [{ tipo: "ELIMINAR_OPCIONES_INCORRECTAS_DEFENSA", cantidad: 6 }],
        mejora: {
            costoOro: 35,
            descripcion:
                "Solo en pregunta de defensa. Gasta 35 de oro y elimina 7 opciones incorrectas para todos los jugadores.",
            efectos: [{ tipo: "ELIMINAR_OPCIONES_INCORRECTAS_DEFENSA", cantidad: 7 }]
        }
    },
    {
        id: "el_conocimiento_es_poder",
        nombre: "El conocimiento es poder",
        costo: 3,
        sprite: "el_conocimiento_es_poder",
        clase: "ladron",
        calidad: "LEGENDARIA",
        tipo: "PODER",
        enPoolRecompensa: true,
        descripcion:
            "Aplica Pregunta Dorada: al responder bien una pregunta de opción múltiple ganás 10 oro; si fallás perdés 7 oro.",
        efectos: [
            { tipo: "APLICAR_ESTADO", estadoId: "PREGUNTA_DORADA", valor: 1, objetivo: "PROPIO" }
        ],
        mejora: {
            costo: 2,
            descripcion:
                "Aplica Pregunta Dorada: al responder bien una pregunta de opción múltiple ganás 10 oro; si fallás perdés 7 oro.",
            efectos: [
                { tipo: "APLICAR_ESTADO", estadoId: "PREGUNTA_DORADA", valor: 1, objetivo: "PROPIO" }
            ]
        }
    }
];
