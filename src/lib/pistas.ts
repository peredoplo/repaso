/**
 * Fallos típicos de la unidad, para decir algo más útil que «no»: se buscan en la respuesta ya normalizada.
 * Van de más concreto a más general; sale el primero que encaje.
 */

const VERBO_CON_S = 'goes|eats|drinks|brushes|has|makes|does|plays|washes|gets|watches|reads';
const VERBO_SIN_S = 'go|eat|drink|brush|have|make|do|play|wash|get|watch|read';
const ADVERBIO = 'always|usually|sometimes|never';
const EL_ELLA = "he|she|it|my sister|my brother|my mum|my dad|my friend|tom|anna|lucy|max|sam";
/** Unit 2: lo que no se cuenta va con is (There's some pasta) y lo que va en plural, con are (There are some pancakes). */
const NO_SE_CUENTA = 'pasta|rice|bread|cheese|chocolate|salad|tuna|tomato sauce|fruit|chicken|ice cream|juice|water|pizza';
const EN_PLURAL = 'pancakes|strawberries|mushrooms|sandwiches|biscuits|crisps|vegetables|eggs|apples|bananas|sausages|fizzy drinks|chips';

const REGLAS: { patron: RegExp; pista: string }[] = [
  { patron: /\b(isn't|aren't|is not|are not) some\b/, pista: 'Cuando **no hay**, se usa **any**: *There isn’t any cheese.*' },
  { patron: /\b(is|are) there some\b/, pista: 'En las preguntas se usa **any**: *Is there any ice cream?*' },
  { patron: /\b(there's|there is|there are|i've got|i have got) any\b/, pista: 'Cuando **sí hay**, se usa **some**: *There are some pancakes.*' },
  {
    patron: new RegExp(`\\b(there's|there is|isn't|is not|is there)( (some|any))? (${EN_PLURAL})\\b`),
    pista: 'Lo que va en plural (*strawberries*) va con **are**: *There are some…*, *There aren’t any…*, *Are there any…?*',
  },
  {
    patron: new RegExp(`\\b(there are|aren't|are not|are there)( (some|any))? (${NO_SE_CUENTA})\\b`),
    pista: 'Lo que no se cuenta (*pasta*, *cheese*) va con **is**: *There’s some…*, *There isn’t any…*, *Is there any…?*',
  },
  { patron: /\btwo times\b/, pista: 'Para decir «2 veces» se usa **twice**.' },
  { patron: /\bone times?\b/, pista: 'Para decir «1 vez» se usa **once**.' },
  { patron: /\bthree time\b/, pista: '«3 veces» es **three times**, con -s.' },
  { patron: /\b(twise|twic|twince)\b/, pista: 'Se escribe **twice**.' },
  { patron: /\b(ones|onse|wance)\b/, pista: 'Se escribe **once**.' },
  { patron: /\bthree tines\b|\btree times\b/, pista: 'Se escribe **three times**.' },
  {
    patron: new RegExp(`\\bdoes (${EL_ELLA}) (${VERBO_CON_S})\\b`),
    pista: 'Después de **does**, el verbo va sin -s: *does she eat*, no *does she eats*.',
  },
  { patron: new RegExp(`\\bdo (${EL_ELLA})\\b`), pista: 'Con **he** y **she** se pregunta con **does**: *How often does she…?*' },
  { patron: /\bdoes (i|you|we|they)\b/, pista: 'Con **I**, **you**, **we** y **they** se pregunta con **do**: *How often do they…?*' },
  {
    patron: new RegExp(`(?<!(does|do) )\\b(${EL_ELLA}) (${ADVERBIO} )?(${VERBO_SIN_S})\\b`),
    pista: 'Con **he** o **she**, el verbo lleva -s: *she eats*, *he goes*, *she has*.',
  },
  {
    patron: new RegExp(`\\b(${VERBO_CON_S}|${VERBO_SIN_S}) (${ADVERBIO})\\b`),
    pista: '**always**, **usually**, **sometimes** y **never** van antes del verbo: *I always brush my teeth.*',
  },
  {
    patron: /\b(once|twice|three times|every day)( a (day|week))? (i|you|he|she|we|they)\b/,
    pista: '**once**, **twice**, **three times** y **every day** van al final de la frase.',
  },
];

export function pistaDeError(respuestaNormalizada: string): string | null {
  return REGLAS.find((r) => r.patron.test(respuestaNormalizada))?.pista ?? null;
}
