export type SpanishTurn = {
  prompt: string
  english: string
  answers: string[]
  model: string
  reply: string
  hint: string
}

export type SpanishLesson = {
  id: string
  title: string
  goal: string
  phrases: { spanish: string; english: string }[]
  turns: SpanishTurn[]
}

export const spanishLessons: SpanishLesson[] = [
  {
    id: 'greetings', title: '1 · First conversations', goal: 'Greet someone and say your name.',
    phrases: [
      { spanish: 'Hola, ¿cómo estás?', english: 'Hi, how are you?' },
      { spanish: 'Estoy bien, gracias.', english: 'I’m well, thank you.' },
      { spanish: 'Me llamo…', english: 'My name is…' }
    ],
    turns: [
      { prompt: 'Hola, ¿cómo estás?', english: 'Hi, how are you?', answers: ['estoy bien', 'muy bien', 'bien', 'estoy muy bien'], model: 'Estoy bien, gracias.', reply: '¡Me alegro! ¿Cómo te llamas?', hint: 'Start with “Estoy bien”.' },
      { prompt: '¿Cómo te llamas?', english: 'What is your name?', answers: ['me llamo ', 'mi nombre es ', 'soy '], model: 'Me llamo Ana.', reply: '¡Mucho gusto!', hint: 'Say “Me llamo” and your name.' },
      { prompt: 'Mucho gusto. ¿Y tú?', english: 'Nice to meet you. And you?', answers: ['mucho gusto', 'encantado', 'encantada', 'igualmente'], model: 'Mucho gusto.', reply: '¡Hasta luego!', hint: 'You can answer “Mucho gusto” or “Igualmente”.' }
    ]
  },
  {
    id: 'courtesy', title: '2 · Everyday courtesy', goal: 'Ask politely and respond to thanks.',
    phrases: [
      { spanish: 'Por favor.', english: 'Please.' },
      { spanish: 'Gracias.', english: 'Thank you.' },
      { spanish: 'De nada.', english: 'You’re welcome.' }
    ],
    turns: [
      { prompt: '¿Puedes decir «por favor»?', english: 'Can you say “please”?', answers: ['por favor'], model: 'Por favor.', reply: '¡Claro que sí!', hint: 'The phrase is “Por favor”.' },
      { prompt: 'Te ayudo con tu tarea. ¿Qué dices?', english: 'I help you with your homework. What do you say?', answers: ['gracias', 'muchas gracias'], model: 'Muchas gracias.', reply: 'De nada.', hint: 'Say “Gracias”.' },
      { prompt: 'Gracias por tu ayuda.', english: 'Thank you for your help.', answers: ['de nada', 'con gusto', 'no hay de que'], model: 'De nada.', reply: '¡Hasta pronto!', hint: 'Say “De nada”.' }
    ]
  },
  {
    id: 'cafe', title: '3 · At a café', goal: 'Order a drink and ask the price.',
    phrases: [
      { spanish: 'Quisiera un café, por favor.', english: 'I would like a coffee, please.' },
      { spanish: '¿Cuánto cuesta?', english: 'How much does it cost?' },
      { spanish: 'La cuenta, por favor.', english: 'The bill, please.' }
    ],
    turns: [
      { prompt: 'Buenos días. ¿Qué quieres tomar?', english: 'Good morning. What would you like to drink?', answers: ['quisiera un cafe', 'quiero un cafe', 'un cafe', 'quisiera un te', 'quiero un te', 'un te', 'quisiera agua', 'quiero agua', 'agua'], model: 'Quisiera un café, por favor.', reply: 'Muy bien. Enseguida.', hint: 'Try “Quisiera un café, por favor”.' },
      { prompt: 'Aquí tienes tu bebida.', english: 'Here is your drink.', answers: ['cuanto cuesta', 'cuanto es', 'que precio tiene'], model: '¿Cuánto cuesta?', reply: 'Cuesta tres euros.', hint: 'Ask “¿Cuánto cuesta?”.' },
      { prompt: '¿Algo más?', english: 'Anything else?', answers: ['la cuenta', 'no gracias', 'nada mas'], model: 'La cuenta, por favor.', reply: 'Claro, aquí tienes.', hint: 'Ask for “La cuenta, por favor”.' }
    ]
  },
  {
    id: 'directions', title: '4 · Finding your way', goal: 'Ask where a place is and understand basic directions.',
    phrases: [
      { spanish: '¿Dónde está la estación?', english: 'Where is the station?' },
      { spanish: 'Sigue recto.', english: 'Go straight.' },
      { spanish: 'Gira a la izquierda.', english: 'Turn left.' }
    ],
    turns: [
      { prompt: 'Hola. ¿Qué buscas?', english: 'Hi. What are you looking for?', answers: ['donde esta la estacion', 'busco la estacion', 'la estacion'], model: '¿Dónde está la estación?', reply: 'Sigue recto y gira a la izquierda.', hint: 'Ask “¿Dónde está la estación?”.' },
      { prompt: '¿Qué haces primero?', english: 'What do you do first?', answers: ['sigo recto', 'seguir recto', 'voy recto', 'sigue recto'], model: 'Sigo recto.', reply: 'Sí, exactamente.', hint: 'Say “Sigo recto”.' },
      { prompt: '¿Y después?', english: 'And then?', answers: ['giro a la izquierda', 'gira a la izquierda', 'a la izquierda'], model: 'Giro a la izquierda.', reply: '¡Perfecto! Llegaste.', hint: 'Say “Giro a la izquierda”.' }
    ]
  },
  {
    id: 'routine', title: '5 · Your daily routine', goal: 'Talk about what you do and when.',
    phrases: [
      { spanish: 'Me levanto a las siete.', english: 'I get up at seven.' },
      { spanish: 'Estudio por la mañana.', english: 'I study in the morning.' },
      { spanish: 'Por la noche descanso.', english: 'At night I rest.' }
    ],
    turns: [
      { prompt: '¿A qué hora te levantas?', english: 'What time do you get up?', answers: ['me levanto a las ', 'me levanto a la ', 'a las ', 'a la '], model: 'Me levanto a las siete.', reply: '¡Entiendo!', hint: 'Begin “Me levanto a las…” and add a time.' },
      { prompt: '¿Cuándo estudias?', english: 'When do you study?', answers: ['estudio por la manana', 'estudio por la tarde', 'estudio por la noche', 'por la manana', 'por la tarde', 'por la noche'], model: 'Estudio por la mañana.', reply: 'Muy bien.', hint: 'Say “Estudio por la mañana” or another time of day.' },
      { prompt: '¿Qué haces por la noche?', english: 'What do you do at night?', answers: ['descanso', 'estudio', 'duermo', 'leo'], model: 'Por la noche descanso.', reply: '¡Buen trabajo!', hint: 'Try “Descanso”, “Estudio”, “Duermo” or “Leo”.' }
    ]
  },
  {
    id: 'plans', title: '6 · Making plans', goal: 'Invite someone and arrange a time.',
    phrases: [
      { spanish: '¿Quieres ir al cine?', english: 'Do you want to go to the cinema?' },
      { spanish: 'Sí, me gustaría.', english: 'Yes, I would like to.' },
      { spanish: 'Nos vemos mañana.', english: 'See you tomorrow.' }
    ],
    turns: [
      { prompt: '¿Quieres ir al cine?', english: 'Do you want to go to the cinema?', answers: ['si me gustaria', 'si quiero', 'claro', 'por supuesto'], model: 'Sí, me gustaría.', reply: '¡Qué bien!', hint: 'Say “Sí, me gustaría”.' },
      { prompt: '¿Cuándo nos vemos?', english: 'When shall we meet?', answers: ['manana', 'hoy', 'el sabado', 'el domingo', 'el lunes', 'el martes', 'el miercoles', 'el jueves', 'el viernes'], model: 'Nos vemos mañana.', reply: 'Perfecto.', hint: 'Suggest “mañana” or a day of the week.' },
      { prompt: 'Nos vemos mañana.', english: 'See you tomorrow.', answers: ['hasta manana', 'nos vemos', 'hasta luego'], model: '¡Hasta mañana!', reply: '¡Hasta mañana!', hint: 'Say “Hasta mañana”.' }
    ]
  }
]

export function normalizeSpanish(value: string) {
  return value.toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zñ\s]/g, ' ').replace(/\s+/g, ' ').trim()
}

export function matchesSpanishAnswer(input: string, answers: string[]) {
  const normalized = normalizeSpanish(input)
  return Boolean(normalized) && answers.some(answer => {
    const expected = normalizeSpanish(answer)
    return normalized === expected || normalized.startsWith(expected + ' ')
  })
}
