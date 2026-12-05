"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RELIQUIAS_INICIALES = void 0;
exports.RELIQUIAS_INICIALES = [
    {
        id: "bandita",
        nombre: "Bandita",
        descripcion: "Al finalizar un combate, cura 8 de HP.",
        icono: "reliquia_bandita",
        clase: "shelly",
        calidad: "INICIAL",
        enPoolRecompensa: false,
        trigger: "AL_FINALIZAR_COMBATE",
        efectos: [{ tipo: "CURAR_HP", valor: 8, objetivo: "PROPIO" }]
    },
    {
        id: "veneno",
        nombre: "Veneno",
        descripcion: "Cada vez que inflijas daño de ataque a un enemigo, le aplica 1 de Veneno.",
        icono: "reliquia_veneno",
        clase: "crow",
        calidad: "INICIAL",
        enPoolRecompensa: false,
        trigger: "AL_INFLIGIR_DANIO",
        efectos: [{ tipo: "APLICAR_ESTADO", valor: 1, objetivo: "ENEMIGO", estadoId: "VENENO" }]
    },
    {
        id: "sangre_fria",
        nombre: "Sangre fría",
        descripcion: "Al inicio de cada turno, si el enemigo tiene 50% o menos de su HP máximo, ganás 1 de Fuerza.",
        icono: "reliquia_sangre_fria",
        clase: "ally",
        calidad: "INICIAL",
        enPoolRecompensa: false,
        trigger: "AL_INICIAR_TURNO",
        condicion: { tipo: "ENEMIGO_HP_PORCENTAJE_MAXIMO", porcentaje: 50 },
        efectos: [{ tipo: "APLICAR_ESTADO", valor: 1, objetivo: "PROPIO", estadoId: "FUERZA" }]
    },
    {
        id: "intento_de_abogado",
        nombre: "Intento de abogado",
        descripcion: "Al inicio de cada turno, vos y todos tus aliados vivos ganan 2 de bloqueo.",
        icono: "reliquia_intento_de_abogado",
        clase: "eddy_fender",
        calidad: "INICIAL",
        enPoolRecompensa: false,
        trigger: "AL_INICIAR_TURNO",
        efectos: [{ tipo: "BLOQUEO", valor: 2, objetivo: "TODOS_ALIADOS" }]
    }
];
