(function () {
  function items(type, names) {
    return names.map(function (name) {
      return { type: type, name: name };
    });
  }

  window.SOGLIA_LOG = [
  {
    issue: 1,
    title: 'BIOPUNK',
    entries: [
      { name: 'Salomón', 
        work: 'ILUSTRACIÓN', 
        text: ['Tomo el BIOPUNK como un espacio donde el cuerpo, el género y la individualidad se puede poner en peligro. ¿Qué hacemos si alguien más puede intervenir nuestro cuerpo? ¿Somos nosotros?',
          'Pensamos siempre en un futuro donde las discidencias, las femeninas, lo queer y lo discapacitado finalmente encuentra sus derechos siendo respetados y valorados... ¿Pero sería eso una realidad? ¿Qué es el futuro más posible basado en lo que ocurre ahora mismo en el mundo?',
          '¿Existiría el consentimiento en un mundo frío y mecánico, donde lo más cálido son los restos de nuestra carne?'], 
        media: items('video', ['Salo1A', 'Salo1B', 'Salo2A', 'Salo2B', 'Salo3A', 'Salo3B']) },
      { name: 'Abigaíl', 
        work: 'GLITCHART', text: ['A veces parece más sencillo imaginar que todo esto es lejano, que un futuro donde el cyborg pueda existir es ligeramente utópico o poco plausible a corto plazo.', 
          'Que aquellas personas que en la actualidad comparten su cuerpo con la tecnología (porque las hay), como Neil Harbisson, Moon Ribas o Chris Dancy, son casos aislados o poseen un poder adquisitivo que les autoriza el privilegio de experimentarlo. Y, sin dudas, el estatus social y económico tienen una influencia indiscutible en la posibilidad de experimentar la tecnología a través del cuerpo o en incorporarla a la cotidianeidad.', 
          'Sin embargo, investigaciones recientes realizadas por la ONU confirman que más del 75% de la población mundial utiliza smartphones y más del 65% usa el internet. La tecnología ha avanzado al punto donde muchas de nuestras tareas pueden ser realizadas por aparatos electrónicos y donde la IA ya ha comenzado a reemplazar puestos de trabajo, profesionales, fuentes de consumo, fuentes de información, e incluso vínculos afectivos.', 
          'Entonces, ¿hasta qué punto esa frontera no está ya difusa? ¿Hasta qué punto lo que somos no está compuesto por un porcentaje de cómo interactuamos con la tecnología?'], 
        media: items('image', ['Abi1', 'Abi2', 'Abi3', 'Abi4', 'Abi5', 'Abi6', 'Abi7', 'Abi8']) },
      { name: 'Manuela',
        work: 'MATRIZ DE CODIGO', 
        text: ['La idea es hacer un ensayo visual y tipográfico interactivo de estética biopunk.',
          'Enfocándose en la tipografía experimental, va a ser una secuencia de piezas donde la carne y la piel son invadidas por un lenguaje tipográfico que se deforma y sufre errores de procesamiento al interactuar con el usuario. abordando los textos del taller convirtiendo la palabra en una textura plástica y la falla digital en un lenguaje anatómico.'], 
        media: items('image', [
          'manu (1).png', 'manu (2).png', 'manu (3).png', 'manu (4).png',
          'manu (5).png', 'manu (6).png', 'manu (7).png', 'manu (8).png',
          'manu (9).png', 'manu (10).png', 'manu (11).png', 'manu (12).png',
          'manu (13).png'
]) },
      { name: 'Pilar', 
        work: 'INTERACCIÓN', 
        text: ['De a poco somos un cyborg',
          '¿Recuerdas no tener smartphone?',
          '¿A quien entregamos nuestra memoria?',
          'Fotos, número de contactos, mensajes.',
          'Antes las fotos eran especiales porque tenías una cantidad muy limitada, ¿cuantas fotos son tan importantes en tu galería ahora?',
          'Se que esto no empezó ahora, pero ya se menciono que mucha población tiene un teléfono "inteligente" qué en si; es una computadora pequeña, falta poco tal vez que este incrutado en nuestro cerebro. (Como Neuralink, tecnología de Elon Musk).',
          'En ese caso me genera preguntas ¿se tendrá libertad de pensamiento?',
          '¿Que tan dependientes somos de las empresas de tecnología?',
          '¿Y si nos convertimos en un procesador?', ] }
    ]
  },
  { issue: 2, title: 'Próximamente', entries: [] },
  { issue: 3, title: 'Próximamente', entries: [] }
];
})();