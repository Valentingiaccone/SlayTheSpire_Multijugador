"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CARTAS_VENENO = void 0;
exports.CARTAS_VENENO = [
    // ================= COMUNES =================
    {
        id: "neutralizar",
        nombre: "Neutralizar",
        costo: 1,
        sprite: "neutralizar",
        clase: "veneno",
        calidad: "COMUN",
        enPoolRecompensa: true,
        objetivoSeleccion: "ENEMIGO",
        tipo: "ATAQUE",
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
        id: "maleficio",
        nombre: "Maleficio",
        costo: 2,
        sprite: "maleficio",
        clase: "veneno",
        calidad: "COMUN",
        enPoolRecompensa: true,
        objetivoSeleccion: "ENEMIGO",
        tipo: "ATAQUE",
        descripcion: "Inflige {D} de daño. Si el enemigo ya tenía Veneno, inflige {D} de daño otra vez.",
        efectos: [
            {
                tipo: "CONDICIONAL",
                condicion: { tipo: "TIENE_ESTADO", objetivo: "ENEMIGO", estadoId: "VENENO", minimo: 1 },
                efectosSiCumple: [{ tipo: "DANIO", valor: 7, objetivo: "ENEMIGO", repeticiones: 2 }],
                efectosSiNoCumple: [{ tipo: "DANIO", valor: 7, objetivo: "ENEMIGO" }]
            }
        ],
        mejora: {
            descripcion: "Inflige {D} de daño. Si el enemigo ya tenía Veneno, inflige {D} de daño otra vez.",
            efectos: [
                {
                    tipo: "CONDICIONAL",
                    condicion: {
                        tipo: "TIENE_ESTADO",
                        objetivo: "ENEMIGO",
                        estadoId: "VENENO",
                        minimo: 1
                    },
                    efectosSiCumple: [
                        { tipo: "DANIO", valor: 8, objetivo: "ENEMIGO", repeticiones: 2 }
                    ],
                    efectosSiNoCumple: [{ tipo: "DANIO", valor: 8, objetivo: "ENEMIGO" }]
                }
            ]
        }
    },
    {
        id: "pocima_venenosa",
        nombre: "Pócima venenosa",
        costo: 4,
        sprite: "pocima_venenosa",
        clase: "veneno",
        calidad: "COMUN",
        enPoolRecompensa: true,
        objetivoSeleccion: "ENEMIGO",
        tipo: "HABILIDAD",
        descripcion: "Aplica 6 de Veneno al enemigo.",
        efectos: [{ tipo: "APLICAR_ESTADO", estadoId: "VENENO", valor: 6, objetivo: "ENEMIGO" }],
        mejora: {
            descripcion: "Aplica 7 de Veneno al enemigo.",
            efectos: [{ tipo: "APLICAR_ESTADO", estadoId: "VENENO", valor: 7, objetivo: "ENEMIGO" }]
        }
    },
    {
        id: "esquivar_y_rodar",
        nombre: "Esquivar y rodar",
        costo: 2,
        sprite: "esquivar_y_rodar",
        clase: "veneno",
        calidad: "COMUN",
        enPoolRecompensa: true,
        tipo: "HABILIDAD",
        descripcion: "Gana {B} de bloqueo ahora y {B} de bloqueo al inicio del próximo turno.",
        efectos: [
            { tipo: "BLOQUEO", valor: 5, objetivo: "PROPIO" },
            {
                tipo: "APLICAR_ESTADO",
                estadoId: "BLOQUEO_SIGUIENTE_TURNO",
                valor: 5,
                objetivo: "PROPIO"
            }
        ],
        mejora: {
            descripcion: "Gana {B} de bloqueo ahora y {B} de bloqueo al inicio del próximo turno.",
            efectos: [
                { tipo: "BLOQUEO", valor: 6, objetivo: "PROPIO" },
                {
                    tipo: "APLICAR_ESTADO",
                    estadoId: "BLOQUEO_SIGUIENTE_TURNO",
                    valor: 6,
                    objetivo: "PROPIO"
                }
            ]
        }
    },
    {
        id: "daga_venenosa",
        nombre: "Daga venenosa",
        costo: 2,
        sprite: "daga_venenosa",
        clase: "veneno",
        calidad: "COMUN",
        enPoolRecompensa: true,
        objetivoSeleccion: "ENEMIGO",
        tipo: "ATAQUE",
        descripcion: "Inflige {D} de daño y aplica 3 de Veneno.",
        efectos: [
            { tipo: "DANIO", valor: 6, objetivo: "ENEMIGO" },
            { tipo: "APLICAR_ESTADO", estadoId: "VENENO", valor: 3, objetivo: "ENEMIGO" }
        ],
        mejora: {
            descripcion: "Inflige {D} de daño y aplica 4 de Veneno.",
            efectos: [
                { tipo: "DANIO", valor: 7, objetivo: "ENEMIGO" },
                { tipo: "APLICAR_ESTADO", estadoId: "VENENO", valor: 4, objetivo: "ENEMIGO" }
            ]
        }
    },
    // ================= ÉPICAS =================
    {
        id: "veneno_enorme",
        nombre: "Veneno enorme",
        costo: 7,
        sprite: "veneno_enorme",
        clase: "veneno",
        calidad: "EPICA",
        enPoolRecompensa: true,
        objetivoSeleccion: "ENEMIGO",
        tipo: "HABILIDAD",
        descripcion: "Aplica 9 de Veneno al enemigo.",
        efectos: [{ tipo: "APLICAR_ESTADO", estadoId: "VENENO", valor: 9, objetivo: "ENEMIGO" }],
        mejora: {
            descripcion: "Aplica 10 de Veneno al enemigo.",
            efectos: [{ tipo: "APLICAR_ESTADO", estadoId: "VENENO", valor: 10, objetivo: "ENEMIGO" }]
        }
    },
    {
        id: "veneno_doble",
        nombre: "Veneno doble",
        costo: 5,
        agotar: true,
        sprite: "veneno_doble",
        clase: "veneno",
        calidad: "EPICA",
        enPoolRecompensa: true,
        objetivoSeleccion: "ENEMIGO",
        tipo: "HABILIDAD",
        descripcion: "Duplica el Veneno actual del enemigo. Se agota.",
        efectos: [
            { tipo: "MULTIPLICAR_ESTADO", estadoId: "VENENO", multiplicador: 2, objetivo: "ENEMIGO" }
        ],
        mejora: {
            costo: 4,
            descripcion: "Duplica el Veneno actual del enemigo. Se agota.",
            efectos: [
                {
                    tipo: "MULTIPLICAR_ESTADO",
                    estadoId: "VENENO",
                    multiplicador: 2,
                    objetivo: "ENEMIGO"
                }
            ]
        }
    },
    {
        id: "concentracion",
        nombre: "Concentración",
        costo: 1,
        sprite: "concentracion",
        clase: "veneno",
        calidad: "EPICA",
        enPoolRecompensa: true,
        tipo: "HABILIDAD",
        descripcion: "Descarta 3 cartas de tu mano y ganás 3 de energía.",
        efectos: [
            { tipo: "GANAR_ENERGIA", valor: 3, objetivo: "PROPIO" },
            { tipo: "SELECCIONAR_CARTAS_MANO", accion: "DESCARTAR", cantidad: 3 }
        ],
        mejora: {
            costo: 0,
            descripcion: "Descarta 3 cartas de tu mano y ganás 3 de energía.",
            efectos: [
                { tipo: "GANAR_ENERGIA", valor: 3, objetivo: "PROPIO" },
                { tipo: "SELECCIONAR_CARTAS_MANO", accion: "DESCARTAR", cantidad: 3 }
            ]
        }
    },
    {
        id: "golpe_debilitador",
        nombre: "Golpe debilitador",
        costo: 3,
        sprite: "golpe_debilitador",
        clase: "veneno",
        calidad: "EPICA",
        enPoolRecompensa: true,
        objetivoSeleccion: "ENEMIGO",
        tipo: "HABILIDAD",
        descripcion: "Gana {B} de bloqueo y aplica 2 de Débil al enemigo.",
        efectos: [
            { tipo: "BLOQUEO", valor: 13, objetivo: "PROPIO" },
            { tipo: "APLICAR_ESTADO", estadoId: "DEBIL", valor: 2, objetivo: "ENEMIGO" }
        ],
        mejora: {
            descripcion: "Gana {B} de bloqueo y aplica 3 de Débil al enemigo.",
            efectos: [
                { tipo: "BLOQUEO", valor: 16, objetivo: "PROPIO" },
                { tipo: "APLICAR_ESTADO", estadoId: "DEBIL", valor: 3, objetivo: "ENEMIGO" }
            ]
        }
    },
    {
        id: "veneno_infinito",
        nombre: "Veneno infinito",
        costo: 2,
        sprite: "veneno_infinito",
        clase: "veneno",
        calidad: "EPICA",
        enPoolRecompensa: true,
        tipo: "PODER",
        descripcion: "Al inicio de cada turno, aplica 2 de Veneno al enemigo.",
        efectos: [
            { tipo: "APLICAR_ESTADO", estadoId: "VENENO_INICIAL", valor: 2, objetivo: "PROPIO" }
        ],
        mejora: {
            descripcion: "Al inicio de cada turno, aplica 3 de Veneno al enemigo.",
            efectos: [
                { tipo: "APLICAR_ESTADO", estadoId: "VENENO_INICIAL", valor: 3, objetivo: "PROPIO" }
            ]
        }
    },
    // ================= LEGENDARIAS =================
    {
        id: "pesadilla",
        nombre: "Pesadilla",
        costo: 5,
        agotar: true,
        sprite: "pesadilla",
        clase: "veneno",
        calidad: "LEGENDARIA",
        enPoolRecompensa: true,
        tipo: "HABILIDAD",
        descripcion: "Elegí 1 carta de tu mano y mezclá 3 copias en tu pila de robo. Se agota.",
        efectos: [
            {
                tipo: "SELECCIONAR_CARTAS_MANO",
                accion: "COPIAR_A_PILA_ROBO",
                cantidad: 1,
                copias: 3
            }
        ],
        mejora: {
            costo: 4,
            descripcion: "Elegí 1 carta de tu mano y mezclá 3 copias en tu pila de robo. Se agota.",
            efectos: [
                {
                    tipo: "SELECCIONAR_CARTAS_MANO",
                    accion: "COPIAR_A_PILA_ROBO",
                    cantidad: 1,
                    copias: 3
                }
            ]
        }
    },
    // ================= ÚNICAS DE CROW =================
    {
        id: "cuervo",
        nombre: "Cuervo",
        costo: 4,
        sprite: "cuervo",
        clase: "crow",
        personajeUnico: "CROW",
        calidad: "EPICA",
        enPoolRecompensa: true,
        objetivoSeleccion: "ENEMIGO",
        tipo: "HABILIDAD",
        descripcion: "Aplica 6 de Veneno y 2 de Débil al enemigo.",
        efectos: [
            { tipo: "APLICAR_ESTADO", estadoId: "VENENO", valor: 6, objetivo: "ENEMIGO" },
            { tipo: "APLICAR_ESTADO", estadoId: "DEBIL", valor: 2, objetivo: "ENEMIGO" }
        ],
        mejora: {
            descripcion: "Aplica 7 de Veneno y 3 de Débil al enemigo.",
            efectos: [
                { tipo: "APLICAR_ESTADO", estadoId: "VENENO", valor: 7, objetivo: "ENEMIGO" },
                { tipo: "APLICAR_ESTADO", estadoId: "DEBIL", valor: 3, objetivo: "ENEMIGO" }
            ]
        }
    },
    {
        id: "dagas_venenosas",
        nombre: "Dagas venenosas",
        costo: 3,
        sprite: "dagas_venenosas",
        clase: "crow",
        personajeUnico: "CROW",
        calidad: "EPICA",
        enPoolRecompensa: true,
        tipo: "PODER",
        descripcion: "Cada vez que una Daga inflige daño al HP del enemigo, le aplica 1 de Veneno.",
        efectos: [
            { tipo: "APLICAR_ESTADO", estadoId: "DAGAS_VENENOSAS", valor: 1, objetivo: "PROPIO" }
        ],
        mejora: {
            costo: 2,
            descripcion: "Cada vez que una Daga inflige daño al HP del enemigo, le aplica 1 de Veneno.",
            efectos: [
                { tipo: "APLICAR_ESTADO", estadoId: "DAGAS_VENENOSAS", valor: 1, objetivo: "PROPIO" }
            ]
        }
    }
];
