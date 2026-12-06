// ============================================================================
// Landing de campaña (/consulta) — PENDIENTE DE APROBACIÓN DE VERITUM.
//
// DEFENSA LABORAL PARA PATRONES. Público: personas físicas con actividad
// empresarial y personas morales con conflictos laborales con sus trabajadores.
//
// DESDE DICIEMBRE DE 2026 LA PRIMERA LLAMADA ES GRATUITA: una videollamada de
// acercamiento inicial de 30 minutos. Todo el embudo empuja a agendarla. El
// cobro en línea está archivado (content/productos.ts → COBRO_EN_LINEA).
//
// El registro es de respuesta directa: nombra el miedo, enseña lo que cuesta
// equivocarse y ofrece la salida. La presión sale de la LEY, citada artículo
// por artículo, nunca de exageraciones.
//
// Reglas que estos textos respetan:
//   · No prometen ningún resultado.
//   · No inventan cifras, testimonios, años de experiencia ni casos ganados.
//   · Toda consecuencia que se menciona está en la LFT (texto DOF 14-05-2026).
//     Si la ley cambia, se revisan `errores` y `calculadora`.
//   · "Gratuita" significa gratuita: la llamada no se cobra y no obliga a nada.
//     Lo que no es: una asesoría completa. Se dice en voz alta.
// ============================================================================

