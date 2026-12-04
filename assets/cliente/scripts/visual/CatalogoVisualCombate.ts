import { EstadoId } from "../../compartido/CondicionesYEfectos";
import { ENEMIGOS_INFO, TipoIntencion } from "../../compartido/Enemigos";

export interface IInfoVisualEstado {
    nombre: string;
    sprite: string;
    construirDescripcion: (valor: number) => string;
}

export interface IInfoVisualIntencion {
    nombre: string;
    sprite: string;
    construirDescripcion: (valor: number, golpes: number, invocarId: string) => string;
}

export const INFO_VISUAL_ESTADOS: Record<EstadoId, IInfoVisualEstado> = {
    FUERZA: {
        nombre: "Fuerza",
        sprite: "fuerza",
        construirDescripcion: (v) =>
            v >= 0
                ? `Los ataques infligen +${v} de daño adicional.`
                : `Los ataques infligen ${v} menos de daño.`
    },
    FUERZA_TEMPORAL: {
        nombre: "Fuerza Temporal",
        sprite: "fuerza_temporal",
        construirDescripcion: (v) => `Al final de este turno, pierde ${v} de Fuerza.`
    },
    RECUPERAR_FUERZA: {
        nombre: "Fuerza Reducida",
        sprite: "recuperar_fuerza",
        construirDescripcion: (v) => `Al finalizar su turno, recupera ${v} de Fuerza.`
    },
    DESTREZA: {
        nombre: "Destreza",
        sprite: "destreza",
        construirDescripcion: (v) =>
            v >= 0
                ? `Las cartas otorgan +${v} de bloqueo adicional.`
                : `Las cartas otorgan ${v} menos de bloqueo.`
    },
    VULNERABLE: {
        nombre: "Vulnerable",
        sprite: "vulnerable",
        construirDescripcion: (v) =>
            `Recibe 50% más de daño de ataques durante ${v} turno${v === 1 ? "" : "s"}.`
    },
    DEBIL: {
        nombre: "Débil",
        sprite: "debil",
        construirDescripcion: (v) =>
            `Inflige 25% menos de daño con ataques durante ${v} turno${v === 1 ? "" : "s"}.`
    },
    ESPINAS: {
        nombre: "Espinas",
        sprite: "espinas",
        construirDescripcion: (v) => `Al ser atacado, devuelve ${v} de daño directo al atacante.`
    },
    VENENO: {
        nombre: "Veneno",
        sprite: "veneno",
        construirDescripcion: (v) =>
            `Al inicio de su turno pierde ${v} de HP (ignora bloqueo) y reduce Veneno en 1.`
    },
    AVARICIA: {
        nombre: "Avaricia",
        sprite: "avaricia",
        construirDescripcion: (v) => `Gana ${v} de oro por cada punto de HP que pierda.`
    },
    ARRIESGAR_GANAR: {
        nombre: "Arriesgar y Ganar",
        sprite: "arriesgar_ganar",
        construirDescripcion: (v) =>
            `Al iniciar cada turno pierde 3 HP y gana ${v} de oro por cada 20 de oro que tenga.`
    },
    SIN_ROBO: {
        nombre: "Sin Robo",
        sprite: "sin_robo",
        construirDescripcion: () => `No puede robar más cartas durante el resto de este turno.`
    },
    COMBUSTION: {
        nombre: "Combustión",
        sprite: "combustion",
        construirDescripcion: (v) =>
            `Al inicio de tu turno perdés ${v} de HP e infligís ${v * 15} de daño al enemigo.`
    },
    MANTENER_BLOQUEO: {
        nombre: "Bloqueo Duradero",
        sprite: "mantener_bloqueo",
        construirDescripcion: (v) =>
            `Tu bloqueo no se reinicia al comenzar el turno durante ${v} turno${v === 1 ? "" : "s"}.`
    },
    BLOQUEO_SIGUIENTE_TURNO: {
        nombre: "Bloqueo Próximo Turno",
        sprite: "bloqueo_siguiente_turno",
        construirDescripcion: (v) => `Al iniciar tu siguiente turno, ganarás ${v} de bloqueo.`
    },
    ENERGIA_SIGUIENTE_TURNO: {
        nombre: "Energía Próximo Turno",
        sprite: "energia_siguiente_turno",
        construirDescripcion: (v) => `Al iniciar tu siguiente turno, ganarás ${v} de energía extra.`
    },
    PRECISION_DAGAS: {
        nombre: "Precisión",
        sprite: "precision_dagas",
        construirDescripcion: (v) => `Las Dagas infligen +${v} de daño adicional.`
    },
    HERIR: {
        nombre: "Herir",
        sprite: "herir",
        construirDescripcion: (v) =>
            `Cada vez que inflige daño al HP de un jugador, agrega ${v} maldición${v === 1 ? "" : "es"} Herida a su pila de robo.`
    },
    ENFURECER: {
        nombre: "Enfurecer",
        sprite: "enfurecer",
        construirDescripcion: (v) =>
            `Cada vez que recibe daño al HP por un ataque, gana +${v} de Fuerza.`
    },
    ESCUDO_COMPARTIDO: {
        nombre: "Escudo Compartido",
        sprite: "escudo_compartido",
        construirDescripcion: (v) =>
            `Cada vez que gana bloqueo, otorga +${v} de bloqueo al resto de los enemigos vivos.`
    },
    INVOCAR_LARRY_AL_DANIO: {
        nombre: "Llamado Esquelético",
        sprite: "invocar_larry_al_danio",
        construirDescripcion: (v) =>
            `Cada vez que recibe daño al HP y sobrevive, invoca ${v} Larry.`
    },
    CAPARAZON: {
        nombre: "Caparazón",
        sprite: "caparazon",
        construirDescripcion: (v) =>
            `Reduce cualquier daño recibido a 1 (${v} carga${v === 1 ? "" : "s"} restante${v === 1 ? "" : "s"}).`
    },
    VUELO: {
        nombre: "Vuelo",
        sprite: "vuelo",
        construirDescripcion: (v) =>
            `Reduce 50% el daño recibido de ataques. Baja en 1 al recibir un ataque; al llegar a 0 queda Estuneado (${v} restante${v === 1 ? "" : "s"}).`
    },
    QUEMAR: {
        nombre: "Quemar",
        sprite: "quemar",
        construirDescripcion: (v) =>
            `Por cada golpe individual al fallar la defensa, mezcla ${v} maldición${v === 1 ? "" : "es"} Quemadura en la pila de robo del jugador.`
    },
    BLINDAJE: {
        nombre: "Blindaje",
        sprite: "blindaje",
        construirDescripcion: (v) =>
            `Al final de su turno gana ${v} de bloqueo y reduce Blindaje en 1.`
    },
    AGREGAR_DAGA: {
        nombre: "Dagas Infinitas",
        sprite: "agregar_daga",
        construirDescripcion: (v) =>
            `Al inicio de tu turno, añade ${v} Daga${v === 1 ? "" : "s"} a tu mano.`
    },
    ROBAR_SIGUIENTE_TURNO: {
        nombre: "Robar Próximo Turno",
        sprite: "robar_siguiente_turno",
        construirDescripcion: (v) =>
            `Al inicio de tu siguiente turno, robarás ${v} carta${v === 1 ? "" : "s"} adicional${v === 1 ? "" : "es"}.`
    },
    ENVENENAR_A_TODOS: {
        nombre: "Esporas Venenosas",
        sprite: "envenenar_a_todos",
        construirDescripcion: (v) =>
            `Al inicio de tu turno, aplica ${v} de Veneno a todos los enemigos.`
    },
    RETENCION: {
        nombre: "Retención",
        sprite: "retencion",
        construirDescripcion: (v) =>
            `Al finalizar tu turno, podés elegir hasta ${v} carta${v === 1 ? "" : "s"} de tu mano para retener.`
    },
    ATACAR_AL_JUGAR: {
        nombre: "Muchos Cortes",
        sprite: "atacar_al_jugar",
        construirDescripcion: (v) =>
            `Cada vez que jugás una carta, inflige ${v} de daño directo a todos los enemigos.`
    },
    ESCUDO_AL_JUGAR: {
        nombre: "Muchos Escudos",
        sprite: "escudo_al_jugar",
        construirDescripcion: (v) => `Cada vez que jugás una carta, ganás ${v} de bloqueo.`
    },
    PESADILLA: {
        nombre: "Pesadilla",
        sprite: "pesadilla",
        construirDescripcion: (v) =>
            `Al inicio de tu próximo turno recibirás ${v} copia${v === 1 ? "" : "s"} de tu carta elegida.`
    },
    DOBLE_DANIO_PROXIMO_TURNO: {
        nombre: "Fantasma Asesino",
        sprite: "doble_danio_proximo_turno",
        construirDescripcion: (v) =>
            `Durante tu próximo turno (${v} turno${v === 1 ? "" : "s"}), tus Ataques infligen el doble de daño.`
    },
    DOBLE_DANIO_TURNO: {
        nombre: "Doble Daño",
        sprite: "doble_danio_turno",
        construirDescripcion: () => `Durante este turno, tus Ataques infligen el doble de daño.`
    },
    TRADE: {
        nombre: "Trade",
        sprite: "trade",
        construirDescripcion: (v) =>
            `Al inicio de tu turno robas ${v} carta${v === 1 ? "" : "s"} y descartás ${v}.`
    },
    INTANGIBLE: {
        nombre: "Intangible",
        sprite: "intangible",
        construirDescripcion: (v) =>
            `Reduce todo daño recibido a 1 durante ${v} turno${v === 1 ? "" : "s"}.`
    },
    DETERIORO: {
        nombre: "Deterioro",
        sprite: "deterioro",
        construirDescripcion: (v) => `Al final de tu turno, pierdes ${v} de Destreza.`
    },
    DOBLE_HABILIDAD_TURNO: {
        nombre: "Movimiento Doble",
        sprite: "doble_habilidad_turno",
        construirDescripcion: (v) =>
            v === 1
                ? `Tu próxima Habilidad este turno se juega 2 veces.`
                : `Tus próximas ${v} Habilidades este turno se juegan 2 veces.`
    },
    EXPLOSION_CORPORAL: {
        nombre: "Explosión Corporal",
        sprite: "explosion_corporal",
        construirDescripcion: (v) =>
            `Al morir, inflige daño directo a todos los demás enemigos igual a ${
                v === 1 ? "su HP máximo" : `${v} veces su HP máximo`
            }.`
    },
    FRAGIL: {
        nombre: "Frágil",
        sprite: "fragil",
        construirDescripcion: (v) =>
            `El bloqueo ganado se reduce un 25% durante ${v} turno${v === 1 ? "" : "s"}.`
    },
    PRECISION: {
        nombre: "Precisión",
        sprite: "precision",
        construirDescripcion: (v) =>
            `Tras el ataque de proximidad, los jugadores con precisión ≤ ${v}% reciben daño bloqueable igual al 10% de su HP máximo.`
    },
    PREGUNTA_DORADA: {
        nombre: "Pregunta Dorada",
        sprite: "pregunta_dorada",
        construirDescripcion: (v) =>
            `En preguntas de opción múltiple: +${v * 10} de oro al acertar, -${v * 7} de oro al fallar.`
    },
    OPCIONES_EXTRA: {
        nombre: "Opciones Extra",
        sprite: "opciones_extra",
        construirDescripcion: (v) =>
            `Suma +${v} opci${v === 1 ? "ón" : "ones"} extra a sus preguntas de defensa (máximo 10 totales).`
    },
    MANO_DE_FUEGO: {
        nombre: "Mano de Fuego",
        sprite: "mano_de_fuego",
        construirDescripcion: (v) =>
            `Cada vez que jugás una carta, recibís ${v} de daño bloqueable. Dura todo el combate.`
    },
    FURIA: {
        nombre: "Furia",
        sprite: "furia",
        construirDescripcion: (v) =>
            `Cada vez que recibe daño al HP de un ataque (carta o proximidad), gana +${v} de Fuerza temporal hasta el final de su siguiente turno.`
    },
    RESBALADIZO: {
        nombre: "Resbaladizo",
        sprite: "resbaladizo",
        construirDescripcion: (v) =>
            `Reduce cualquier daño recibido a 1 y baja en 1 carga por cada golpe recibido (${v} restante${v === 1 ? "" : "s"}).`
    }
};

