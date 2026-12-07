// Built-in fallback sticker library served ONLY when dist/assets/drawing/catalog.json
// is not present on disk. Never writes into dist/assets/drawing/ so existing user assets
// always take 100% priority when present.

export const FALLBACK_STYLES = ['realistic', 'cartoon', 'minecraft', 'lego'];

const VOCAB_ITEMS = [
  {
    baseId: 'person',
    name: {en: 'walking man', ru: 'идущий человек', he: 'איש הולך'},
    categories: {en: ['animated', 'people', 'actions'], ru: ['анимация', 'люди', 'действия'], he: ['אנימציה', 'אנשים', 'פעולות']},
    isCharacter: true,
    defaultAnimation: 'walk-place',
    colors: {main: '#2563EB', dark: '#1D4ED8', light: '#FDBA74', accent: '#0F172A', skin: '#FDBA74', pants: '#1E3A8A'},
    pixelArt: [
      '......HHHH......',
      '.....HSSSS......',
      '.....HSKSS......',
      '......SSSS......',
      '.....BBBBBB.....',
      '....BBBBBBS.....',
      '...SBBBBBB......',
      '.....BBBBBB.....',
      '.....PPPPPP.....',
      '....PPP..PPP....',
      '...PPP....PPP...',
      '..PPP......PPP..',
      '..KK........KK..',
      '................',
      '................',
      '................',
    ],
    pixelPalette: {H: '#78350F', S: '#FDBA74', K: '#0F172A', B: '#2563EB', P: '#1E3A8A'},
  },
  {
    baseId: 'runner',
    name: {en: 'running man', ru: 'бегущий человек', he: 'איש רץ'},
    categories: {en: ['animated', 'people', 'actions'], ru: ['анимация', 'люди', 'действия'], he: ['אנימציה', 'אנשים', 'פעולות']},
    isCharacter: true,
    defaultAnimation: 'run-around',
    colors: {main: '#EF4444', dark: '#B91C1C', light: '#FDBA74', accent: '#0F172A', skin: '#FDBA74', pants: '#1E293B'},
    pixelArt: [
      '.......HHHH.....',
      '......HSSSS.....',
      '......HSKSS.....',
      '.......SSSS.....',
      '....RRRRRRR.....',
      '...SRRRRRRS.....',
      '.....RRRRRR.....',
      '....PPPPPPP.....',
      '...PPP...PPP....',
      '..PPP.....PPP...',
      '.KK........PPP..',
      '............KK..',
      '................',
      '................',
      '................',
      '................',
    ],
    pixelPalette: {H: '#451A03', S: '#FDBA74', K: '#0F172A', R: '#EF4444', P: '#1E293B'},
  },
  {
    baseId: 'jumper',
    name: {en: 'jumping man', ru: 'прыгающий человек', he: 'איש קופץ'},
    categories: {en: ['animated', 'people', 'actions'], ru: ['анимация', 'люди', 'действия'], he: ['אנימציה', 'אנשים', 'פעולות']},
    isCharacter: true,
    defaultAnimation: 'jump',
    colors: {main: '#16A34A', dark: '#15803D', light: '#FDBA74', accent: '#0F172A', skin: '#FDBA74', pants: '#334155'},
    pixelArt: [
      '..S...HHHH...S..',
      '...G.HSSSS..G...',
      '....GHSKSS.G....',
      '.....GSSSSG.....',
      '.....GGGGGG.....',
      '.....GGGGGG.....',
      '.....PPPPPP.....',
      '....PPP..PPP....',
      '...PPP....PPP...',
      '...KK......KK...',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
    pixelPalette: {H: '#78350F', S: '#FDBA74', K: '#0F172A', G: '#16A34A', P: '#334155'},
  },
  {
    baseId: 'apple',
    name: {en: 'apple', ru: 'яблоко', he: 'תפוח'},
    categories: {en: ['food', 'fruit'], ru: ['еда', 'фрукты'], he: ['אוכל', 'פירות']},
    colors: {main: '#EF4444', dark: '#B91C1C', light: '#FCA5A5', accent: '#22C55E', stem: '#78350F'},
    pixelArt: [
      '.......GG.......',
      '......GGG.......',
      '.......B........',
      '....RRRR.RRR....',
      '...RLLRRRRRRR...',
      '..RLLRRRRRRRDR..',
      '..RLRRRRRRRRDR..',
      '..RRRRRRRRRRDR..',
      '..RRRRRRRRRRDR..',
      '..RRRRRRRRRRDR..',
      '...RRRRRRRRDR...',
      '...RRRRRRRRDR...',
      '....RRRRRRDR....',
      '.....RR..RR.....',
      '................',
      '................',
    ],
    pixelPalette: {R: '#EF4444', L: '#FCA5A5', D: '#B91C1C', G: '#22C55E', B: '#78350F'},
  },
  {
    baseId: 'banana',
    name: {en: 'banana', ru: 'банан', he: 'בננה'},
    categories: {en: ['food', 'fruit'], ru: ['еда', 'фрукты'], he: ['אוכל', 'פירות']},
    colors: {main: '#FACC15', dark: '#CA8A04', light: '#FEF08A', accent: '#78350F'},
    pixelArt: [
      '...........BB...',
      '..........BYY...',
      '.........YYYY...',
      '........YYLYY...',
      '.......YYLYYD...',
      '......YYLYYD....',
      '.....YYLYYD.....',
      '....YYLYYD......',
      '...YYLYYD.......',
      '..YYLYYD........',
      '..YYYYD.........',
      '..BYYD..........',
      '...DD...........',
      '................',
      '................',
      '................',
    ],
    pixelPalette: {Y: '#FACC15', L: '#FEF08A', D: '#CA8A04', B: '#78350F'},
  },
  {
    baseId: 'strawberry',
    name: {en: 'strawberry', ru: 'клубника', he: 'תות'},
    categories: {en: ['food', 'fruit'], ru: ['еда', 'фрукты'], he: ['אוכל', 'פירות']},
    colors: {main: '#F43F5E', dark: '#BE123C', light: '#FDA4AF', accent: '#22C55E', seed: '#FEF08A'},
    pixelArt: [
      '......GGGG......',
      '....GGGGGGGG....',
      '...GRGGRRGGRG...',
      '..RRRRSRRRRRRD..',
      '..RRSRRRRRSRRD..',
      '..RRRRRRSRRRRD..',
      '...RRSRRRRRRD...',
      '...RRRRSRRRRD...',
      '....RRRRRRRD....',
      '....RRSRRRRD....',
      '.....RRRRRD.....',
      '......RRRD......',
      '.......DD.......',
      '................',
      '................',
      '................',
    ],
    pixelPalette: {R: '#F43F5E', D: '#BE123C', G: '#22C55E', S: '#FEF08A'},
  },
  {
    baseId: 'cake',
    name: {en: 'cake', ru: 'торт', he: 'עוגה'},
    categories: {en: ['food', 'party'], ru: ['еда', 'праздник'], he: ['אוכל', 'יום הולדת']},
    colors: {main: '#F472B6', dark: '#DB2777', light: '#FDE68A', accent: '#38BDF8', flame: '#F97316'},
    pixelArt: [
      '.......OO.......',
      '.......YY.......',
      '.......CC.......',
      '.......CC.......',
      '...PPPPPPPPPP...',
      '..PPPPPPPPPPPP..',
      '..PPWWPPWWPPWW..',
      '..WWWWWWWWWWWW..',
      '..BBBBBBBBBBBB..',
      '..BBBBBBBBBBBB..',
      '..PPPPPPPPPPPP..',
      '..BBBBBBBBBBBB..',
      '..DDDDDDDDDDDD..',
      '................',
      '................',
      '................',
    ],
    pixelPalette: {O: '#F97316', Y: '#FACC15', C: '#38BDF8', P: '#F472B6', W: '#FFFBEB', B: '#F59E0B', D: '#B45309'},
  },
  {
    baseId: 'ice-cream',
    name: {en: 'ice cream', ru: 'мороженое', he: 'גלידה'},
    categories: {en: ['food', 'sweet'], ru: ['еда', 'сладости'], he: ['אוכל', 'קינוח']},
    colors: {main: '#F472B6', dark: '#EC4899', light: '#FDE047', cone: '#D97706'},
    pixelArt: [
      '......RRRR......',
      '.....PPPPPP.....',
      '....PPLPPPPP....',
      '....PPPPPPPP....',
      '...YYYYYYYYYY...',
      '...YYLYYYYYYY...',
      '....CCCCCCCC....',
      '....CDCDCDCD....',
      '.....CCCCCC.....',
      '.....CDCDCD.....',
      '......CCCC......',
      '......CDCD......',
      '.......CC.......',
      '.......DD.......',
      '................',
      '................',
    ],
    pixelPalette: {R: '#EF4444', P: '#F472B6', L: '#FCE7F3', Y: '#FEF08A', C: '#F59E0B', D: '#B45309'},
  },
  {
    baseId: 'pizza',
    name: {en: 'pizza', ru: 'пицца', he: 'פיצה'},
    categories: {en: ['food'], ru: ['еда'], he: ['אוכל']},
    colors: {main: '#FACC15', dark: '#D97706', light: '#FEF08A', accent: '#EF4444'},
    pixelArt: [
      '..BBBBBBBBBBBB..',
      '..BBLLLLLLLLBB..',
      '...YYYYYYYYYY...',
      '...YYRRYYYRRYY..',
      '....YRRYYYRR....',
      '....YYYYYYYY....',
      '.....YYYRRYY....',
      '.....YYYRR......',
      '......YYYY......',
      '......YRR.......',
      '.......YY.......',
      '.......YY.......',
      '........Y.......',
      '................',
      '................',
      '................',
    ],
    pixelPalette: {B: '#B45309', L: '#F59E0B', Y: '#FACC15', R: '#DC2626'},
  },
  {
    baseId: 'cat',
    name: {en: 'cat', ru: 'кот', he: 'חתול'},
    categories: {en: ['animals', 'pets'], ru: ['животные', 'питомцы'], he: ['חיות', 'חיות מחמד']},
    colors: {main: '#FB923C', dark: '#C2410C', light: '#FFEDD5', accent: '#FDA4AF'},
    pixelArt: [
      '..OO........OO..',
      '..OPO......OPO..',
      '..OOOO....OOOO..',
      '..OOOOOOOOOOOO..',
      '..OOKOOOOOOKOO..',
      '..OOOOOOOOOOOO..',
      '..OOOOOPOOOOOO..',
      '...OOLLLLLLOO...',
      '....OOOOOOOO....',
      '...OOLLLLLLOO...',
      '...OOOOOOOOOO...',
      '...OO..OO..OO...',
      '................',
      '................',
      '................',
      '................',
    ],
    pixelPalette: {O: '#FB923C', P: '#FDA4AF', K: '#0F172A', L: '#FFEDD5'},
  },
  {
    baseId: 'dog',
    name: {en: 'dog', ru: 'собака', he: 'כלב'},
    categories: {en: ['animals', 'pets'], ru: ['животные', 'питомцы'], he: ['חיות', 'חיות מחמד']},
    colors: {main: '#B45309', dark: '#78350F', light: '#FDE68A', accent: '#EF4444'},
    pixelArt: [
      '................',
      '..DD........DD..',
      '.DDDBBBBBBBBDDD.',
      '.DDBBBBBBBBBBDD.',
      '.DDBBKBBBBKBBDD.',
      '.DDBBBBBBBBBBDD.',
      '..DBBBKKKKBBBD..',
      '...BBLLLLLLBB...',
      '...BBLLPPPLBB...',
      '....RRRRRRRR....',
      '...BBBBBBBBBB...',
      '...BB..BB..BB...',
      '................',
      '................',
      '................',
      '................',
    ],
    pixelPalette: {B: '#D97706', D: '#78350F', K: '#0F172A', L: '#FEF3C7', P: '#FB7185', R: '#EF4444'},
  },
  {
    baseId: 'fish',
    name: {en: 'fish', ru: 'рыба', he: 'דג'},
    categories: {en: ['animated', 'animals', 'ocean'], ru: ['анимация', 'животные', 'море'], he: ['אנימציה', 'חיות', 'ים']},
    defaultAnimation: 'swim-around',
    colors: {main: '#0EA5E9', dark: '#0369A1', light: '#7DD3FC', accent: '#FACC15'},
    pixelArt: [
      '................',
      '.......YY.......',
      '......YYYY......',
      '.BB..BBBBBB.....',
      '.BBB.BBLLBBBB...',
      '.BBBBBBBLBBKBB..',
      '..BBBBBBBBBBBB..',
      '.BBBBBBBBBBBBB..',
      '.BBB.BBBBBBBB...',
      '.BB...BBBBBB....',
      '.......YYYY.....',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
    pixelPalette: {B: '#0EA5E9', L: '#7DD3FC', Y: '#FACC15', K: '#0F172A'},
  },
  {
    baseId: 'butterfly',
    name: {en: 'butterfly', ru: 'бабочка', he: 'פרפר'},
    categories: {en: ['animated', 'animals', 'nature'], ru: ['анимация', 'животные', 'природа'], he: ['אנימציה', 'חיות', 'טבע']},
    defaultAnimation: 'fly-around',
    colors: {main: '#A855F7', dark: '#6B21A8', light: '#F472B6', accent: '#FACC15'},
    pixelArt: [
      '.....K....K.....',
      '..PPP.K..K.PPP..',
      '.PPLPP.KK.PPLPP.',
      '.PPYPP.KK.PPYPP.',
      '.PPPPP.KK.PPPPP.',
      '..PPPP.KK.PPPP..',
      '...KKK.KK.KKK...',
      '..LLLL.KK.LLLL..',
      '..LYLL.KK.LYLL..',
      '...LLL.KK.LLL...',
      '.......KK.......',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
    pixelPalette: {P: '#A855F7', L: '#F472B6', Y: '#FACC15', K: '#1E293B'},
  },
  {
    baseId: 'duck',
    name: {en: 'duck', ru: 'утка', he: 'ברווז'},
    categories: {en: ['animated', 'animals', 'birds'], ru: ['анимация', 'животные', 'птицы'], he: ['אנימציה', 'חיות', 'ציפורים']},
    defaultAnimation: 'swim-around',
    colors: {main: '#FACC15', dark: '#CA8A04', light: '#FEF9C3', accent: '#F97316'},
    pixelArt: [
      '................',
      '.......YYYY.....',
      '......YYLYYY....',
      '......YYYYKYOO..',
      '......YYYYYYOO..',
      '.......YYYY.....',
      '..YY..YYYYYY....',
      '..YYYYYYYYYYY...',
      '..YYYDDDDYYYY...',
      '...YYYYYYYYY....',
      '....YYYYYYY.....',
      '.....O...O......',
      '....OO..OO......',
      '................',
      '................',
      '................',
    ],
    pixelPalette: {Y: '#FACC15', L: '#FEF9C3', D: '#EAB308', O: '#F97316', K: '#0F172A'},
  },
  {
    baseId: 'elephant',
    name: {en: 'elephant', ru: 'слон', he: 'פיל'},
    categories: {en: ['animals', 'zoo'], ru: ['животные', 'зоопарк'], he: ['חיות', 'גן חיות']},
    colors: {main: '#64748B', dark: '#334155', light: '#CBD5E1', accent: '#FDA4AF'},
    pixelArt: [
      '................',
      '...GGGGGGGG.....',
      '..GLLGGGGGGG....',
      '.GLLGGGGGKGGB...',
      '.GLLGGGGGGGGGB..',
      '.GLLGGGGGGGGGB..',
      '..GGGGGGGGGG.B..',
      '...GGGGGGGGG.BB.',
      '...GGGGGGGG.....',
      '...GG....GG.....',
      '...GG....GG.....',
      '...DD....DD.....',
      '................',
      '................',
      '................',
      '................',
    ],
    pixelPalette: {G: '#64748B', L: '#94A3B8', D: '#334155', B: '#475569', K: '#0F172A'},
  },
  {
    baseId: 'airplane',
    name: {en: 'airplane', ru: 'самолёт', he: 'מטוס'},
    categories: {en: ['animated', 'transport', 'travel'], ru: ['анимация', 'транспорт', 'путешествие'], he: ['אנימציה', 'תחבורה', 'טיול']},
    defaultAnimation: 'fly-around',
    colors: {main: '#38BDF8', dark: '#0284C7', light: '#E0F2FE', accent: '#EF4444'},
    pixelArt: [
      '................',
      '.......BB.......',
      '......BBBB......',
      '......BWWB......',
      '..RRRRBBBB......',
      '..RRRRBBBB......',
      '.BBBBBBBBBBBBB..',
      'BBBBWWBBWWBBBBB.',
      '.BBBBBBBBBBBBB..',
      '......BBBB......',
      '......BBBB......',
      '.....BBBBBB.....',
      '................',
      '................',
      '................',
      '................',
    ],
    pixelPalette: {B: '#0EA5E9', W: '#E0F2FE', R: '#EF4444'},
  },
  {
    baseId: 'car',
    name: {en: 'car', ru: 'машина', he: 'מכונית'},
    categories: {en: ['animated', 'transport'], ru: ['анимация', 'транспорт'], he: ['אנימציה', 'תחבורה']},
    defaultAnimation: 'drive-around',
    colors: {main: '#EF4444', dark: '#B91C1C', light: '#BAE6FD', accent: '#FACC15'},
    pixelArt: [
      '................',
      '................',
      '.....RRRRRR.....',
      '....RWWWRWWR....',
      '...RWWWWWWWWR...',
      '..RRRRRRRRRRRR..',
      '.YRRRRRRRRRRRRY.',
      '.RRRRRRRRRRRRRR.',
      '..KKRRRRRRRRKK..',
      '..KKK......KKK..',
      '...K........K...',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
    pixelPalette: {R: '#EF4444', W: '#BAE6FD', Y: '#FACC15', K: '#1E293B'},
  },
  {
    baseId: 'boat',
    name: {en: 'boat', ru: 'лодка', he: 'סירה'},
    categories: {en: ['animated', 'transport', 'ocean'], ru: ['анимация', 'транспорт', 'море'], he: ['אנימציה', 'תחבורה', 'ים']},
    defaultAnimation: 'swim-around',
    colors: {main: '#2563EB', dark: '#1D4ED8', light: '#FFFFFF', accent: '#EF4444'},
    pixelArt: [
      '.......K........',
      '.......KRR......',
      '.......KRRR.....',
      '......WKWWWW....',
      '.....WWKWWWWW...',
      '....WWWKWWWWWW..',
      '.......K........',
      '.BBBBBBBBBBBBBB.',
      '..BDDDDDDDDDDB..',
      '...BBBBBBBBBB...',
      '..CCCCCCCCCCCC..',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
    pixelPalette: {K: '#78350F', R: '#EF4444', W: '#F8FAFC', B: '#2563EB', D: '#1E40AF', C: '#38BDF8'},
  },
  {
    baseId: 'rocket',
    name: {en: 'rocket', ru: 'ракета', he: 'טיל'},
    categories: {en: ['animated', 'transport', 'space'], ru: ['анимация', 'транспорт', 'космос'], he: ['אנימציה', 'תחבורה', 'חלל']},
    defaultAnimation: 'fly-around',
    colors: {main: '#E2E8F0', dark: '#94A3B8', light: '#38BDF8', accent: '#EF4444'},
    pixelArt: [
      '.......RR.......',
      '......RRRR......',
      '.....RRRRRR.....',
      '.....WWWWWW.....',
      '.....WWBBWW.....',
      '.....WWBBWW.....',
      '.....WWWWWW.....',
      '....RWWWWWWR....',
      '...RRWWWWWWRR...',
      '...RR.WWWW.RR...',
      '......OOOO......',
      '.....OOYYOO.....',
      '......OYYO......',
      '.......YY.......',
      '................',
      '................',
    ],
    pixelPalette: {R: '#EF4444', W: '#F1F5F9', B: '#38BDF8', O: '#F97316', Y: '#FACC15'},
  },
  {
    baseId: 'train',
    name: {en: 'train', ru: 'поезд', he: 'רכבת'},
    categories: {en: ['animated', 'transport'], ru: ['анимация', 'транспорт'], he: ['אנימציה', 'תחבורה']},
    defaultAnimation: 'drive-around',
    colors: {main: '#16A34A', dark: '#15803D', light: '#BBF7D0', accent: '#EF4444'},
    pixelArt: [
      '....CCC.........',
      '...CC...........',
      '...KK....GGGGGG.',
      '...KK....GWWWWG.',
      '...GGGGGGGGGGGG.',
      '..YGGGGGGGGGGGG.',
      '..GRRRRRRRRRRRG.',
      '..GGGGGGGGGGGG..',
      '...KK..KK..KK...',
      '...KK..KK..KK...',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
    pixelPalette: {C: '#CBD5E1', K: '#1E293B', G: '#16A34A', W: '#E0F2FE', Y: '#FACC15', R: '#EF4444'},
  },
  {
    baseId: 'bicycle',
    name: {en: 'bicycle', ru: 'велосипед', he: 'אופניים'},
    categories: {en: ['transport', 'sports'], ru: ['транспорт', 'спорт'], he: ['תחבורה', 'ספורט']},
    colors: {main: '#2563EB', dark: '#1E40AF', light: '#93C5FD', accent: '#F97316'},
    pixelArt: [
      '................',
      '....KK....KK....',
      '.....B....B.....',
      '.....BBBBBB.....',
      '....B..B..B.....',
      '...B...B...B....',
      '..KKK..B..KKK...',
      '.K...K...K...K..',
      '.K.O.K...K.O.K..',
      '.K...K...K...K..',
      '..KKK.....KKK...',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
    pixelPalette: {K: '#1E293B', B: '#2563EB', O: '#F97316'},
  },
  {
    baseId: 'sun',
    name: {en: 'sun', ru: 'солнце', he: 'שמש'},
    categories: {en: ['animated', 'nature', 'weather'], ru: ['анимация', 'природа', 'погода'], he: ['אנימציה', 'טבע', 'מזג אוויר']},
    defaultAnimation: 'spin',
    colors: {main: '#FACC15', dark: '#F59E0B', light: '#FEF9C3', accent: '#F97316'},
    pixelArt: [
      '.......OO.......',
      '..O....OO....O..',
      '...O..YYYY..O...',
      '.....YYYYYY.....',
      '....YYLYYYYY....',
      '...YYYYYYYYYY...',
      '.OOYYYYYYYYYYOO.',
      '.OOYYYYYYYYYYOO.',
      '...YYYYYYYYYY...',
      '....YYYYYYYY....',
      '.....YYYYYY.....',
      '...O..YYYY..O...',
      '..O....OO....O..',
      '.......OO.......',
      '................',
      '................',
    ],
    pixelPalette: {Y: '#FACC15', L: '#FEF9C3', O: '#F97316'},
  },
  {
    baseId: 'cloud',
    name: {en: 'cloud', ru: 'облако', he: 'ענן'},
    categories: {en: ['nature', 'weather'], ru: ['природа', 'погода'], he: ['טבע', 'מזג אוויר']},
    colors: {main: '#E0F2FE', dark: '#93C5FD', light: '#FFFFFF', accent: '#38BDF8'},
    pixelArt: [
      '................',
      '................',
      '......BBBB......',
      '....BBWWWWBB....',
      '...BWWWWWWWWB...',
      '..BWWWWWWWWWWB..',
      '.BWWWWWWWWWWWWB.',
      '.BWWWWWWWWWWWWB.',
      '.BWWWWWWWWWWWWB.',
      '..BBBBBBBBBBBB..',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
    pixelPalette: {W: '#FFFFFF', B: '#93C5FD'},
  },
  {
    baseId: 'rainbow',
    name: {en: 'rainbow', ru: 'радуга', he: 'קשת'},
    categories: {en: ['nature', 'weather'], ru: ['природа', 'погода'], he: ['טבע', 'מזג אוויר']},
    colors: {main: '#EF4444', dark: '#2563EB', light: '#FACC15', accent: '#22C55E'},
    pixelArt: [
      '................',
      '....RRRRRRRR....',
      '..RROOOOOOOORR..',
      '.ROOYYYYYYYYOOR.',
      '.ROYGGGGGGGGYOR.',
      '.RYGBBBBBBBBGYR.',
      '.RYBPPPPPPPPBYR.',
      '.RYBP......PBYR.',
      'WWWW........WWWW',
      'WWWW........WWWW',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
    pixelPalette: {R: '#EF4444', O: '#F97316', Y: '#FACC15', G: '#22C55E', B: '#3B82F6', P: '#A855F7', W: '#FFFFFF'},
  },
  {
    baseId: 'tree',
    name: {en: 'tree', ru: 'дерево', he: 'עץ'},
    categories: {en: ['nature'], ru: ['природа'], he: ['טבע']},
    colors: {main: '#22C55E', dark: '#15803D', light: '#86EFAC', trunk: '#92400E'},
    pixelArt: [
      '.....GGGGGG.....',
      '...GGLGGGGGGG...',
      '..GGGLGGGGGGGD..',
      '..GGGGGGGGGGGD..',
      '.GGGGGGGGGGGGGD.',
      '.GGGGGGGGGGGGGD.',
      '..GGGGGGGGGGGD..',
      '...GGGGGGGGGD...',
      '......BBBB......',
      '......BBD.......',
      '......BBD.......',
      '......BBD.......',
      '.....BBBBBB.....',
      '................',
      '................',
      '................',
    ],
    pixelPalette: {G: '#22C55E', L: '#86EFAC', D: '#15803D', B: '#92400E'},
  },
  {
    baseId: 'flower',
    name: {en: 'flower', ru: 'цветок', he: 'פרח'},
    categories: {en: ['nature'], ru: ['природа'], he: ['טבע']},
    colors: {main: '#EC4899', dark: '#BE185D', light: '#FBCFE8', accent: '#FACC15', stem: '#22C55E'},
    pixelArt: [
      '......PPPP......',
      '.....PPPPPP.....',
      '..PPP.PPPP.PPP..',
      '.PPPPPYYYYPPPPP.',
      '..PPPYYYYYYPPP..',
      '.....PYYYYP.....',
      '....PPP..PPP....',
      '......GGGG......',
      '.......GG.GG....',
      '....GG.GGGG.....',
      '.....GGGG.......',
      '.......GG.......',
      '.......GG.......',
      '................',
      '................',
      '................',
    ],
    pixelPalette: {P: '#EC4899', Y: '#FACC15', G: '#22C55E'},
  },
  {
    baseId: 'star',
    name: {en: 'star', ru: 'звезда', he: 'כוכב'},
    categories: {en: ['animated', 'space', 'nature'], ru: ['анимация', 'космос', 'природа'], he: ['אנימציה', 'חלל', 'טבע']},
    defaultAnimation: 'spin',
    colors: {main: '#FACC15', dark: '#D97706', light: '#FEF9C3', accent: '#F59E0B'},
    pixelArt: [
      '.......YY.......',
      '......YYYY......',
      '......YLYY......',
      '..YYYYYYYYYYYY..',
      '...YYYYYYYYYY...',
      '....YYYYYYYY....',
      '.....YYYYYY.....',
      '....YYYYYYYY....',
      '...YYYY..YYYY...',
      '..YYY......YYY..',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
    pixelPalette: {Y: '#FACC15', L: '#FEF9C3'},
  },
  {
    baseId: 'house',
    name: {en: 'house', ru: 'дом', he: 'בית'},
    categories: {en: ['home'], ru: ['дом'], he: ['בית']},
    colors: {main: '#FEF3C7', dark: '#DC2626', light: '#38BDF8', accent: '#B45309'},
    pixelArt: [
      '.......RR.......',
      '......RRRR......',
      '.....RRRRRR.....',
      '....RRRRRRRR....',
      '...RRRRRRRRRR...',
      '..RRRRRRRRRRRR..',
      '...WWWWWWWWWW...',
      '...WBBWWWWBBW...',
      '...WBBWWWWBBW...',
      '...WWWWDDWWWW...',
      '...WWWWDDWWWW...',
      '...WWWWDDWWWW...',
      '..GGGGGGGGGGGG..',
      '................',
      '................',
      '................',
    ],
    pixelPalette: {R: '#EF4444', W: '#FEF3C7', B: '#38BDF8', D: '#92400E', G: '#22C55E'},
  },
  {
    baseId: 'book',
    name: {en: 'book', ru: 'книга', he: 'ספר'},
    categories: {en: ['school'], ru: ['школа'], he: ['בית ספר']},
    colors: {main: '#2563EB', dark: '#1E40AF', light: '#F8FAFC', accent: '#FACC15'},
    pixelArt: [
      '................',
      '...BBBBBBBBBB...',
      '..BDDDDDDDDDDB..',
      '..BDYYYYYYYYDB..',
      '..BDDDDDDDDDDB..',
      '..BDDDDDDDDDDB..',
      '..BDDDDDDDDDDB..',
      '..BDDDDDDDDDDB..',
      '..BDDDDDDDDDDB..',
      '..BWWWWWWWWWWB..',
      '..BWWWWWWWWWWB..',
      '...BBBBBBBBBB...',
      '................',
      '................',
      '................',
      '................',
    ],
    pixelPalette: {B: '#1E40AF', D: '#2563EB', Y: '#FACC15', W: '#F8FAFC'},
  },
  {
    baseId: 'pencil',
    name: {en: 'pencil', ru: 'карандаш', he: 'עיפרון'},
    categories: {en: ['school'], ru: ['школа'], he: ['בית ספר']},
    colors: {main: '#FACC15', dark: '#CA8A04', light: '#FDA4AF', accent: '#1E293B'},
    pixelArt: [
      '...........PP...',
      '..........PPPP..',
      '.........SSPP...',
      '........YYSS....',
      '.......YYYY.....',
      '......YYYY......',
      '.....YYYY.......',
      '....YYYY........',
      '...WWWW.........',
      '..WWWK..........',
      '..KKK...........',
      '................',
      '................',
      '................',
      '................',
      '................',
    ],
    pixelPalette: {P: '#FB7185', S: '#CBD5E1', Y: '#FACC15', W: '#FDE68A', K: '#1E293B'},
  },
  {
    baseId: 'ball',
    name: {en: 'ball', ru: 'мяч', he: 'כדור'},
    categories: {en: ['animated', 'toys', 'sports'], ru: ['анимация', 'игрушки', 'спорт'], he: ['אנימציה', 'צעצועים', 'ספורט']},
    defaultAnimation: 'jump',
    colors: {main: '#F8FAFC', dark: '#0F172A', light: '#E2E8F0', accent: '#2563EB'},
    pixelArt: [
      '................',
      '.....KKKKKK.....',
      '...KKWWWWWWKK...',
      '..KWWKKKKKKWWK..',
      '..KWWKWWWWKWWK..',
      '.KWWWKWWWWKWWWK.',
      '.KWWWWKKKKWWWWK.',
      '.KWWKWWWWWWKWWK.',
      '..KKWWWWWWWWKK..',
      '..KWWKKKKKKWWK..',
      '...KKWWWWWWKK...',
      '.....KKKKKK.....',
      '................',
      '................',
      '................',
      '................',
    ],
    pixelPalette: {K: '#1E293B', W: '#FFFFFF'},
  },
];

function renderCartoonBody(item) {
  const s = 'stroke="#1E293B" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"';
  const c = item.colors;
  switch (item.baseId) {
    case 'person':
      return `
        <ellipse cx="128" cy="228" rx="44" ry="10" fill="rgba(15,23,42,0.14)"/>
        <path d="M114 156 L92 214" stroke="#1E3A8A" stroke-width="18" stroke-linecap="round"/>
        <path d="M142 156 L166 214" stroke="#1E3A8A" stroke-width="18" stroke-linecap="round"/>
        <ellipse cx="90" cy="218" rx="16" ry="8" fill="#0F172A"/>
        <ellipse cx="170" cy="218" rx="16" ry="8" fill="#0F172A"/>
        <path d="M104 108 L74 148" stroke="${c.main}" stroke-width="16" stroke-linecap="round"/>
        <path d="M152 108 L184 142" stroke="${c.main}" stroke-width="16" stroke-linecap="round"/>
        <rect x="98" y="96" width="60" height="68" rx="22" fill="${c.main}" ${s}/>
        <circle cx="128" cy="60" r="30" fill="#FDBA74" ${s}/>
        <path d="M98 54 C102 26 154 26 158 54 C144 44 112 44 98 54 Z" fill="#78350F" ${s}/>
        <circle cx="136" cy="58" r="4.5" fill="#0F172A"/>
        <path d="M130 70 Q138 76 146 70" fill="none" stroke="#0F172A" stroke-width="4" stroke-linecap="round"/>
      `;
    case 'runner':
      return `
        <ellipse cx="128" cy="228" rx="46" ry="10" fill="rgba(15,23,42,0.14)"/>
        <g transform="rotate(12 128 134)">
          <path d="M116 156 L78 206" stroke="#1E293B" stroke-width="18" stroke-linecap="round"/>
          <path d="M140 156 L178 192 L164 218" fill="none" stroke="#1E293B" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M104 108 L68 128" stroke="${c.main}" stroke-width="16" stroke-linecap="round"/>
          <path d="M152 108 L188 94" stroke="${c.main}" stroke-width="16" stroke-linecap="round"/>
          <rect x="98" y="96" width="60" height="66" rx="22" fill="${c.main}" ${s}/>
          <circle cx="132" cy="58" r="29" fill="#FDBA74" ${s}/>
          <path d="M104 50 C110 24 156 26 160 52 C146 42 116 42 104 50 Z" fill="#451A03" ${s}/>
          <circle cx="142" cy="56" r="4.5" fill="#0F172A"/>
          <path d="M134 68 Q144 74 152 67" fill="none" stroke="#0F172A" stroke-width="4" stroke-linecap="round"/>
        </g>
      `;
    case 'jumper':
      return `
        <ellipse cx="128" cy="232" rx="34" ry="8" fill="rgba(15,23,42,0.14)"/>
        <path d="M112 146 L86 190" stroke="#334155" stroke-width="18" stroke-linecap="round"/>
        <path d="M144 146 L170 190" stroke="#334155" stroke-width="18" stroke-linecap="round"/>
        <path d="M102 98 L66 56" stroke="${c.main}" stroke-width="16" stroke-linecap="round"/>
        <path d="M154 98 L190 56" stroke="${c.main}" stroke-width="16" stroke-linecap="round"/>
        <rect x="98" y="86" width="60" height="66" rx="22" fill="${c.main}" ${s}/>
        <circle cx="128" cy="52" r="29" fill="#FDBA74" ${s}/>
        <path d="M98 46 C104 20 152 20 158 46 C144 36 112 36 98 46 Z" fill="#78350F" ${s}/>
        <circle cx="118" cy="50" r="4" fill="#0F172A"/><circle cx="138" cy="50" r="4" fill="#0F172A"/>
        <path d="M116 62 Q128 74 140 62" fill="none" stroke="#0F172A" stroke-width="4" stroke-linecap="round"/>
      `;
    case 'apple':
      return `
        <path d="M128 74 C98 54 52 72 52 126 C52 184 94 218 128 206 C162 218 204 184 204 126 C204 72 158 54 128 74 Z" fill="${c.main}" ${s}/>
        <path d="M84 96 C74 114 74 140 82 154" stroke="#FFF" stroke-width="10" stroke-linecap="round" fill="none" opacity="0.55"/>
        <path d="M128 72 C126 52 134 38 142 30" stroke="#78350F" stroke-width="10" stroke-linecap="round" fill="none"/>
        <path d="M132 54 C156 32 186 38 188 60 C166 72 144 68 132 54 Z" fill="${c.accent}" ${s}/>
      `;
    case 'banana':
      return `
        <path d="M188 48 C196 118 146 196 58 202 C48 186 58 168 78 160 C128 140 160 102 168 46 Z" fill="${c.main}" ${s}/>
        <path d="M170 46 L186 38 L192 50 L176 58 Z" fill="#78350F" ${s}/>
        <path d="M90 168 C132 150 158 118 170 76" stroke="#FEF9C3" stroke-width="9" stroke-linecap="round" fill="none"/>
      `;
    case 'strawberry':
      return `
        <path d="M128 74 C180 74 200 112 178 164 C162 200 144 218 128 218 C112 218 94 200 78 164 C56 112 76 74 128 74 Z" fill="${c.main}" ${s}/>
        <path d="M84 78 C98 54 120 56 128 66 C136 56 158 54 172 78 C154 88 140 82 128 76 C116 82 102 88 84 78 Z" fill="${c.accent}" ${s}/>
        <path d="M128 64 L128 42" stroke="#15803D" stroke-width="9" stroke-linecap="round"/>
        <g fill="#FEF08A">
          <ellipse cx="102" cy="116" rx="4" ry="7"/><ellipse cx="132" cy="110" rx="4" ry="7"/><ellipse cx="158" cy="120" rx="4" ry="7"/>
          <ellipse cx="114" cy="152" rx="4" ry="7"/><ellipse cx="144" cy="152" rx="4" ry="7"/><ellipse cx="128" cy="184" rx="4" ry="7"/>
        </g>
      `;
    case 'cake':
      return `
        <rect x="48" y="122" width="160" height="86" rx="18" fill="#FDE68A" ${s}/>
        <path d="M48 142 C66 160 84 160 100 142 C116 160 138 160 154 142 C170 160 190 160 208 142 L208 126 C208 114 198 106 186 106 L70 106 C58 106 48 114 48 126 Z" fill="${c.main}" ${s}/>
        <rect x="118" y="64" width="20" height="44" rx="6" fill="#38BDF8" ${s}/>
        <path d="M128 28 C142 44 142 60 128 64 C114 60 114 44 128 28 Z" fill="#F97316" ${s}/>
        <circle cx="84" cy="126" r="7" fill="#FFF"/><circle cx="128" cy="126" r="7" fill="#FFF"/><circle cx="172" cy="126" r="7" fill="#FFF"/>
      `;
    case 'ice-cream':
      return `
        <polygon points="84,126 172,126 128,226" fill="#F59E0B" ${s}/>
        <circle cx="102" cy="112" r="34" fill="#FEF08A" ${s}/>
        <circle cx="154" cy="112" r="34" fill="#38BDF8" ${s}/>
        <circle cx="128" cy="76" r="38" fill="${c.main}" ${s}/>
        <circle cx="128" cy="36" r="12" fill="#EF4444" ${s}/>
      `;
    case 'pizza':
      return `
        <path d="M52 68 Q128 34 204 68 L128 220 Z" fill="${c.main}" ${s}/>
        <path d="M48 64 Q128 28 208 64 L196 86 Q128 56 60 86 Z" fill="#D97706" ${s}/>
        <circle cx="110" cy="108" r="14" fill="#EF4444" ${s}/>
        <circle cx="152" cy="116" r="14" fill="#EF4444" ${s}/>
        <circle cx="126" cy="156" r="13" fill="#EF4444" ${s}/>
      `;
    case 'cat':
      return `
        <polygon points="62,102 72,42 114,76" fill="${c.main}" ${s}/>
        <polygon points="194,102 184,42 142,76" fill="${c.main}" ${s}/>
        <circle cx="128" cy="134" r="68" fill="${c.main}" ${s}/>
        <ellipse cx="128" cy="152" rx="34" ry="24" fill="#FFEDD5"/>
        <circle cx="102" cy="124" r="9" fill="#1E293B"/><circle cx="154" cy="124" r="9" fill="#1E293B"/>
        <circle cx="99" cy="121" r="3" fill="#FFF"/><circle cx="151" cy="121" r="3" fill="#FFF"/>
        <polygon points="120,140 136,140 128,150" fill="#FB7185"/>
        <path d="M114 156 Q128 168 142 156" fill="none" stroke="#1E293B" stroke-width="5" stroke-linecap="round"/>
        <path d="M52 138 L80 142 M52 154 L80 152 M204 138 L176 142 M204 154 L176 152" stroke="#1E293B" stroke-width="5" stroke-linecap="round"/>
      `;
    case 'dog':
      return `
        <ellipse cx="64" cy="126" rx="26" ry="54" transform="rotate(14 64 126)" fill="${c.dark}" ${s}/>
        <ellipse cx="192" cy="126" rx="26" ry="54" transform="rotate(-14 192 126)" fill="${c.dark}" ${s}/>
        <circle cx="128" cy="128" r="64" fill="#D97706" ${s}/>
        <ellipse cx="128" cy="150" rx="36" ry="28" fill="#FEF3C7"/>
        <circle cx="104" cy="114" r="9" fill="#1E293B"/><circle cx="152" cy="114" r="9" fill="#1E293B"/>
        <ellipse cx="128" cy="138" rx="14" ry="10" fill="#1E293B"/>
        <path d="M118 160 Q128 178 138 160 Z" fill="#FB7185" stroke="#1E293B" stroke-width="4"/>
      `;
    case 'fish':
      return `
        <polygon points="62,128 24,84 24,172" fill="#0284C7" ${s}/>
        <path d="M110 74 Q134 40 160 76 Z" fill="#FACC15" ${s}/>
        <ellipse cx="138" cy="128" rx="76" ry="52" fill="${c.main}" ${s}/>
        <path d="M112 80 Q126 128 112 176 M142 78 Q156 128 142 178" stroke="#7DD3FC" stroke-width="8" fill="none" stroke-linecap="round"/>
        <circle cx="178" cy="114" r="11" fill="#FFF" stroke="#1E293B" stroke-width="5"/>
        <circle cx="180" cy="114" r="5" fill="#1E293B"/>
      `;
    case 'butterfly':
      return `
        <ellipse cx="82" cy="96" rx="48" ry="42" fill="${c.main}" ${s}/>
        <ellipse cx="174" cy="96" rx="48" ry="42" fill="${c.main}" ${s}/>
        <ellipse cx="90" cy="162" rx="38" ry="34" fill="#F472B6" ${s}/>
        <ellipse cx="166" cy="162" rx="38" ry="34" fill="#F472B6" ${s}/>
        <circle cx="78" cy="94" r="14" fill="#FACC15"/><circle cx="178" cy="94" r="14" fill="#FACC15"/>
        <rect x="116" y="72" width="24" height="114" rx="12" fill="#1E293B"/>
        <path d="M122 72 Q104 42 90 48 M134 72 Q152 42 166 48" stroke="#1E293B" stroke-width="6" fill="none" stroke-linecap="round"/>
      `;
    case 'duck':
      return `
        <ellipse cx="122" cy="164" rx="68" ry="46" fill="${c.main}" ${s}/>
        <circle cx="152" cy="94" r="42" fill="${c.main}" ${s}/>
        <path d="M188 92 C214 92 222 110 190 116 Z" fill="#F97316" ${s}/>
        <circle cx="164" cy="84" r="8" fill="#1E293B"/>
        <path d="M88 154 C116 144 142 154 146 174 C122 186 92 178 88 154 Z" fill="#EAB308" ${s}/>
      `;
    case 'elephant':
      return `
        <ellipse cx="64" cy="118" rx="38" ry="52" fill="#94A3B8" ${s}/>
        <ellipse cx="192" cy="118" rx="38" ry="52" fill="#94A3B8" ${s}/>
        <circle cx="128" cy="122" r="58" fill="${c.main}" ${s}/>
        <path d="M114 146 C114 196 144 218 166 198 C172 190 162 176 152 184 C142 192 140 166 142 146" fill="${c.main}" ${s}/>
        <circle cx="104" cy="110" r="8" fill="#1E293B"/><circle cx="152" cy="110" r="8" fill="#1E293B"/>
      `;
    case 'airplane':
      return `
        <polygon points="104,114 148,44 176,44 144,114" fill="#0284C7" ${s}/>
        <polygon points="104,142 148,212 176,212 144,142" fill="#0284C7" ${s}/>
        <polygon points="44,116 28,74 58,74 78,116" fill="#EF4444" ${s}/>
        <path d="M36 128 C36 106 72 98 166 98 C208 98 228 114 228 128 C228 142 208 158 166 158 C72 158 36 150 36 128 Z" fill="${c.main}" ${s}/>
        <circle cx="116" cy="126" r="11" fill="#E0F2FE" stroke="#1E293B" stroke-width="5"/>
        <circle cx="152" cy="126" r="11" fill="#E0F2FE" stroke="#1E293B" stroke-width="5"/>
        <circle cx="186" cy="126" r="11" fill="#E0F2FE" stroke="#1E293B" stroke-width="5"/>
      `;
    case 'car':
      return `
        <path d="M62 124 L84 74 L172 74 L196 124 Z" fill="#BAE6FD" ${s}/>
        <rect x="30" y="118" width="196" height="58" rx="22" fill="${c.main}" ${s}/>
        <circle cx="76" cy="178" r="24" fill="#1E293B" ${s}/><circle cx="76" cy="178" r="10" fill="#CBD5E1"/>
        <circle cx="180" cy="178" r="24" fill="#1E293B" ${s}/><circle cx="180" cy="178" r="10" fill="#CBD5E1"/>
        <circle cx="212" cy="144" r="9" fill="#FACC15"/>
      `;
    case 'boat':
      return `
        <line x1="128" y1="42" x2="128" y2="156" stroke="#78350F" stroke-width="10" stroke-linecap="round"/>
        <polygon points="128,48 194,140 128,140" fill="#FFFFFF" ${s}/>
        <polygon points="124,66 70,140 124,140" fill="#EF4444" ${s}/>
        <path d="M36 154 L220 154 L196 202 L60 202 Z" fill="${c.main}" ${s}/>
        <path d="M24 206 Q62 192 96 206 T168 206 T232 206" fill="none" stroke="#38BDF8" stroke-width="10" stroke-linecap="round"/>
      `;
    case 'rocket':
      return `
        <path d="M128 28 C166 64 176 116 168 172 L88 172 C80 116 90 64 128 28 Z" fill="#F1F5F9" ${s}/>
        <path d="M128 28 C146 46 156 64 162 82 L94 82 C100 64 110 46 128 28 Z" fill="#EF4444" ${s}/>
        <polygon points="88,136 52,178 88,178" fill="#EF4444" ${s}/>
        <polygon points="168,136 204,178 168,178" fill="#EF4444" ${s}/>
        <circle cx="128" cy="118" r="22" fill="#38BDF8" ${s}/>
        <path d="M104 176 Q128 232 152 176 Z" fill="#F97316" ${s}/>
      `;
    case 'train':
      return `
        <rect x="64" y="64" width="24" height="44" rx="6" fill="#1E293B" ${s}/>
        <rect x="136" y="72" width="76" height="92" rx="12" fill="${c.main}" ${s}/>
        <rect x="44" y="102" width="114" height="64" rx="12" fill="${c.main}" ${s}/>
        <rect x="152" y="88" width="44" height="34" rx="6" fill="#E0F2FE" ${s}/>
        <rect x="44" y="144" width="168" height="22" rx="6" fill="#EF4444" ${s}/>
        <circle cx="76" cy="180" r="20" fill="#1E293B" ${s}/>
        <circle cx="132" cy="180" r="20" fill="#1E293B" ${s}/>
        <circle cx="186" cy="180" r="20" fill="#1E293B" ${s}/>
      `;
    case 'bicycle':
      return `
        <circle cx="70" cy="166" r="38" fill="none" stroke="#1E293B" stroke-width="10"/>
        <circle cx="186" cy="166" r="38" fill="none" stroke="#1E293B" stroke-width="10"/>
        <path d="M70 166 L118 110 L176 110 L132 166 Z M176 110 L186 166 M106 94 L132 94 M164 88 L188 88 L176 110" fill="none" stroke="${c.main}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
      `;
    case 'sun':
      return `
        <g stroke="#F97316" stroke-width="12" stroke-linecap="round">
          <line x1="128" y1="24" x2="128" y2="48"/><line x1="128" y1="208" x2="128" y2="232"/>
          <line x1="24" y1="128" x2="48" y2="128"/><line x1="208" y1="128" x2="232" y2="128"/>
          <line x1="54" y1="54" x2="72" y2="72"/><line x1="184" y1="184" x2="202" y2="202"/>
          <line x1="202" y1="54" x2="184" y2="72"/><line x1="72" y1="184" x2="54" y2="202"/>
        </g>
        <circle cx="128" cy="128" r="58" fill="${c.main}" ${s}/>
        <circle cx="110" cy="118" r="6" fill="#1E293B"/><circle cx="146" cy="118" r="6" fill="#1E293B"/>
        <path d="M112 140 Q128 156 144 140" fill="none" stroke="#1E293B" stroke-width="6" stroke-linecap="round"/>
      `;
    case 'cloud':
      return `
        <path d="M70 184 C42 184 26 162 32 138 C36 120 52 108 68 108 C76 74 114 58 148 70 C172 78 186 98 188 114 C212 116 228 134 224 158 C220 176 204 184 184 184 Z" fill="#FFFFFF" ${s}/>
      `;
    case 'rainbow':
      return `
        <path d="M34 182 A94 94 0 0 1 222 182" fill="none" stroke="#EF4444" stroke-width="18" stroke-linecap="round"/>
        <path d="M52 182 A76 76 0 0 1 204 182" fill="none" stroke="#F97316" stroke-width="18" stroke-linecap="round"/>
        <path d="M70 182 A58 58 0 0 1 186 182" fill="none" stroke="#FACC15" stroke-width="18" stroke-linecap="round"/>
        <path d="M88 182 A40 40 0 0 1 168 182" fill="none" stroke="#22C55E" stroke-width="18" stroke-linecap="round"/>
        <path d="M106 182 A22 22 0 0 1 150 182" fill="none" stroke="#3B82F6" stroke-width="18" stroke-linecap="round"/>
        <circle cx="48" cy="186" r="24" fill="#FFF" ${s}/><circle cx="208" cy="186" r="24" fill="#FFF" ${s}/>
      `;
    case 'tree':
      return `
        <rect x="108" y="138" width="40" height="84" rx="8" fill="#92400E" ${s}/>
        <circle cx="88" cy="118" r="46" fill="${c.main}" ${s}/>
        <circle cx="168" cy="118" r="46" fill="${c.main}" ${s}/>
        <circle cx="128" cy="78" r="52" fill="${c.main}" ${s}/>
      `;
    case 'flower':
      return `
        <line x1="128" y1="126" x2="128" y2="224" stroke="#22C55E" stroke-width="12" stroke-linecap="round"/>
        <ellipse cx="96" cy="186" rx="24" ry="12" transform="rotate(-24 96 186)" fill="#22C55E" ${s}/>
        <ellipse cx="160" cy="176" rx="24" ry="12" transform="rotate(24 160 176)" fill="#22C55E" ${s}/>
        <circle cx="128" cy="64" r="28" fill="${c.main}" ${s}/>
        <circle cx="168" cy="96" r="28" fill="${c.main}" ${s}/>
        <circle cx="152" cy="142" r="28" fill="${c.main}" ${s}/>
        <circle cx="104" cy="142" r="28" fill="${c.main}" ${s}/>
        <circle cx="88" cy="96" r="28" fill="${c.main}" ${s}/>
        <circle cx="128" cy="108" r="26" fill="#FACC15" ${s}/>
      `;
    case 'star':
      return `
        <polygon points="128,28 156,92 224,98 172,144 188,214 128,176 68,214 84,144 32,98 100,92" fill="${c.main}" ${s}/>
        <circle cx="112" cy="120" r="6" fill="#1E293B"/><circle cx="144" cy="120" r="6" fill="#1E293B"/>
        <path d="M116 138 Q128 150 140 138" fill="none" stroke="#1E293B" stroke-width="5" stroke-linecap="round"/>
      `;
    case 'house':
      return `
        <rect x="56" y="114" width="144" height="104" rx="8" fill="#FEF3C7" ${s}/>
        <polygon points="36,120 128,40 220,120" fill="#EF4444" ${s}/>
        <rect x="108" y="152" width="40" height="66" rx="6" fill="#92400E" ${s}/>
        <rect x="72" y="136" width="28" height="28" rx="4" fill="#38BDF8" ${s}/>
        <rect x="156" y="136" width="28" height="28" rx="4" fill="#38BDF8" ${s}/>
      `;
    case 'book':
      return `
        <rect x="52" y="42" width="152" height="172" rx="16" fill="${c.main}" ${s}/>
        <rect x="66" y="42" width="18" height="172" fill="#1E40AF"/>
        <rect x="100" y="74" width="84" height="36" rx="8" fill="#FACC15" ${s}/>
        <rect x="60" y="186" width="138" height="20" rx="8" fill="#FFFFFF" ${s}/>
      `;
    case 'pencil':
      return `
        <g transform="rotate(-42 128 128)">
          <rect x="58" y="102" width="120" height="52" rx="6" fill="#FACC15" ${s}/>
          <rect x="176" y="102" width="24" height="52" rx="6" fill="#FB7185" ${s}/>
          <rect x="164" y="102" width="16" height="52" fill="#CBD5E1" ${s}/>
          <polygon points="58,102 22,128 58,154" fill="#FDE68A" ${s}/>
          <polygon points="34,119 22,128 34,137" fill="#1E293B"/>
        </g>
      `;
    case 'ball':
    default:
      return `
        <circle cx="128" cy="128" r="84" fill="#FFFFFF" ${s}/>
        <polygon points="128,94 156,114 146,148 110,148 100,114" fill="#1E293B"/>
        <path d="M128 44 L128 94 M206 100 L156 114 M176 196 L146 148 M80 196 L110 148 M50 100 L100 114" stroke="#1E293B" stroke-width="7"/>
      `;
  }
}

function renderRealisticSvg(item) {
  // Lineless painterly shading using soft radial/linear gradients and gentle drop shadow
  const body = renderCartoonBody(item)
    .replaceAll('stroke="#1E293B" stroke-width="7"', 'stroke="rgba(15,23,42,0.18)" stroke-width="2"')
    .replaceAll('stroke="#1E293B" stroke-width="5"', 'stroke="rgba(15,23,42,0.28)" stroke-width="2"');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
    <defs>
      <filter id="rshadow" x="-15%" y="-15%" width="130%" height="135%">
        <feDropShadow dx="0" dy="8" stdDeviation="8" flood-color="#0f172a" flood-opacity="0.22"/>
      </filter>
      <radialGradient id="rglow" cx="35%" cy="28%" r="70%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.48"/>
        <stop offset="55%" stop-color="#ffffff" stop-opacity="0.06"/>
        <stop offset="100%" stop-color="#0f172a" stop-opacity="0.24"/>
      </radialGradient>
    </defs>
    <g filter="url(#rshadow)">
      ${body}
      <g style="mix-blend-mode:soft-light" opacity="0.85">${body.replace(/fill="[^"]+"/g, 'fill="url(#rglow)"').replace(/stroke="[^"]+"/g, 'stroke="none"')}</g>
    </g>
  </svg>`;
}

function renderCartoonSvg(item) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
    ${renderCartoonBody(item)}
  </svg>`;
}

function renderMinecraftSvg(item) {
  const grid = item.pixelArt || [];
  const pal = item.pixelPalette || {};
  const cell = 14;
  const offset = 16;
  const rects = [];
  for (let y = 0; y < grid.length; y++) {
    const row = grid[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === '.' || !pal[ch]) continue;
      const px = offset + x * cell;
      const py = offset + y * cell;
      rects.push(`<rect x="${px}" y="${py}" width="${cell}" height="${cell}" fill="${pal[ch]}"/>`);
      // Subtle voxel bevel shading
      rects.push(`<rect x="${px}" y="${py}" width="${cell}" height="2" fill="rgba(255,255,255,0.22)"/>`);
      rects.push(`<rect x="${px}" y="${py + cell - 2}" width="${cell}" height="2" fill="rgba(0,0,0,0.2)"/>`);
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256" shape-rendering="crispEdges">
    <g>${rects.join('')}</g>
  </svg>`;
}

function renderLegoSvg(item) {
  // Studded ABS plastic brick mosaic built cleanly from the item's pixel pattern
  const grid = item.pixelArt || [];
  const pal = item.pixelPalette || {};
  const cell = 14;
  const offset = 16;
  const bricks = [];
  for (let y = 0; y < grid.length; y++) {
    const row = grid[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === '.' || !pal[ch]) continue;
      const px = offset + x * cell;
      const py = offset + y * cell;
      const fill = pal[ch];
      bricks.push(
        `<rect x="${px + 0.5}" y="${py + 0.5}" width="${cell - 1}" height="${cell - 1}" rx="2.5" fill="${fill}" stroke="rgba(15,23,42,0.24)" stroke-width="0.8"/>` +
          `<circle cx="${px + cell / 2}" cy="${py + cell / 2}" r="3.6" fill="${fill}" stroke="rgba(0,0,0,0.22)" stroke-width="0.9"/>` +
          `<circle cx="${px + cell / 2 - 1}" cy="${py + cell / 2 - 1}" r="1.4" fill="rgba(255,255,255,0.55)"/>`,
      );
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
    <defs>
      <filter id="lshadow" x="-10%" y="-10%" width="120%" height="125%">
        <feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#0f172a" flood-opacity="0.22"/>
      </filter>
    </defs>
    <g filter="url(#lshadow)">${bricks.join('')}</g>
  </svg>`;
}

const ITEMS_BY_KEY = new Map();
const CATALOG_ITEMS = [];

for (const style of FALLBACK_STYLES) {
  for (const vocab of VOCAB_ITEMS) {
    const id = `${style}-${vocab.baseId}`;
    const file = `items/${style}/${vocab.baseId}.svg`;
    const thumb = `thumbs/${id}.svg`;
    CATALOG_ITEMS.push({
      id,
      baseId: vocab.baseId,
      style,
      file,
      thumb,
      name: vocab.name,
      categories: vocab.categories,
      isCharacter: Boolean(vocab.isCharacter),
      defaultAnimation: vocab.defaultAnimation || 'none',
    });
    ITEMS_BY_KEY.set(file, {style, vocab});
    ITEMS_BY_KEY.set(thumb, {style, vocab});
  }
}

export function getAnimatedCharacterItems() {
  return CATALOG_ITEMS.filter((item) => item.isCharacter);
}

export function getFallbackCatalogJson() {
  return JSON.stringify({
    fallback: true,
    styles: FALLBACK_STYLES,
    items: CATALOG_ITEMS,
  });
}

export function getFallbackAssetSvg(relPath) {
  const cleaned = String(relPath || '').replace(/^\/+/, '');
  const match = ITEMS_BY_KEY.get(cleaned);
  if (!match) return null;
  const {style, vocab} = match;
  if (style === 'realistic') return renderRealisticSvg(vocab);
  if (style === 'minecraft') return renderMinecraftSvg(vocab);
  if (style === 'lego') return renderLegoSvg(vocab);
  return renderCartoonSvg(vocab);
}
