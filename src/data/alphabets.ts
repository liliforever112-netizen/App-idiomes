export interface AlphabetLetter {
  id: string;
  languageId: 'ru' | 'el';
  upper: string;
  lower: string;
  altLower?: string;
  nameCa: string;
  transliteration: string;
  ipa: string;
  kind: 'vocal' | 'consonant' | 'signe';
  falseFriend?: boolean;
  soundTipCa: string;
  exampleWord: string;
  exampleTranslit: string;
  exampleMeaningCa: string;
}

export const ALPHABETS: Record<string, AlphabetLetter[]> = {
  ru: [
    { id: 'ru-a', languageId: 'ru', upper: 'А', lower: 'а', nameCa: 'A', transliteration: 'a', ipa: '/a/', kind: 'vocal', soundTipCa: 'Com la «a» oberta del català (tònica) o breu (àtona).', exampleWord: 'арбуз', exampleTranslit: 'arbuz', exampleMeaningCa: 'síndria' },
    { id: 'ru-be', languageId: 'ru', upper: 'Б', lower: 'б', nameCa: 'Be', transliteration: 'b', ipa: '/b/', kind: 'consonant', soundTipCa: 'Com la «b» catalana de «bosc». No confondre amb В (/v/).', exampleWord: 'брат', exampleTranslit: 'brat', exampleMeaningCa: 'germà' },
    { id: 'ru-ve', languageId: 'ru', upper: 'В', lower: 'в', nameCa: 'Ve', transliteration: 'v', ipa: '/v/', kind: 'consonant', falseFriend: true, soundTipCa: 'Sona /v/ labiodental (com la «v» francesa o balear), no pas /b/.', exampleWord: 'вода', exampleTranslit: 'voda', exampleMeaningCa: 'aigua' },
    { id: 'ru-ge', languageId: 'ru', upper: 'Г', lower: 'г', nameCa: 'Ge', transliteration: 'g', ipa: '/ɡ/', kind: 'consonant', soundTipCa: 'Sempre /g/ dura de «gat», fins i tot davant «e» o «i».', exampleWord: 'город', exampleTranslit: 'gorod', exampleMeaningCa: 'ciutat' },
    { id: 'ru-de', languageId: 'ru', upper: 'Д', lower: 'д', nameCa: 'De', transliteration: 'd', ipa: '/d/', kind: 'consonant', soundTipCa: 'Com la «d» catalana de «dia».', exampleWord: 'дом', exampleTranslit: 'dom', exampleMeaningCa: 'casa' },
    { id: 'ru-ye', languageId: 'ru', upper: 'Е', lower: 'е', nameCa: 'Ie', transliteration: 'ye / e', ipa: '/je/', kind: 'vocal', soundTipCa: 'A principi de paraula o rere vocal sona «ie» (como «hiena»).', exampleWord: 'еда', exampleTranslit: 'yeda', exampleMeaningCa: 'menjar' },
    { id: 'ru-yo', languageId: 'ru', upper: 'Ё', lower: 'ё', nameCa: 'Io', transliteration: 'yo', ipa: '/jo/', kind: 'vocal', soundTipCa: 'Sempre tònica; sona «io» i estova la consonant anterior.', exampleWord: 'ёлка', exampleTranslit: 'yolka', exampleMeaningCa: 'avet' },
    { id: 'ru-zhe', languageId: 'ru', upper: 'Ж', lower: 'ж', nameCa: 'Je', transliteration: 'zh', ipa: '/ʐ/', kind: 'consonant', soundTipCa: 'Com la «j» catalana de «joc», però amb la llengua una mica enrere.', exampleWord: 'жизнь', exampleTranslit: 'zhizn’', exampleMeaningCa: 'vida' },
    { id: 'ru-ze', languageId: 'ru', upper: 'З', lower: 'з', nameCa: 'Ze', transliteration: 'z', ipa: '/z/', kind: 'consonant', soundTipCa: 'Com la «s» sonora catalana de «casa» o «zebra».', exampleWord: 'зима', exampleTranslit: 'zima', exampleMeaningCa: 'hivern' },
    { id: 'ru-i', languageId: 'ru', upper: 'И', lower: 'и', nameCa: 'I', transliteration: 'i', ipa: '/i/', kind: 'vocal', soundTipCa: 'Com la «i» catalana clara i estova la consonant anterior.', exampleWord: 'имя', exampleTranslit: 'imya', exampleMeaningCa: 'nom' },
    { id: 'ru-ikrat', languageId: 'ru', upper: 'Й', lower: 'й', nameCa: 'I breu', transliteration: 'y', ipa: '/j/', kind: 'consonant', soundTipCa: 'Semivocal «i» en diftongs com «ai» o «oi» (català «rei»).', exampleWord: 'йогурт', exampleTranslit: 'yogurt', exampleMeaningCa: 'iogurt' },
    { id: 'ru-ka', languageId: 'ru', upper: 'К', lower: 'к', nameCa: 'Ka', transliteration: 'k', ipa: '/k/', kind: 'consonant', soundTipCa: 'Com la «c» dura de «casa» o «qu» de «que».', exampleWord: 'книга', exampleTranslit: 'kniga', exampleMeaningCa: 'llibre' },
    { id: 'ru-el', languageId: 'ru', upper: 'Л', lower: 'л', nameCa: 'El', transliteration: 'l', ipa: '/ɫ/', kind: 'consonant', soundTipCa: 'Com la «l» velar catalana final de «sol» o «mel».', exampleWord: 'лето', exampleTranslit: 'leto', exampleMeaningCa: 'estiu' },
    { id: 'ru-em', languageId: 'ru', upper: 'М', lower: 'м', nameCa: 'Em', transliteration: 'm', ipa: '/m/', kind: 'consonant', soundTipCa: 'Com la «m» catalana de «mar».', exampleWord: 'море', exampleTranslit: 'more', exampleMeaningCa: 'mar' },
    { id: 'ru-en', languageId: 'ru', upper: 'Н', lower: 'н', nameCa: 'En', transliteration: 'n', ipa: '/n/', kind: 'consonant', falseFriend: true, soundTipCa: 'Atenció! Sembla una H llatina però sona sempre /n/.', exampleWord: 'небо', exampleTranslit: 'nebo', exampleMeaningCa: 'cel' },
    { id: 'ru-o', languageId: 'ru', upper: 'О', lower: 'о', nameCa: 'O', transliteration: 'o', ipa: '/o/ · /ɐ/', kind: 'vocal', soundTipCa: 'Tònica sona /o/; quan és àtona s’obre cap a una «a» curta.', exampleWord: 'окно', exampleTranslit: 'okno', exampleMeaningCa: 'finestra' },
    { id: 'ru-pe', languageId: 'ru', upper: 'П', lower: 'п', nameCa: 'Pe', transliteration: 'p', ipa: '/p/', kind: 'consonant', soundTipCa: 'Com la «p» catalana de «pa» (sense aspiració).', exampleWord: 'парк', exampleTranslit: 'park', exampleMeaningCa: 'parc' },
    { id: 'ru-er', languageId: 'ru', upper: 'Р', lower: 'р', nameCa: 'Er', transliteration: 'r', ipa: '/r/', kind: 'consonant', falseFriend: true, soundTipCa: 'Atenció! Sembla una P però és una «r» vibrant com la catalana.', exampleWord: 'река', exampleTranslit: 'reka', exampleMeaningCa: 'riu' },
    { id: 'ru-es', languageId: 'ru', upper: 'С', lower: 'с', nameCa: 'Es', transliteration: 's', ipa: '/s/', kind: 'consonant', falseFriend: true, soundTipCa: 'Sempre /s/ sorda de «sol», mai /k/.', exampleWord: 'слово', exampleTranslit: 'slovo', exampleMeaningCa: 'paraula' },
    { id: 'ru-te', languageId: 'ru', upper: 'Т', lower: 'т', nameCa: 'Te', transliteration: 't', ipa: '/t/', kind: 'consonant', soundTipCa: 'Com la «t» dental catalana de «terra».', exampleWord: 'театр', exampleTranslit: 'teatr', exampleMeaningCa: 'teatre' },
    { id: 'ru-u', languageId: 'ru', upper: 'У', lower: 'у', nameCa: 'U', transliteration: 'u', ipa: '/u/', kind: 'vocal', falseFriend: true, soundTipCa: 'Atenció! Sembla una Y però sona sempre /u/ (com «lluna»).', exampleWord: 'утро', exampleTranslit: 'utro', exampleMeaningCa: 'matí' },
    { id: 'ru-ef', languageId: 'ru', upper: 'Ф', lower: 'ф', nameCa: 'Ef', transliteration: 'f', ipa: '/f/', kind: 'consonant', soundTipCa: 'Com la «f» catalana de «foc».', exampleWord: 'фото', exampleTranslit: 'foto', exampleMeaningCa: 'foto' },
    { id: 'ru-kha', languageId: 'ru', upper: 'Х', lower: 'х', nameCa: 'Kha', transliteration: 'kh', ipa: '/x/', kind: 'consonant', falseFriend: true, soundTipCa: 'No és /ks/! Sona com la «j» castellana de «jota» o «ch» alemanya.', exampleWord: 'хлеб', exampleTranslit: 'khleb', exampleMeaningCa: 'pa' },
    { id: 'ru-tse', languageId: 'ru', upper: 'Ц', lower: 'ц', nameCa: 'Tse', transliteration: 'ts', ipa: '/ts/', kind: 'consonant', soundTipCa: 'Com la «ts» catalana de «pots» dita d’un sol cop.', exampleWord: 'цветок', exampleTranslit: 'tsvetok', exampleMeaningCa: 'flor' },
    { id: 'ru-che', languageId: 'ru', upper: 'Ч', lower: 'ч', nameCa: 'Txe', transliteration: 'ch', ipa: '/tɕ/', kind: 'consonant', soundTipCa: 'Com la «tx» catalana de «txec» o «cotxe», més palatal.', exampleWord: 'час', exampleTranslit: 'chas', exampleMeaningCa: 'hora' },
    { id: 'ru-sha', languageId: 'ru', upper: 'Ш', lower: 'ш', nameCa: 'Xa', transliteration: 'sh', ipa: '/ʂ/', kind: 'consonant', soundTipCa: 'Com la «x» catalana de «xarxa», dura i profunda.', exampleWord: 'школа', exampleTranslit: 'shkola', exampleMeaningCa: 'escola' },
    { id: 'ru-shcha', languageId: 'ru', upper: 'Щ', lower: 'щ', nameCa: 'Xtxa', transliteration: 'shch', ipa: '/ɕː/', kind: 'consonant', soundTipCa: 'Com una «x» catalana llarga i molt suau al paladar.', exampleWord: 'щи', exampleTranslit: 'shchi', exampleMeaningCa: 'sopa de col' },
    { id: 'ru-hard', languageId: 'ru', upper: 'Ъ', lower: 'ъ', nameCa: 'Signe dur', transliteration: 'ʺ', ipa: '—', kind: 'signe', soundTipCa: 'No té so propi: separa la consonant dura de la vocal següent.', exampleWord: 'объект', exampleTranslit: 'obʺyekt', exampleMeaningCa: 'objecte' },
    { id: 'ru-yery', languageId: 'ru', upper: 'Ы', lower: 'ы', nameCa: 'I dura', transliteration: 'y', ipa: '/ɨ/', kind: 'vocal', soundTipCa: 'S’articula com una «i» però amb la llengua tirada cap enrere.', exampleWord: 'сыр', exampleTranslit: 'syr', exampleMeaningCa: 'formatge' },
    { id: 'ru-soft', languageId: 'ru', upper: 'Ь', lower: 'ь', nameCa: 'Signe bla', transliteration: '’', ipa: '/ʲ/', kind: 'signe', soundTipCa: 'No té so propi: palatalitza la consonant anterior (ex: «нь» ≈ «ny»).', exampleWord: 'день', exampleTranslit: 'den’', exampleMeaningCa: 'dia' },
    { id: 'ru-e', languageId: 'ru', upper: 'Э', lower: 'э', nameCa: 'E oberta', transliteration: 'e', ipa: '/ɛ/', kind: 'vocal', soundTipCa: 'Com la «e» oberta catalana de «mel», sense ioditzar.', exampleWord: 'это', exampleTranslit: 'eto', exampleMeaningCa: 'això' },
    { id: 'ru-yu', languageId: 'ru', upper: 'Ю', lower: 'ю', nameCa: 'Iu', transliteration: 'yu', ipa: '/ju/', kind: 'vocal', soundTipCa: 'Sona «iu» com en català «riu» o «llui».', exampleWord: 'юг', exampleTranslit: 'yug', exampleMeaningCa: 'sud' },
    { id: 'ru-ya', languageId: 'ru', upper: 'Я', lower: 'я', nameCa: 'Ia', transliteration: 'ya', ipa: '/ja/', kind: 'vocal', soundTipCa: 'Sona «ia» i també significa el pronom «jo».', exampleWord: 'язык', exampleTranslit: 'yazyk', exampleMeaningCa: 'llengua / idioma' },
  ],
  el: [
    { id: 'el-alpha', languageId: 'el', upper: 'Α', lower: 'α', nameCa: 'Alfa', transliteration: 'a', ipa: '/a/', kind: 'vocal', soundTipCa: 'Sempre /a/ oberta i clara, com en català «casa».', exampleWord: 'αγάπη', exampleTranslit: 'agápi', exampleMeaningCa: 'amor' },
    { id: 'el-beta', languageId: 'el', upper: 'Β', lower: 'β', nameCa: 'Beta (Vita)', transliteration: 'v', ipa: '/v/', kind: 'consonant', falseFriend: true, soundTipCa: 'En grec modern sona sempre /v/ labiodental, mai /b/.', exampleWord: 'βιβλίο', exampleTranslit: 'vivlío', exampleMeaningCa: 'llibre' },
    { id: 'el-gamma', languageId: 'el', upper: 'Γ', lower: 'γ', nameCa: 'Gamma', transliteration: 'g / y', ipa: '/ɣ/ · /ʝ/', kind: 'consonant', soundTipCa: 'Suau com la «g» d’«aigua»; davant «ε/ι» sona com una «i» consonant.', exampleWord: 'γάλα', exampleTranslit: 'gála', exampleMeaningCa: 'llet' },
    { id: 'el-delta', languageId: 'el', upper: 'Δ', lower: 'δ', nameCa: 'Delta', transliteration: 'd / dh', ipa: '/ð/', kind: 'consonant', soundTipCa: 'Com la «d» suau interdental catalana de «roda» o «th» de «this».', exampleWord: 'δρόμος', exampleTranslit: 'drómos', exampleMeaningCa: 'carrer / camí' },
    { id: 'el-epsilon', languageId: 'el', upper: 'Ε', lower: 'ε', nameCa: 'Èpsilon', transliteration: 'e', ipa: '/e/', kind: 'vocal', soundTipCa: 'Com una «e» mitjana-oberta clara.', exampleWord: 'Ελλάδα', exampleTranslit: 'Elláda', exampleMeaningCa: 'Grècia' },
    { id: 'el-zeta', languageId: 'el', upper: 'Ζ', lower: 'ζ', nameCa: 'Zeta', transliteration: 'z', ipa: '/z/', kind: 'consonant', soundTipCa: 'Com la «z» sonora de «zebra» o la «s» de «casa».', exampleWord: 'ζωή', exampleTranslit: 'zoí', exampleMeaningCa: 'vida' },
    { id: 'el-eta', languageId: 'el', upper: 'Η', lower: 'η', nameCa: 'Eta (Ita)', transliteration: 'i', ipa: '/i/', kind: 'vocal', falseFriend: true, soundTipCa: 'Atenció! Sembla una H però en grec modern sona sempre /i/.', exampleWord: 'ήλιος', exampleTranslit: 'ílios', exampleMeaningCa: 'sol' },
    { id: 'el-theta', languageId: 'el', upper: 'Θ', lower: 'θ', nameCa: 'Theta', transliteration: 'th', ipa: '/θ/', kind: 'consonant', soundTipCa: 'So interdental sord, com «th» anglesa de «think» o «z» castellana.', exampleWord: 'θάλασσα', exampleTranslit: 'thálassa', exampleMeaningCa: 'mar' },
    { id: 'el-iota', languageId: 'el', upper: 'Ι', lower: 'ι', nameCa: 'Iota', transliteration: 'i', ipa: '/i/', kind: 'vocal', soundTipCa: 'Com la «i» catalana clara.', exampleWord: 'ιστορία', exampleTranslit: 'istoría', exampleMeaningCa: 'història' },
    { id: 'el-kappa', languageId: 'el', upper: 'Κ', lower: 'κ', nameCa: 'Kappa', transliteration: 'k', ipa: '/k/', kind: 'consonant', soundTipCa: 'Com la «c» dura de «casa» o «k» de «kilo».', exampleWord: 'καφές', exampleTranslit: 'kafés', exampleMeaningCa: 'cafè' },
    { id: 'el-lambda', languageId: 'el', upper: 'Λ', lower: 'λ', nameCa: 'Lambda', transliteration: 'l', ipa: '/l/', kind: 'consonant', soundTipCa: 'Com la «l» clara catalana de «lluna» (no velar).', exampleWord: 'λέξη', exampleTranslit: 'léxi', exampleMeaningCa: 'paraula' },
    { id: 'el-mu', languageId: 'el', upper: 'Μ', lower: 'μ', nameCa: 'Mi', transliteration: 'm', ipa: '/m/', kind: 'consonant', soundTipCa: 'Com la «m» catalana. (El grup «μπ» sona /b/).', exampleWord: 'μήλο', exampleTranslit: 'mílo', exampleMeaningCa: 'poma' },
    { id: 'el-nu', languageId: 'el', upper: 'Ν', lower: 'ν', nameCa: 'Ni', transliteration: 'n', ipa: '/n/', kind: 'consonant', falseFriend: true, soundTipCa: 'La minúscula «ν» sembla una v, però sona sempre /n/!', exampleWord: 'νερό', exampleTranslit: 'neró', exampleMeaningCa: 'aigua' },
    { id: 'el-xi', languageId: 'el', upper: 'Ξ', lower: 'ξ', nameCa: 'Xi', transliteration: 'x / ks', ipa: '/ks/', kind: 'consonant', soundTipCa: 'Com «cs/ks» de «taxi» o «èxit».', exampleWord: 'ξένος', exampleTranslit: 'xénos', exampleMeaningCa: 'estranger / convidat' },
    { id: 'el-omicron', languageId: 'el', upper: 'Ο', lower: 'ο', nameCa: 'Òmicron', transliteration: 'o', ipa: '/o/', kind: 'vocal', soundTipCa: 'Vocal /o/ clara i constant, sigui tònica o àtona.', exampleWord: 'όνομα', exampleTranslit: 'ónoma', exampleMeaningCa: 'nom' },
    { id: 'el-pi', languageId: 'el', upper: 'Π', lower: 'π', nameCa: 'Pi', transliteration: 'p', ipa: '/p/', kind: 'consonant', soundTipCa: 'Com la «p» catalana de «porta».', exampleWord: 'πόλη', exampleTranslit: 'póli', exampleMeaningCa: 'ciutat' },
    { id: 'el-rho', languageId: 'el', upper: 'Ρ', lower: 'ρ', nameCa: 'Ro', transliteration: 'r', ipa: '/r/', kind: 'consonant', falseFriend: true, soundTipCa: 'Atenció! Sembla una P però sona sempre com una «r» vibrant.', exampleWord: 'ρόδο', exampleTranslit: 'ródo', exampleMeaningCa: 'rosa' },
    { id: 'el-sigma', languageId: 'el', upper: 'Σ', lower: 'σ', altLower: 'ς', nameCa: 'Sigma', transliteration: 's', ipa: '/s/', kind: 'consonant', soundTipCa: 'Com «s» sorda; a final de paraula s’escriu «ς».', exampleWord: 'σπίτι', exampleTranslit: 'spíti', exampleMeaningCa: 'casa' },
    { id: 'el-tau', languageId: 'el', upper: 'Τ', lower: 'τ', nameCa: 'Tau', transliteration: 't', ipa: '/t/', kind: 'consonant', soundTipCa: 'Com la «t» dental catalana de «taula».', exampleWord: 'τραπέζι', exampleTranslit: 'trapézi', exampleMeaningCa: 'taula' },
    { id: 'el-upsilon', languageId: 'el', upper: 'Υ', lower: 'υ', nameCa: 'Ípsilon', transliteration: 'y / i', ipa: '/i/', kind: 'vocal', falseFriend: true, soundTipCa: 'Sola sona /i/ (com η i ι); en «αυ/ευ» sona /f/ o /v/.', exampleWord: 'ύπνος', exampleTranslit: 'ípnos', exampleMeaningCa: 'son' },
    { id: 'el-phi', languageId: 'el', upper: 'Φ', lower: 'φ', nameCa: 'Fi', transliteration: 'f', ipa: '/f/', kind: 'consonant', soundTipCa: 'Com la «f» catalana de «festa».', exampleWord: 'φίλος', exampleTranslit: 'fílos', exampleMeaningCa: 'amic' },
    { id: 'el-chi', languageId: 'el', upper: 'Χ', lower: 'χ', nameCa: 'Khi', transliteration: 'ch / kh', ipa: '/x/ · /ç/', kind: 'consonant', falseFriend: true, soundTipCa: 'No és /ks/! Sona com «j» castellana o «h» aspirada forta davant «e/i».', exampleWord: 'χαρά', exampleTranslit: 'chará', exampleMeaningCa: 'alegria' },
    { id: 'el-psi', languageId: 'el', upper: 'Ψ', lower: 'ψ', nameCa: 'Psi', transliteration: 'ps', ipa: '/ps/', kind: 'consonant', soundTipCa: 'Es pronuncien les dues lletres juntes: /ps/.', exampleWord: 'ψωμί', exampleTranslit: 'psomí', exampleMeaningCa: 'pa' },
    { id: 'el-omega', languageId: 'el', upper: 'Ω', lower: 'ω', nameCa: 'Omega', transliteration: 'o', ipa: '/o/', kind: 'vocal', soundTipCa: 'En grec modern sona igual que «ο» (/o/ clara).', exampleWord: 'ώρα', exampleTranslit: 'óra', exampleMeaningCa: 'hora' },
  ],
};

export function hasAlphabet(languageId: string): boolean {
  return Boolean(ALPHABETS[languageId]?.length);
}

export function getAlphabetForLanguage(languageId: string): AlphabetLetter[] {
  return ALPHABETS[languageId] ?? [];
}
