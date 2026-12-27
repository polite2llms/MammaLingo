// What I am unsure about. id = a word, or L:<lesson> with -2, -3 for more from the same lesson; now = what the course says; opts = alternatives to tap; ask = the doubt.
// Round 1 (77 points) was answered on 2026-12-27 and applied. For a new round, replace the list and raise the number in KEY in page.html.
module.exports = [
{t: 'New since your last review', s: 'Most of these were written because of your answers. Where everyday speech and grammar books differ, the course teaches the grammar book.', items: [
 {id: 'susretati', now: 'Često susrećem susjede.', en: 'I often run into the neighbours.', ask: 'Now meant as meeting by chance. For an arranged meeting the card gives your sentence, "U gradu se nalazim s prijateljima."', opts: ['Često srećem susjede.']},
 {id: 'potvrda', now: 'Trebam potvrdu rezervacije.', en: 'I need a confirmation of the booking.', ask: 'The slip in a shop is now only called račun.', opts: ['Trebam potvrdu o rezervaciji.']},
 {id: 'oženjen', now: 'Moj brat je oženjen.', en: 'My brother is married.', ask: '', opts: ['Moj brat je u braku.']},
 {id: 'L:buducnost', now: 'Želim vidjeti Zagreb.', en: 'I want to see Zagreb. The course now calls hoću blunt and prefers this.', ask: '', opts: []},
 {id: 'L:proslost', now: 'Marko se je odmarao.', en: 'The course now says that you may hear this too. In exercises it is accepted, with a remark that grammar books leave out je.', ask: '', opts: ['Do not accept it']}
]},
{t: 'Three words to settle', s: 'You suggested another word for these. The course kept its own for now, because both words seem to be standard.', items: [
 {id: 'kazati', now: 'kazati', en: 'to say; to tell: Što kaže Marija?', ask: 'You suggested govoriti. The course already teaches that separately, as "to speak": Govorite li engleski? Is kazati right for "to say"?', opts: ['govoriti']},
 {id: 'učitelj', now: 'učitelj', en: 'teacher', ask: 'You suggested nastavnik. The card now says that nastavnik is also used, for older pupils and adults, and it is accepted as an answer. Is that right?', opts: ['nastavnik']},
 {id: 'plan grada', now: 'plan grada', en: 'city map', ask: 'You suggested karta grada. The card now mentions it, and it is accepted as an answer. Which should be taught first?', opts: ['karta grada']}
]}
];
