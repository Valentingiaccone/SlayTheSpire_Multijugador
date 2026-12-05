import { ICartaData } from "../Cartas";

export const CARTAS_ASESINO: ICartaData[] = [
    // ================= TOKEN =================
    {
        id: "daga",
        nombre: "Daga",
        costo: 0,
        agotar: true,
        esDaga: true,
        sprite: "daga",
        clase: "asesino",
        calidad: "BASICA",
        enPoolRecompensa: false,
        objetivoSeleccion: "ENEMIGO",
        tipo: "ATAQUE",
        descripcion: "Inflige {D} de daño. Se agota.",
        efectos: [{ tipo: "DANIO", valor: 3, objetivo: "ENEMIGO", esDaga: true }],
        mejora: {
            descripcion: "Inflige {D} de daño. Se agota.",
            efectos: [{ tipo: "DANIO", valor: 4, objetivo: "ENEMIGO", esDaga: true }]
        }
    },

    // ================= COMUNES =================
    {
        id: "superviviente",
        nombre: "Superviviente",
        costo: 2,
        sprite: "superviviente",
        clase: "asesino",
        calidad: "COMUN",
        enPoolRecompensa: true,
        tipo: "HABILIDAD",
        descripcion: "Gana {B} de bloqueo y descarta 1 carta de tu mano.",
        efectos: [
            { tipo: "BLOQUEO", valor: 12, objetivo: "PROPIO" },
            { tipo: "SELECCIONAR_CARTAS_MANO", accion: "DESCARTAR", cantidad: 1 }
        ],
        mejora: {
            descripcion: "Gana {B} de bloqueo y descarta 1 carta de tu mano.",
            efectos: [
                { tipo: "BLOQUEO", valor: 15, objetivo: "PROPIO" },
                { tipo: "SELECCIONAR_CARTAS_MANO", accion: "DESCARTAR", cantidad: 1 }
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
        enPoolRecompensa: true,
        tipo: "HABILIDAD",
        descripcion: "Roba 3 cartas y luego descarta 1 carta de tu mano.",
        efectos: [
            { tipo: "ROBAR_CARTA", valor: 3, objetivo: "PROPIO" },
            { tipo: "SELECCIONAR_CARTAS_MANO", accion: "DESCARTAR", cantidad: 1 }
        ],
        mejora: {
            descripcion: "Roba 4 cartas y luego descarta 1 carta de tu mano.",
            efectos: [
                { tipo: "ROBAR_CARTA", valor: 4, objetivo: "PROPIO" },
                { tipo: "SELECCIONAR_CARTAS_MANO", accion: "DESCARTAR", cantidad: 1 }
            ]
        }
    },
    {
        id: "danza_de_dagas",
        nombre: "Danza de dagas",
        costo: 2,
        sprite: "danza_de_dagas",
        clase: "asesino",
        calidad: "COMUN",
        enPoolRecompensa: true,
        tipo: "HABILIDAD",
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
        costo: 2,
        sprite: "capa_y_daga",
        clase: "asesino",
        calidad: "COMUN",
        enPoolRecompensa: true,
        tipo: "HABILIDAD",
        descripcion: "Gana {B} de bloqueo y añade 1 Daga a tu mano.",
        efectos: [
            { tipo: "BLOQUEO", valor: 7, objetivo: "PROPIO" },
            { tipo: "AGREGAR_CARTA_A_MANO", cartaId: "daga", cantidad: 1 }
        ],
        mejora: {
            descripcion: "Gana {B} de bloqueo y añade 1 Daga a tu mano.",
            efectos: [
                { tipo: "BLOQUEO", valor: 9, objetivo: "PROPIO" },
                { tipo: "AGREGAR_CARTA_A_MANO", cartaId: "daga", cantidad: 1 }
            ]
        }
    },
    {
        id: "lanzamiento_de_daga",
        nombre: "Lanzamiento de daga",
        costo: 2,
        sprite: "lanzamiento_de_daga",
        clase: "asesino",
        calidad: "COMUN",
        enPoolRecompensa: true,
        objetivoSeleccion: "ENEMIGO",
        tipo: "ATAQUE",
        descripcion: "Inflige {D} de daño, roba 1 carta y luego descarta 1 carta de tu mano.",
        efectos: [
            { tipo: "DANIO", valor: 11, objetivo: "ENEMIGO" },
            { tipo: "ROBAR_CARTA", valor: 1, objetivo: "PROPIO" },
            { tipo: "SELECCIONAR_CARTAS_MANO", accion: "DESCARTAR", cantidad: 1 }
        ],
        mejora: {
            descripcion: "Inflige {D} de daño, roba 1 carta y luego descarta 1 carta de tu mano.",
            efectos: [
                { tipo: "DANIO", valor: 14, objetivo: "ENEMIGO" },
                { tipo: "ROBAR_CARTA", valor: 1, objetivo: "PROPIO" },
                { tipo: "SELECCIONAR_CARTAS_MANO", accion: "DESCARTAR", cantidad: 1 }
            ]
        }
    },

    // ================= ÉPICAS =================
    {
        id: "precision",
        nombre: "Precisión",
        costo: 4,
        sprite: "precision",
        clase: "asesino",
        calidad: "EPICA",
        enPoolRecompensa: true,
        tipo: "PODER",
        descripcion: "Aplica Buen Golpe: al lograr 75% o más en proximidad, añadís 1 Daga a tu mano.",
        efectos: [{ tipo: "APLICAR_ESTADO", estadoId: "BUEN_GOLPE", valor: 1, objetivo: "PROPIO" }],
        mejora: {
            costo: 3,
            descripcion:
                "Aplica Buen Golpe: al lograr 75% o más en proximidad, añadís 1 Daga a tu mano.",
            efectos: [
                { tipo: "APLICAR_ESTADO", estadoId: "BUEN_GOLPE", valor: 1, objetivo: "PROPIO" }
            ]
        }
    },
    {
        id: "dagas_filosas",
        nombre: "Dagas filosas",
        costo: 4,
        sprite: "dagas_filosas",
        clase: "asesino",
        calidad: "EPICA",
        enPoolRecompensa: true,
        tipo: "PODER",
        descripcion: "Todos los aliados ganan 3 de Daga Filosa (las Dagas infligen +3 de daño).",
        efectos: [
            { tipo: "APLICAR_ESTADO", estadoId: "DAGA_FILOSA", valor: 3, objetivo: "TODOS_ALIADOS" }
        ],
        mejora: {
            costo: 3,
            descripcion:
                "Todos los aliados ganan 3 de Daga Filosa (las Dagas infligen +3 de daño).",
            efectos: [
                {
                    tipo: "APLICAR_ESTADO",
                    estadoId: "DAGA_FILOSA",
                    valor: 3,
                    objetivo: "TODOS_ALIADOS"
                }
            ]
        }
    },
    {
        id: "manos_cortadas",
        nombre: "Manos cortadas",
        costo: 6,
        sprite: "manos_cortadas",
        clase: "asesino",
        calidad: "EPICA",
        enPoolRecompensa: true,
        tipo: "HABILIDAD",
        descripcion: "Llena la mano de todos los aliados vivos hasta 8 cartas con Dagas.",
        efectos: [{ tipo: "LLENAR_MANO_CON_CARTA", cartaId: "daga", objetivo: "TODOS_ALIADOS" }],
        mejora: {
            costo: 5,
            descripcion: "Llena la mano de todos los aliados vivos hasta 8 cartas con Dagas.",
            efectos: [{ tipo: "LLENAR_MANO_CON_CARTA", cartaId: "daga", objetivo: "TODOS_ALIADOS" }]
        }
    },
    {
        id: "golpe_extra",
        nombre: "Golpe extra",
        costo: 3,
        sprite: "golpe_extra",
        clase: "asesino",
        calidad: "EPICA",
        enPoolRecompensa: true,
        objetivoSeleccion: "ENEMIGO",
        tipo: "ATAQUE",
        descripcion:
            "Inflige {D} de daño. Por esta fase de cartas, cada carta que jugás inflige 3 de daño al enemigo.",
        efectos: [
            { tipo: "DANIO", valor: 6, objetivo: "ENEMIGO" },
            {
                tipo: "APLICAR_ESTADO",
                estadoId: "ATACAR_AL_JUGAR_TEMPORAL",
                valor: 3,
                objetivo: "PROPIO"
            }
        ],
        mejora: {
            descripcion:
                "Inflige {D} de daño. Por esta fase de cartas, cada carta que jugás inflige 4 de daño al enemigo.",
            efectos: [
                { tipo: "DANIO", valor: 8, objetivo: "ENEMIGO" },
                {
                    tipo: "APLICAR_ESTADO",
                    estadoId: "ATACAR_AL_JUGAR_TEMPORAL",
                    valor: 4,
                    objetivo: "PROPIO"
                }
            ]
        }
    },
    {
        id: "ultra_golpe",
        nombre: "Ultra golpe",
        costo: 10,
        reduccionCostoPorDescarteTurno: 2,
        sprite: "ultra_golpe",
        clase: "asesino",
        calidad: "EPICA",
        enPoolRecompensa: true,
        objetivoSeleccion: "ENEMIGO",
        tipo: "ATAQUE",
        descripcion: "Cuesta 2 menos por cada carta descartada este turno. Inflige {D} de daño 3 veces.",
        efectos: [{ tipo: "DANIO", valor: 12, objetivo: "ENEMIGO", repeticiones: 3 }],
        mejora: {
            descripcion:
                "Cuesta 2 menos por cada carta descartada este turno. Inflige {D} de daño 3 veces.",
            efectos: [{ tipo: "DANIO", valor: 13, objetivo: "ENEMIGO", repeticiones: 3 }]
        }
    },
    {
        id: "finalizacion",
        nombre: "Finalización",
        costo: 3,
        sprite: "finalizacion",
        clase: "asesino",
        calidad: "EPICA",
        enPoolRecompensa: true,
        objetivoSeleccion: "ENEMIGO",
        tipo: "ATAQUE",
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
            costo: 2,
            descripcion: "Inflige {D} de daño por cada Ataque jugado este turno.",
            efectos: [
                {
                    tipo: "DANIO",
                    valor: 6,
                    objetivo: "ENEMIGO",
                    repeticionesDinamicas: "ATAQUES_JUGADOS_TURNO"
                }
            ]
        }
    },
    {
        id: "dagas_infinitas",
        nombre: "Dagas infinitas",
        costo: 1,
        innato: true,
        sprite: "dagas_infinitas",
        clase: "asesino",
        calidad: "EPICA",
        enPoolRecompensa: true,
        tipo: "PODER",
        descripcion: "Innato. Al inicio de cada turno de cartas, añade 1 Daga a tu mano.",
        efectos: [
            { tipo: "APLICAR_ESTADO", estadoId: "INVOCACION_DE_DAGA", valor: 1, objetivo: "PROPIO" }
        ],
        mejora: {
            costo: 0,
            innato: true,
            descripcion: "Innato. Al inicio de cada turno de cartas, añade 1 Daga a tu mano.",
            efectos: [
                {
                    tipo: "APLICAR_ESTADO",
                    estadoId: "INVOCACION_DE_DAGA",
                    valor: 1,
                    objetivo: "PROPIO"
                }
            ]
        }
    },

    // ================= LEGENDARIAS =================
    {
        id: "adrenalina",
        nombre: "Adrenalina",
        costo: 0,
        agotar: true,
        sprite: "adrenalina",
        clase: "asesino",
        calidad: "LEGENDARIA",
        enPoolRecompensa: true,
        tipo: "HABILIDAD",
        descripcion: "Gana 1 de energía y roba 2 cartas. Se agota.",
        efectos: [
            { tipo: "GANAR_ENERGIA", valor: 1, objetivo: "PROPIO" },
            { tipo: "ROBAR_CARTA", valor: 2, objetivo: "PROPIO" }
        ],
        mejora: {
            descripcion: "Gana 2 de energía y roba 2 cartas. Se agota.",
            efectos: [
                { tipo: "GANAR_ENERGIA", valor: 2, objetivo: "PROPIO" },
                { tipo: "ROBAR_CARTA", valor: 2, objetivo: "PROPIO" }
            ]
        }
    },
    {
        id: "bloqueo_regenerativo",
        nombre: "Bloqueo regenerativo",
        costo: 3,
        sprite: "bloqueo_regenerativo",
        clase: "asesino",
        calidad: "LEGENDARIA",
        enPoolRecompensa: true,
        tipo: "PODER",
        descripcion: "Cada vez que jugás una carta, ganás 1 de bloqueo.",
        efectos: [
            {
                tipo: "APLICAR_ESTADO",
                estadoId: "BLOQUEO_REGENERATIVO",
                valor: 1,
                objetivo: "PROPIO"
            }
        ],
        mejora: {
            costo: 2,
            descripcion: "Cada vez que jugás una carta, ganás 1 de bloqueo.",
            efectos: [
                {
                    tipo: "APLICAR_ESTADO",
                    estadoId: "BLOQUEO_REGENERATIVO",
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
        enPoolRecompensa: true,
        tipo: "HABILIDAD",
        descripcion: "Descarta toda tu mano y añade 1 Daga a tu mano por cada carta descartada.",
        efectos: [{ tipo: "DESCARTAR_MANO_Y_AGREGAR_CARTAS", cartaId: "daga" }],
        mejora: {
            costo: 0,
            descripcion: "Descarta toda tu mano y añade 1 Daga a tu mano por cada carta descartada.",
            efectos: [{ tipo: "DESCARTAR_MANO_Y_AGREGAR_CARTAS", cartaId: "daga" }]
        }
    }
];
