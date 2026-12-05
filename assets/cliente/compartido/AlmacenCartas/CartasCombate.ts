import { ICartaData } from "../Cartas";

export const CARTAS_COMBATE: ICartaData[] = [
    // ================= COMUNES =================
    {
        id: "golpe",
        nombre: "Golpe",
        costo: 1,
        sprite: "golpe_combate",
        clase: "combate",
        calidad: "COMUN",
        esInicial: true,
        enPoolRecompensa: false,
        objetivoSeleccion: "ENEMIGO",
        tipo: "ATAQUE",
        descripcion: "Inflige {D} de daño.",
        efectos: [{ tipo: "DANIO", valor: 6, objetivo: "ENEMIGO" }],
        mejora: {
            descripcion: "Inflige {D} de daño.",
            efectos: [{ tipo: "DANIO", valor: 9, objetivo: "ENEMIGO" }]
        }
    },
    {
        id: "escudo",
        nombre: "Escudo",
        costo: 1,
        sprite: "defender_combate",
        clase: "combate",
        calidad: "COMUN",
        esInicial: true,
        enPoolRecompensa: false,
        tipo: "HABILIDAD",
        descripcion: "Gana {B} de bloqueo.",
        efectos: [{ tipo: "BLOQUEO", valor: 5, objetivo: "PROPIO" }],
        mejora: {
            descripcion: "Gana {B} de bloqueo.",
            efectos: [{ tipo: "BLOQUEO", valor: 8, objetivo: "PROPIO" }]
        }
    },
    {
        id: "golpe_fuerte",
        nombre: "Golpe fuerte",
        costo: 2,
        sprite: "golpe_fuerte_combate",
        clase: "combate",
        calidad: "COMUN",
        enPoolRecompensa: true,
        objetivoSeleccion: "ENEMIGO",
        tipo: "ATAQUE",
        descripcion: "Inflige {D} de daño.",
        efectos: [{ tipo: "DANIO", valor: 12, objetivo: "ENEMIGO" }],
        mejora: {
            descripcion: "Inflige {D} de daño.",
            efectos: [{ tipo: "DANIO", valor: 15, objetivo: "ENEMIGO" }]
        }
    },
    {
        id: "escudo_grande",
        nombre: "Escudo grande",
        costo: 2,
        sprite: "escudo_grande",
        clase: "combate",
        calidad: "COMUN",
        enPoolRecompensa: true,
        tipo: "HABILIDAD",
        descripcion: "Gana {B} de bloqueo.",
        efectos: [{ tipo: "BLOQUEO", valor: 10, objetivo: "PROPIO" }],
        mejora: {
            descripcion: "Gana {B} de bloqueo.",
            efectos: [{ tipo: "BLOQUEO", valor: 13, objetivo: "PROPIO" }]
        }
    },
    {
        id: "golpe_muy_fuerte",
        nombre: "Golpe muy fuerte",
        costo: 3,
        sprite: "golpe_muy_fuerte",
        clase: "combate",
        calidad: "COMUN",
        enPoolRecompensa: true,
        objetivoSeleccion: "ENEMIGO",
        tipo: "ATAQUE",
        descripcion: "Inflige {D} de daño.",
        efectos: [{ tipo: "DANIO", valor: 18, objetivo: "ENEMIGO" }],
        mejora: {
            descripcion: "Inflige {D} de daño.",
            efectos: [{ tipo: "DANIO", valor: 22, objetivo: "ENEMIGO" }]
        }
    },
    {
        id: "bash",
        nombre: "Bash",
        costo: 3,
        sprite: "bash",
        clase: "combate",
        calidad: "COMUN",
        esInicial: true,
        enPoolRecompensa: false,
        objetivoSeleccion: "ENEMIGO",
        tipo: "ATAQUE",
        descripcion: "Inflige {D} de daño y aplica 2 de Vulnerable.",
        efectos: [
            { tipo: "DANIO", valor: 8, objetivo: "ENEMIGO" },
            { tipo: "APLICAR_ESTADO", estadoId: "VULNERABLE", valor: 2, objetivo: "ENEMIGO" }
        ],
        mejora: {
            descripcion: "Inflige {D} de daño y aplica 3 de Vulnerable.",
            efectos: [
                { tipo: "DANIO", valor: 11, objetivo: "ENEMIGO" },
                { tipo: "APLICAR_ESTADO", estadoId: "VULNERABLE", valor: 3, objetivo: "ENEMIGO" }
            ]
        }
    },
    {
        id: "golpe_de_hierro",
        nombre: "Golpe de hierro",
        costo: 4,
        sprite: "onda_de_hierro",
        clase: "combate",
        calidad: "COMUN",
        enPoolRecompensa: true,
        objetivoSeleccion: "ENEMIGO",
        tipo: "ATAQUE",
        descripcion: "Inflige {D} de daño y gana {B} de bloqueo.",
        efectos: [
            { tipo: "DANIO", valor: 10, objetivo: "ENEMIGO" },
            { tipo: "BLOQUEO", valor: 10, objetivo: "PROPIO" }
        ],
        mejora: {
            descripcion: "Inflige {D} de daño y gana {B} de bloqueo.",
            efectos: [
                { tipo: "DANIO", valor: 12, objetivo: "ENEMIGO" },
                { tipo: "BLOQUEO", valor: 12, objetivo: "PROPIO" }
            ]
        }
    },
    {
        id: "golpe_super_fuerte",
        nombre: "Golpe super fuerte",
        costo: 5,
        sprite: "golpe_super_fuerte",
        clase: "combate",
        calidad: "COMUN",
        enPoolRecompensa: true,
        objetivoSeleccion: "ENEMIGO",
        tipo: "ATAQUE",
        descripcion: "Inflige {D} de daño.",
        efectos: [{ tipo: "DANIO", valor: 35, objetivo: "ENEMIGO" }],
        mejora: {
            descripcion: "Inflige {D} de daño.",
            efectos: [{ tipo: "DANIO", valor: 40, objetivo: "ENEMIGO" }]
        }
    },
    {
        id: "super_escudo",
        nombre: "Super escudo",
        costo: 6,
        sprite: "super_escudo",
        clase: "combate",
        calidad: "COMUN",
        enPoolRecompensa: true,
        tipo: "HABILIDAD",
        descripcion: "Gana {B} de bloqueo.",
        efectos: [{ tipo: "BLOQUEO", valor: 34, objetivo: "PROPIO" }],
        mejora: {
            descripcion: "Gana {B} de bloqueo.",
            efectos: [{ tipo: "BLOQUEO", valor: 39, objetivo: "PROPIO" }]
        }
    },

    // ================= ÉPICAS =================
    {
        id: "golpe_hiper_fuerte",
        nombre: "Golpe hiper fuerte",
        costo: 7,
        sprite: "golpe_hiper_fuerte",
        clase: "combate",
        calidad: "EPICA",
        enPoolRecompensa: true,
        objetivoSeleccion: "ENEMIGO",
        tipo: "ATAQUE",
        descripcion: "Inflige {D} de daño.",
        efectos: [{ tipo: "DANIO", valor: 48, objetivo: "ENEMIGO" }],
        mejora: {
            descripcion: "Inflige {D} de daño.",
            efectos: [{ tipo: "DANIO", valor: 55, objetivo: "ENEMIGO" }]
        }
    },
    {
        id: "golpe_definitivo",
        nombre: "Golpe definitivo",
        costo: 10,
        sprite: "golpe_definitivo",
        clase: "combate",
        calidad: "EPICA",
        enPoolRecompensa: true,
        objetivoSeleccion: "ENEMIGO",
        tipo: "ATAQUE",
        descripcion: "Inflige {D} de daño.",
        efectos: [{ tipo: "DANIO", valor: 75, objetivo: "ENEMIGO" }],
        mejora: {
            descripcion: "Inflige {D} de daño.",
            efectos: [{ tipo: "DANIO", valor: 85, objetivo: "ENEMIGO" }]
        }
    },
    {
        id: "recarga_en_la_recamara",
        nombre: "Recarga en la recámara",
        costo: 1,
        sprite: "recarga_en_la_recamara",
        clase: "combate",
        calidad: "EPICA",
        enPoolRecompensa: true,
        tipo: "HABILIDAD",
        descripcion: "Roba 2 cartas.",
        efectos: [{ tipo: "ROBAR_CARTA", valor: 2, objetivo: "PROPIO" }],
        mejora: {
            costo: 0,
            descripcion: "Roba 2 cartas.",
            efectos: [{ tipo: "ROBAR_CARTA", valor: 2, objetivo: "PROPIO" }]
        }
    },
    {
        id: "escudo_doble",
        nombre: "Escudo doble",
        costo: 3,
        sprite: "escudo_doble",
        clase: "combate",
        calidad: "EPICA",
        enPoolRecompensa: true,
        tipo: "HABILIDAD",
        descripcion: "Duplica tu bloqueo actual.",
        efectos: [{ tipo: "DUPLICAR_BLOQUEO", objetivo: "PROPIO" }],
        mejora: {
            costo: 2,
            descripcion: "Duplica tu bloqueo actual.",
            efectos: [{ tipo: "DUPLICAR_BLOQUEO", objetivo: "PROPIO" }]
        }
    },
    {
        id: "intimidar",
        nombre: "Intimidar",
        costo: 3,
        agotar: true,
        sprite: "intimidar",
        clase: "combate",
        calidad: "EPICA",
        enPoolRecompensa: true,
        objetivoSeleccion: "ENEMIGO",
        tipo: "HABILIDAD",
        descripcion: "Aplica 1 de Débil al enemigo. Se agota.",
        efectos: [{ tipo: "APLICAR_ESTADO", estadoId: "DEBIL", valor: 1, objetivo: "ENEMIGO" }],
        mejora: {
            descripcion: "Aplica 2 de Débil al enemigo. Se agota.",
            efectos: [{ tipo: "APLICAR_ESTADO", estadoId: "DEBIL", valor: 2, objetivo: "ENEMIGO" }]
        }
    },

    // ================= LEGENDARIAS =================
    {
        id: "ofrenda",
        nombre: "Ofrenda",
        costo: 1,
        agotar: true,
        sprite: "ofrenda",
        clase: "combate",
        calidad: "LEGENDARIA",
        enPoolRecompensa: true,
        tipo: "HABILIDAD",
        descripcion: "Perdés 6 de HP, ganás 3 de energía y robás 3 cartas. Se agota.",
        efectos: [
            { tipo: "PERDER_HP", valor: 6, objetivo: "PROPIO" },
            { tipo: "GANAR_ENERGIA", valor: 3, objetivo: "PROPIO" },
            { tipo: "ROBAR_CARTA", valor: 3, objetivo: "PROPIO" }
        ],
        mejora: {
            descripcion: "Perdés 2 de HP, ganás 3 de energía y robás 3 cartas. Se agota.",
            efectos: [
                { tipo: "PERDER_HP", valor: 2, objetivo: "PROPIO" },
                { tipo: "GANAR_ENERGIA", valor: 3, objetivo: "PROPIO" },
                { tipo: "ROBAR_CARTA", valor: 3, objetivo: "PROPIO" }
            ]
        }
    },
    {
        id: "golpe_preciso",
        nombre: "Golpe preciso",
        costo: 7,
        sprite: "golpe_preciso",
        clase: "combate",
        calidad: "LEGENDARIA",
        enPoolRecompensa: true,
        objetivoSeleccion: "ENEMIGO",
        tipo: "ATAQUE",
        descripcion:
            "Inflige {D} de daño. Aplica 3 Vulnerable, 3 Débil y 3 Frágil al enemigo. Ganás 1 de Fuerza.",
        efectos: [
            { tipo: "DANIO", valor: 25, objetivo: "ENEMIGO" },
            { tipo: "APLICAR_ESTADO", estadoId: "VULNERABLE", valor: 3, objetivo: "ENEMIGO" },
            { tipo: "APLICAR_ESTADO", estadoId: "DEBIL", valor: 3, objetivo: "ENEMIGO" },
            { tipo: "APLICAR_ESTADO", estadoId: "FRAGIL", valor: 3, objetivo: "ENEMIGO" },
            { tipo: "APLICAR_ESTADO", estadoId: "FUERZA", valor: 1, objetivo: "PROPIO" }
        ],
        mejora: {
            descripcion:
                "Inflige {D} de daño. Aplica 4 Vulnerable, 4 Débil y 4 Frágil al enemigo. Ganás 2 de Fuerza.",
            efectos: [
                { tipo: "DANIO", valor: 30, objetivo: "ENEMIGO" },
                { tipo: "APLICAR_ESTADO", estadoId: "VULNERABLE", valor: 4, objetivo: "ENEMIGO" },
                { tipo: "APLICAR_ESTADO", estadoId: "DEBIL", valor: 4, objetivo: "ENEMIGO" },
                { tipo: "APLICAR_ESTADO", estadoId: "FRAGIL", valor: 4, objetivo: "ENEMIGO" },
                { tipo: "APLICAR_ESTADO", estadoId: "FUERZA", valor: 2, objetivo: "PROPIO" }
            ]
        }
    },
    {
        id: "combustion",
        nombre: "Combustión",
        costo: 3,
        sprite: "combustion",
        clase: "combate",
        calidad: "LEGENDARIA",
        enPoolRecompensa: true,
        tipo: "PODER",
        descripcion: "Al inicio de tu turno perdés 1 de HP e infligís 15 de daño al enemigo.",
        efectos: [
            { tipo: "APLICAR_ESTADO", estadoId: "COMBUSTION", valor: 1, objetivo: "PROPIO" }
        ],
        mejora: {
            costo: 2,
            descripcion: "Al inicio de tu turno perdés 1 de HP e infligís 15 de daño al enemigo.",
            efectos: [
                { tipo: "APLICAR_ESTADO", estadoId: "COMBUSTION", valor: 1, objetivo: "PROPIO" }
            ]
        }
    },

    // ================= ÚNICA DE SHELLY =================
    {
        id: "escopetazo_final",
        nombre: "Escopetazo final",
        costo: 20,
        reduccionCostoPorTurnoEnMano: 1,
        requiereEnemigoHpMaximo: 70,
        sprite: "escopetazo_final",
        clase: "shelly",
        personajeUnico: "SHELLY",
        calidad: "LEGENDARIA",
        enPoolRecompensa: true,
        objetivoSeleccion: "ENEMIGO",
        tipo: "ATAQUE",
        descripcion:
            "Al inicio de tu turno en mano cuesta 1 menos por el combate. Solo jugable si el enemigo tiene ≤ 70 HP. Inflige {D} de daño.",
        efectos: [{ tipo: "DANIO", valor: 70, objetivo: "ENEMIGO" }],
        mejora: {
            requiereEnemigoHpMaximo: 85,
            descripcion:
                "Al inicio de tu turno en mano cuesta 1 menos por el combate. Solo jugable si el enemigo tiene ≤ 85 HP. Inflige {D} de daño.",
            efectos: [{ tipo: "DANIO", valor: 85, objetivo: "ENEMIGO" }]
        }
    }
];