export const INFO_VISUAL_INTENCIONES: Record<TipoIntencion, IInfoVisualIntencion> = {
    ATACAR: {
        nombre: "Ataque",
        sprite: "atacar",
        construirDescripcion: (valor, golpes) =>
            golpes > 1
                ? `Atacará a todos los jugadores por ${valor} de daño, ${golpes} veces.`
                : `Atacará a todos los jugadores por ${valor} de daño.`
    },
    BLOQUEAR: {
        nombre: "Defensa",
        sprite: "bloquear",
        construirDescripcion: (valor) => `Ganará ${valor} de bloqueo en su turno.`
    },
    ATACAR_Y_BLOQUEAR: {
        nombre: "Ataque y Defensa",
        sprite: "atacar_y_bloquear",
        construirDescripcion: (valor, golpes) =>
            golpes > 1
                ? `Atacará a todos los jugadores por ${valor} de daño, ${golpes} veces, y ganará bloqueo.`
                : `Atacará a todos los jugadores por ${valor} de daño y ganará bloqueo.`
    },
    ATACAR_Y_EFECTO: {
        nombre: "Ataque y Efecto",
        sprite: "atacar_y_efecto",
        construirDescripcion: (valor, golpes) =>
            golpes > 1
                ? `Atacará a todos los jugadores por ${valor} de daño, ${golpes} veces, y aplicará un efecto.`
                : `Atacará a todos los jugadores por ${valor} de daño y aplicará un efecto.`
    },
    EFECTO: {
        nombre: "Efecto",
        sprite: "efecto",
        construirDescripcion: () => `Aplicará un efecto especial en su turno.`
    },
    ESTUNEADO: {
        nombre: "Estuneado",
        sprite: "estuneado",
        construirDescripcion: () => `Está aturdido y perderá su próximo turno sin actuar.`
    },
    GANAR_FUERZA: {
        nombre: "Potenciarse (Fuerza)",
        sprite: "ganar_fuerza",
        construirDescripcion: (valor) => `Ganará +${valor} de Fuerza permanente.`
    },
    GANAR_ESPINAS: {
        nombre: "Potenciarse (Espinas)",
        sprite: "ganar_espinas",
        construirDescripcion: (valor) => `Ganará +${valor} de Espinas.`
    },
    APLICAR_VULNERABLE: {
        nombre: "Debilitar (Vulnerable)",
        sprite: "aplicar_vulnerable",
        construirDescripcion: (valor) =>
            `Aplicará ${valor} de Vulnerable a todos los jugadores.`
    },
    APLICAR_DEBIL: {
        nombre: "Debilitar (Débil)",
        sprite: "aplicar_debil",
        construirDescripcion: (valor) => `Aplicará ${valor} de Débil a todos los jugadores.`
    },
    CURAR_ALIADOS: {
        nombre: "Curación Grupal",
        sprite: "curar_aliados",
        construirDescripcion: (valor) =>
            `Curará ${valor} de HP a todos los enemigos vivos.`
    },
    INVOCAR: {
        nombre: "Invocar",
        sprite: "invocar",
        construirDescripcion: (valor, _golpes, invocarId) => {
            const nombre = ENEMIGOS_INFO[invocarId]?.nombre || invocarId;
            return `Invocará ${valor} ${nombre} al combate.`;
        }
    }
};