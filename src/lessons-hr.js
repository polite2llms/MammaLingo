/* Grammar and verb lessons for Croatian. Croatian examples sit in <i> tags: the page makes them tappable to hear. */
LESSONS.hr = {
grammar: [
{
  id: 'glasovi', title: 'Letters and sounds', it: 'Slova i glasovi',
  summary: 'Every letter has one sound, so you can read any word aloud.',
  html: `
<p>Croatian is written the way it sounds. Each letter always stands for the same sound, and nothing is silent. Learn a few new letters and you can read anything.</p>
<div class="tablewrap"><table class="gt"><thead><tr><th>Letter</th><th>Sounds like</th><th>Example</th></tr></thead><tbody>
<tr><td>c</td><td>ts in "cats", never k</td><td><i>cijena</i></td></tr>
<tr><td>č</td><td>ch in "church"</td><td><i>čaj</i></td></tr>
<tr><td>ć</td><td>a softer ch, with the tongue further forward</td><td><i>kuća</i></td></tr>
<tr><td>đ</td><td>a soft j, close to "jeans"</td><td><i>također</i></td></tr>
<tr><td>dž</td><td>j in "jam"</td><td><i>džep</i></td></tr>
<tr><td>š</td><td>sh in "ship"</td><td><i>škola</i></td></tr>
<tr><td>ž</td><td>s in "pleasure"</td><td><i>žena</i></td></tr>
<tr><td>j</td><td>y in "yes"</td><td><i>jaje</i></td></tr>
<tr><td>lj</td><td>lli in "million"</td><td><i>ljeto</i></td></tr>
<tr><td>nj</td><td>ny in "canyon"</td><td><i>knjiga</i></td></tr>
<tr><td>h</td><td>a clear h, stronger than in English</td><td><i>hvala</i></td></tr>
</tbody></table></div>
<p>In some regions people hardly separate č and ć when they speak, so do not worry if you cannot hear the difference. In writing it matters.</p>
<h3>R can stand in for a vowel</h3>
<p>Some words seem to have no vowel at all. The r carries the syllable, lightly rolled: <i>vrt</i>, <i>trg</i>, <i>crkva</i>.</p>
<h3>Where the stress goes</h3>
<p>Never on the last syllable, apart from a few borrowed words. In words of two syllables it is always on the first: <i>voda</i>, <i>kava</i>.</p>`,
  questions: [
    {q: 'The c in cijena sounds like…', a: 'ts in "cats"', opts: ['ts in "cats"', 'k in "cat"', 's in "city"'], why: 'Croatian c is always ts. The k sound is written k.'},
    {q: 'The j in jaje sounds like…', a: 'y in "yes"', opts: ['y in "yes"', 'j in "jam"', 's in "pleasure"'], why: 'J is always the y of "yes".'},
    {q: 'Which letter sounds like sh?', a: 'š', opts: ['š', 'ž', 'č', 'ć'], why: 'Š is sh: škola, šećer.'},
    {q: 'Which letter sounds like the s in "pleasure"?', a: 'ž', opts: ['ž', 'š', 'đ', 'z'], why: 'Ž is the sound in the middle of "pleasure": žena.'},
    {q: 'The nj in knjiga sounds like…', a: 'ny in "canyon"', opts: ['ny in "canyon"', 'n, then j as in "jam"', 'ng in "sing"'], why: 'Nj counts as one letter and one sound.'},
    {q: 'What carries the syllable in trg?', a: 'the r', opts: ['the r', 'the t', 'the g'], why: 'Between consonants, r does the work of a vowel: trg, vrt, crkva.'},
    {q: 'In voda, the stress is on…', a: 'the first syllable', opts: ['the first syllable', 'the last syllable'], why: 'In a word of two syllables the stress is always on the first: VO-da.'}
  ]
},
{
  id: 'rod', title: 'Nouns: three genders, no "the"', it: 'Rod imenica',
  summary: 'How the last letter tells you the gender, and what happened to "a" and "the".',
  html: `
<p>Croatian has no words for "a" and "the". <i>Knjiga</i> is a book, or the book. The situation tells you which.</p>
<p>What every noun does have is a gender. There are three, and the last letter nearly always shows it.</p>
<div class="tablewrap"><table class="gt"><thead><tr><th>Ends in…</th><th>Gender</th><th>Examples</th></tr></thead><tbody>
<tr><td>a consonant</td><td>masculine</td><td><i>grad</i>, <i>vlak</i>, <i>stol</i></td></tr>
<tr><td>-a</td><td>feminine</td><td><i>kuća</i>, <i>voda</i>, <i>knjiga</i></td></tr>
<tr><td>-o or -e</td><td>neuter</td><td><i>selo</i>, <i>more</i>, <i>ime</i></td></tr>
</tbody></table></div>
<p>Gender matters because other words copy it: <i>moj grad</i>, <i>moja kuća</i>, <i>moje selo</i>.</p>
<h3>This and that</h3>
<div class="tablewrap"><table class="gt"><thead><tr><th></th><th>Masculine</th><th>Feminine</th><th>Neuter</th></tr></thead><tbody>
<tr><td>this</td><td><i>ovaj grad</i></td><td><i>ova kuća</i></td><td><i>ovo selo</i></td></tr>
<tr><td>that</td><td><i>taj grad</i></td><td><i>ta kuća</i></td><td><i>to selo</i></td></tr>
</tbody></table></div>
<h3>The exceptions worth knowing</h3>
<ul>
<li>Men whose word ends in -a are still masculine: <i>moj tata</i>, <i>moj kolega</i>.</li>
<li>Some feminine nouns end in a consonant: <i>noć</i>, <i>riječ</i>, <i>sol</i>, <i>obitelj</i>, <i>jesen</i>. The word lists here point them out.</li>
<li>A few masculine nouns end in -o: <i>auto</i>, <i>posao</i>, <i>radio</i>.</li>
</ul>`,
  questions: [
    {q: 'Vlak (train) is…', a: 'masculine', opts: ['masculine', 'feminine', 'neuter'], why: 'It ends in a consonant, so it is masculine.'},
    {q: 'Voda (water) is…', a: 'feminine', opts: ['masculine', 'feminine', 'neuter'], why: 'Nouns in -a are nearly always feminine.'},
    {q: 'More (sea) is…', a: 'neuter', opts: ['masculine', 'feminine', 'neuter'], why: 'Nouns in -o and -e are neuter.'},
    {q: '___ kuća (my)', a: 'moja', opts: ['moj', 'moja', 'moje'], why: 'Kuća is feminine: moja.'},
    {q: '___ ime (my)', a: 'moje', opts: ['moj', 'moja', 'moje'], why: 'Ime ends in -e, so it is neuter: moje.'},
    {q: '___ grad (this)', a: 'ovaj', opts: ['ovaj', 'ova', 'ovo'], why: 'Grad is masculine: ovaj.'},
    {q: '___ knjiga (this)', a: 'ova', opts: ['ovaj', 'ova', 'ovo'], why: 'Knjiga is feminine: ova.'},
    {q: '___ tata (my)', a: 'moj', opts: ['moj', 'moja', 'moje'], why: 'Tata ends in -a, but a father is masculine: moj tata.'},
    {q: '___ noć (this)', a: 'ova', opts: ['ovaj', 'ova', 'ovo'], why: 'Noć is one of the feminine nouns that end in a consonant.'},
    {q: 'How do you say "the book"?', a: 'knjiga', opts: ['knjiga', 'ta knjiga', 'jedna knjiga'], why: 'There is no word for "the". Ta knjiga is that book, and jedna knjiga is one book.'}
  ]
},
{
  id: 'mnozina', title: 'More than one', it: 'Množina',
  summary: 'The basic plural endings, and the short masculine words that grow.',
  html: `
<div class="tablewrap"><table class="gt"><thead><tr><th>Gender</th><th>Change</th><th>One</th><th>More than one</th></tr></thead><tbody>
<tr><td>masculine</td><td>add -i</td><td><i>prozor</i></td><td><i>prozori</i></td></tr>
<tr><td>feminine</td><td>-a to -e</td><td><i>kuća</i></td><td><i>kuće</i></td></tr>
<tr><td>neuter</td><td>-o or -e to -a</td><td><i>selo</i></td><td><i>sela</i></td></tr>
</tbody></table></div>
<h3>Short masculine nouns grow</h3>
<p>Most masculine nouns of one syllable take <b>-ovi</b>: <i>grad</i> → <i>gradovi</i>, <i>vlak</i> → <i>vlakovi</i>, <i>stol</i> → <i>stolovi</i>. After a soft sound such as č, š, ž or j it is <b>-evi</b>: <i>ključ</i> → <i>ključevi</i>.</p>
<h3>k, g and h change before -i</h3>
<ul>
<li>k becomes c: <i>učenik</i> → <i>učenici</i></li>
<li>g becomes z: <i>kovčeg</i> → <i>kovčezi</i></li>
<li>h becomes s: <i>orah</i> → <i>orasi</i></li>
</ul>
<h3>A few to learn by heart</h3>
<ul>
<li><i>čovjek</i> → <i>ljudi</i>, person and people</li>
<li><i>dijete</i> → <i>djeca</i>, child and children</li>
<li><i>oko</i> → <i>oči</i>, <i>uho</i> → <i>uši</i>, eyes and ears</li>
</ul>
<h3>Always plural</h3>
<p>Some single things are plural in Croatian: <i>vrata</i> (door), <i>hlače</i> (trousers), <i>naočale</i> (glasses), <i>novine</i> (newspaper), <i>leđa</i> (back).</p>`,
  questions: [
    {q: 'The plural of kuća (house)', a: 'kuće', opts: ['kuće', 'kući', 'kuća'], why: 'Feminine nouns in -a change to -e.'},
    {q: 'The plural of prozor (window)', a: 'prozori', opts: ['prozori', 'prozore', 'prozora'], why: 'Masculine nouns add -i.'},
    {q: 'The plural of selo (village)', a: 'sela', opts: ['sela', 'sele', 'seli'], why: 'Neuter nouns change to -a.'},
    {q: 'The plural of grad (city)', a: 'gradovi', opts: ['gradovi', 'gradi', 'grade'], why: 'Masculine nouns of one syllable usually take -ovi.'},
    {q: 'The plural of ključ (key)', a: 'ključevi', opts: ['ključevi', 'ključovi', 'ključe'], why: 'After a soft sound such as č, -ovi becomes -evi.'},
    {q: 'The plural of učenik (pupil)', a: 'učenici', opts: ['učenici', 'učeniki', 'učenike'], why: 'K changes to c before -i.'},
    {q: 'The plural of dijete (child)', a: 'djeca', opts: ['djeca', 'dijeteta', 'djeti'], why: 'Dijete is irregular: djeca.'},
    {q: '___ su otvorena. (The door is open.)', a: 'Vrata', opts: ['Vrata', 'Vrato', 'Vrate'], why: 'Vrata is always plural in Croatian, so the verb is su.'},
    {q: 'The plural of oko (eye)', a: 'oči', opts: ['oči', 'oka', 'okovi'], why: 'Eyes and ears are irregular: oči, uši.'}
  ]
},
{
  id: 'slaganje', title: 'Adjectives that agree', it: 'Pridjevi',
  summary: 'How describing words copy the noun, and the a that comes and goes.',
  html: `
<p>An adjective comes before its noun and copies its gender and number.</p>
<div class="tablewrap"><table class="gt"><thead><tr><th></th><th>One</th><th>More than one</th></tr></thead><tbody>
<tr><td>masculine</td><td><i>nov stol</i></td><td><i>novi stolovi</i></td></tr>
<tr><td>feminine</td><td><i>nova kuća</i></td><td><i>nove kuće</i></td></tr>
<tr><td>neuter</td><td><i>novo selo</i></td><td><i>nova sela</i></td></tr>
</tbody></table></div>
<p>After a soft sound such as č, ć, š, ž or đ, the neuter ends in -e: <i>vruće mlijeko</i>, <i>loše vrijeme</i>.</p>
<h3>The a that disappears</h3>
<p>Many adjectives have an extra a in the masculine only: <i>gladan</i>, <i>gladna</i>, <i>gladno</i>. In the same way: <i>dobar, dobra</i>; <i>umoran, umorna</i>; <i>kratak, kratka</i>.</p>
<h3>After "to be"</h3>
<p>The adjective still agrees with the subject, so a woman and a man say different things: <i>Umorna sam.</i> <i>Umoran sam.</i> A mixed group counts as masculine: <i>Marko i Ana su umorni.</i></p>
<h3>Two masculine forms</h3>
<p>You will meet both <i>nov auto</i> and <i>novi auto</i>. Roughly, the short form is "a new car" and the long one "the new car". In everyday speech the long form is used for both.</p>`,
  questions: [
    {q: '___ kuća (nov)', a: 'nova', opts: ['nov', 'nova', 'novo', 'nove'], why: 'Kuća is feminine singular: -a.'},
    {q: '___ selo (velik)', a: 'veliko', opts: ['velik', 'velika', 'veliko', 'veliki'], why: 'Selo is neuter: -o.'},
    {q: 'Ana je ___ (umoran)', a: 'umorna', opts: ['umoran', 'umorna', 'umorno', 'umorni'], why: 'Ana is a woman, so it ends in -a, and the a before the n drops out.'},
    {q: 'Marko i Ana su ___ (gladan)', a: 'gladni', opts: ['gladan', 'gladna', 'gladni', 'gladne'], why: 'A mixed group takes the masculine plural: -i.'},
    {q: '___ mlijeko (vruć)', a: 'vruće', opts: ['vruć', 'vruća', 'vruće', 'vrućo'], why: 'Neuter, and after the soft ć the ending is -e, not -o.'},
    {q: '___ vino (dobar)', a: 'dobro', opts: ['dobar', 'dobaro', 'dobro', 'dobra'], why: 'Vino is neuter. The a of dobar drops out: dobro.'},
    {q: '___ cipele (crn)', a: 'crne', opts: ['crna', 'crne', 'crni', 'crno'], why: 'Cipele is feminine plural: -e.'},
    {q: '___ gradovi (lijep)', a: 'lijepi', opts: ['lijep', 'lijepi', 'lijepe', 'lijepa'], why: 'Gradovi is masculine plural: -i.'}
  ]
},
{
  id: 'akuzativ', title: 'Cases: the object', it: 'Akuzativ',
  summary: 'Why kava turns into kavu, and which words stay as they are.',
  html: `
<p>In English, word order shows who does what. Croatian changes the ending of the noun. Those endings are called cases, and there are seven. Start with the most useful one.</p>
<p>The dictionary form is for the doer. The thing the verb acts on goes in the <b>accusative</b>.</p>
<div class="tablewrap"><table class="gt"><thead><tr><th>Noun</th><th>Change</th><th>Example</th></tr></thead><tbody>
<tr><td>feminine in -a</td><td>-a to -u</td><td><i>kava</i> → <i>Pijem kavu.</i></td></tr>
<tr><td>masculine, a thing</td><td>no change</td><td><i>kruh</i> → <i>Kupujem kruh.</i></td></tr>
<tr><td>masculine, a person or animal</td><td>add -a</td><td><i>brat</i> → <i>Imam brata.</i></td></tr>
<tr><td>neuter</td><td>no change</td><td><i>mlijeko</i> → <i>Pijem mlijeko.</i></td></tr>
<tr><td>feminine in a consonant</td><td>no change</td><td><i>riječ</i> → <i>Ne znam tu riječ.</i></td></tr>
</tbody></table></div>
<p>The adjective changes along with a feminine noun: <i>topla juha</i>, but <i>Jedem toplu juhu.</i></p>
<h3>The question that finds it</h3>
<p>Ask "who or what am I seeing, eating, buying?" The answer is the object. <i>Ana čita knjigu.</i> What is she reading? The book: <i>knjigu</i>.</p>
<h3>The fleeting a again</h3>
<p>Some masculine nouns lose an a when they get an ending: <i>pas</i> → <i>Imam psa.</i> <i>otac</i> → <i>Vidim oca.</i></p>`,
  questions: [
    {q: 'Pijem ___. (kava)', a: 'kavu', opts: ['kava', 'kavu', 'kave'], why: 'The object. Feminine nouns in -a change to -u.'},
    {q: 'Čitam ___. (knjiga)', a: 'knjigu', opts: ['knjiga', 'knjigu', 'knjige'], why: 'What am I reading? The object is feminine: -u.'},
    {q: 'Kupujem ___. (kruh)', a: 'kruh', opts: ['kruh', 'kruha', 'kruhu'], why: 'A masculine thing does not change as an object.'},
    {q: 'Imam ___. (brat)', a: 'brata', opts: ['brat', 'brata', 'bratu'], why: 'A masculine person adds -a.'},
    {q: 'Imam ___. (pas)', a: 'psa', opts: ['pas', 'pasa', 'psa'], why: 'An animal adds -a, and the a inside pas drops out: psa.'},
    {q: 'Dijete pije ___. (mlijeko)', a: 'mlijeko', opts: ['mlijeko', 'mlijeku', 'mlijeka'], why: 'Neuter nouns stay the same.'},
    {q: '___ pije mlijeko. (mačka)', a: 'Mačka', opts: ['Mačka', 'Mačku', 'Mačke'], why: 'The cat does the drinking, so it keeps the dictionary form.'},
    {q: 'Imam ___ torbu. (nov)', a: 'novu', opts: ['nova', 'novu', 'novo'], why: 'The adjective follows its noun: nova torba, imam novu torbu.'},
    {q: 'Tražim ___. (hotel)', a: 'hotel', opts: ['hotel', 'hotela', 'hotelu'], why: 'A hotel is a masculine thing, so nothing changes.'}
  ]
},
{
  id: 'u-na', title: 'Being there and going there', it: 'Gdje i kamo',
  summary: 'The same u and na, with two different endings.',
  html: `
<p><i>U</i> means in or to, and <i>na</i> means on, at or to. The ending of the noun shows whether you are there already or on your way.</p>
<div class="tablewrap"><table class="gt"><thead><tr><th></th><th>Being there: <i>gdje?</i></th><th>Going there: <i>kamo?</i></th></tr></thead><tbody>
<tr><td>masculine</td><td><i>Živim u Zagrebu.</i></td><td><i>Idem u Zagreb.</i></td></tr>
<tr><td>feminine</td><td><i>Živim u Hrvatskoj.</i><br><i>Ana je u školi.</i></td><td><i>Idem u Hrvatsku.</i><br><i>Ana ide u školu.</i></td></tr>
<tr><td>neuter</td><td><i>Mi smo na moru.</i></td><td><i>Idemo na more.</i></td></tr>
</tbody></table></div>
<p>Going there uses the accusative you already know. Being there uses the <b>locative</b>: masculine and neuter nouns end in <b>-u</b>, feminine nouns in <b>-i</b>. Names in <i>-ska</i>, such as <i>Hrvatska</i>, behave like adjectives and take <b>-oj</b>.</p>
<h3>Small sound changes</h3>
<p>Before the feminine -i, k often becomes c and g becomes z: <i>banka</i> → <i>u banci</i>, <i>knjiga</i> → <i>u knjizi</i>, <i>Rijeka</i> → <i>u Rijeci</i>.</p>
<h3>U or na?</h3>
<ul>
<li><i>u</i> for most closed places and for cities: <i>u kinu</i>, <i>u Splitu</i></li>
<li><i>na</i> for surfaces, open places, islands and events: <i>na stolu</i>, <i>na trgu</i>, <i>na Hvaru</i>, <i>na koncertu</i></li>
</ul>
<h3>Home</h3>
<p>Home has its own words: <i>Idem kući.</i> I'm going home. <i>Ja sam kod kuće.</i> I'm at home.</p>`,
  questions: [
    {q: 'Živim u ___. (Zagreb)', a: 'Zagrebu', opts: ['Zagreb', 'Zagrebu', 'Zagreba'], why: 'You are there already, so it is the locative: -u.'},
    {q: 'Idem u ___. (Zagreb)', a: 'Zagreb', opts: ['Zagreb', 'Zagrebu', 'Zagreba'], why: 'You are on your way, so it is the accusative. A masculine thing or place does not change.'},
    {q: 'Djeca su u ___. (škola)', a: 'školi', opts: ['škola', 'školu', 'školi'], why: 'They are there: feminine locative, -i.'},
    {q: 'Djeca idu u ___. (škola)', a: 'školu', opts: ['škola', 'školu', 'školi'], why: 'They are going there: accusative, -u.'},
    {q: 'Živimo u ___. (Hrvatska)', a: 'Hrvatskoj', opts: ['Hrvatska', 'Hrvatsku', 'Hrvatskoj'], why: 'Being there. Hrvatska behaves like an adjective: -oj.'},
    {q: 'Radim u ___. (banka)', a: 'banci', opts: ['banki', 'banci', 'banku'], why: 'Locative -i, and k changes to c in front of it.'},
    {q: 'Idemo na ___. (more)', a: 'more', opts: ['more', 'moru', 'mora'], why: 'Going there: accusative, and neuter nouns do not change.'},
    {q: 'Knjiga je ___ stolu.', a: 'na', opts: ['na', 'u', 'iz'], why: 'On a surface: na.'},
    {q: 'I am going home.', a: 'Idem kući.', opts: ['Idem kući.', 'Idem u kuća.', 'Idem kod kuće.'], why: 'Going home is idem kući. Kod kuće means at home.'}
  ]
},
{
  id: 'genitiv', title: 'Of, from, without, and counting', it: 'Genitiv',
  summary: 'The case behind a glass of water, no bread and five euros.',
  html: `
<p>The <b>genitive</b> does the work of the English "of", and much more. Masculine and neuter nouns end in <b>-a</b>, feminine nouns in <b>-e</b>.</p>
<div class="tablewrap"><table class="gt"><thead><tr><th>Used for</th><th>Example</th></tr></thead><tbody>
<tr><td>of</td><td><i>čaša vode</i>, a glass of water</td></tr>
<tr><td>what is missing</td><td><i>Nema kruha.</i> There is no bread.</td></tr>
<tr><td>from</td><td><i>Dolazim iz Splita.</i> <i>poklon od Ane</i></td></tr>
<tr><td>without</td><td><i>kava bez šećera</i></td></tr>
<tr><td>until, next to, near, in front of, behind</td><td><i>do mora</i>, <i>pokraj banke</i>, <i>blizu trga</i>, <i>ispred kina</i>, <i>iza kuće</i></td></tr>
</tbody></table></div>
<h3>Counting</h3>
<p>Numbers decide the form of the noun after them.</p>
<ul>
<li>After 2, 3 and 4: <i>dva grada</i>, <i>dvije kuće</i>, <i>tri sela</i></li>
<li>From 5 up, the genitive plural, which often ends in a long -a: <i>pet gradova</i>, <i>pet kuća</i>, <i>pet sela</i></li>
<li>The same goes for <i>puno</i> and <i>koliko</i>: <i>puno ljudi</i>, <i>koliko eura</i></li>
</ul>
<p>The last word of a longer number is the one that counts: <i>dvadeset pet eura</i>, but <i>dvadeset jedan euro</i>.</p>
<p>That is also why age changes: <i>jedna godina</i>, <i>dvije godine</i>, <i>pet godina</i>.</p>`,
  questions: [
    {q: 'čaša ___ (voda)', a: 'vode', opts: ['voda', 'vodu', 'vode'], why: 'A glass of water: genitive. Feminine nouns take -e.'},
    {q: 'Nema ___. (kruh)', a: 'kruha', opts: ['kruh', 'kruha', 'kruhu'], why: 'What is missing goes in the genitive: -a.'},
    {q: 'kava bez ___ (šećer)', a: 'šećera', opts: ['šećer', 'šećera', 'šećeru'], why: 'Bez, without, is always followed by the genitive.'},
    {q: 'Dolazim iz ___. (Split)', a: 'Splita', opts: ['Split', 'Splitu', 'Splita'], why: 'Iz, from, takes the genitive: -a.'},
    {q: 'Hotel je blizu ___. (trg)', a: 'trga', opts: ['trg', 'trgu', 'trga'], why: 'Blizu, near, takes the genitive.'},
    {q: 'dvije ___ (kuća)', a: 'kuće', opts: ['kuće', 'kuća', 'kući'], why: 'After 2, 3 and 4, feminine nouns take -e.'},
    {q: 'pet ___ (euro)', a: 'eura', opts: ['euro', 'eura', 'euri'], why: 'From 5 up comes the genitive plural: pet eura.'},
    {q: 'Imam dvadeset ___. (godina)', a: 'godina', opts: ['godina', 'godine', 'godinu'], why: 'Twenty takes the genitive plural, which for godina looks like the dictionary form.'},
    {q: 'Dijete ima dvije ___. (godina)', a: 'godine', opts: ['godina', 'godine', 'godinu'], why: 'After 2, 3 and 4: godine.'}
  ]
},
{
  id: 'nijekanje', title: 'Saying no and not', it: 'Nijekanje',
  summary: 'Ne before the verb, three verbs that swallow it, and double negatives.',
  html: `
<p>Put <i>ne</i> straight before the verb. There is nothing like the English "do" or "does".</p>
<ul>
<li><i>Govorim hrvatski.</i> → <i>Ne govorim hrvatski.</i> I don't speak Croatian.</li>
<li><i>Ne</i> also answers a question: <i>Ne, hvala.</i></li>
</ul>
<h3>Three verbs swallow it</h3>
<p>With "to be", "to have" and "to want", <i>ne</i> melts into the verb:</p>
<div class="tablewrap"><table class="gt"><thead><tr><th>Yes</th><th>No</th></tr></thead><tbody>
<tr><td><i>Umoran sam.</i></td><td><i>Nisam umoran.</i></td></tr>
<tr><td><i>Imam auto.</i></td><td><i>Nemam auto.</i></td></tr>
<tr><td><i>Hoću kavu.</i></td><td><i>Neću kavu.</i></td></tr>
</tbody></table></div>
<p>The opposite of <i>ima</i>, there is, is <i>nema</i>, there isn't: <i>Nema problema.</i></p>
<h3>Two negatives are correct</h3>
<p>English avoids double negatives. Croatian requires them: the verb stays negative.</p>
<div class="tablewrap"><table class="gt"><tbody>
<tr><td><i>ništa</i></td><td>nothing</td><td><i>Ništa ne razumijem.</i></td></tr>
<tr><td><i>nitko</i></td><td>nobody</td><td><i>Nitko nije ovdje.</i></td></tr>
<tr><td><i>nikad</i></td><td>never</td><td><i>Nikad ne pijem kavu.</i></td></tr>
</tbody></table></div>`,
  questions: [
    {q: 'I don\'t eat meat.', a: 'Ne jedem meso.', opts: ['Ne jedem meso.', 'Jedem ne meso.', 'Nejedem meso.'], why: 'Ne goes straight before the verb, as a separate word.'},
    {q: 'I am not tired. (a man)', a: 'Nisam umoran.', opts: ['Nisam umoran.', 'Ne sam umoran.', 'Umoran ne sam.'], why: 'Ne and sam join up: nisam.'},
    {q: 'I don\'t have a car.', a: 'Nemam auto.', opts: ['Nemam auto.', 'Ne imam auto.', 'Imam ne auto.'], why: 'Ne and imam join up: nemam.'},
    {q: 'I never drink coffee.', a: 'Nikad ne pijem kavu.', opts: ['Nikad ne pijem kavu.', 'Nikad pijem kavu.', 'Pijem nikad kavu.'], why: 'Croatian needs both: nikad, and ne before the verb.'},
    {q: 'I don\'t understand anything.', a: 'Ništa ne razumijem.', opts: ['Ništa ne razumijem.', 'Ništa razumijem.', 'Nešto ne razumijem.'], why: 'Nothing is ništa, and the verb stays negative.'},
    {q: 'Nobody is at home.', a: 'Nitko nije kod kuće.', opts: ['Nitko nije kod kuće.', 'Nitko je kod kuće.', 'Netko nije kod kuće.'], why: 'Nitko needs a negative verb: nije. Netko means someone.'},
    {q: '___ problema. (No problem.)', a: 'Nema', opts: ['Nema', 'Nije', 'Ne'], why: 'There is no… is nema.'},
    {q: 'We don\'t want coffee.', a: 'Nećemo kavu.', opts: ['Nećemo kavu.', 'Ne hoćemo kavu.', 'Nemamo kavu.'], why: 'Ne and hoćemo join up: nećemo. Nemamo means we don\'t have.'}
  ]
},
{
  id: 'pitanje', title: 'Asking questions', it: 'Kako pitati',
  summary: 'The little word li, and the question words.',
  html: `
<p>For a yes-or-no question, put the verb first and <i>li</i> right after it.</p>
<ul>
<li><i>Govorite engleski.</i> You speak English.</li>
<li><i>Govorite li engleski?</i> Do you speak English?</li>
</ul>
<p>With "to be", the question starts with <i>je li</i> or the long forms <i>jesi, jesmo, jeste, jesu</i>: <i>Je li muzej otvoren?</i> <i>Jeste li umorni?</i></p>
<h3>Question words</h3>
<div class="tablewrap"><table class="gt"><tbody>
<tr><td><i>tko</i></td><td>who</td><td><i>Tko je to?</i></td></tr>
<tr><td><i>što</i></td><td>what</td><td><i>Što radiš?</i></td></tr>
<tr><td><i>gdje</i></td><td>where</td><td><i>Gdje živiš?</i></td></tr>
<tr><td><i>kamo</i></td><td>where to</td><td><i>Kamo ideš?</i></td></tr>
<tr><td><i>odakle</i></td><td>where from</td><td><i>Odakle si?</i></td></tr>
<tr><td><i>kada</i></td><td>when</td><td><i>Kada polazi vlak?</i></td></tr>
<tr><td><i>kako</i></td><td>how</td><td><i>Kako si?</i></td></tr>
<tr><td><i>zašto</i></td><td>why</td><td><i>Zašto se smiješ?</i></td></tr>
<tr><td><i>koliko</i></td><td>how much, how many</td><td><i>Koliko košta?</i></td></tr>
<tr><td><i>koji, koja, koje</i></td><td>which</td><td><i>Koje vino voliš?</i></td></tr>
</tbody></table></div>
<p>The question word comes first, and no <i>li</i> is needed with it.</p>
<h3>Three words for where</h3>
<p><i>Gdje</i> is for being somewhere, <i>kamo</i> for going somewhere and <i>odakle</i> for coming from somewhere. In everyday speech <i>gdje</i> often covers going as well.</p>`,
  questions: [
    {q: 'Do you speak English? (polite)', a: 'Govorite li engleski?', opts: ['Govorite li engleski?', 'Li govorite engleski?', 'Govorite engleski li?'], why: 'The verb comes first, then li.'},
    {q: '___ živiš? (Where do you live?)', a: 'Gdje', opts: ['Gdje', 'Kamo', 'Kada', 'Tko'], why: 'Being somewhere: gdje.'},
    {q: '___ ideš? (Where are you going?)', a: 'Kamo', opts: ['Kamo', 'Odakle', 'Kako', 'Tko'], why: 'Going somewhere: kamo.'},
    {q: '___ si? (Where are you from?)', a: 'Odakle', opts: ['Odakle', 'Kamo', 'Kada', 'Koliko'], why: 'Coming from somewhere: odakle.'},
    {q: '___ košta? (How much does it cost?)', a: 'Koliko', opts: ['Koliko', 'Kako', 'Koji', 'Kada'], why: 'Koliko asks how much, or how many.'},
    {q: '___ je to? (Who is that?)', a: 'Tko', opts: ['Tko', 'Što', 'Kako', 'Koji'], why: 'Tko means who. Što means what.'},
    {q: '___ li muzej otvoren? (Is the museum open?)', a: 'Je', opts: ['Je', 'Su', 'Si', 'Ima'], why: 'One museum: je li. For several it would be jesu li.'},
    {q: '___ učiš hrvatski? (Why are you learning Croatian?)', a: 'Zašto', opts: ['Zašto', 'Kada', 'Gdje', 'Koliko'], why: 'Zašto means why.'},
    {q: '___ soba je tvoja? (Which room is yours?)', a: 'Koja', opts: ['Koji', 'Koja', 'Koje'], why: 'Which agrees with its noun. Soba is feminine: koja.'}
  ]
},
{
  id: 'red-rijeci', title: 'Word order', it: 'Red riječi',
  summary: 'Free, except for the short words that must come second.',
  html: `
<p>Because the endings show who does what, the parts of a sentence can change places. All of these are correct:</p>
<ul>
<li><i>Sutra putujem u Zagreb.</i></li>
<li><i>Putujem sutra u Zagreb.</i></li>
<li><i>U Zagreb putujem sutra.</i></li>
</ul>
<p>What changes is the emphasis. The new or important information tends to come last.</p>
<h3>The rule that is not free</h3>
<p>A group of short, unstressed words must stand in second place, whatever comes first:</p>
<ul>
<li>the short forms of "to be": <i>sam, si, je, smo, ste, su</i></li>
<li>the reflexive <i>se</i></li>
<li>short pronouns: <i>me, te, ga, mi, ti, mu</i> and others</li>
<li>the question word <i>li</i></li>
</ul>
<p>So when you move something to the front, the short word moves too: <i>Umorna sam danas.</i> <i>Danas sam umorna.</i></p>
<p>A sentence can never start with one of them. It is <i>Zovem se Ana</i> or <i>Ja se zovem Ana</i>, but not "Se zovem Ana".</p>
<h3>What counts as second?</h3>
<p>Second means after the first word, or after the first group of words that belong together. Both of these are correct: <i>Moj pas je mali.</i> <i>Moj je pas mali.</i></p>`,
  questions: [
    {q: 'I am tired today. (a woman)', a: 'Danas sam umorna.', opts: ['Danas sam umorna.', 'Sam danas umorna.', 'Danas umorna sam.'], why: 'Sam must come second.'},
    {q: 'My name is Ana.', a: 'Zovem se Ana.', opts: ['Zovem se Ana.', 'Se zovem Ana.', 'Zovem Ana se.'], why: 'Se can never start a sentence. It stands second.'},
    {q: 'I am from Boston.', a: 'Ja sam iz Bostona.', opts: ['Ja sam iz Bostona.', 'Sam iz Bostona.', 'Ja iz Bostona sam.'], why: 'Sam needs something in front of it, and it must be second.'},
    {q: 'Ujutro ___ budim u šest.', a: 'se', opts: ['se', 'sam', 'je'], why: 'Buditi se keeps its se, and se moves to second place.'},
    {q: 'Which one is also correct for Sutra putujem u Zagreb?', a: 'U Zagreb putujem sutra.', opts: ['U Zagreb putujem sutra.', 'U putujem Zagreb sutra.', 'Zagreb u putujem sutra.'], why: 'The parts can move, but u and its noun stay together.'},
    {q: 'Which one is also correct for Moj brat je visok?', a: 'Moj je brat visok.', opts: ['Moj je brat visok.', 'Je moj brat visok.', 'Moj brat visok je.'], why: 'Je may follow the first word or the first group, but it can never come first.'},
    {q: 'We are at the seaside today.', a: 'Danas smo na moru.', opts: ['Danas smo na moru.', 'Smo danas na moru.', 'Danas na moru smo.'], why: 'Smo must come second.'}
  ]
}
],

verbs: [
{
  id: 'kako-rade', title: 'How Croatian verbs work', it: 'Kako rade glagoli',
  summary: 'Six endings, three patterns, and why pronouns disappear.',
  html: `
<p>In English the verb barely changes: I speak, you speak, we speak. In Croatian the ending changes for each person, so the ending alone tells you who is doing it.</p>
<div data-conj="gledati"></div>
<p>That is why Croatians usually drop the pronoun. <i>Gledam film</i> can only mean "I'm watching a film". The pronoun comes back for emphasis or contrast: <i>Ja gledam film, a on čita.</i></p>
<h3>Three patterns</h3>
<p>The dictionary form usually ends in <i>-ti</i>, and it does not always show you the pattern. The <i>ja</i> form does. It ends in <b>-am</b>, <b>-im</b> or <b>-em</b>, and from there the other five forms follow.</p>
<p>So learn each verb as a pair: <i>gledati, gledam</i>. <i>raditi, radim</i>. <i>pisati, pišem</i>.</p>
<h3>Ti and vi</h3>
<ul>
<li><i>ti</i>: one person you know well, a child, a friend</li>
<li><i>vi</i>: two or more people, and politely for one person: <i>Govorite li engleski?</i></li>
</ul>
<h3>One present tense does two jobs</h3>
<p><i>Radim</i> covers "I work" and "I am working". With a time word it also covers the near future: <i>Sutra putujem.</i> I'm travelling tomorrow.</p>
<h3>Verbs come in pairs</h3>
<p>Most verbs have a partner. One looks at the action going on or repeated, the other at the action completed: <i>kupovati</i> and <i>kupiti</i>, to be buying and to buy. For what is happening now you need the first kind, so those are the verbs taught here. After <i>mogu</i>, <i>moram</i> and <i>želim</i> you will meet both: <i>Želim kupiti kruh.</i> The lesson on verb pairs, after the past, has the most useful ones.</p>`
},
{
  id: 'am', title: 'Verbs in -am', it: 'Glagoli na -am', drill: 'am',
  summary: 'The most regular pattern.',
  html: `
<p>The endings are <b>-am, -aš, -a, -amo, -ate, -aju</b>.</p>
<div data-conj="čitati"></div>
<p>Nearly all of these have a dictionary form in <i>-ati</i>. Take off <i>-ti</i> and add the endings to what is left: <i>čita-ti</i>, <i>čita-m</i>.</p>
<p>Look out for the last form. They takes the long ending <b>-aju</b>: <i>Oni čitaju.</i></p>
<div data-conj="čekati"></div>
<p>Be careful: not every verb in <i>-ati</i> belongs here. <i>Pisati</i> and <i>trčati</i> look the same in the dictionary, but they are <i>pišem</i> and <i>trčim</i>.</p>`
},
{
  id: 'im', title: 'Verbs in -im', it: 'Glagoli na -im', drill: 'im',
  summary: 'The pattern where "they" gets the shortest ending.',
  html: `
<p>The endings are <b>-im, -iš, -i, -imo, -ite, -e</b>.</p>
<div data-conj="raditi"></div>
<p>The one to watch is <i>oni</i>: just <b>-e</b>. <i>Oni rade</i>, <i>oni govore</i>, <i>oni uče</i>.</p>
<p>Most of these come from <i>-iti</i>. A few come from <i>-jeti</i> or <i>-ati</i>:</p>
<div data-conj="voljeti"></div>
<div data-conj="živjeti"></div>`
},
{
  id: 'em', title: 'Verbs in -em', it: 'Glagoli na -em', drill: 'em',
  summary: 'Everyday verbs whose stem often changes.',
  html: `
<p>The endings are <b>-em, -eš, -e, -emo, -ete, -u</b>.</p>
<div data-conj="ići"></div>
<p>Here the stem is often different from the dictionary form, so the <i>ja</i> form has to be learned with the verb: <i>jesti, jedem</i>. <i>piti, pijem</i>. <i>zvati, zovem</i>.</p>
<h3>Verbs in -ovati</h3>
<p>This large group is reliable: <i>-ova-</i> turns into <b>-uj-</b>.</p>
<div data-conj="putovati"></div>
<h3>Consonants that soften</h3>
<p>In some verbs the consonant changes in all six forms: s to š in <i>pisati, pišem</i>, z to ž in <i>kazati, kažem</i>, g to ž in <i>pomagati, pomažem</i>.</p>
<div data-conj="pisati"></div>`
},
{
  id: 'nepravilni', title: 'To be, to want, can', it: 'Biti, htjeti, moći', drill: 'irr',
  summary: 'The three irregular verbs, and their negative forms.',
  html: `
<h3>To be</h3>
<div data-conj="biti"></div>
<p>These are the short forms. They always come second and can never start a sentence: <i>Umoran sam.</i> <i>Ja sam umoran.</i> For a short answer or the start of a question there are long forms: <i>jesam, jesi, jest, jesmo, jeste, jesu</i>. <i>Jesi li umoran? Jesam.</i></p>
<p>The negative is one word:</p>
<div data-conj="ne biti"></div>
<h3>To want</h3>
<div data-conj="htjeti"></div>
<p>It is direct, so to order politely use <i>htio bih</i> (a man) or <i>htjela bih</i> (a woman). <i>Želim</i>, I want or I wish, is softer than <i>hoću</i>.</p>
<div data-conj="ne htjeti"></div>
<p>The short forms <i>ću, ćeš, će, ćemo, ćete, će</i> make the future: <i>Sutra ću raditi.</i> I'll work tomorrow.</p>
<h3>Can</h3>
<div data-conj="moći"></div>
<p>Can, want and must are followed by a verb in its dictionary form: <i>Mogu li ući?</i> <i>Hoću spavati.</i> <i>Moram ići.</i></p>
<h3>Not to have</h3>
<p><i>Imati</i> is a regular -am verb. Only its negative is special:</p>
<div data-conj="nemati"></div>`
},
{
  id: 'povratni', title: 'Verbs with se', it: 'Povratni glagoli', drill: 'refl',
  summary: 'Waking up, resting, being called: one little word for everybody.',
  html: `
<p>When the dictionary form comes with <i>se</i>, the action comes back to the person doing it. <i>Oblačiti</i> is to dress someone. <i>Oblačiti se</i> is to get dressed.</p>
<div data-conj="buditi se"></div>
<p>There is good news: <i>se</i> is the same for every person.</p>
<h3>Where se goes</h3>
<p>Second in the sentence, not always after the verb: <i>Budim se u šest.</i> <i>Ujutro se budim u šest.</i> <i>Djeca se igraju.</i></p>
<p>In the negative, <i>ne</i> stays with the verb: <i>Ne osjećam se dobro.</i></p>
<h3>Se that means nothing by itself</h3>
<p>Some verbs simply always have it: <i>smijati se</i>, to laugh. <i>sjećati se</i>, to remember.</p>
<h3>Se for "people in general"</h3>
<p><i>Kako se to kaže?</i> How do you say that? <i>Plaća se na blagajni.</i> You pay at the till.</p>`
},
{
  id: 'svidati-se', title: 'Saying what you like', it: 'Sviđa mi se',
  summary: 'Voljeti for what you love, sviđati se for what pleases you.',
  html: `
<p>Croatian has two ways to say "I like".</p>
<h3>Voljeti</h3>
<p>For things you like in general, and for people you love. It works as in English, with the liked thing as the object: <i>Volim kavu.</i> <i>Volim plivati.</i> <i>Volim te.</i></p>
<h3>Sviđati se</h3>
<p>For the impression something makes on you: a song, a town, a dress. It is built backwards. Croatian says "this song is pleasing to me": <i>Sviđa mi se ova pjesma.</i> The verb follows the thing, not you.</p>
<div class="tablewrap"><table class="gt"><tbody>
<tr><td>one thing</td><td><i>Sviđa mi se ova torba.</i></td></tr>
<tr><td>several things</td><td><i>Sviđaju mi se ove cipele.</i></td></tr>
</tbody></table></div>
<p>To change who likes it, change only the short pronoun:</p>
<div class="tablewrap"><table class="gt"><tbody>
<tr><td><i>sviđa mi se</i></td><td>I like</td><td><i>sviđa nam se</i></td><td>we like</td></tr>
<tr><td><i>sviđa ti se</i></td><td>you like</td><td><i>sviđa vam se</i></td><td>you (plural or polite) like</td></tr>
<tr><td><i>sviđa mu se</i></td><td>he likes</td><td><i>sviđa joj se</i></td><td>she likes</td></tr>
</tbody></table></div>
<p>Negative: <i>Ne sviđa mi se.</i> Question: <i>Sviđa li ti se Zagreb?</i></p>`,
  questions: [
    {q: 'I like this song.', a: 'Sviđa mi se ova pjesma.', opts: ['Sviđa mi se ova pjesma.', 'Sviđam ovu pjesmu.', 'Ja sviđa ova pjesma.'], why: 'The song is the subject: it is pleasing to me.'},
    {q: 'I like these shoes.', a: 'Sviđaju mi se ove cipele.', opts: ['Sviđaju mi se ove cipele.', 'Sviđa mi se ove cipele.', 'Sviđam se ove cipele.'], why: 'Shoes are plural, so the verb is plural too: sviđaju.'},
    {q: 'I like coffee.', a: 'Volim kavu.', opts: ['Volim kavu.', 'Volim kava.', 'Volim mi kavu.'], why: 'With voljeti the liked thing is the object: kavu.'},
    {q: 'She likes this town.', a: 'Sviđa joj se ovaj grad.', opts: ['Sviđa joj se ovaj grad.', 'Sviđa mu se ovaj grad.', 'Ona sviđa ovaj grad.'], why: 'To her is joj. Mu means to him.'},
    {q: 'I like swimming.', a: 'Volim plivati.', opts: ['Volim plivati.', 'Volim plivam.', 'Volim se plivati.'], why: 'An activity is the dictionary form of the verb.'},
    {q: 'Do you like Zagreb?', a: 'Sviđa li ti se Zagreb?', opts: ['Sviđa li ti se Zagreb?', 'Li sviđa ti se Zagreb?', 'Sviđaš li se Zagreb?'], why: 'The verb first, then li, then the short words ti and se.'},
    {q: 'I love you.', a: 'Volim te.', opts: ['Volim te.', 'Sviđa mi se te.', 'Volim ti.'], why: 'Voljeti takes an object: te.'}
  ]
},
{
  id: 'particip', title: 'The participle', it: 'Glagolski pridjev radni', drill: 'part', tense: true,
  summary: 'One form of the verb that both the past and “would” are built on.',
  html: `
<p>English has <b>seen</b>, <b>done</b> and <b>gone</b>. Croatian has a form like that too, and two things are built on it: the past, <i>vidio sam</i> (I saw), and the conditional, <i>vidio bih</i> (I would see). Learn it once and you have most of both.</p>
<h3>How to make it</h3>
<p>Take <i>-ti</i> off the dictionary form. Add <b>-o</b> for a man and <b>-la</b> for a woman.</p>
<div data-conj="raditi" data-tense="part"></div>
<p>It agrees with whoever did it, as an adjective does: <i>Marko je radio.</i> <i>Ana je radila.</i> <i>Marko i Ana su radili.</i> A mixed group takes <b>-li</b>, and <b>-le</b> is only for women. Neuter words take <b>-lo</b>: <i>Dijete je spavalo.</i></p>
<h3>Verbs in -jeti</h3>
<p>The man's form ends in <b>-io</b>. The others keep their <i>-je-</i>.</p>
<div data-conj="vidjeti" data-tense="part"></div>
<p>In the same way: <i>živio, živjela</i>. <i>volio, voljela</i>. <i>htio, htjela</i>.</p>
<h3>The ones to learn by heart</h3>
<div class="tablewrap"><table class="gt"><thead><tr><th>Verb</th><th>A man</th><th>A woman</th></tr></thead><tbody>
<tr><td><i>ići</i>, to go</td><td><i>išao</i></td><td><i>išla</i></td></tr>
<tr><td><i>doći</i>, to come</td><td><i>došao</i></td><td><i>došla</i></td></tr>
<tr><td><i>otići</i>, to leave</td><td><i>otišao</i></td><td><i>otišla</i></td></tr>
<tr><td><i>naći</i>, to find</td><td><i>našao</i></td><td><i>našla</i></td></tr>
<tr><td><i>moći</i>, can</td><td><i>mogao</i></td><td><i>mogla</i></td></tr>
<tr><td><i>reći</i>, to say</td><td><i>rekao</i></td><td><i>rekla</i></td></tr>
<tr><td><i>jesti</i>, to eat</td><td><i>jeo</i></td><td><i>jela</i></td></tr>
</tbody></table></div>`,
  questions: [
    {q: 'Ana je cijeli dan ___. (raditi)', a: 'radila', opts: ['radila', 'radio', 'radili'], why: 'Ana is a woman: -la.'},
    {q: 'Marko je ___ film. (gledati)', a: 'gledao', opts: ['gledao', 'gledala', 'gledali'], why: 'Marko is a man: take off -ti and add -o.'},
    {q: 'Marko i Ana su ___. (spavati)', a: 'spavali', opts: ['spavali', 'spavale', 'spavao'], why: 'A mixed group takes -li.'},
    {q: 'Dijete je ___. (spavati)', a: 'spavalo', opts: ['spavalo', 'spavao', 'spavala'], why: 'Dijete is neuter: -lo.'},
    {q: 'The man\'s form of vidjeti', a: 'vidio', opts: ['vidio', 'vidjeo', 'vidjelo'], why: 'Verbs in -jeti end in -io for a man: vidio. A woman is vidjela.'},
    {q: 'The woman\'s form of ići', a: 'išla', opts: ['išla', 'ićla', 'išala'], why: 'Ići is irregular: išao, išla.'},
    {q: 'The man\'s form of moći', a: 'mogao', opts: ['mogao', 'moćio', 'možao'], why: 'Moći is irregular: mogao, mogla.'},
    {q: 'Ana i Marija su ___. (doći)', a: 'došle', opts: ['došle', 'došli', 'došla'], why: 'Two women: -le. With a man in the group it would be došli.'}
  ]
},
{
  id: 'proslost', title: 'The past', it: 'Prošlo vrijeme', drill: 'past', tense: true,
  summary: 'The participle plus sam, si, je.',
  html: `
<p>Put the participle together with the short forms of <i>biti</i>: <b>sam, si, je, smo, ste, su</b>. That one tense covers “I worked”, “I was working” and “I have worked”.</p>
<div data-conj="raditi" data-tense="past"></div>
<h3>The short word still comes second</h3>
<p>Nothing new here: it is the same rule as in the present. <i>Radila sam jučer.</i> <i>Jučer sam radila.</i> <i>Ja sam radila.</i></p>
<h3>Not</h3>
<p>Use <i>nisam, nisi, nije</i> and so on: <i>Nisam radila.</i> <i>Marko nije došao.</i></p>
<h3>Questions</h3>
<p>Start with the long form and <i>li</i>: <i>Jesi li vidio Anu?</i> <i>Je li Marko došao?</i> The short answers are <i>Jesam</i> and <i>Nisam</i>.</p>
<p>When you are polite to one person, everything is plural: <i>Jeste li dobro spavali?</i></p>
<h3>Verbs with se</h3>
<p><i>Se</i> follows the short word: <i>Odmarala sam se.</i> After he and she, <i>je</i> drops out: <i>Marko se odmarao.</i> <i>Ana se odmarala.</i> You may also hear it kept: <i>Marko se je odmarao.</i></p>
<div data-conj="buditi se" data-tense="past"></div>
<h3>To be</h3>
<div data-conj="biti" data-tense="past"></div>
<p><i>Bila sam umorna.</i> I was tired. <i>Gdje si bio?</i> Where were you?</p>`,
  questions: [
    {q: 'I worked yesterday. (a woman)', a: 'Jučer sam radila.', opts: ['Jučer sam radila.', 'Jučer radila sam.', 'Sam jučer radila.'], why: 'Sam must come second, right after jučer.'},
    {q: 'Marko ___ u Splitu. (was)', a: 'je bio', opts: ['je bio', 'je bila', 'su bili'], why: 'One man: je bio.'},
    {q: 'I didn\'t see Ana. (a man)', a: 'Nisam vidio Anu.', opts: ['Nisam vidio Anu.', 'Ne sam vidio Anu.', 'Nisam vidjeti Anu.'], why: 'Ne and sam join up, and the participle stays: nisam vidio.'},
    {q: 'Did you sleep well? (to a man you know)', a: 'Jesi li dobro spavao?', opts: ['Jesi li dobro spavao?', 'Si li dobro spavao?', 'Jesi li dobro spavati?'], why: 'A question starts with the long form, jesi, and then li.'},
    {q: 'Ana ___. (rested)', a: 'se odmarala', opts: ['se odmarala', 'se odmarao', 'sam se odmarala'], why: 'With she, je drops out beside se. Ana is a woman: odmarala.'},
    {q: 'We were at the seaside.', a: 'Bili smo na moru.', opts: ['Bili smo na moru.', 'Smo bili na moru.', 'Bio smo na moru.'], why: 'Several people: bili. Smo comes second.'},
    {q: 'They came yesterday.', a: 'Jučer su došli.', opts: ['Jučer su došli.', 'Jučer su došao.', 'Su došli jučer.'], why: 'Several people: došli. Su can never start a sentence.'},
    {q: '“Vidjela sam Marka.” Who is speaking?', a: 'a woman', opts: ['a woman', 'a man', 'you cannot tell'], why: 'Vidjela ends in -la. A man would say vidio sam.'}
  ]
},
{
  id: 'parovi', title: 'Finished or not: verb pairs', it: 'Svršeni i nesvršeni glagoli', tense: true,
  summary: 'Why “I bought” and “I was buying” are two different verbs.',
  html: `
<p>Croatian asks something English often leaves open: was the action finished, or are you describing it going on? So most verbs come in pairs.</p>
<ul>
<li><i>Čitala sam knjigu.</i> I was reading a book. I may not have finished it.</li>
<li><i>Pročitala sam knjigu.</i> I read the book, to the end.</li>
</ul>
<p>The verbs in the word lists are mostly the first kind, because that is the one you need for the present. To talk about yesterday or tomorrow you often need its partner:</p>
<div class="tablewrap"><table class="gt"><thead><tr><th>Going on, or repeated</th><th>Done, once</th><th></th></tr></thead><tbody>
<tr><td><i>kupovati</i></td><td><i>kupiti</i></td><td>buy</td></tr>
<tr><td><i>dolaziti</i></td><td><i>doći</i></td><td>come</td></tr>
<tr><td><i>govoriti</i></td><td><i>reći</i></td><td>speak, say</td></tr>
<tr><td><i>davati</i></td><td><i>dati</i></td><td>give</td></tr>
<tr><td><i>uzimati</i></td><td><i>uzeti</i></td><td>take</td></tr>
<tr><td><i>čitati</i></td><td><i>pročitati</i></td><td>read</td></tr>
<tr><td><i>pisati</i></td><td><i>napisati</i></td><td>write</td></tr>
<tr><td><i>jesti</i></td><td><i>pojesti</i></td><td>eat</td></tr>
<tr><td><i>piti</i></td><td><i>popiti</i></td><td>drink</td></tr>
<tr><td><i>počinjati</i></td><td><i>početi</i></td><td>begin</td></tr>
<tr><td><i>završavati</i></td><td><i>završiti</i></td><td>finish</td></tr>
<tr><td><i>vraćati se</i></td><td><i>vratiti se</i></td><td>come back</td></tr>
<tr><td><i>zaboravljati</i></td><td><i>zaboraviti</i></td><td>forget</td></tr>
<tr><td><i>ostajati</i></td><td><i>ostati</i></td><td>stay</td></tr>
</tbody></table></div>
<h3>Which one?</h3>
<ul>
<li>All day, often, every week, or in the middle of it: the first. <i>Svaki dan sam kupovala kruh.</i></li>
<li>Once, with a result: the second. <i>Jučer sam kupila kruh.</i></li>
</ul>
<p>For what is happening right now, only the first will do: <i>Kupujem kruh.</i></p>
<p>A few verbs do both jobs, among them <i>vidjeti</i> and <i>čuti</i>.</p>`,
  questions: [
    {q: 'I bought a car yesterday. (a man)', a: 'Jučer sam kupio auto.', opts: ['Jučer sam kupio auto.', 'Jučer sam kupovao auto.', 'Jučer sam kupiti auto.'], why: 'Done once, with a result: kupiti, kupio.'},
    {q: 'I was reading all day. (a woman)', a: 'Čitala sam cijeli dan.', opts: ['Čitala sam cijeli dan.', 'Pročitala sam cijeli dan.', 'Čitam cijeli dan.'], why: 'All day describes the action going on: čitati.'},
    {q: 'Svaki dan sam ___ kruh. (I bought, a woman)', a: 'kupovala', opts: ['kupovala', 'kupila', 'kupujem'], why: 'Every day means repeated: kupovati.'},
    {q: 'The partner of doći, for an action that repeats', a: 'dolaziti', opts: ['dolaziti', 'odlaziti', 'izlaziti'], why: 'Dolaziti and doći are the pair for coming.'},
    {q: '___ sam kavu. (I drank it all, a woman)', a: 'Popila', opts: ['Popila', 'Pila', 'Pijem'], why: 'Finished, to the last drop: popiti.'},
    {q: 'Marko je ___ ključeve. (He forgot them.)', a: 'zaboravio', opts: ['zaboravio', 'zaboravljao', 'zaboraviti'], why: 'It happened once: zaboraviti. Zaboravljao would mean that he kept forgetting them.'},
    {q: '– Što radiš? – ___ pismo.', a: 'Pišem', opts: ['Pišem', 'Napišem', 'Napisala'], why: 'It is happening now, so only pisati will do.'},
    {q: 'Film je već ___. (It has already started.)', a: 'počeo', opts: ['počeo', 'počinjao', 'početi'], why: 'It started, once: početi, počeo.'}
  ]
},
{
  id: 'buducnost', title: 'The future', it: 'Buduće vrijeme', drill: 'fut', tense: true,
  summary: 'Ću, ćeš, će plus the dictionary form.',
  html: `
<p>For “I will”, use the short forms of <i>htjeti</i>, <b>ću, ćeš, će, ćemo, ćete, će</b>, with the dictionary form of the verb.</p>
<div data-conj="vidjeti" data-tense="fut"></div>
<h3>Two orders</h3>
<p>The short word comes second, as always. With something in front of it, the verb keeps its whole dictionary form: <i>Ja ću raditi.</i> <i>Sutra ću raditi.</i></p>
<p>When the verb itself comes first, <i>-ti</i> loses its <b>i</b>: <i>Radit ću sutra.</i> In standard speech you do not hear the t: it sounds like “radiću”. In some regions you will.</p>
<p>Verbs in <i>-ći</i> never lose anything: <i>Doći ću sutra.</i></p>
<h3>Ću or hoću?</h3>
<p>They come from the same verb but say different things.</p>
<ul>
<li><i>Vidjet ću Zagreb.</i> I will see Zagreb.</li>
<li><i>Hoću vidjeti Zagreb.</i> I want to see Zagreb.</li>
</ul>
<p>With a verb, <i>hoću</i> sounds blunt. To say what you want, <i>želim</i> is the better choice: <i>Želim vidjeti Zagreb.</i></p>
<p>The long form does come back in questions and short answers about the future: <i>Hoćeš li doći? Hoću.</i> Will you come? I will.</p>
<h3>Not</h3>
<p><i>Neću doći.</i> I won't come.</p>
<h3>Verbs with se</h3>
<p><i>Vratit ću se u šest.</i> <i>Sutra ću se odmarati.</i></p>
<h3>Do you need it?</h3>
<p>Often the present is enough when a time word makes it clear: <i>Sutra putujem.</i> After <i>ako</i>, if, use the present as well: <i>Ako pada kiša, ostat ću kod kuće.</i></p>`,
  questions: [
    {q: 'I will work tomorrow.', a: 'Sutra ću raditi.', opts: ['Sutra ću raditi.', 'Sutra raditi ću.', 'Ću raditi sutra.'], why: 'Ću comes second, right after sutra.'},
    {q: '___ ću Anu. (vidjeti)', a: 'Vidjet', opts: ['Vidjet', 'Vidjeti', 'Vidio'], why: 'When the verb comes first, -ti loses its i.'},
    {q: '___ ću u šest. (doći)', a: 'Doći', opts: ['Doći', 'Doć', 'Došao'], why: 'Verbs in -ći stay whole.'},
    {q: 'We will buy a car.', a: 'Kupit ćemo auto.', opts: ['Kupit ćemo auto.', 'Kupiti ćemo auto.', 'Kupit ćete auto.'], why: 'We is ćemo, and kupiti loses its i in front of it.'},
    {q: 'I won\'t come.', a: 'Neću doći.', opts: ['Neću doći.', 'Doći neću ću.', 'Nisam doći.'], why: 'Not and ću join up: neću.'},
    {q: '“Hoću vidjeti Zagreb.” What does it mean?', a: 'I want to see Zagreb.', opts: ['I want to see Zagreb.', 'I will see Zagreb.', 'I saw Zagreb.'], why: 'Hoću with a verb says that you want to, rather bluntly. Vidjet ću says that you will.'},
    {q: 'Will you come? (to a friend)', a: 'Hoćeš li doći?', opts: ['Hoćeš li doći?', 'Ćeš li doći?', 'Li ćeš doći?'], why: 'A question needs the long form: hoćeš li.'},
    {q: 'Vratit ___ u pet. (I\'ll be back at five.)', a: 'ću se', opts: ['ću se', 'se ću', 'sam se'], why: 'Se comes after ću.'}
  ]
},
{
  id: 'kondicional', title: 'Would: the conditional', it: 'Kondicional', drill: 'cond', tense: true,
  summary: 'The participle again, with bih, bi, bi.',
  html: `
<p>For what you <b>would</b> do, use the participle with <b>bih, bi, bi, bismo, biste, bi</b>. You already know one: <i>htio bih</i>, I would like.</p>
<div data-conj="kupiti" data-tense="cond"></div>
<p>The short word comes second: <i>Kupila bih auto.</i> <i>Ja bih kupila auto.</i></p>
<p>In some regions people say <i>bi</i> for everyone: “ja bi”, “mi bi”. The correct forms are <i>bih, bismo</i> and <i>biste</i>.</p>
<h3>Being polite</h3>
<ul>
<li><i>Htjela bih kavu.</i> I would like a coffee.</li>
<li><i>Biste li mi mogli pomoći?</i> Could you help me?</li>
</ul>
<h3>If</h3>
<p>For something imagined, start with <i>kad</i> and use the conditional in both halves: <i>Kad bih imala novca, kupila bih kuću.</i> If I had money, I would buy a house.</p>
<h3>Not, and questions</h3>
<p><i>Ne bih to kupila.</i> I wouldn't buy that. <i>Bi li došao?</i> Would you come?</p>
<h3>Is this the subjunctive?</h3>
<p>No. Croatian does not have one. Where Spanish or Italian would use it, Croatian says <i>da</i> with the ordinary present: <i>Želim da dođeš.</i> I want you to come.</p>`,
  questions: [
    {q: 'I would like a coffee. (a woman)', a: 'Htjela bih kavu.', opts: ['Htjela bih kavu.', 'Htio bih kavu.', 'Hoću bih kavu.'], why: 'The participle of htjeti for a woman is htjela.'},
    {q: 'We would come.', a: 'Došli bismo.', opts: ['Došli bismo.', 'Došli smo.', 'Došli biste.'], why: 'We is bismo. Došli smo is the past: we came.'},
    {q: '___ bih kuću. (kupiti, a man)', a: 'Kupio', opts: ['Kupio', 'Kupila', 'Kupiti'], why: 'The conditional needs the participle: kupio for a man.'},
    {q: 'I wouldn\'t buy that. (a man)', a: 'Ne bih to kupio.', opts: ['Ne bih to kupio.', 'Nisam to kupio.', 'Neću to kupio.'], why: 'Ne goes in front of bih, as a separate word.'},
    {q: 'Ana ___ došla. (Ana would come.)', a: 'bi', opts: ['bi', 'bih', 'je'], why: 'She takes bi. Ana je došla means that she came.'},
    {q: 'Would you come? (polite)', a: 'Biste li došli?', opts: ['Biste li došli?', 'Jeste li došli?', 'Hoćete li došli?'], why: 'Vi takes biste, and li follows it.'},
    {q: 'I would see. (a woman)', a: 'Vidjela bih.', opts: ['Vidjela bih.', 'Vidjela sam.', 'Vidjet ću.'], why: 'Vidjela sam is I saw, and vidjet ću is I will see.'},
    {q: 'Kad ___ imao novca, putovao bih. (If I had money, I would travel.)', a: 'bih', opts: ['bih', 'sam', 'ću'], why: 'Something imagined takes the conditional in both halves.'}
  ]
}
]
};
