"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CARTAS_ASESINO = void 0;
exports.CARTAS_ASESINO = [
    // ================= TOKEN (NO OBTENIBLE EN RECOMPENSAS) =================
    {
        id: "daga",
        nombre: "Daga",
        costo: 0,
        sprite: "daga",
        clase: "asesino",
        calidad: "BASICA",
        tipo: "ATAQUE",
        objetivoSeleccion: "ENEMIGO",
        agotar: true,
        esDaga: true,
        enPoolRecompensa: false,
        descripcion: "Inflige {D} de daño. Agotar.",
        efectos: [{ tipo: "DANIO", valor: 4, objetivo: "ENEMIGO", esDaga: true }],
        mejora: {
            descripcion: "Inflige {D} de daño. Agotar.",
            efectos: [{ tipo: "DANIO", valor: 6, objetivo: "ENEMIGO", esDaga: true }]
        }
    },
    // ================= INICIALES (MAZO INICIAL CROW) =================
    {
        id: "neutralizar",
        nombre: "Neutralizar",
        costo: 0,
        sprite: "neutralizar",
        clase: "asesino",
        calidad: "BASICA",
        tipo: "ATAQUE",
        objetivoSeleccion: "ENEMIGO",
        enPoolRecompensa: false,
        descripcion: "Inflige {D} de daño y aplica 1 de Débil.",
        efectos: [
            { tipo: "DANIO", valor: 3, objetivo: "ENEMIGO" },
            { tipo: "APLICAR_ESTADO", estadoId: "DEBIL", valor: 1, objetivo: "ENEMIGO" }
        ],
        mejora: {
            descripcion: "Inflige {D} de daño y aplica 2 de Débil.",
            efectos: [
                { tipo: "DANIO", valor: 4, objetivo: "ENEMIGO" },
                { tipo: "APLICAR_ESTADO", estadoId: "DEBIL", valor: 2, objetivo: "ENEMIGO" }
            ]
        }
    },
    {
        id: "superviviente",
        nombre: "Superviviente",
        costo: 1,
        sprite: "superviviente",
        clase: "asesino",
        calidad: "BASICA",
        tipo: "HABILIDAD",
        enPoolRecompensa: false,
        descripcion: "Gana {B} de bloqueo. Descarta 1 carta.",
        efectos: [
            { tipo: "BLOQUEO", valor: 8, objetivo: "PROPIO" },
            { tipo: "SELECCIONAR_CARTAS_MANO", accion: "DESCARTAR", cantidad: 1 }
        ],
        mejora: {
            descripcion: "Gana {B} de bloqueo. Descarta 1 carta.",
            efectos: [
                { tipo: "BLOQUEO", valor: 11, objetivo: "PROPIO" },
                { tipo: "SELECCIONAR_CARTAS_MANO", accion: "DESCARTAR", cantidad: 1 }
            ]
        }
    },
    // ================= COMUNES =================
    {
        id: "ira",
        nombre: "Ira",
        costo: 0,
        sprite: "golpe_combate",
        clase: "asesino",
        calidad: "COMUN",
        tipo: "ATAQUE",
        objetivoSeleccion: "ENEMIGO",
        enPoolRecompensa: true,
        descripcion: "Inflige {D} de daño. Añade una copia de esta carta a tu pila de descarte.",
        efectos: [
            { tipo: "DANIO", valor: 6, objetivo: "ENEMIGO" },
            { tipo: "COPIAR_CARTA_A_DESCARTE", cartaId: "ira", cantidad: 1 }
        ],
        mejora: {
            descripcion: "Inflige {D} de daño. Añade una copia de esta carta mejorada a tu pila de descarte.",
            efectos: [
                { tipo: "DANIO", valor: 8, objetivo: "ENEMIGO" },
                { tipo: "COPIAR_CARTA_A_DESCARTE", cartaId: "ira+", cantidad: 1 }
            ]
        }
    },
    {
        id: "acrobacia",
        nombre: "Acrobacia",
        costo: 1,
        sprite: "acrobacia",
        clase: "asesino",
        calidad: "COMUN",
        tipo: "HABILIDAD",
        enPoolRecompensa: true,
        descripcion: "Roba 3 cartas. Descarta 1 carta.",
        efectos: [
            { tipo: "ROBAR_CARTA", valor: 3, objetivo: "PROPIO" },
            { tipo: "SELECCIONAR_CARTAS_MANO", accion: "DESCARTAR", cantidad: 1 }
        ],
        mejora: {
            descripcion: "Roba 4 cartas. Descarta 1 carta.",
            efectos: [
                { tipo: "ROBAR_CARTA", valor: 4, objetivo: "PROPIO" },
                { tipo: "SELECCIONAR_CARTAS_MANO", accion: "DESCARTAR", cantidad: 1 }
            ]
        }
    },
    {
        id: "backflip",
        nombre: "Backflip",
        costo: 1,
        sprite: "backflip",
        clase: "asesino",
        calidad: "COMUN",
        tipo: "HABILIDAD",
        enPoolRecompensa: true,
        descripcion: "Gana {B} de bloqueo. Roba 2 cartas.",
        efectos: [
            { tipo: "BLOQUEO", valor: 5, objetivo: "PROPIO" },
            { tipo: "ROBAR_CARTA", valor: 2, objetivo: "PROPIO" }
        ],
        mejora: {
            descripcion: "Gana {B} de bloqueo. Roba 2 cartas.",
            efectos: [
                { tipo: "BLOQUEO", valor: 8, objetivo: "PROPIO" },
                { tipo: "ROBAR_CARTA", valor: 2, objetivo: "PROPIO" }
            ]
        }
    },
    {
        id: "danza_de_dagas",
        nombre: "Danza de dagas",
        costo: 1,
        sprite: "danza_de_dagas",
        clase: "asesino",
        calidad: "COMUN",
        tipo: "HABILIDAD",
        enPoolRecompensa: true,
        descripcion: "Añade 3 Dagas a tu mano.",
        efectos: [{ tipo: "AGREGAR_CARTA_A_MANO", cartaId: "daga", cantidad: 3 }],
        mejora: {
            descripcion: "Añade 4 Dagas a tu mano.",
            efectos: [{ tipo: "AGREGAR_CARTA_A_MANO", cartaId: "daga", cantidad: 4 }]
        }
    },
    {
        id: "capa_y_daga",
        nombre: "Capa y daga",
        costo: 1,
        sprite: "capa_y_daga",
        clase: "asesino",
        calidad: "COMUN",
        tipo: "HABILIDAD",
        enPoolRecompensa: true,
        descripcion: "Gana {B} de bloqueo. Añade 1 Daga a tu mano.",
        efectos: [
            { tipo: "BLOQUEO", valor: 6, objetivo: "PROPIO" },
            { tipo: "AGREGAR_CARTA_A_MANO", cartaId: "daga", cantidad: 1 }
        ],
        mejora: {
            descripcion: "Gana {B} de bloqueo. Añade 2 Dagas a tu mano.",
            efectos: [
                { tipo: "BLOQUEO", valor: 6, objetivo: "PROPIO" },
                { tipo: "AGREGAR_CARTA_A_MANO", cartaId: "daga", cantidad: 2 }
            ]
        }
    },
    {
        id: "spray_de_dagas",
        nombre: "Spray de dagas",
        costo: 1,
        sprite: "spray_de_dagas",
        clase: "asesino",
        calidad: "COMUN",
        tipo: "ATAQUE",
        enPoolRecompensa: true,
        descripcion: "Inflige {D} de daño a TODOS los enemigos 2 veces.",
        efectos: [{ tipo: "DANIO", valor: 4, objetivo: "TODOS_ENEMIGOS", repeticiones: 2 }],
        mejora: {
            descripcion: "Inflige {D} de daño a TODOS los enemigos 2 veces.",
            efectos: [{ tipo: "DANIO", valor: 6, objetivo: "TODOS_ENEMIGOS", repeticiones: 2 }]
        }
    },
    {
        id: "lanza_de_daga",
        nombre: "Lanza de daga",
        costo: 1,
        sprite: "lanza_de_daga",
        clase: "asesino",
        calidad: "COMUN",
        tipo: "ATAQUE",
        objetivoSeleccion: "ENEMIGO",
        enPoolRecompensa: true,
        descripcion: "Inflige {D} de daño. Roba 1 carta. Descarta 1 carta.",
        efectos: [
            { tipo: "DANIO", valor: 9, objetivo: "ENEMIGO" },
            { tipo: "ROBAR_CARTA", valor: 1, objetivo: "PROPIO" },
            { tipo: "SELECCIONAR_CARTAS_MANO", accion: "DESCARTAR", cantidad: 1 }
        ],
        mejora: {
            descripcion: "Inflige {D} de daño. Roba 1 carta. Descarta 1 carta.",
            efectos: [
                { tipo: "DANIO", valor: 12, objetivo: "ENEMIGO" },
                { tipo: "ROBAR_CARTA", valor: 1, objetivo: "PROPIO" },
                { tipo: "SELECCIONAR_CARTAS_MANO", accion: "DESCARTAR", cantidad: 1 }
            ]
        }
    },
    {
        id: "esquivar_y_rodar",
        nombre: "Esquivar y rodar",
        costo: 1,
        sprite: "esquivar_y_rodar",
        clase: "asesino",
        calidad: "COMUN",
        tipo: "HABILIDAD",
        enPoolRecompensa: true,
        descripcion: "Gana {B} de bloqueo. Al inicio de tu siguiente turno, gana {B} de bloqueo.",
        efectos: [
            { tipo: "BLOQUEO", valor: 4, objetivo: "PROPIO" },
            { tipo: "APLICAR_ESTADO", estadoId: "BLOQUEO_SIGUIENTE_TURNO", valor: 4, objetivo: "PROPIO" }
        ],
        mejora: {
            descripcion: "Gana {B} de bloqueo. Al inicio de tu siguiente turno, gana {B} de bloqueo.",
            efectos: [
                { tipo: "BLOQUEO", valor: 6, objetivo: "PROPIO" },
                { tipo: "APLICAR_ESTADO", estadoId: "BLOQUEO_SIGUIENTE_TURNO", valor: 6, objetivo: "PROPIO" }
            ]
        }
    },
    {
        id: "patada_voladora",
        nombre: "Patada voladora",
        costo: 1,
        sprite: "patada_voladora",
        clase: "asesino",
        calidad: "COMUN",
        tipo: "ATAQUE",
        objetivoSeleccion: "ENEMIGO",
        enPoolRecompensa: true,
        descripcion: "Inflige {D} de daño. Al inicio de tu siguiente turno, gana 1 de energía.",
        efectos: [
            { tipo: "DANIO", valor: 8, objetivo: "ENEMIGO" },
            { tipo: "APLICAR_ESTADO", estadoId: "ENERGIA_SIGUIENTE_TURNO", valor: 1, objetivo: "PROPIO" }
        ],
        mejora: {
            descripcion: "Inflige {D} de daño. Al inicio de tu siguiente turno, gana 1 de energía.",
            efectos: [
                { tipo: "DANIO", valor: 11, objetivo: "ENEMIGO" },
                { tipo: "APLICAR_ESTADO", estadoId: "ENERGIA_SIGUIENTE_TURNO", valor: 1, objetivo: "PROPIO" }
            ]
        }
    },
    {
        id: "tactica",
        nombre: "Táctica",
        costo: 1,
        sprite: "tactica",
        clase: "asesino",
        calidad: "COMUN",
        tipo: "HABILIDAD",
        enPoolRecompensa: true,
        descripcion: "Al inicio de tu siguiente turno, gana 2 de energía.",
        efectos: [
            { tipo: "APLICAR_ESTADO", estadoId: "ENERGIA_SIGUIENTE_TURNO", valor: 2, objetivo: "PROPIO" }
        ],
        mejora: {
            descripcion: "Al inicio de tu siguiente turno, gana 3 de energía.",
            efectos: [
                { tipo: "APLICAR_ESTADO", estadoId: "ENERGIA_SIGUIENTE_TURNO", valor: 3, objetivo: "PROPIO" }
            ]
        }
    },
    {
        id: "preparado",
        nombre: "Preparado",
        costo: 0,
        sprite: "preparado",
        clase: "asesino",
        calidad: "COMUN",
        tipo: "HABILIDAD",
        enPoolRecompensa: true,
        descripcion: "Roba 1 carta. Descarta 1 carta.",
        efectos: [
            { tipo: "ROBAR_CARTA", valor: 1, objetivo: "PROPIO" },
            { tipo: "SELECCIONAR_CARTAS_MANO", accion: "DESCARTAR", cantidad: 1 }
        ],
        mejora: {
            descripcion: "Roba 2 cartas. Descarta 2 cartas.",
            efectos: [
                { tipo: "ROBAR_CARTA", valor: 2, objetivo: "PROPIO" },
                { tipo: "SELECCIONAR_CARTAS_MANO", accion: "DESCARTAR", cantidad: 2 }
            ]
        }
    },
    {
        id: "cortar",
        nombre: "Cortar",
        costo: 0,
        sprite: "cortar",
        clase: "asesino",
        calidad: "COMUN",
        tipo: "ATAQUE",
        objetivoSeleccion: "ENEMIGO",
        enPoolRecompensa: true,
        descripcion: "Inflige {D} de daño.",
        efectos: [{ tipo: "DANIO", valor: 6, objetivo: "ENEMIGO" }],
        mejora: {
            descripcion: "Inflige {D} de daño.",
            efectos: [{ tipo: "DANIO", valor: 9, objetivo: "ENEMIGO" }]
        }
    },
    {
        id: "golpe_travieso",
        nombre: "Golpe travieso",
        costo: 2,
        sprite: "golpe_travieso",
        clase: "asesino",
        calidad: "COMUN",
        tipo: "ATAQUE",
        objetivoSeleccion: "ENEMIGO",
        enPoolRecompensa: true,
        descripcion: "Inflige {D} de daño. Si descartaste una carta este turno, gana 2 de energía.",
        efectos: [
            { tipo: "DANIO", valor: 12, objetivo: "ENEMIGO" },
            {
                tipo: "CONDICIONAL",
                condicion: { tipo: "DESCARTO_EN_TURNO" },
                efectosSiCumple: [{ tipo: "GANAR_ENERGIA", valor: 2, objetivo: "PROPIO" }]
            }
        ],
        mejora: {
            descripcion: "Inflige {D} de daño. Si descartaste una carta este turno, gana 2 de energía.",
            efectos: [
                { tipo: "DANIO", valor: 16, objetivo: "ENEMIGO" },
                {
                    tipo: "CONDICIONAL",
                    condicion: { tipo: "DESCARTO_EN_TURNO" },
                    efectosSiCumple: [{ tipo: "GANAR_ENERGIA", valor: 2, objetivo: "PROPIO" }]
                }
            ]
        }
    },
    // ================= ÉPICAS =================
    {
        id: "precision",
        nombre: "Precisión",
        costo: 1,
        sprite: "precision",
        clase: "asesino",
        calidad: "EPICA",
        tipo: "PODER",
        enPoolRecompensa: true,
        descripcion: "Todos los aliados obtienen +4 de daño adicional con las Dagas.",
        efectos: [
            { tipo: "APLICAR_ESTADO", estadoId: "PRECISION_DAGAS", valor: 4, objetivo: "TODOS_ALIADOS" }
        ],
        mejora: {
            descripcion: "Todos los aliados obtienen +6 de daño adicional con las Dagas.",
            efectos: [
                { tipo: "APLICAR_ESTADO", estadoId: "PRECISION_DAGAS", valor: 6, objetivo: "TODOS_ALIADOS" }
            ]
        }
    },
    {
        id: "al_ataque_con_todo",
        nombre: "Al ataque con todo",
        costo: 1,
        sprite: "al_ataque_con_todo",
        clase: "asesino",
        calidad: "EPICA",
        tipo: "ATAQUE",
        enPoolRecompensa: true,
        descripcion: "Inflige {D} de daño a TODOS los enemigos. Descarta 1 carta al azar.",
        efectos: [
            { tipo: "DANIO", valor: 10, objetivo: "TODOS_ENEMIGOS" },
            { tipo: "DESCARTAR_CARTA_MANO_AZAR", cantidad: 1 }
        ],
        mejora: {
            descripcion: "Inflige {D} de daño a TODOS los enemigos. Descarta 1 carta al azar.",
            efectos: [
                { tipo: "DANIO", valor: 14, objetivo: "TODOS_ENEMIGOS" },
                { tipo: "DESCARTAR_CARTA_MANO_AZAR", cantidad: 1 }
            ]
        }
    },
    {
        id: "daga_escondida",
        nombre: "Daga escondida",
        costo: 0,
        sprite: "daga_escondida",
        clase: "asesino",
        calidad: "EPICA",
        tipo: "ATAQUE",
        objetivoSeleccion: "ENEMIGO",
        innato: true,
        agotar: true,
        enPoolRecompensa: true,
        descripcion: "Innato. Inflige {D} de daño. Agotar.",
        efectos: [{ tipo: "DANIO", valor: 11, objetivo: "ENEMIGO" }],
        mejora: {
            descripcion: "Innato. Inflige {D} de daño. Agotar.",
            efectos: [{ tipo: "DANIO", valor: 15, objetivo: "ENEMIGO" }]
        }
    },
    {
        id: "dados",
        nombre: "Dados",
        costo: 0,
        sprite: "dados",
        clase: "asesino",
        calidad: "EPICA",
        tipo: "HABILIDAD",
        agotar: true,
        enPoolRecompensa: true,
        descripcion: "Descarta toda tu mano y roba la misma cantidad de cartas. Agotar.",
        efectos: [{ tipo: "DESCARTAR_TODA_LA_MANO_Y_ROBAR" }],
        mejora: {
            agotar: false,
            descripcion: "Descarta toda tu mano y roba la misma cantidad de cartas.",
            efectos: [{ tipo: "DESCARTAR_TODA_LA_MANO_Y_ROBAR" }]
        }
    },
    {
        id: "concentracion",
        nombre: "Concentración",
        costo: 0,
        sprite: "concentracion",
        clase: "asesino",
        calidad: "EPICA",
        tipo: "HABILIDAD",
        minimoOtrasCartasEnMano: 3,
        enPoolRecompensa: true,
        descripcion: "Descarta 3 cartas. Gana 2 de energía.",
        efectos: [
            {
                tipo: "SELECCIONAR_CARTAS_MANO",
                accion: "DESCARTAR",
                cantidad: 3,
                efectosAlCompletar: [{ tipo: "GANAR_ENERGIA", valor: 2, objetivo: "PROPIO" }]
            }
        ],
        mejora: {
            minimoOtrasCartasEnMano: 2,
            descripcion: "Descarta 2 cartas. Gana 2 de energía.",
            efectos: [
                {
                    tipo: "SELECCIONAR_CARTAS_MANO",
                    accion: "DESCARTAR",
                    cantidad: 2,
                    efectosAlCompletar: [{ tipo: "GANAR_ENERGIA", valor: 2, objetivo: "PROPIO" }]
                }
            ]
        }
    },
    {
        id: "dash",
        nombre: "Dash",
        costo: 2,
        sprite: "dash",
        clase: "asesino",
        calidad: "EPICA",
        tipo: "ATAQUE",
        objetivoSeleccion: "ENEMIGO",
        enPoolRecompensa: true,
        descripcion: "Gana {B} de bloqueo. Inflige {D} de daño.",
        efectos: [
            { tipo: "BLOQUEO", valor: 10, objetivo: "PROPIO" },
            { tipo: "DANIO", valor: 10, objetivo: "ENEMIGO" }
        ],
        mejora: {
            descripcion: "Gana {B} de bloqueo. Inflige {D} de daño.",
            efectos: [
                { tipo: "BLOQUEO", valor: 13, objetivo: "PROPIO" },
                { tipo: "DANIO", valor: 13, objetivo: "ENEMIGO" }
            ]
        }
    },
    {
        id: "distraccion",
        nombre: "Distracción",
        costo: 1,
        sprite: "distraccion",
        clase: "asesino",
        calidad: "EPICA",
        tipo: "HABILIDAD",
        agotar: true,
        enPoolRecompensa: true,
        descripcion: "Añade un Poder aleatorio de tu clase a tu mano. Cuesta 0 este turno. Agotar.",
        efectos: [{ tipo: "AGREGAR_PODER_ALEATORIO_GRATIS_MANO", cantidad: 1 }],
        mejora: {
            costo: 0,
            descripcion: "Añade un Poder aleatorio de tu clase a tu mano. Cuesta 0 este turno. Agotar.",
            efectos: [{ tipo: "AGREGAR_PODER_ALEATORIO_GRATIS_MANO", cantidad: 1 }]
        }
    },
    {
        id: "agonia_interminable",
        nombre: "Agonía interminable",
        costo: 0,
        sprite: "agonia_interminable",
        clase: "asesino",
        calidad: "EPICA",
        tipo: "ATAQUE",
        objetivoSeleccion: "ENEMIGO",
        agotar: true,
        duplicarAlRobar: true,
        enPoolRecompensa: true,
        descripcion: "Inflige {D} de daño. Al robar esta carta, añade una copia a tu mano. Agotar.",
        efectos: [{ tipo: "DANIO", valor: 4, objetivo: "ENEMIGO" }],
        mejora: {
            descripcion: "Inflige {D} de daño. Al robar esta carta, añade una copia a tu mano. Agotar.",
            efectos: [{ tipo: "DANIO", valor: 6, objetivo: "ENEMIGO" }]
        }
    },
    {
        id: "plan_de_escape",
        nombre: "Plan de escape",
        costo: 0,
        sprite: "plan_de_escape",
        clase: "asesino",
        calidad: "EPICA",
        tipo: "HABILIDAD",
        enPoolRecompensa: true,
        descripcion: "Roba 1 carta. Si la carta robada es una Habilidad, gana {B} de bloqueo.",
        efectos: [{ tipo: "ROBAR_Y_SI_ES_TIPO", tipoCarta: "HABILIDAD", valorBloqueo: 3 }],
        mejora: {
            descripcion: "Roba 1 carta. Si la carta robada es una Habilidad, gana {B} de bloqueo.",
            efectos: [{ tipo: "ROBAR_Y_SI_ES_TIPO", tipoCarta: "HABILIDAD", valorBloqueo: 5 }]
        }
    },
    {
        id: "golpe_agotado",
        nombre: "Golpe agotado",
        costo: 3,
        reduccionCostoPorDescarteTurno: true,
        sprite: "golpe_agotado",
        clase: "asesino",
        calidad: "EPICA",
        tipo: "ATAQUE",
        objetivoSeleccion: "ENEMIGO",
        enPoolRecompensa: true,
        descripcion: "Cuesta 1 menos por cada carta descartada este turno. Inflige {D} de daño 3 veces.",
        efectos: [{ tipo: "DANIO", valor: 7, objetivo: "ENEMIGO", repeticiones: 3 }],
        mejora: {
            descripcion: "Cuesta 1 menos por cada carta descartada este turno. Inflige {D} de daño 3 veces.",
            efectos: [{ tipo: "DANIO", valor: 9, objetivo: "ENEMIGO", repeticiones: 3 }]
        }
    },
    {
        id: "preparacion",
        nombre: "Preparación",
        costo: 1,
        sprite: "preparacion",
        clase: "asesino",
        calidad: "EPICA",
        tipo: "HABILIDAD",
        enPoolRecompensa: true,
        descripcion: "Roba cartas hasta tener 6 en tu mano.",
        efectos: [{ tipo: "ROBAR_HASTA_MANO", objetivoMano: 6 }],
        mejora: {
            descripcion: "Roba cartas hasta tener 7 en tu mano.",
            efectos: [{ tipo: "ROBAR_HASTA_MANO", objetivoMano: 7 }]
        }
    },
    {
        id: "finalizacion",
        nombre: "Finalización",
        costo: 1,
        sprite: "finalizacion",
        clase: "asesino",
        calidad: "EPICA",
        tipo: "ATAQUE",
        objetivoSeleccion: "ENEMIGO",
        enPoolRecompensa: true,
        descripcion: "Inflige {D} de daño por cada Ataque jugado este turno.",
        efectos: [
            {
                tipo: "DANIO",
                valor: 6,
                objetivo: "ENEMIGO",
                repeticionesDinamicas: "ATAQUES_JUGADOS_TURNO"
            }
        ],
        mejora: {
            descripcion: "Inflige {D} de daño por cada Ataque jugado este turno.",
            efectos: [
                {
                    tipo: "DANIO",
                    valor: 8,
                    objetivo: "ENEMIGO",
                    repeticionesDinamicas: "ATAQUES_JUGADOS_TURNO"
                }
            ]
        }
    },
    {
        id: "flechas",
        nombre: "Flechas",
        costo: 1,
        sprite: "flechas",
        clase: "asesino",
        calidad: "EPICA",
        tipo: "ATAQUE",
        objetivoSeleccion: "ENEMIGO",
        enPoolRecompensa: true,
        descripcion: "Inflige {D} de daño por cada Habilidad en tu mano.",
        efectos: [
            {
                tipo: "DANIO",
                valor: 4,
                objetivo: "ENEMIGO",
                repeticionesDinamicas: "HABILIDADES_EN_MANO"
            }
        ],
        mejora: {
            descripcion: "Inflige {D} de daño por cada Habilidad en tu mano.",
            efectos: [
                {
                    tipo: "DANIO",
                    valor: 6,
                    objetivo: "ENEMIGO",
                    repeticionesDinamicas: "HABILIDADES_EN_MANO"
                }
            ]
        }
    },
    {
        id: "pies_agiles",
        nombre: "Pies ágiles",
        costo: 1,
        sprite: "pies_agiles",
        clase: "asesino",
        calidad: "EPICA",
        tipo: "PODER",
        enPoolRecompensa: true,
        descripcion: "Gana 2 de Destreza.",
        efectos: [{ tipo: "APLICAR_ESTADO", estadoId: "DESTREZA", valor: 2, objetivo: "PROPIO" }],
        mejora: {
            descripcion: "Gana 3 de Destreza.",
            efectos: [{ tipo: "APLICAR_ESTADO", estadoId: "DESTREZA", valor: 3, objetivo: "PROPIO" }]
        }
    },
    {
        id: "dagas_infinitas",
        nombre: "Dagas infinitas",
        costo: 1,
        sprite: "dagas_infinitas",
        clase: "asesino",
        calidad: "EPICA",
        tipo: "PODER",
        enPoolRecompensa: true,
        descripcion: "Al inicio de tu turno, añade 1 Daga a tu mano.",
        efectos: [
            { tipo: "APLICAR_ESTADO", estadoId: "AGREGAR_DAGA", valor: 1, objetivo: "PROPIO" }
        ],
        mejora: {
            innato: true,
            descripcion: "Innato. Al inicio de tu turno, añade 1 Daga a tu mano.",
            efectos: [
                { tipo: "APLICAR_ESTADO", estadoId: "AGREGAR_DAGA", valor: 1, objetivo: "PROPIO" }
            ]
        }
    },
    {
        id: "predador",
        nombre: "Predador",
        costo: 2,
        sprite: "predador",
        clase: "asesino",
        calidad: "EPICA",
        tipo: "ATAQUE",
        objetivoSeleccion: "ENEMIGO",
        enPoolRecompensa: true,
        descripcion: "Inflige {D} de daño. Roba 2 cartas adicionales al inicio de tu próximo turno.",
        efectos: [
            { tipo: "DANIO", valor: 15, objetivo: "ENEMIGO" },
            { tipo: "APLICAR_ESTADO", estadoId: "ROBAR_SIGUIENTE_TURNO", valor: 2, objetivo: "PROPIO" }
        ],
        mejora: {
            descripcion: "Inflige {D} de daño. Roba 2 cartas adicionales al inicio de tu próximo turno.",
            efectos: [
                { tipo: "DANIO", valor: 20, objetivo: "ENEMIGO" },
                {
                    tipo: "APLICAR_ESTADO",
                    estadoId: "ROBAR_SIGUIENTE_TURNO",
                    valor: 2,
                    objetivo: "PROPIO"
                }
            ]
        }
    },
    {
        id: "reflejo",
        nombre: "Reflejo",
        costo: 0,
        injugable: true,
        sprite: "reflejo",
        clase: "asesino",
        calidad: "EPICA",
        tipo: "HABILIDAD",
        enPoolRecompensa: true,
        descripcion: "Injugable. Si esta carta es descartada de tu mano, roba 2 cartas.",
        efectos: [],
        efectosAlDescartar: [{ tipo: "ROBAR_CARTA", valor: 2, objetivo: "PROPIO" }],
        mejora: {
            descripcion: "Injugable. Si esta carta es descartada de tu mano, roba 3 cartas.",
            efectos: [],
            efectosAlDescartar: [{ tipo: "ROBAR_CARTA", valor: 3, objetivo: "PROPIO" }]
        }
    },
    {
        id: "lluvia_de_dagas",
        nombre: "Lluvia de dagas",
        costo: 2,
        sprite: "lluvia_de_dagas",
        clase: "asesino",
        calidad: "EPICA",
        tipo: "ATAQUE",
        objetivoSeleccion: "ENEMIGO",
        enPoolRecompensa: true,
        descripcion: "Inflige {D} de daño 5 veces.",
        efectos: [{ tipo: "DANIO", valor: 3, objetivo: "ENEMIGO", repeticiones: 5 }],
        mejora: {
            descripcion: "Inflige {D} de daño 5 veces.",
            efectos: [{ tipo: "DANIO", valor: 4, objetivo: "ENEMIGO", repeticiones: 5 }]
        }
    },
    {
        id: "setup",
        nombre: "Setup",
        costo: 1,
        sprite: "setup",
        clase: "asesino",
        calidad: "EPICA",
        tipo: "HABILIDAD",
        enPoolRecompensa: true,
        descripcion: "Elige 1 carta de tu pila de robo y ponla en tu mano. Cuesta 0 hasta que la juegues.",
        efectos: [
            {
                tipo: "SELECCIONAR_CARTAS_PILA_ROBO",
                accion: "TRAER_DE_PILA_ROBO_GRATIS",
                cantidad: 1
            }
        ],
        mejora: {
            costo: 0,
            descripcion: "Elige 1 carta de tu pila de robo y ponla en tu mano. Cuesta 0 hasta que la juegues.",
            efectos: [
                {
                    tipo: "SELECCIONAR_CARTAS_PILA_ROBO",
                    accion: "TRAER_DE_PILA_ROBO_GRATIS",
                    cantidad: 1
                }
            ]
        }
    },
    {
        id: "lluvia_de_flechas",
        nombre: "Lluvia de flechas",
        costo: 0,
        esCostoX: true,
        sprite: "lluvia_de_flechas",
        clase: "asesino",
        calidad: "EPICA",
        tipo: "ATAQUE",
        objetivoSeleccion: "ENEMIGO",
        enPoolRecompensa: true,
        descripcion: "Gasta toda tu energía e inflige {D} de daño X veces.",
        efectos: [
            {
                tipo: "DANIO",
                valor: 7,
                objetivo: "ENEMIGO",
                repeticionesDinamicas: "ENERGIA_X"
            }
        ],
        mejora: {
            descripcion: "Gasta toda tu energía e inflige {D} de daño X veces.",
            efectos: [
                {
                    tipo: "DANIO",
                    valor: 10,
                    objetivo: "ENEMIGO",
                    repeticionesDinamicas: "ENERGIA_X"
                }
            ]
        }
    },
    {
        id: "estrategico",
        nombre: "Estratégico",
        costo: 0,
        injugable: true,
        sprite: "estrategico",
        clase: "asesino",
        calidad: "EPICA",
        tipo: "HABILIDAD",
        enPoolRecompensa: true,
        descripcion: "Injugable. Si esta carta es descartada de tu mano, gana 1 de energía.",
        efectos: [],
        efectosAlDescartar: [{ tipo: "GANAR_ENERGIA", valor: 1, objetivo: "PROPIO" }],
        mejora: {
            descripcion: "Injugable. Si esta carta es descartada de tu mano, gana 2 de energía.",
            efectos: [],
            efectosAlDescartar: [{ tipo: "GANAR_ENERGIA", valor: 2, objetivo: "PROPIO" }]
        }
    },
    {
        id: "terror",
        nombre: "Terror",
        costo: 1,
        sprite: "terror",
        clase: "asesino",
        calidad: "EPICA",
        tipo: "HABILIDAD",
        objetivoSeleccion: "ENEMIGO",
        agotar: true,
        enPoolRecompensa: true,
        descripcion: "Aplica 99 de Vulnerable a un enemigo. Agotar.",
        efectos: [{ tipo: "APLICAR_ESTADO", estadoId: "VULNERABLE", valor: 99, objetivo: "ENEMIGO" }],
        mejora: {
            costo: 0,
            descripcion: "Aplica 99 de Vulnerable a un enemigo. Agotar.",
            efectos: [
                { tipo: "APLICAR_ESTADO", estadoId: "VULNERABLE", valor: 99, objetivo: "ENEMIGO" }
            ]
        }
    },
    // ================= LEGENDARIAS =================
    {
        id: "muchos_cortes",
        nombre: "Muchos cortes",
        costo: 2,
        sprite: "muchos_cortes",
        clase: "asesino",
        calidad: "LEGENDARIA",
        tipo: "PODER",
        enPoolRecompensa: true,
        descripcion: "Cada vez que jugás una carta, inflige 1 de daño directo a TODOS los enemigos.",
        efectos: [
            { tipo: "APLICAR_ESTADO", estadoId: "ATACAR_AL_JUGAR", valor: 1, objetivo: "PROPIO" }
        ],
        mejora: {
            descripcion: "Cada vez que jugás una carta, inflige 2 de daño directo a TODOS los enemigos.",
            efectos: [
                { tipo: "APLICAR_ESTADO", estadoId: "ATACAR_AL_JUGAR", valor: 2, objetivo: "PROPIO" }
            ]
        }
    },
    {
        id: "adrenalina",
        nombre: "Adrenalina",
        costo: 0,
        sprite: "adrenalina",
        clase: "asesino",
        calidad: "LEGENDARIA",
        tipo: "HABILIDAD",
        agotar: true,
        enPoolRecompensa: true,
        descripcion: "Gana 1 de energía. Roba 2 cartas. Agotar.",
        efectos: [
            { tipo: "GANAR_ENERGIA", valor: 1, objetivo: "PROPIO" },
            { tipo: "ROBAR_CARTA", valor: 2, objetivo: "PROPIO" }
        ],
        mejora: {
            descripcion: "Gana 2 de energía. Roba 2 cartas. Agotar.",
            efectos: [
                { tipo: "GANAR_ENERGIA", valor: 2, objetivo: "PROPIO" },
                { tipo: "ROBAR_CARTA", valor: 2, objetivo: "PROPIO" }
            ]
        }
    },
    {
        id: "muchos_escudos",
        nombre: "Muchos escudos",
        costo: 1,
        sprite: "muchos_escudos",
        clase: "asesino",
        calidad: "LEGENDARIA",
        tipo: "PODER",
        enPoolRecompensa: true,
        descripcion: "Cada vez que jugás una carta, gana 1 de bloqueo.",
        efectos: [
            { tipo: "APLICAR_ESTADO", estadoId: "ESCUDO_AL_JUGAR", valor: 1, objetivo: "PROPIO" }
        ],
        mejora: {
            innato: true,
            descripcion: "Innato. Cada vez que jugás una carta, gana 1 de bloqueo.",
            efectos: [
                { tipo: "APLICAR_ESTADO", estadoId: "ESCUDO_AL_JUGAR", valor: 1, objetivo: "PROPIO" }
            ]
        }
    },
    {
        id: "matrix",
        nombre: "Matrix",
        costo: 3,
        sprite: "matrix",
        clase: "asesino",
        calidad: "LEGENDARIA",
        tipo: "HABILIDAD",
        enPoolRecompensa: true,
        descripcion: "No podés robar más cartas este turno. Todas las cartas en tu mano cuestan 0 este turno.",
        efectos: [
            { tipo: "APLICAR_ESTADO", estadoId: "SIN_ROBO", valor: 1, objetivo: "PROPIO" },
            { tipo: "HACER_TODA_LA_MANO_GRATIS_TURNO" }
        ],
        mejora: {
            costo: 2,
            descripcion: "No podés robar más cartas este turno. Todas las cartas en tu mano cuestan 0 este turno.",
            efectos: [
                { tipo: "APLICAR_ESTADO", estadoId: "SIN_ROBO", valor: 1, objetivo: "PROPIO" },
                { tipo: "HACER_TODA_LA_MANO_GRATIS_TURNO" }
            ]
        }
    },
    {
        id: "muere_muere_muere",
        nombre: "Muere muere muere",
        costo: 1,
        sprite: "muere_muere_muere",
        clase: "asesino",
        calidad: "LEGENDARIA",
        tipo: "ATAQUE",
        agotar: true,
        enPoolRecompensa: true,
        descripcion: "Inflige {D} de daño a TODOS los enemigos. Agotar.",
        efectos: [{ tipo: "DANIO", valor: 13, objetivo: "TODOS_ENEMIGOS" }],
        mejora: {
            descripcion: "Inflige {D} de daño a TODOS los enemigos. Agotar.",
            efectos: [{ tipo: "DANIO", valor: 17, objetivo: "TODOS_ENEMIGOS" }]
        }
    },
    {
        id: "doppelganger",
        nombre: "Doppelganger",
        costo: 0,
        esCostoX: true,
        sprite: "doppelganger",
        clase: "asesino",
        calidad: "LEGENDARIA",
        tipo: "HABILIDAD",
        agotar: true,
        enPoolRecompensa: true,
        descripcion: "Gasta toda tu energía. En tu próximo turno, roba X cartas y gana X de energía. Agotar.",
        efectos: [
            {
                tipo: "APLICAR_ESTADO",
                estadoId: "ROBAR_SIGUIENTE_TURNO",
                valor: 0,
                valorDinamico: "ENERGIA_X",
                objetivo: "PROPIO"
            },
            {
                tipo: "APLICAR_ESTADO",
                estadoId: "ENERGIA_SIGUIENTE_TURNO",
                valor: 0,
                valorDinamico: "ENERGIA_X",
                objetivo: "PROPIO"
            }
        ],
        mejora: {
            descripcion: "Gasta toda tu energía. En tu próximo turno, roba X+1 cartas y gana X+1 de energía. Agotar.",
            efectos: [
                {
                    tipo: "APLICAR_ESTADO",
                    estadoId: "ROBAR_SIGUIENTE_TURNO",
                    valor: 0,
                    valorDinamico: "ENERGIA_X",
                    bonoValorX: 1,
                    objetivo: "PROPIO"
                },
                {
                    tipo: "APLICAR_ESTADO",
                    estadoId: "ENERGIA_SIGUIENTE_TURNO",
                    valor: 0,
                    valorDinamico: "ENERGIA_X",
                    bonoValorX: 1,
                    objetivo: "PROPIO"
                }
            ]
        }
    },
    {
        id: "cuchillo_cortante",
        nombre: "Cuchillo cortante",
        costo: 1,
        reduccionDanioAlJugar: 2,
        sprite: "cuchillo_cortante",
        clase: "asesino",
        calidad: "LEGENDARIA",
        tipo: "ATAQUE",
        objetivoSeleccion: "ENEMIGO",
        enPoolRecompensa: true,
        descripcion: "Inflige {D} de daño 2 veces. Reduce el daño base de esta carta en 2 por el resto del combate.",
        efectos: [{ tipo: "DANIO", valor: 8, objetivo: "ENEMIGO", repeticiones: 2 }],
        mejora: {
            descripcion: "Inflige {D} de daño 2 veces. Reduce el daño base de esta carta en 2 por el resto del combate.",
            efectos: [{ tipo: "DANIO", valor: 12, objetivo: "ENEMIGO", repeticiones: 2 }]
        }
    },
    {
        id: "gran_final",
        nombre: "Gran final",
        costo: 0,
        requierePilaRoboVacia: true,
        sprite: "gran_final",
        clase: "asesino",
        calidad: "LEGENDARIA",
        tipo: "ATAQUE",
        enPoolRecompensa: true,
        descripcion: "Solo se puede jugar si no tenés cartas en tu pila de robo. Inflige {D} de daño a TODOS los enemigos.",
        efectos: [{ tipo: "DANIO", valor: 50, objetivo: "TODOS_ENEMIGOS" }],
        mejora: {
            descripcion: "Solo se puede jugar si no tenés cartas en tu pila de robo. Inflige {D} de daño a TODOS los enemigos.",
            efectos: [{ tipo: "DANIO", valor: 60, objetivo: "TODOS_ENEMIGOS" }]
        }
    },
    {
        id: "pesadilla",
        nombre: "Pesadilla",
        costo: 3,
        sprite: "pesadilla",
        clase: "asesino",
        calidad: "LEGENDARIA",
        tipo: "HABILIDAD",
        agotar: true,
        enPoolRecompensa: true,
        descripcion: "Elige una carta de tu mano. Al inicio de tu próximo turno, añade 3 copias de esa carta a tu mano. Agotar.",
        efectos: [
            {
                tipo: "SELECCIONAR_CARTAS_MANO",
                accion: "COPIAR_PROXIMO_TURNO",
                cantidad: 1,
                copias: 3
            }
        ],
        mejora: {
            costo: 2,
            descripcion: "Elige una carta de tu mano. Al inicio de tu próximo turno, añade 3 copias de esa carta a tu mano. Agotar.",
            efectos: [
                {
                    tipo: "SELECCIONAR_CARTAS_MANO",
                    accion: "COPIAR_PROXIMO_TURNO",
                    cantidad: 1,
                    copias: 3
                }
            ]
        }
    },
    {
        id: "fantasma_asesino",
        nombre: "Fantasma asesino",
        costo: 1,
        sprite: "fantasma_asesino",
        clase: "asesino",
        calidad: "LEGENDARIA",
        tipo: "HABILIDAD",
        enPoolRecompensa: true,
        descripcion: "Durante tu próximo turno, tus Ataques infligen el doble de daño.",
        efectos: [
            {
                tipo: "APLICAR_ESTADO",
                estadoId: "DOBLE_DANIO_PROXIMO_TURNO",
                valor: 1,
                objetivo: "PROPIO"
            }
        ],
        mejora: {
            costo: 0,
            descripcion: "Durante tu próximo turno, tus Ataques infligen el doble de daño.",
            efectos: [
                {
                    tipo: "APLICAR_ESTADO",
                    estadoId: "DOBLE_DANIO_PROXIMO_TURNO",
                    valor: 1,
                    objetivo: "PROPIO"
                }
            ]
        }
    },
    {
        id: "tormenta_de_dagas",
        nombre: "Tormenta de dagas",
        costo: 1,
        sprite: "tormenta_de_dagas",
        clase: "asesino",
        calidad: "LEGENDARIA",
        tipo: "HABILIDAD",
        enPoolRecompensa: true,
        descripcion: "Descarta toda tu mano. Añade 1 Daga a tu mano por cada carta descartada.",
        efectos: [{ tipo: "DESCARTAR_MANO_Y_AGREGAR_CARTAS", cartaId: "daga" }],
        mejora: {
            descripcion: "Descarta toda tu mano. Añade 1 Daga+ a tu mano por cada carta descartada.",
            efectos: [{ tipo: "DESCARTAR_MANO_Y_AGREGAR_CARTAS", cartaId: "daga+" }]
        }
    },
    {
        id: "trade",
        nombre: "Trade",
        costo: 1,
        sprite: "trade",
        clase: "asesino",
        calidad: "LEGENDARIA",
        tipo: "PODER",
        enPoolRecompensa: true,
        descripcion: "Al inicio de tu turno, roba 1 carta y descarta 1 carta.",
        efectos: [{ tipo: "APLICAR_ESTADO", estadoId: "TRADE", valor: 1, objetivo: "PROPIO" }],
        mejora: {
            costo: 0,
            descripcion: "Al inicio de tu turno, roba 1 carta y descarta 1 carta.",
            efectos: [{ tipo: "APLICAR_ESTADO", estadoId: "TRADE", valor: 1, objetivo: "PROPIO" }]
        }
    },
    {
        id: "descarga",
        nombre: "Descarga",
        costo: 1,
        sprite: "descarga",
        clase: "asesino",
        calidad: "LEGENDARIA",
        tipo: "ATAQUE",
        objetivoSeleccion: "ENEMIGO",
        enPoolRecompensa: true,
        descripcion: "Inflige {D} de daño. Descarta todas las cartas de tu mano que no sean Ataques.",
        efectos: [
            { tipo: "DANIO", valor: 14, objetivo: "ENEMIGO" },
            { tipo: "DESCARTAR_CARTAS_MANO_NO_TIPO", tipoConservar: "ATAQUE" }
        ],
        mejora: {
            descripcion: "Inflige {D} de daño. Descarta todas las cartas de tu mano que no sean Ataques.",
            efectos: [
                { tipo: "DANIO", valor: 18, objetivo: "ENEMIGO" },
                { tipo: "DESCARTAR_CARTAS_MANO_NO_TIPO", tipoConservar: "ATAQUE" }
            ]
        }
    },
    {
        id: "forma_espectral",
        nombre: "Forma espectral",
        costo: 3,
        sprite: "forma_espectral",
        clase: "asesino",
        calidad: "LEGENDARIA",
        tipo: "PODER",
        enPoolRecompensa: true,
        descripcion: "Gana 2 de Intangible. Al final de tu turno, pierdes 1 de Destreza.",
        efectos: [
            { tipo: "APLICAR_ESTADO", estadoId: "INTANGIBLE", valor: 2, objetivo: "PROPIO" },
            { tipo: "APLICAR_ESTADO", estadoId: "DETERIORO", valor: 1, objetivo: "PROPIO" }
        ],
        mejora: {
            descripcion: "Gana 3 de Intangible. Al final de tu turno, pierdes 1 de Destreza.",
            efectos: [
                { tipo: "APLICAR_ESTADO", estadoId: "INTANGIBLE", valor: 3, objetivo: "PROPIO" },
                { tipo: "APLICAR_ESTADO", estadoId: "DETERIORO", valor: 1, objetivo: "PROPIO" }
            ]
        }
    }
];
