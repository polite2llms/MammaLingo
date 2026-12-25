/* Grammar and verb lessons. Italian examples sit in <i> tags: the page makes them tappable to hear. */
LESSONS.it = {
grammar: [
{
  id: 'nomi', title: 'Nouns: gender and plural', it: 'I nomi',
  summary: 'Why every noun is masculine or feminine, and how to make it plural.',
  html: `
<p>Every Italian noun is either masculine or feminine, including things. The last letter usually tells you which.</p>
<div class="tablewrap"><table class="gt"><thead><tr><th>Ending</th><th>Usually</th><th>One</th><th>More than one</th></tr></thead><tbody>
<tr><td>-o</td><td>masculine</td><td><i>il libro</i></td><td><i>i libri</i></td></tr>
<tr><td>-a</td><td>feminine</td><td><i>la casa</i></td><td><i>le case</i></td></tr>
<tr><td>-e</td><td>either</td><td><i>il ristorante</i><br><i>la notte</i></td><td><i>i ristoranti</i><br><i>le notti</i></td></tr>
</tbody></table></div>
<p>Because -e gives nothing away, learn each noun together with its article. That is why the word lists here always show the two as a pair.</p>
<h3>Nouns that stay the same in the plural</h3>
<ul>
<li>Ending in an accented vowel: <i>la città</i> → <i>le città</i>, <i>il caffè</i> → <i>i caffè</i></li>
<li>Ending in a consonant, mostly borrowed words: <i>il bar</i> → <i>i bar</i>, <i>il film</i> → <i>i film</i></li>
<li>Shortened words: <i>la foto</i> → <i>le foto</i>, <i>il cinema</i> → <i>i cinema</i></li>
</ul>
<h3>Spelling that protects the sound</h3>
<p>Feminine nouns in -ca and -ga add an h to keep the hard sound: <i>l'amica</i> → <i>le amiche</i>. Many masculine nouns in -co and -go do the same (<i>il lago</i> → <i>i laghi</i>, <i>il parco</i> → <i>i parchi</i>), but some do not: <i>l'amico</i> → <i>gli amici</i>, <i>il medico</i> → <i>i medici</i>.</p>
<h3>A few that break the rules</h3>
<ul>
<li><i>la mano</i> → <i>le mani</i>: feminine, despite the -o</li>
<li><i>il problema</i> → <i>i problemi</i>: masculine, despite the -a</li>
<li><i>l'uomo</i> → <i>gli uomini</i></li>
<li><i>l'uovo</i> → <i>le uova</i>, <i>il braccio</i> → <i>le braccia</i>, <i>il dito</i> → <i>le dita</i>: masculine in the singular, feminine in the plural</li>
</ul>`,
  questions: [
    {q: 'The plural of il libro (the book)', a: 'i libri', opts: ['i libri', 'i libre', 'le libri'], why: 'Masculine nouns in -o change to -i, and il becomes i.'},
    {q: 'The plural of la casa (the house)', a: 'le case', opts: ['le case', 'le casi', 'i casi'], why: 'Feminine nouns in -a change to -e, and la becomes le.'},
    {q: 'The plural of la notte (the night)', a: 'le notti', opts: ['le notti', 'le notte', 'i notti'], why: 'Nouns in -e change to -i whatever their gender. The article stays feminine: le.'},
    {q: 'The plural of la città (the city)', a: 'le città', opts: ['le città', 'le cittè', 'le citti'], why: 'A noun ending in an accented vowel never changes. Only the article shows the plural.'},
    {q: 'Il problema is…', a: 'masculine', opts: ['masculine', 'feminine'], why: 'A small group of nouns in -ma are masculine: il problema, il programma, il tema. The article il gives it away.'},
    {q: "The plural of l'amica (the female friend)", a: 'le amiche', opts: ['le amiche', 'le amice', 'le amici'], why: 'Feminine nouns in -ca add an h so the c stays hard: amiche.'},
    {q: 'The plural of il bar', a: 'i bar', opts: ['i bar', 'i bari', 'i bars'], why: 'Nouns ending in a consonant do not change. Italian never adds -s.'},
    {q: 'The plural of la mano (the hand)', a: 'le mani', opts: ['le mani', 'le mane', 'i mani'], why: 'La mano is feminine despite its -o, and its plural is le mani.'},
    {q: 'The plural of il ristorante', a: 'i ristoranti', opts: ['i ristoranti', 'i ristorante', 'le ristoranti'], why: 'Nouns in -e change to -i. It is masculine, so the article is i.'},
    {q: "The plural of l'uovo (the egg)", a: 'le uova', opts: ['le uova', 'gli uovi', 'le uove'], why: "L'uovo is irregular: it becomes feminine in the plural, le uova."}
  ]
},
{
  id: 'articoli', title: 'The: il, lo, la and the rest', it: 'Gli articoli determinativi',
  summary: 'Seven ways to say "the", and the simple rule that picks one.',
  html: `
<p>Italian has seven words for "the". Which one you use depends on the noun's gender, its number, and the sound it starts with.</p>
<div class="tablewrap"><table class="gt"><thead><tr><th>Before…</th><th>One</th><th>More than one</th></tr></thead><tbody>
<tr><th colspan="3" class="sub">Masculine</th></tr>
<tr><td>most consonants</td><td><i>il libro</i></td><td><i>i libri</i></td></tr>
<tr><td>s + consonant, z, gn, ps</td><td><i>lo studente</i><br><i>lo zio</i></td><td><i>gli studenti</i><br><i>gli zii</i></td></tr>
<tr><td>a vowel</td><td><i>l'amico</i></td><td><i>gli amici</i></td></tr>
<tr><th colspan="3" class="sub">Feminine</th></tr>
<tr><td>a consonant</td><td><i>la casa</i></td><td><i>le case</i></td></tr>
<tr><td>a vowel</td><td><i>l'amica</i></td><td><i>le amiche</i></td></tr>
</tbody></table></div>
<p>The article looks at the very next word, not at the noun itself. So it is <i>lo zio</i> but <i>il mio zio</i>, and <i>l'amico</i> but <i>il nuovo amico</i>.</p>
<h3>Italian uses "the" more than English does</h3>
<ul>
<li>For things in general: <i>Mi piace il caffè.</i> I like coffee.</li>
<li>With languages: <i>Studio l'italiano.</i> I study Italian.</li>
<li>With possessives: <i>la mia casa</i>, my house. The exception is one family member: <i>mia madre</i>.</li>
<li>With a day, to mean every week: <i>il lunedì</i>, on Mondays.</li>
</ul>`,
  questions: [
    {q: '___ libro', a: 'il', opts: ['il', 'lo', "l'", 'la'], why: 'Libro is masculine and starts with an ordinary consonant: il.'},
    {q: '___ zaino', a: 'lo', opts: ['il', 'lo', "l'", 'la'], why: 'Masculine nouns starting with z take lo.'},
    {q: '___ amico', a: "l'", opts: ['il', 'lo', "l'", 'la'], why: "Before a vowel, both lo and la shorten to l'."},
    {q: '___ casa', a: 'la', opts: ['il', 'lo', "l'", 'la'], why: 'Casa is feminine and starts with a consonant: la.'},
    {q: '___ acqua', a: "l'", opts: ['il', 'la', "l'", 'lo'], why: "Acqua is feminine and starts with a vowel, so la shortens to l'."},
    {q: '___ studenti', a: 'gli', opts: ['i', 'gli', 'le', 'lo'], why: 'Lo becomes gli in the plural: lo studente, gli studenti.'},
    {q: '___ ragazze', a: 'le', opts: ['i', 'gli', 'le', 'la'], why: 'Every feminine plural takes le.'},
    {q: '___ libri', a: 'i', opts: ['i', 'gli', 'le', 'il'], why: 'Il becomes i in the plural.'},
    {q: '___ amici', a: 'gli', opts: ['i', 'gli', 'le', "l'"], why: "Masculine l' becomes gli in the plural: l'amico, gli amici."},
    {q: '___ specchio', a: 'lo', opts: ['il', 'lo', "l'", 'la'], why: 'S followed by a consonant: lo specchio.'},
    {q: '___ nuovo amico', a: 'il', opts: ['il', 'lo', "l'", 'la'], why: 'The article follows the next word. Nuovo starts with an ordinary consonant, so it is il.'},
    {q: '___ isola', a: "l'", opts: ['la', 'lo', "l'", 'il'], why: "Isola is feminine and starts with a vowel: l'isola."}
  ]
},
{
  id: 'un-una', title: 'A and an: un, uno, una', it: 'Gli articoli indeterminativi',
  summary: 'Four ways to say "a", following the same sound rule.',
  html: `
<p>"A" and "an" follow the same sound rule as "the".</p>
<div class="tablewrap"><table class="gt"><thead><tr><th>Before…</th><th>Masculine</th><th>Feminine</th></tr></thead><tbody>
<tr><td>most consonants</td><td><i>un libro</i></td><td><i>una casa</i></td></tr>
<tr><td>s + consonant, z, gn, ps</td><td><i>uno studente</i><br><i>uno zaino</i></td><td><i>una studentessa</i></td></tr>
<tr><td>a vowel</td><td><i>un amico</i></td><td><i>un'amica</i></td></tr>
</tbody></table></div>
<p>Notice the apostrophe: only the feminine form has one. <i>Un amico</i> is a male friend, <i>un'amica</i> a female friend.</p>
<p>The pairs line up neatly: where "the" is <i>il</i>, "a" is <i>un</i>. Where it is <i>lo</i>, "a" is <i>uno</i>. Where it is <i>la</i>, "a" is <i>una</i>.</p>
<h3>When Italian leaves it out</h3>
<p>Jobs come without an article after <i>essere</i>: <i>Sono insegnante.</i> I am a teacher.</p>`,
  questions: [
    {q: '___ caffè', a: 'un', opts: ['un', 'uno', 'una', "un'"], why: 'Caffè is masculine and starts with an ordinary consonant: un.'},
    {q: '___ studente', a: 'uno', opts: ['un', 'uno', 'una', "un'"], why: 'S + consonant: uno studente, just as it is lo studente.'},
    {q: '___ amica', a: "un'", opts: ['un', 'uno', 'una', "un'"], why: "Feminine before a vowel: una shortens to un'."},
    {q: '___ birra', a: 'una', opts: ['un', 'uno', 'una', "un'"], why: 'Birra is feminine and starts with a consonant: una.'},
    {q: '___ amico', a: 'un', opts: ['un', 'uno', 'una', "un'"], why: 'Masculine before a vowel is plain un, with no apostrophe.'},
    {q: '___ zaino', a: 'uno', opts: ['un', 'uno', 'una', "un'"], why: 'Z takes uno: uno zaino, lo zaino.'},
    {q: '___ isola', a: "un'", opts: ['un', 'uno', 'una', "un'"], why: "Isola is feminine and starts with a vowel: un'isola."},
    {q: '___ treno', a: 'un', opts: ['un', 'uno', 'una', "un'"], why: 'Tr- is an ordinary consonant start: un treno.'},
    {q: '___ pizza', a: 'una', opts: ['un', 'uno', 'una', "un'"], why: 'Feminine before a consonant: una pizza.'},
    {q: '___ specchio', a: 'uno', opts: ['un', 'uno', 'una', "un'"], why: 'S + consonant again: uno specchio.'}
  ]
},
{
  id: 'aggettivi', title: 'Adjectives that agree', it: "L'accordo degli aggettivi",
  summary: 'How describing words match the noun, and where they go.',
  html: `
<p>An adjective copies the gender and number of the noun it describes. There are two families.</p>
<div class="tablewrap"><table class="gt"><thead><tr><th></th><th>One</th><th>More than one</th></tr></thead><tbody>
<tr><th colspan="3" class="sub">Adjectives in -o: four forms</th></tr>
<tr><td>masculine</td><td><i>un vino rosso</i></td><td><i>due vini rossi</i></td></tr>
<tr><td>feminine</td><td><i>una casa rossa</i></td><td><i>due case rosse</i></td></tr>
<tr><th colspan="3" class="sub">Adjectives in -e: two forms</th></tr>
<tr><td>either gender</td><td><i>un libro grande</i><br><i>una casa grande</i></td><td><i>due libri grandi</i><br><i>due case grandi</i></td></tr>
</tbody></table></div>
<p>The endings do not have to rhyme with the noun. They only have to match its gender and number: <i>una notte lunga</i>, <i>un problema serio</i>.</p>
<h3>Where it goes</h3>
<p>Usually after the noun: <i>una camicia bianca</i>, <i>un film divertente</i>. A handful of short, common ones often come first: <i>bello, buono, grande, piccolo, nuovo, vecchio</i>. So: <i>una bella giornata</i>.</p>
<h3>Three more things</h3>
<ul>
<li>After <i>essere</i> the adjective still agrees with the subject: <i>Maria è stanca.</i> <i>I bambini sono stanchi.</i></li>
<li>A mixed group counts as masculine plural: <i>Marco e Anna sono contenti.</i></li>
<li>A few colours never change: <i>blu, rosa, viola</i>. <i>Due giacche blu.</i></li>
</ul>`,
  questions: [
    {q: 'una casa ___ (bianco)', a: 'bianca', opts: ['bianco', 'bianca', 'bianchi', 'bianche'], why: 'Casa is feminine singular, so the adjective ends in -a.'},
    {q: 'due libri ___ (nuovo)', a: 'nuovi', opts: ['nuovo', 'nuova', 'nuovi', 'nuove'], why: 'Libri is masculine plural: -i.'},
    {q: 'le scarpe ___ (nero)', a: 'nere', opts: ['nero', 'nera', 'neri', 'nere'], why: 'Scarpe is feminine plural: -e.'},
    {q: 'un ragazzo ___ (intelligente)', a: 'intelligente', opts: ['intelligente', 'intelligento', 'intelligenti'], why: 'Adjectives in -e keep -e in the singular for both genders.'},
    {q: 'due ragazze ___ (intelligente)', a: 'intelligenti', opts: ['intelligente', 'intelligenti', 'intelligenta'], why: 'Adjectives in -e take -i in the plural, for both genders.'},
    {q: 'Maria è ___ (stanco)', a: 'stanca', opts: ['stanco', 'stanca', 'stanchi', 'stanche'], why: 'After essere the adjective agrees with the subject. Maria is feminine singular.'},
    {q: 'Marco e Anna sono ___ (contento)', a: 'contenti', opts: ['contento', 'contenta', 'contenti', 'contente'], why: 'A mixed group takes the masculine plural.'},
    {q: 'due giacche ___ (blu)', a: 'blu', opts: ['blu', 'blue', 'bli'], why: 'Blu never changes.'},
    {q: 'i pantaloni ___ (lungo)', a: 'lunghi', opts: ['lungo', 'lungi', 'lunghi', 'lunghe'], why: 'Masculine plural, with an h to keep the g hard: lunghi.'},
    {q: 'una macchina ___ (veloce)', a: 'veloce', opts: ['veloce', 'veloca', 'veloci'], why: 'Veloce ends in -e, so it has one singular form for both genders.'}
  ]
},
{
  id: 'negazione', title: 'Saying no and not', it: 'La negazione',
  summary: 'One small word, non, and where it sits.',
  html: `
<p>To make a sentence negative, put <i>non</i> straight before the verb. There is nothing like the English "do" or "does".</p>
<ul>
<li><i>Parlo italiano.</i> → <i>Non parlo italiano.</i> I don't speak Italian.</li>
<li><i>È caro.</i> → <i>Non è caro.</i> It isn't expensive.</li>
</ul>
<p>Little pronouns such as <i>lo, mi, ti, ci</i> stay glued to the verb, so <i>non</i> goes before them: <i>Non lo so.</i> <i>Non mi piace.</i></p>
<p><i>No</i> answers a question. <i>Non</i> negates a verb. <i>No, non parlo francese.</i></p>
<h3>Two negatives are correct</h3>
<p>English avoids double negatives. Italian requires them: <i>non</i> before the verb, the second word after it.</p>
<div class="tablewrap"><table class="gt"><tbody>
<tr><td><i>non … mai</i></td><td>never</td><td><i>Non bevo mai caffè.</i></td></tr>
<tr><td><i>non … niente</i></td><td>nothing</td><td><i>Non capisco niente.</i></td></tr>
<tr><td><i>non … nessuno</i></td><td>nobody</td><td><i>Non c'è nessuno.</i></td></tr>
<tr><td><i>non … più</i></td><td>no longer</td><td><i>Non abito più a Roma.</i></td></tr>
<tr><td><i>non … ancora</i></td><td>not yet</td><td><i>Non è ancora pronto.</i></td></tr>
</tbody></table></div>`,
  questions: [
    {q: 'I don\'t eat meat.', a: 'Non mangio carne.', opts: ['Non mangio carne.', 'Mangio non carne.', 'No mangio carne.'], why: 'Non goes straight before the verb. No only answers a question.'},
    {q: 'I never drink coffee.', a: 'Non bevo mai caffè.', opts: ['Non bevo mai caffè.', 'Bevo mai caffè.', 'Mai non bevo caffè.'], why: 'Never is non … mai, wrapped around the verb.'},
    {q: 'I don\'t understand anything.', a: 'Non capisco niente.', opts: ['Non capisco niente.', 'Capisco niente.', 'Non niente capisco.'], why: 'Italian needs both negatives: non before the verb, niente after.'},
    {q: 'There is nobody.', a: "Non c'è nessuno.", opts: ["Non c'è nessuno.", "C'è non nessuno.", "C'è nessuno non."], why: "Non comes before c'è, and nessuno follows."},
    {q: 'I don\'t know.', a: 'Non lo so.', opts: ['Non lo so.', 'Lo non so.', 'So non lo.'], why: 'Lo stays attached to the verb, so non goes in front of both.'},
    {q: 'I don\'t like wine.', a: 'Non mi piace il vino.', opts: ['Non mi piace il vino.', 'Mi non piace il vino.', 'Mi piace non il vino.'], why: 'Mi piace moves as one block. Non goes before it.'},
    {q: 'I don\'t live in Rome any more.', a: 'Non abito più a Roma.', opts: ['Non abito più a Roma.', 'Abito non più a Roma.', 'Più non abito a Roma.'], why: 'No longer is non … più, around the verb.'},
    {q: 'No, I don\'t speak French.', a: 'No, non parlo francese.', opts: ['No, non parlo francese.', 'Non, no parlo francese.', 'No, parlo non francese.'], why: 'No answers the question, then non negates the verb.'}
  ]
},
{
  id: 'domande', title: 'Asking questions', it: 'Fare domande',
  summary: 'Questions without "do", and the eight question words.',
  html: `
<p>A yes-or-no question uses exactly the same words as the statement. Only your voice rises at the end, and in writing you add a question mark.</p>
<ul>
<li><i>Parli italiano.</i> You speak Italian.</li>
<li><i>Parli italiano?</i> Do you speak Italian?</li>
</ul>
<h3>Question words</h3>
<div class="tablewrap"><table class="gt"><tbody>
<tr><td><i>chi</i></td><td>who</td><td><i>Chi è?</i></td></tr>
<tr><td><i>che cosa</i></td><td>what</td><td><i>Che cosa fai?</i></td></tr>
<tr><td><i>dove</i></td><td>where</td><td><i>Dove abiti?</i></td></tr>
<tr><td><i>quando</i></td><td>when</td><td><i>Quando parti?</i></td></tr>
<tr><td><i>come</i></td><td>how</td><td><i>Come stai?</i></td></tr>
<tr><td><i>perché</i></td><td>why</td><td><i>Perché ridi?</i></td></tr>
<tr><td><i>quanto</i></td><td>how much</td><td><i>Quanto costa?</i></td></tr>
<tr><td><i>quale</i></td><td>which</td><td><i>Quale preferisci?</i></td></tr>
</tbody></table></div>
<p>The question word comes first. If you name the subject, it usually goes after the verb: <i>Dove abita Maria?</i> <i>Quando parte il treno?</i></p>
<h3>Details worth knowing</h3>
<ul>
<li><i>Quanto</i> agrees with what you are counting: <i>Quanti anni hai?</i> <i>Quante persone?</i></li>
<li>Before <i>è</i>, some shorten: <i>Dov'è il bagno?</i> <i>Com'è?</i> <i>Qual è il tuo nome?</i> (<i>qual è</i> has no apostrophe).</li>
<li>A preposition can never be left at the end. It goes first: <i>Di dove sei?</i> Where are you from? <i>Con chi parli?</i> Who are you talking to?</li>
</ul>`,
  questions: [
    {q: '___ abiti? (Where do you live?)', a: 'Dove', opts: ['Dove', 'Quando', 'Come', 'Chi'], why: 'Dove means where.'},
    {q: '___ costa? (How much does it cost?)', a: 'Quanto', opts: ['Quanto', 'Quale', 'Come', 'Che'], why: 'Quanto asks how much.'},
    {q: '___ ti chiami? (What is your name?)', a: 'Come', opts: ['Come', 'Che', 'Quale', 'Chi'], why: 'Italian asks "How do you call yourself?": Come ti chiami?'},
    {q: '___ è quella signora? (Who is that lady?)', a: 'Chi', opts: ['Chi', 'Che', 'Come', 'Quale'], why: 'Chi means who.'},
    {q: '___ parte il treno? (When does the train leave?)', a: 'Quando', opts: ['Quando', 'Quanto', 'Dove', 'Come'], why: 'Quando means when. Quanto, how much, is easy to mix up with it.'},
    {q: '___ anni hai? (How old are you?)', a: 'Quanti', opts: ['Quanto', 'Quanti', 'Quante', 'Quale'], why: 'Quanto agrees with anni, which is masculine plural: quanti.'},
    {q: '___ studi italiano? (Why are you studying Italian?)', a: 'Perché', opts: ['Perché', 'Come', 'Quando', 'Quale'], why: 'Perché means why. It also means because.'},
    {q: 'Where are you from?', a: 'Di dove sei?', opts: ['Di dove sei?', 'Dove sei di?', 'Dove sei da?'], why: 'The preposition goes first: Di dove sei?'},
    {q: 'Do you speak English?', a: 'Parli inglese?', opts: ['Parli inglese?', 'Fai parli inglese?', 'Sei parli inglese?'], why: 'No helper verb. The statement simply becomes a question.'},
    {q: '___ il bagno? (Where is the toilet?)', a: "Dov'è", opts: ["Dov'è", 'Dove', "Com'è", 'Qual è'], why: "Dove + è joins up as dov'è."}
  ]
},
{
  id: 'preposizioni', title: 'Prepositions', it: 'Le preposizioni',
  summary: 'To, at, in, from, of: the little words, and how they fuse with "the".',
  html: `
<div class="tablewrap"><table class="gt"><tbody>
<tr><td><i>di</i></td><td>of, from (origin)</td><td><i>il libro di Maria</i><br><i>Sono di Boston.</i></td></tr>
<tr><td><i>a</i></td><td>to, at, in (cities)</td><td><i>Vado a Roma.</i><br><i>alle otto</i></td></tr>
<tr><td><i>da</i></td><td>from, since, to someone's place</td><td><i>Vengo da Londra.</i><br><i>Studio da un anno.</i><br><i>Vado dal medico.</i></td></tr>
<tr><td><i>in</i></td><td>in, to (countries), by (transport)</td><td><i>Abito in Italia.</i><br><i>Vado in treno.</i></td></tr>
<tr><td><i>con</i></td><td>with</td><td><i>con un amico</i></td></tr>
<tr><td><i>su</i></td><td>on</td><td><i>sul tavolo</i></td></tr>
<tr><td><i>per</i></td><td>for, bound for</td><td><i>il treno per Milano</i></td></tr>
<tr><td><i>tra, fra</i></td><td>between, in (time from now)</td><td><i>tra dieci minuti</i></td></tr>
</tbody></table></div>
<p>The rule to learn first: cities take <i>a</i>, countries take <i>in</i>. <i>Abito a Firenze, in Italia.</i></p>
<h3>Fusing with "the"</h3>
<p>Five prepositions melt into the article that follows. The second half is always the article you already know.</p>
<div class="tablewrap"><table class="gt small"><thead><tr><th></th><th>il</th><th>lo</th><th>l'</th><th>la</th><th>i</th><th>gli</th><th>le</th></tr></thead><tbody>
<tr><th>di</th><td>del</td><td>dello</td><td>dell'</td><td>della</td><td>dei</td><td>degli</td><td>delle</td></tr>
<tr><th>a</th><td>al</td><td>allo</td><td>all'</td><td>alla</td><td>ai</td><td>agli</td><td>alle</td></tr>
<tr><th>da</th><td>dal</td><td>dallo</td><td>dall'</td><td>dalla</td><td>dai</td><td>dagli</td><td>dalle</td></tr>
<tr><th>in</th><td>nel</td><td>nello</td><td>nell'</td><td>nella</td><td>nei</td><td>negli</td><td>nelle</td></tr>
<tr><th>su</th><td>sul</td><td>sullo</td><td>sull'</td><td>sulla</td><td>sui</td><td>sugli</td><td>sulle</td></tr>
</tbody></table></div>
<p>So <i>a + il cinema</i> becomes <i>al cinema</i>, and <i>in + la borsa</i> becomes <i>nella borsa</i>. <i>Con</i>, <i>per</i> and <i>tra</i> stay separate: <i>con il cane</i>.</p>`,
  questions: [
    {q: 'Abito ___ Roma.', a: 'a', opts: ['a', 'in', 'di', 'da'], why: 'Cities take a.'},
    {q: 'Abito ___ Italia.', a: 'in', opts: ['a', 'in', 'di', 'da'], why: 'Countries take in.'},
    {q: 'Vado ___ cinema.', a: 'al', opts: ['al', 'a', 'nel', 'allo'], why: 'A + il = al.'},
    {q: 'Il libro è ___ tavolo.', a: 'sul', opts: ['sul', 'su', 'nel', 'al'], why: 'Su + il = sul: on the table.'},
    {q: 'Vengo ___ Stati Uniti.', a: 'dagli', opts: ['dagli', 'dai', 'da', 'degli'], why: 'From is da. Stati starts with s + consonant, so the article is gli: da + gli = dagli.'},
    {q: 'La chiave è ___ borsa.', a: 'nella', opts: ['nella', 'in', 'alla', 'sulla'], why: 'In + la = nella: in the bag.'},
    {q: 'Il treno ___ Milano parte alle otto.', a: 'per', opts: ['per', 'a', 'da', 'in'], why: 'Per gives the destination of a train, bus or flight.'},
    {q: 'Studio italiano ___ due mesi.', a: 'da', opts: ['da', 'per', 'in', 'di'], why: 'For something that started in the past and still continues, Italian uses da with the present tense.'},
    {q: 'Vado ___ medico.', a: 'dal', opts: ['dal', 'al', 'nel', 'del'], why: "Going to a person's place takes da: da + il = dal."},
    {q: 'Un bicchiere ___ vino.', a: 'di', opts: ['di', 'da', 'con', 'a'], why: 'Di means of: a glass of wine.'},
    {q: 'La macchina ___ Marco.', a: 'di', opts: ['di', 'da', 'a', 'per'], why: "Italian has no 's. Belonging is shown with di: the car of Marco."},
    {q: 'Arrivo ___ dieci minuti.', a: 'tra', opts: ['tra', 'in', 'a', 'da'], why: 'Tra (or fra) says how long from now.'}
  ]
}
],

verbs: [
{
  id: 'come-funzionano', title: 'How Italian verbs work', it: 'Come funzionano i verbi',
  summary: 'Six endings, three families, and why pronouns disappear.',
  html: `
<p>In English the verb barely changes: I speak, you speak, we speak. In Italian the ending changes for each person, so the ending alone tells you who is doing it.</p>
<div data-conj="parlare"></div>
<p>That is why Italians usually drop the pronoun. <i>Parlo italiano</i> can only mean "I speak Italian". The pronoun comes back for emphasis or contrast: <i>Io parlo italiano, lui parla francese.</i></p>
<h3>Three families</h3>
<p>Every verb in the dictionary ends in <i>-are</i>, <i>-ere</i> or <i>-ire</i>. Take that ending off and you have the stem. Each family adds its own six endings to the stem.</p>
<h3>Tu, Lei and voi</h3>
<ul>
<li><i>tu</i>: one person you know well, a child, a friend</li>
<li><i>Lei</i>: one person, politely. It uses the same verb form as he and she: <i>Parla inglese?</i></li>
<li><i>voi</i>: two or more people, polite or not</li>
</ul>
<h3>One present tense does three jobs</h3>
<p><i>Parlo</i> covers "I speak", "I am speaking" and "I do speak". With a time word it also covers the near future: <i>Domani parto.</i> I'm leaving tomorrow.</p>`
},
{
  id: 'are', title: 'Verbs in -are', it: 'La prima coniugazione', drill: 'are',
  summary: 'The biggest family, and the most regular.',
  html: `
<p>Take off <i>-are</i> and add: <b>-o, -i, -a, -iamo, -ate, -ano</b>.</p>
<div data-conj="parlare"></div>
<p>The stress stays on the stem in the <i>loro</i> form: PAR-la-no, not par-LA-no.</p>
<h3>Two spelling habits</h3>
<p>Verbs in <i>-care</i> and <i>-gare</i> add an h before i, to keep the hard sound:</p>
<div data-conj="cercare"></div>
<p>Verbs in <i>-iare</i> already have an i, so they do not double it:</p>
<div data-conj="mangiare"></div>`
},
{
  id: 'ere', title: 'Verbs in -ere', it: 'La seconda coniugazione', drill: 'ere',
  summary: 'Same idea, with e where -are verbs have a.',
  html: `
<p>Take off <i>-ere</i> and add: <b>-o, -i, -e, -iamo, -ete, -ono</b>.</p>
<div data-conj="prendere"></div>
<p>Compared with <i>-are</i> verbs, three endings differ: he and she take <b>-e</b>, you (plural) take <b>-ete</b>, and they take <b>-ono</b>.</p>
<h3>Listen for the sound change</h3>
<p>The spelling of <i>leggere</i> is regular, but c and g are hard before o and soft before i and e. So <i>leggo</i> has the g of "go", while <i>leggi</i> and <i>legge</i> have the g of "gem".</p>
<div data-conj="leggere"></div>`
},
{
  id: 'ire', title: 'Verbs in -ire', it: 'La terza coniugazione', drill: 'ire',
  summary: 'Two patterns: plain, and with -isc-.',
  html: `
<p>Take off <i>-ire</i> and add: <b>-o, -i, -e, -iamo, -ite, -ono</b>. Only the <i>voi</i> form differs from <i>-ere</i> verbs.</p>
<div data-conj="dormire"></div>
<h3>The -isc- group</h3>
<p>Many <i>-ire</i> verbs slip <b>-isc-</b> between the stem and the ending in four of the six forms. The <i>noi</i> and <i>voi</i> forms never take it.</p>
<div data-conj="capire"></div>
<p>There is no rule for which verbs do this, so they are learned one at a time. The common ones here are <i>capire, finire, preferire, pulire</i> and <i>spedire</i>.</p>`
},
{
  id: 'essere-avere', title: 'Essere and avere', it: 'Essere e avere', drill: 'ea',
  summary: 'To be and to have: irregular, and used constantly.',
  html: `
<div data-conj="essere"></div>
<p>Use <i>essere</i> for who or what something is, where it is from, what it is like, and where it is: <i>Sono Anna. Sono di Chicago. Sono stanca. Sono a casa.</i></p>
<div data-conj="avere"></div>
<p>The h in <i>ho, hai, ha, hanno</i> is silent. It is only there to tell them apart in writing from <i>o</i> (or), <i>ai</i> (to the), <i>a</i> (to) and <i>anno</i> (year).</p>
<h3>Where Italian has and English is</h3>
<ul>
<li><i>Ho trent'anni.</i> I am thirty.</li>
<li><i>Ho fame. Ho sete.</i> I am hungry. I am thirsty.</li>
<li><i>Ho freddo. Ho caldo.</i> I am cold. I am hot.</li>
<li><i>Ho sonno.</i> I am sleepy.</li>
<li><i>Hai ragione.</i> You are right.</li>
<li><i>Ho bisogno di aiuto.</i> I need help.</li>
</ul>`
},
{
  id: 'irregolari', title: 'Twelve irregular verbs for every day', it: 'I verbi irregolari', drill: 'irr',
  summary: 'Going, doing, coming, wanting: the ones that refuse the pattern.',
  html: `
<p>The most used verbs are the most worn down. The <i>noi</i> and <i>voi</i> forms are often the regular ones, so look for the surprises in the other four.</p>
<h3>Getting about</h3>
<div data-conj="andare"></div><div data-conj="venire"></div><div data-conj="uscire"></div>
<h3>Doing, giving, staying, saying</h3>
<div data-conj="fare"></div><div data-conj="dare"></div><div data-conj="stare"></div><div data-conj="dire"></div>
<h3>Drinking and knowing</h3>
<div data-conj="bere"></div><div data-conj="sapere"></div>
<h3>Can, want, must</h3>
<p>These three are followed by a verb in its dictionary form: <i>Posso entrare?</i> <i>Voglio dormire.</i> <i>Devo andare.</i></p>
<div data-conj="potere"></div><div data-conj="volere"></div><div data-conj="dovere"></div>`
},
{
  id: 'riflessivi', title: 'Reflexive verbs', it: 'I verbi riflessivi', drill: 'refl',
  summary: 'Getting up, washing, being called: verbs that point back at you.',
  html: `
<p>When the dictionary form ends in <i>-si</i>, the action comes back to the person doing it. <i>Lavare</i> is to wash something. <i>Lavarsi</i> is to wash yourself.</p>
<p>Conjugate the verb as usual and put a small pronoun in front: <b>mi, ti, si, ci, vi, si</b>.</p>
<div data-conj="alzarsi"></div>
<p>Many daily-routine verbs work this way in Italian even though English says nothing about "myself": <i>Mi sveglio alle sette, mi alzo, mi lavo e mi vesto.</i></p>
<p><i>Mi chiamo Anna</i> is the same pattern: "I call myself Anna".</p>
<p>In the negative, <i>non</i> goes before the pronoun: <i>Non mi alzo presto.</i></p>`
},
{
  id: 'piacere', title: 'Saying what you like', it: 'Mi piace',
  summary: 'Why "I like" is built backwards in Italian.',
  html: `
<p>Italian does not say "I like pizza". It says "pizza is pleasing to me": <i>Mi piace la pizza.</i> The thing you like is the subject, so the verb follows the thing, not you.</p>
<div class="tablewrap"><table class="gt"><tbody>
<tr><td>one thing</td><td><i>Mi piace il vino.</i></td></tr>
<tr><td>an activity</td><td><i>Mi piace cucinare.</i></td></tr>
<tr><td>several things</td><td><i>Mi piacciono i gatti.</i></td></tr>
</tbody></table></div>
<p>To change who likes it, change only the first word:</p>
<div class="tablewrap"><table class="gt"><tbody>
<tr><td><i>mi piace</i></td><td>I like</td><td><i>ci piace</i></td><td>we like</td></tr>
<tr><td><i>ti piace</i></td><td>you like</td><td><i>vi piace</i></td><td>you (plural) like</td></tr>
<tr><td><i>gli piace</i></td><td>he likes</td><td><i>le piace</i></td><td>she likes</td></tr>
</tbody></table></div>
<p>Negative: <i>Non mi piace il caffè.</i> Question: <i>Ti piace Roma?</i></p>`,
  questions: [
    {q: 'I like pizza.', a: 'Mi piace la pizza.', opts: ['Mi piace la pizza.', 'Io piace la pizza.', 'Mi piaccio la pizza.'], why: 'One thing liked: mi piace, followed by the thing with its article.'},
    {q: 'I like cats.', a: 'Mi piacciono i gatti.', opts: ['Mi piacciono i gatti.', 'Mi piace i gatti.', 'Mi piaccio i gatti.'], why: 'Cats are plural, so the verb is plural too: piacciono.'},
    {q: 'Do you like Rome?', a: 'Ti piace Roma?', opts: ['Ti piace Roma?', 'Tu piaci Roma?', 'Ti piaci Roma?'], why: 'Change mi to ti. The verb still follows Rome, one thing: piace.'},
    {q: 'I like cooking.', a: 'Mi piace cucinare.', opts: ['Mi piace cucinare.', 'Mi piace cucino.', 'Mi piacciono cucinare.'], why: 'An activity is the dictionary form of the verb, and it counts as one thing: piace.'},
    {q: 'I don\'t like coffee.', a: 'Non mi piace il caffè.', opts: ['Non mi piace il caffè.', 'Mi non piace il caffè.', 'Mi piace non il caffè.'], why: 'Non goes in front of mi piace.'},
    {q: 'We like the mountains.', a: 'Ci piace la montagna.', opts: ['Ci piace la montagna.', 'Noi piace la montagna.', 'Ci piacciamo la montagna.'], why: 'We like is ci piace. La montagna is singular in Italian.'},
    {q: 'She likes these shoes.', a: 'Le piacciono queste scarpe.', opts: ['Le piacciono queste scarpe.', 'Le piace queste scarpe.', 'Lei piace queste scarpe.'], why: 'She likes is le. Shoes are plural, so piacciono.'}
  ]
},
{
  id: 'participio', title: 'The past participle', it: 'Il participio passato', drill: 'part', tense: true,
  summary: 'Spoken, sold, slept: the piece the past is built on.',
  html: `
<p>English has <b>spoken</b>, <b>seen</b> and <b>done</b>. Italian has the same kind of form, and the past is built on it: <i>ho parlato</i>, I spoke.</p>
<h3>How to make it</h3>
<div class="tablewrap"><table class="gt"><thead><tr><th>Ending</th><th>Becomes</th><th>Example</th></tr></thead><tbody>
<tr><td>-are</td><td>-ato</td><td><i>parlare</i> → <i>parlato</i></td></tr>
<tr><td>-ere</td><td>-uto</td><td><i>vendere</i> → <i>venduto</i></td></tr>
<tr><td>-ire</td><td>-ito</td><td><i>dormire</i> → <i>dormito</i></td></tr>
</tbody></table></div>
<h3>The irregular ones</h3>
<p>Many everyday verbs, most of them in <i>-ere</i>, go their own way. They are easier to learn in families that sound alike.</p>
<div class="tablewrap"><table class="gt"><tbody>
<tr><td>-tto</td><td><i>fare, fatto</i>. <i>dire, detto</i>. <i>leggere, letto</i>. <i>scrivere, scritto</i></td></tr>
<tr><td>-so</td><td><i>prendere, preso</i>. <i>scendere, sceso</i>. <i>spendere, speso</i>. <i>chiudere, chiuso</i>. <i>perdere, perso</i>. <i>correre, corso</i>. <i>ridere, riso</i>. <i>mettere, messo</i></td></tr>
<tr><td>-sto</td><td><i>vedere, visto</i>. <i>chiedere, chiesto</i>. <i>rispondere, risposto</i></td></tr>
<tr><td>-rto</td><td><i>aprire, aperto</i>. <i>offrire, offerto</i></td></tr>
<tr><td>others</td><td><i>essere, stato</i>. <i>venire, venuto</i>. <i>bere, bevuto</i>. <i>vivere, vissuto</i>. <i>conoscere, conosciuto</i></td></tr>
</tbody></table></div>
<h3>It also works as an adjective</h3>
<p>Then it agrees with its noun: <i>Il museo è chiuso.</i> <i>La porta è aperta.</i></p>`,
  questions: [
    {q: 'The participle of parlare', a: 'parlato', opts: ['parlato', 'parluto', 'parlito'], why: 'Verbs in -are take -ato.'},
    {q: 'The participle of avere', a: 'avuto', opts: ['avuto', 'avato', 'avito'], why: 'Verbs in -ere take -uto.'},
    {q: 'The participle of capire', a: 'capito', opts: ['capito', 'caputo', 'capato'], why: 'Verbs in -ire take -ito.'},
    {q: 'The participle of fare', a: 'fatto', opts: ['fatto', 'faruto', 'faciuto'], why: 'Fare is irregular, in the -tto family: fatto, detto, letto, scritto.'},
    {q: 'The participle of scrivere', a: 'scritto', opts: ['scritto', 'scrivuto', 'scrivito'], why: 'Scrivere is irregular: scritto.'},
    {q: 'The participle of prendere', a: 'preso', opts: ['preso', 'prenduto', 'presto'], why: 'Prendere is irregular: preso. Presto means early.'},
    {q: 'The participle of vedere', a: 'visto', opts: ['visto', 'visso', 'vedito'], why: 'Vedere is irregular: visto.'},
    {q: 'La farmacia è ___. (chiudere)', a: 'chiusa', opts: ['chiusa', 'chiuso', 'chiuduta'], why: 'Here it is an adjective, and farmacia is feminine: chiusa.'}
  ]
},
{
  id: 'passato', title: 'The past with avere', it: 'Il passato prossimo con avere', drill: 'past', tense: true,
  summary: 'Ho parlato: how most verbs say what happened.',
  html: `
<p>Take the present of <i>avere</i> and add the participle. <i>Ho parlato</i> means both “I spoke” and “I have spoken”.</p>
<div data-conj="parlare" data-tense="past"></div>
<p>Only <i>avere</i> changes. The participle stays the same for everybody: <i>Anna ha parlato.</i> <i>Anna e Marco hanno parlato.</i></p>
<h3>Not, and questions</h3>
<p><i>Non</i> goes in front of <i>avere</i>: <i>Non ho capito.</i> A question needs no new order: <i>Hai visto Marco?</i></p>
<h3>Already, never, yet</h3>
<p>These small words go in the middle: <i>Ho già mangiato.</i> <i>Non ho mai visto Roma.</i> <i>Non ho ancora finito.</i></p>
<h3>When</h3>
<p><i>ieri</i>, yesterday. <i>ieri sera</i>, last night. <i>la settimana scorsa</i>, last week. <i>due anni fa</i>, two years ago.</p>
<h3>Two verbs that shift</h3>
<p><i>Ho conosciuto Anna</i> means “I met Anna”. <i>Ho saputo</i> means “I found out”.</p>
<h3>There is a second past</h3>
<p>This one is for what happened. For how things were, or used to be, Italian has another, the <i>imperfetto</i>: <i>Ero stanco.</i> I was tired. It comes later.</p>`,
  questions: [
    {q: 'I ate.', a: 'Ho mangiato.', opts: ['Ho mangiato.', 'Sono mangiato.', 'Ho mangiare.'], why: 'Avere plus the participle: ho mangiato.'},
    {q: 'We saw a film.', a: 'Abbiamo visto un film.', opts: ['Abbiamo visto un film.', 'Abbiamo visti un film.', 'Siamo visto un film.'], why: 'With avere the participle does not agree with “we”: visto.'},
    {q: 'Anna ha ___ con Marco. (parlare)', a: 'parlato', opts: ['parlato', 'parlata', 'parlare'], why: 'With avere it stays parlato, even for a woman.'},
    {q: 'I didn\'t understand.', a: 'Non ho capito.', opts: ['Non ho capito.', 'Ho non capito.', 'Non capito.'], why: 'Non goes in front of ho.'},
    {q: 'Have you finished? (to a friend)', a: 'Hai finito?', opts: ['Hai finito?', 'Avete finito?', 'Hai finire?'], why: 'One friend is tu: hai, and then the participle.'},
    {q: 'I have already eaten.', a: 'Ho già mangiato.', opts: ['Ho già mangiato.', 'Ho mai mangiato.', 'Ho mangiato fa.'], why: 'Già, already, goes between ho and the participle.'},
    {q: 'two years ago', a: 'due anni fa', opts: ['due anni fa', 'fa due anni', 'due anni già'], why: 'Fa comes after the length of time.'},
    {q: 'They wrote a letter.', a: 'Hanno scritto una lettera.', opts: ['Hanno scritto una lettera.', 'Hanno scrivuto una lettera.', 'Avete scritto una lettera.'], why: 'They is hanno, and the participle of scrivere is scritto.'}
  ]
},
{
  id: 'passato-essere', title: 'The past with essere', it: 'Il passato prossimo con essere', drill: 'pastE', tense: true,
  summary: 'Going, coming, staying, and every reflexive verb.',
  html: `
<p>A small group of verbs uses <i>essere</i> in place of <i>avere</i>. Then the participle behaves like an adjective and agrees with the person: <i>Marco è andato.</i> <i>Anna è andata.</i></p>
<div data-conj="andare" data-tense="past"></div>
<p>A mixed group counts as masculine: <i>Anna e Marco sono partiti.</i> Only women: <i>Anna e Sara sono partite.</i></p>
<h3>Which verbs?</h3>
<ul>
<li>coming and going: <i>andare, venire, arrivare, partire, entrare, uscire, tornare, scendere</i></li>
<li>being and staying: <i>essere, stare, restare</i></li>
<li>every reflexive verb: <i>alzarsi, vestirsi, divertirsi</i></li>
</ul>
<p>Moving about is not enough. If it is about the activity and not about getting somewhere, it takes <i>avere</i>: <i>Ho camminato molto.</i> <i>Ho viaggiato in Italia.</i></p>
<h3>To be</h3>
<p><i>Essere</i> borrows its participle from <i>stare</i>: <i>Sono stato a Roma.</i> I have been to Rome.</p>
<h3>Reflexive verbs</h3>
<div data-conj="alzarsi" data-tense="past"></div>
<h3>Liking</h3>
<p><i>Piacere</i> follows the thing you liked: <i>Mi è piaciuto il film.</i> <i>Mi sono piaciute le scarpe.</i></p>`,
  questions: [
    {q: 'Anna è ___ a casa. (andare)', a: 'andata', opts: ['andata', 'andato', 'andate'], why: 'With essere the participle agrees: Anna is one woman, andata.'},
    {q: 'I arrived at eight. (a man)', a: 'Sono arrivato alle otto.', opts: ['Sono arrivato alle otto.', 'Ho arrivato alle otto.', 'Sono arrivata alle otto.'], why: 'Arrivare takes essere, and a man is arrivato.'},
    {q: 'Marco e Anna ___ ieri. (partire)', a: 'sono partiti', opts: ['sono partiti', 'sono partite', 'hanno partito'], why: 'Partire takes essere, and a mixed group is masculine plural.'},
    {q: 'I got up early. (a woman)', a: 'Mi sono alzata presto.', opts: ['Mi sono alzata presto.', 'Mi ho alzata presto.', 'Sono alzata presto.'], why: 'Reflexive verbs keep their pronoun and take essere.'},
    {q: 'I have been to Rome. (a woman)', a: 'Sono stata a Roma.', opts: ['Sono stata a Roma.', 'Ho stata a Roma.', 'Sono stato a Roma.'], why: 'The participle of essere is stato, and a woman is stata.'},
    {q: 'I travelled a lot.', a: 'Ho viaggiato molto.', opts: ['Ho viaggiato molto.', 'Sono viaggiato molto.', 'Mi sono viaggiato molto.'], why: 'Viaggiare is about the activity, so it takes avere.'},
    {q: 'They went out. (all women)', a: 'Sono uscite.', opts: ['Sono uscite.', 'Sono usciti.', 'Hanno uscito.'], why: 'Uscire takes essere, and several women are uscite.'},
    {q: 'We went home.', a: 'Siamo andati a casa.', opts: ['Siamo andati a casa.', 'Abbiamo andato a casa.', 'Siamo andato a casa.'], why: 'Several people: andati.'}
  ]
},
{
  id: 'futuro', title: 'The future', it: 'Il futuro semplice', drill: 'fut', tense: true,
  summary: 'One word, one set of endings for every verb.',
  html: `
<p>English needs <b>will</b>. Italian puts it all into the ending. Take the final <i>-e</i> off the dictionary form and add <b>-ò, -ai, -à, -emo, -ete, -anno</b>. Verbs in <i>-are</i> also change their a to e.</p>
<div data-conj="parlare" data-tense="fut"></div>
<div data-conj="prendere" data-tense="fut"></div>
<p>The accent is written, and the voice lands on it: <i>parlerò</i>, <i>parlerà</i>.</p>
<h3>Spelling that keeps the sound</h3>
<p>Verbs in <i>-care</i> and <i>-gare</i> add an h: <i>cercherò</i>, <i>pagherò</i>. Verbs in <i>-ciare</i> and <i>-giare</i> drop their i: <i>comincerò</i>, <i>mangerò</i>.</p>
<h3>Short stems</h3>
<p>The most used verbs have a stem of their own. The endings never change.</p>
<div class="tablewrap"><table class="gt"><tbody>
<tr><td>lose a vowel</td><td><i>avere, avrò</i>. <i>andare, andrò</i>. <i>potere, potrò</i>. <i>dovere, dovrò</i>. <i>sapere, saprò</i>. <i>vedere, vedrò</i>. <i>vivere, vivrò</i></td></tr>
<tr><td>double r</td><td><i>venire, verrò</i>. <i>volere, vorrò</i>. <i>bere, berrò</i></td></tr>
<tr><td>keep the a or i</td><td><i>fare, farò</i>. <i>dare, darò</i>. <i>stare, starò</i>. <i>dire, dirò</i></td></tr>
<tr><td>to be</td><td><i>essere, sarò</i></td></tr>
</tbody></table></div>
<h3>When to use it</h3>
<p>For plans that are settled, the present is enough: <i>Domani parto.</i> The future suits promises, predictions and things further off: <i>Un giorno vivrò in Italia.</i></p>
<p>It also makes a guess about now: <i>Saranno le otto.</i> It must be about eight.</p>`,
  questions: [
    {q: 'parlare, io', a: 'parlerò', opts: ['parlerò', 'parlarò', 'parlo'], why: 'Verbs in -are change the a to e: parlerò.'},
    {q: 'essere, noi', a: 'saremo', opts: ['saremo', 'esseremo', 'siamo'], why: 'Essere has its own stem, sar-.'},
    {q: 'I\'ll call you tomorrow.', a: 'Ti chiamerò domani.', opts: ['Ti chiamerò domani.', 'Ti chiamerai domani.', 'Ti chiamarò domani.'], why: 'I is -ò, on the stem chiamer-.'},
    {q: 'pagare, io', a: 'pagherò', opts: ['pagherò', 'pagerò', 'pagarò'], why: 'The h keeps the g hard in front of e.'},
    {q: 'mangiare, loro', a: 'mangeranno', opts: ['mangeranno', 'mangieranno', 'mangiaranno'], why: 'Verbs in -giare drop the i in front of e.'},
    {q: 'They will come.', a: 'Verranno.', opts: ['Verranno.', 'Veniranno.', 'Vorranno.'], why: 'Venire has the stem verr-. Vorranno is from volere: they will want.'},
    {q: 'Will you be at home? (to a friend)', a: 'Sarai a casa?', opts: ['Sarai a casa?', 'Serai a casa?', 'Sarò a casa?'], why: 'Tu takes -ai, on the stem sar-.'},
    {q: 'vedere, lei', a: 'vedrà', opts: ['vedrà', 'vederà', 'vedrò'], why: 'Vedere loses a vowel: vedr-. She takes -à.'}
  ]
},
{
  id: 'condizionale', title: 'Would: the conditional', it: 'Il condizionale', drill: 'cond', tense: true,
  summary: 'The stem of the future with new endings.',
  html: `
<p>For what you <b>would</b> do, keep the stem you learned for the future and change the endings to <b>-ei, -esti, -ebbe, -emmo, -este, -ebbero</b>.</p>
<div data-conj="parlare" data-tense="cond"></div>
<p>Every short stem works here too: <i>sarei, avrei, andrei, farei, verrei, vorrei, potrei, dovrei</i>.</p>
<h3>Mind the double m</h3>
<p><i>Parleremo</i> is “we will speak”. <i>Parleremmo</i> is “we would speak”. The longer m is all that tells them apart.</p>
<h3>Being polite</h3>
<ul>
<li><i>Vorrei un caffè.</i> I would like a coffee.</li>
<li><i>Potrebbe aiutarmi?</i> Could you help me? (formal)</li>
<li><i>Mi piacerebbe vedere Venezia.</i> I would like to see Venice.</li>
</ul>
<h3>Advice</h3>
<p><i>Dovresti riposare.</i> You should rest.</p>
<h3>If</h3>
<p>You can already say <i>Comprerei una casa, ma non ho soldi.</i> I would buy a house, but I have no money. A full “if I had” sentence needs one more form, the subjunctive, and that comes later.</p>`,
  questions: [
    {q: 'I would like a coffee.', a: 'Vorrei un caffè.', opts: ['Vorrei un caffè.', 'Vorrò un caffè.', 'Volerei un caffè.'], why: 'Volere has the stem vorr-, and I is -ei. Vorrò is the future.'},
    {q: 'we would speak', a: 'parleremmo', opts: ['parleremmo', 'parleremo', 'parliamo'], why: 'Two m\'s for would. One m is the future.'},
    {q: 'Could you help me? (formal)', a: 'Potrebbe aiutarmi?', opts: ['Potrebbe aiutarmi?', 'Potrà aiutarmi?', 'Poterebbe aiutarmi?'], why: 'Potere has the stem potr-, and Lei takes -ebbe.'},
    {q: 'You should rest. (to a friend)', a: 'Dovresti riposare.', opts: ['Dovresti riposare.', 'Dovrai riposare.', 'Devi riposare.'], why: 'Should is the conditional of dovere: dovresti. Devi is stronger: you must.'},
    {q: 'andare, io', a: 'andrei', opts: ['andrei', 'anderei', 'andrò'], why: 'The stem is andr-, the same as in the future.'},
    {q: 'I would like to see Venice.', a: 'Mi piacerebbe vedere Venezia.', opts: ['Mi piacerebbe vedere Venezia.', 'Mi piacerà vedere Venezia.', 'Mi piacerebbero vedere Venezia.'], why: 'Seeing Venice is one thing that would please you: piacerebbe.'},
    {q: 'essere, lui', a: 'sarebbe', opts: ['sarebbe', 'sarà', 'esserebbe'], why: 'The stem is sar-, and he takes -ebbe.'},
    {q: 'They would come.', a: 'Verrebbero.', opts: ['Verrebbero.', 'Verranno.', 'Venirebbero.'], why: 'Venire has the stem verr-, and they takes -ebbero.'}
  ]
}
]
};
