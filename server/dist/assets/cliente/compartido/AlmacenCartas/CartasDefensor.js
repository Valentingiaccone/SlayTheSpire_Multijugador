"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CARTAS_DEFENSOR = void 0;
exports.CARTAS_DEFENSOR = [
    // ================= COMUNES =================
    {
        id: "muralla",
        nombre: "Muralla",
        costo: 2,
        sprite: "muralla",
        clase: "defensor",
        calidad: "COMUN",
        enPoolRecompensa: true,
        tipo: "HABILIDAD",
        descripcion: "Todos los aliados ganan {B} de bloqueo.",
        efectos: [{ tipo: "BLOQUEO", valor: 7, objetivo: "TODOS_ALIADOS" }],
        mejora: {
            descripcion: "Todos los aliados ganan {B} de bloqueo.",
            efectos: [{ tipo: "BLOQUEO", valor: 9, objetivo: "TODOS_ALIADOS" }]
        }
    },
    {
        id: "cobertura",
        nombre: "Cobertura",
        costo: 2,
        sprite: "cobertura_combate",
        clase: "defensor",
        calidad: "COMUN",
        enPoolRecompensa: true,
        objetivoSeleccion: "OBJETIVO_ALIADO",
        tipo: "HABILIDAD",
        descripcion: "El aliado elegido (podés ser vos) gana {B} de bloqueo.",
        efectos: [{ tipo: "BLOQUEO", valor: 9, objetivo: "OBJETIVO_ALIADO" }],
        mejora: {
            descripcion: "El aliado elegido (podés ser vos) gana {B} de bloqueo.",
            efectos: [{ tipo: "BLOQUEO", valor: 12, objetivo: "OBJETIVO_ALIADO" }]
        }
    },
    // ================= ÉPICAS =================
    {
        id: "ataque_defensivo",
        nombre: "Ataque defensivo",
        costo: 4,
        sprite: "ataque_defensivo",
        clase: "defensor",
        calidad: "EPICA",
        enPoolRecompensa: true,
        objetivoSeleccion: "ENEMIGO",
        tipo: "ATAQUE",
        descripcion: "Inflige daño igual a tu bloqueo actual ({D}).",
        efectos: [{ tipo: "DANIO", valor: 0, objetivo: "ENEMIGO", danioIgualABloqueo: true }],
        mejora: {
            costo: 3,
            descripcion: "Inflige daño igual a tu bloqueo actual ({D}).",
            efectos: [{ tipo: "DANIO", valor: 0, objetivo: "ENEMIGO", danioIgualABloqueo: true }]
        }
    },
    {
        id: "blindado",
        nombre: "Blindado",
        costo: 3,
        sprite: "blindado",
        clase: "defensor",
        calidad: "EPICA",
        enPoolRecompensa: true,
        objetivoSeleccion: "OBJETIVO_ALIADO",
        tipo: "HABILIDAD",
        descripcion: "El aliado elegido (podés ser vos) gana 6 de Blindaje.",
        efectos: [
            { tipo: "APLICAR_ESTADO", estadoId: "BLINDAJE", valor: 6, objetivo: "OBJETIVO_ALIADO" }
        ],
        mejora: {
            descripcion: "El aliado elegido (podés ser vos) gana 7 de Blindaje.",
            efectos: [
                {
                    tipo: "APLICAR_ESTADO",
                    estadoId: "BLINDAJE",
                    valor: 7,
                    objetivo: "OBJETIVO_ALIADO"
                }
            ]
        }
    },
    {
        id: "caparazon",
        nombre: "Caparazón",
        costo: 5,
        sprite: "caparazon",
        clase: "defensor",
        calidad: "EPICA",
        enPoolRecompensa: true,
        tipo: "HABILIDAD",
        descripcion: "Todos los aliados ganan 8 de Blindaje.",
        efectos: [
            { tipo: "APLICAR_ESTADO", estadoId: "BLINDAJE", valor: 8, objetivo: "TODOS_ALIADOS" }
        ],
        mejora: {
            descripcion: "Todos los aliados ganan 9 de Blindaje.",
            efectos: [
                { tipo: "APLICAR_ESTADO", estadoId: "BLINDAJE", valor: 9, objetivo: "TODOS_ALIADOS" }
            ]
        }
    },
    {
        id: "destreza_colectiva",
        nombre: "Destreza colectiva",
        costo: 2,
        sprite: "destreza_colectiva",
        clase: "defensor",
        calidad: "EPICA",
        enPoolRecompensa: true,
        tipo: "PODER",
        descripcion: "Todos los aliados ganan 1 de Destreza.",
        efectos: [
            { tipo: "APLICAR_ESTADO", estadoId: "DESTREZA", valor: 1, objetivo: "TODOS_ALIADOS" }
        ],
        mejora: {
            descripcion: "Todos los aliados ganan 2 de Destreza.",
            efectos: [
                { tipo: "APLICAR_ESTADO", estadoId: "DESTREZA", valor: 2, objetivo: "TODOS_ALIADOS" }
            ]
        }
    },
    // ================= LEGENDARIAS =================
    {
        id: "nadie_pasa_mi_defensa",
        nombre: "Nadie pasa mi defensa",
        costo: 9,
        sprite: "nadie_pasa_mi_defensa",
        clase: "defensor",
        calidad: "LEGENDARIA",
        enPoolRecompensa: true,
        tipo: "HABILIDAD",
        descripcion: "Todos los aliados ganan {B} de bloqueo.",
        efectos: [{ tipo: "BLOQUEO", valor: 50, objetivo: "TODOS_ALIADOS" }],
        mejora: {
            costo: 8,
            descripcion: "Todos los aliados ganan {B} de bloqueo.",
            efectos: [{ tipo: "BLOQUEO", valor: 50, objetivo: "TODOS_ALIADOS" }]
        }
    }
];