export const landing = {
  hero: {
    eyebrow: "Defensa laboral para patrones y empresas",
    title: "¿Te demandó un trabajador? Habla gratis con un abogado antes de firmar o pagar nada",
    text: "Tu primera llamada es gratuita: 30 minutos de acercamiento inicial por videollamada con un abogado laboral que solo defiende patrones. Sin costo y sin compromiso.",
    cta: "Agendar mi llamada gratuita",
    puntos: [
      "Entiendes qué te reclaman y qué plazo está corriendo",
      "Te decimos con claridad si podemos ayudarte",
      "Sin salir de tu negocio: por videollamada, en todo México",
    ],
    tarjeta: {
      eyebrow: "Llamada de acercamiento",
      titulo: "Sin costo",
      detalle: "30 minutos · videollamada",
      proximo: "Próximo horario libre",
    },
  },

  // Franja de confianza bajo el hero. Todo verificable.
  confianza: [
    { titulo: "Despacho en Ciudad Satélite", texto: "Naucalpan, Estado de México" },
    { titulo: "Solo defendemos patrones", texto: "Sin conflicto de interés" },
    { titulo: "Videollamada", texto: "Desde cualquier lugar de México" },
    { titulo: "Confirmación inmediata", texto: "Recibes el correo al agendar" },
  ],

  // Se repite bajo los botones.
  respaldo: [
    "Sin costo y sin compromiso",
    "30 minutos por videollamada con un abogado",
    "Confirmación inmediata por correo",
  ],

  pensamientos: {
    eyebrow: "Lo que no le has dicho a nadie",
    title: "Si te llegó ese papel, probablemente hoy piensas esto",
    items: [
      "«Le di trabajo, le pagué siempre… y ahora me demanda.»",
      "«¿Y si el juicio me cuesta lo que tardé años en construir?»",
      "«¿Y si le pago ya, para quitármelo de encima?»",
      "«¿Y si los demás empleados se enteran y hacen lo mismo?»",
      "«No entiendo ni la mitad de lo que dice este documento.»",
    ],
    cierre:
      "Es normal. Lo peligroso no es tener miedo: es decidir con él. Casi todo lo que angustia hoy es no saber, y eso sí tiene solución.",
  },

  errores: {
    eyebrow: "Lo que de verdad cuesta caro",
    title: "Cinco errores que pueden costarte el juicio aunque tengas la razón",
    items: [
      {
        titulo: "No ir a la conciliación",
        texto: "Si te citaron y no compareces, la ley prevé una multa de 50 a 100 UMA y se te tiene por inconforme con todo arreglo.",
        ley: "Art. 684-E, fr. IV, LFT",
      },
      {
        titulo: "No contestar la demanda a tiempo",
        texto: "Tienes quince días. Si los dejas pasar, se tiene por admitido lo que te piden, salvo lo contrario a la ley, y pierdes el derecho a ofrecer pruebas.",
        ley: "Art. 873-A, LFT",
      },
      {
        titulo: "Contestar «por encima»",
        texto: "El silencio y las evasivas hacen que se tengan por admitidos los hechos que no controviertes.",
        ley: "Art. 873-A, LFT",
      },
      {
        titulo: "Creer que el trabajador tiene que probarlo todo",
        texto: "Si hay controversia, la fecha de ingreso, las faltas, el contrato o la causa del despido te toca probarlos a ti. Sin documentos, tu verdad pesa menos.",
        ley: "Art. 784, LFT",
      },
      {
        titulo: "Arreglarlo a solas con un papel firmado",
        texto: "Un convenio debe cumplir requisitos y ratificarse ante la autoridad. Si se firma sin ella y contiene renuncia de derechos, esa parte puede reclamarse nula después de que ya pagaste.",
        ley: "Art. 33, LFT",
      },
    ],
    nota: "Información general. Cómo aplica a tu asunto se valora en la sesión.",
  },

  calculadora: {
    eyebrow: "Haz tu cuenta",
    title: "¿Cuánto puede crecer si no haces nada?",
    text: "Mueve los controles. Es la cuenta que fija la ley cuando el despido se declara injustificado.",
    salario: "Salario mensual del trabajador",
    meses: "Meses desde el despido",
    indemnizacion: "Tres meses de indemnización",
    vencidos: "Salarios vencidos (hasta 12 meses)",
    intereses: "Intereses (2 % mensual sobre 15 meses)",
    resultado: "Podría llegar a",
    crece: (n: string) => `Y cada mes que pasa puede sumar ${n} más.`,
    nota: "Estimación ilustrativa con el artículo 48 de la LFT, para un despido que se declare injustificado. No predice tu caso: no incluye aguinaldo, vacaciones, prima de antigüedad ni otras prestaciones, y puede no proceder. El interés se muestra sin capitalizar.",
    cta: "Revisar mi caso gratis con un abogado",
  },

  situaciones: {
    eyebrow: "Empieza por aquí",
    title: "¿En cuál de estas situaciones estás?",
    text: "Identifica la tuya y te decimos cuál es el siguiente paso. Las demás contingencias laborales se atienden dentro de estas tres rutas.",
    cta: "Hablar de mi caso gratis",
  },

  soloPatronal: {
    eyebrow: "Nuestro alcance",
    title: "Por fin, alguien de tu lado. Solo del tuyo",
    text: "En la defensa laboral estamos del lado del patrón. Nunca representamos a la contraparte de tu asunto: así no hay conflicto de interés, y toda esta práctica está construida para el lado en el que tú estás.",
    puntos: [
      "Representación ante el Centro de Conciliación y defensa judicial.",
      "Terminaciones, convenios y negociación de salidas.",
      "Revisión de documentación laboral y valoración de contingencias.",
    ],
    noHacemos: "No representamos al trabajador que te demanda ni a nadie con un interés contrario al tuyo en el mismo asunto.",
  },

  llamada: {
    eyebrow: "Cómo es la llamada gratuita",
    title: "30 minutos para saber dónde estás parado",
    text: "Es una llamada de acercamiento inicial. Nos cuentas qué pasó, te hacemos las preguntas que importan y te decimos con claridad qué sigue.",
    es: {
      titulo: "Lo que sí es",
      items: [
        "Una primera lectura de tu situación con un abogado laboral.",
        "Identificar lo urgente: fechas, plazos y lo que no debes firmar.",
        "Saber si tu caso es para nosotros, sin rodeos.",
      ],
    },
    noEs: {
      titulo: "Lo que no es",
      items: [
        "No es una asesoría completa ni una revisión de documentos.",
        "No te compromete a contratar nada.",
        "No te vamos a prometer un resultado: nadie honesto puede.",
      ],
    },
    pasos: [
      { titulo: "Eliges día y hora", texto: "Aquí mismo, en menos de un minuto." },
      { titulo: "Te llega la confirmación", texto: "Al momento, con lo que conviene tener a la mano." },
      { titulo: "Hablamos por videollamada", texto: "Te enviamos el enlace antes de la hora. No instalas nada." },
    ],
  },

  agenda: {
    eyebrow: "Agenda en un minuto",
    title: "Elige día y hora para tu llamada gratuita",
    text: "Sin pagos y sin crear cuentas. Al confirmar te llega un correo con todos los detalles.",
    recibes: [
      "Videollamada de 30 minutos con un abogado laboral del lado del patrón.",
      "Una primera lectura de lo que te reclaman y de lo urgente.",
      "La respuesta clara a si podemos ayudarte.",
      "Si decides seguir, el alcance y los honorarios por escrito antes de empezar.",
    ],
    aviso:
      "La llamada es de acercamiento inicial y no constituye una asesoría completa. Agendarla no garantiza la aceptación del asunto ni un resultado. Si tienes una audiencia o un plazo encima, indícalo en el formulario.",
  },

  nosotros: {
    eyebrow: "Quiénes somos",
    title: "Un despacho real, con oficina y con nombre",
    text: "VERITUM · Capital Humano & Legal atiende la defensa laboral de patrones y empresas desde su despacho en Ciudad Satélite, Naucalpan. Escuchamos antes de recomendar, explicamos sin tecnicismos y te decimos de frente lo que conviene, incluida la opción de no litigar.",
    puntos: [
      "Escuchamos antes de recomendar.",
      "Explicamos de manera comprensible.",
      "Aclaramos alcances, tiempos y honorarios antes de empezar.",
      "Protegemos la confidencialidad de tu información.",
    ],
    masTitulo: "¿Necesitas saber más de nosotros?",
    masTexto: "Conoce al despacho, cómo trabajamos y nuestra biblioteca de artículos sobre derecho laboral.",
    masCta: "Visitar el sitio de VERITUM",
    quienesCta: "Quiénes somos",
  },

  objeciones: {
    eyebrow: "Lo que suelen preguntarnos",
    title: "«Sí, pero…» Lo que te está frenando",
    items: [
      {
        objecion: "¿De verdad no cuesta nada?",
        respuesta:
          "De verdad. La primera llamada es gratuita y no te pedimos tarjeta. Si después quieres que llevemos tu asunto, te presentamos el alcance y los honorarios por escrito y tú decides.",
      },
      {
        objecion: "¿Y si mi caso no tiene solución?",
        respuesta:
          "Te lo decimos en la llamada. Saber que conviene negociar es información valiosa: evita gastar en un litigio que no ibas a ganar.",
      },
      {
        objecion: "Ya tengo un abogado.",
        respuesta:
          "Una segunda opinión sobre la demanda y los plazos no compite con tu abogado. Muchos patrones llegan para entender lo que les explicaron.",
      },
      {
        objecion: "Mi audiencia es en pocos días.",
        respuesta:
          "Con más razón. Agenda el horario más próximo e indica la fecha en el formulario: así llegamos a la llamada sabiendo qué es lo urgente.",
      },
    ],
  },

  video: {
    eyebrow: "En un minuto",
    title: "Cómo atendemos un conflicto laboral",
    play: "Ver el video",
  },

  faq: {
    eyebrow: "Dudas frecuentes",
    title: "Antes de agendar",
    extra: [
      {
        id: "landing-gratis",
        q: "¿Qué incluye la llamada gratuita?",
        a: "Una videollamada de 30 minutos con un abogado laboral para conocer tu situación, identificar lo urgente y decirte si podemos ayudarte. No es una asesoría completa ni una revisión de documentos.",
      },
      {
        id: "landing-despues",
        q: "¿Qué pasa después de la llamada?",
        a: "Si tu asunto es para nosotros y quieres seguir, te enviamos por escrito el alcance del trabajo y los honorarios. Nada empieza ni se cobra sin tu confirmación.",
      },
      {
        id: "landing-documentos",
        q: "¿Tengo que mandar documentos?",
        a: "Para la llamada no. Ten a la mano lo que recibiste (citatorio, demanda o notificación). Si después hace falta revisarlos, te damos acceso a un portal para subirlos de forma segura.",
      },
      {
        id: "landing-patronal",
        q: "¿Atienden también a trabajadores?",
        a: "En estos asuntos no: defendemos al patrón. Así no hay conflicto de interés en tu caso.",
      },
      {
        id: "landing-linea",
        q: "¿Cómo es la videollamada?",
        a: "Te enviamos el enlace por correo antes de la hora. Se abre desde el celular o la computadora; no necesitas instalar nada.",
      },
    ],
  },

  agente: {
    title: "¿Prefieres preguntar antes?",
    text: "Nuestro asistente resuelve dudas sobre cómo funciona la llamada y los tiempos. No da respuestas jurídicas: para eso está el abogado.",
    cta: "Escribir al asistente",
  },

  cierre: {
    title: "El plazo corre, decidas o no",
    text: "Hoy puedes seguir con la duda o, en 30 minutos y sin pagar nada, saber qué te reclaman y qué hacer.",
    cta: "Agendar mi llamada gratuita",
  },

  barra: { cta: "Llamada gratis", asistente: "Preguntar" },

  salida: {
    eyebrow: "Antes de irte",
    title: "¿Te vas sin saber cuánto está en juego?",
    text: "Haz la cuenta en diez segundos, o pregúntale al asistente si tu caso es para nosotros. Sin compromiso.",
    ctaAsistente: "Preguntar al asistente",
    ctaProceso: "Calcular mi riesgo",
    cerrar: "Seguir leyendo",
  },

  agendar: {
    eyebrow: "Agenda",
    title: "Agenda tu llamada gratuita",
    text: "Elige el día y la hora que te acomoden. Sin pagos: al confirmar te llega un correo con los detalles.",
    aviso:
      "La llamada es de acercamiento inicial, gratuita y de 30 minutos. No constituye una asesoría completa ni garantiza la aceptación del asunto o un resultado. Si tienes una audiencia, un vencimiento o una notificación próxima, indícalo al agendar.",
    canceladoAviso: "El pago se canceló y el horario quedó libre. Puedes elegir otro y volver a intentarlo.",
  },

  confirmacion: {
    titleOk: "Tu asesoría está confirmada",
    textOk: "Te enviamos un correo con tu folio, la fecha y el acceso a tu portal. Si no lo ves, revisa la carpeta de no deseados.",
    titlePendiente: "Estamos confirmando tu pago",
    textPendiente: "Esto tarda unos segundos. No cierres esta página.",
    titleError: "No encontramos ese pago",
    textError: "Si el cargo aparece en tu banco, escríbenos con el folio y lo revisamos de inmediato.",
    prepararTitle: "Qué preparar",
    portalTitle: "Sube tu documentación",
    portalTexto: "Con tu teléfono y tu folio puedes entrar a tu portal y cargar lo que tengas de tu asunto.",
    portalCta: "Entrar a mi portal",
    volver: "Ir al sitio de VERITUM",
  },
} as const;
