import type { PronunciationPhrase, VocabCard } from '../types/language';

export const PRONUNCIATION_PHRASES: PronunciationPhrase[] = [
  // Rus
  {
    id: 'pr-ru-1', languageId: 'ru', level: 'A1', contextCa: 'Salutació quotidiana',
    text: 'Доброе утро! Как вы себя чувствуете?', transliteration: 'Dobroye utro! Kak vy sebya chuvstvuyete?',
    ipa: '/ˈdobrəjə ˈutrə | kak vɨ sʲɪˈbʲa ˈtɕustvʊjɪtʲe/', syllables: 'Do-bro-ye u-tro · Kak vy se-bya chuv-stvu-ye-te',
    meaningCa: 'Bon dia! Com us trobeu?',
    tipCa: 'En rus la «о» àtona es pronuncia com una «a» curta i suau (akan’ye). Fixa’t en «доброе» [dób-rə-yə].',
  },
  {
    id: 'pr-ru-2', languageId: 'ru', level: 'A1', contextCa: 'Al cafè',
    text: 'Можно мне чашку горячего чая?', transliteration: 'Mozhno mne chashku goryachego chaya?',
    ipa: '/ˈmoʐnə mnʲe ˈtɕaʂkʊ ɡɐˈrʲatɕɪvə ˈtɕajə/', syllables: 'Mozh-no mne chash-ku go-rya-che-go cha-ya',
    meaningCa: 'Em podria posar una tassa de te calent?',
    tipCa: 'La combinació «-его» final en genitiu sona sempre com [-eva/-iva], mai amb [g] dura.',
  },
  {
    id: 'pr-ru-3', languageId: 'ru', level: 'A2', contextCa: 'Conversa',
    text: 'Я учу русский язык каждый день.', transliteration: 'Ya uchu russkiy yazyk kazhdyy den’.',
    ipa: '/ja ʊˈtɕu ˈruskʲɪj jɪˈzɨk ˈkaʐdɨj dʲenʲ/', syllables: 'Ya u-chu rus-skiy ya-zyk kazh-dyy den’',
    meaningCa: 'Estudio rus cada dia.',
    tipCa: 'El signe bla «ь» a «день» palatalitza la «n» final com si fos una «ny» catalana lleugera.',
  },

  // Grec
  {
    id: 'pr-el-1', languageId: 'el', level: 'A1', contextCa: 'Presentació',
    text: 'Χαίρω πολύ, με λένε Έλενα.', transliteration: 'Chéro polí, me léne Élena.',
    ipa: '/ˈçero poˈli me ˈlene ˈelena/', syllables: 'Ché-ro po-lí · me lé-ne É-le-na',
    meaningCa: 'Molt de gust, em dic Elena.',
    tipCa: 'La lletra «χ» davant «ε/ι» es pronuncia suau al paladar, semblant a la «h» de «huge» en anglès.',
  },
  {
    id: 'pr-el-2', languageId: 'el', level: 'A1', contextCa: 'Demandes',
    text: 'Μπορείτε να μιλάτε λίγο πιο αργά;', transliteration: 'Boríte na miláte lígo pio argá?',
    ipa: '/boˈrite na miˈlate ˈliɣo pço arˈɣa/', syllables: 'Bo-rí-te na mi-lá-te lí-go pio ar-gá',
    meaningCa: 'Pot parlar una mica més a poc a poc?',
    tipCa: 'En grec «μπ» al principi de paraula sona com una [b] sonora i l’accent gràfic marca sempre la síl·laba tònica.',
  },
  {
    id: 'pr-el-3', languageId: 'el', level: 'A2', contextCa: 'Viatge',
    text: 'Θα ήθελα ένα εισιτήριο με επιστροφή.', transliteration: 'Tha íthela éna isitírio me epistrofí.',
    ipa: '/θa ˈiθela ˈena isiˈtirio me epistroˈfi/', syllables: 'Tha í-the-la é-na i-si-tí-rio me e-pi-stro-fí',
    meaningCa: 'Voldria un bitllet d’anada i tornada.',
    tipCa: 'La «θ» (theta) sona sempre interdental, exactament com la «z» castellana o «th» anglesa de «think».',
  },

  // Asturià
  {
    id: 'pr-ast-1', languageId: 'ast', level: 'A1', contextCa: 'Salutació',
    text: 'Bono día, ¿qué tal andes güei?',
    ipa: '/ˈbono ˈdia ke ˈtal ˈandes ˈɣwej/', syllables: 'Bo-no dí-a · ké tal an-des güei',
    meaningCa: 'Bon dia, com vas avui?',
    tipCa: 'A «güei», la dièresi indica que la «u» sona clarament com una semiconsonant [w]: aproximadament [gwei].',
  },
  {
    id: 'pr-ast-2', languageId: 'ast', level: 'A1', contextCa: 'Gustos',
    text: 'Préstame muncho falar n’asturianu contigo.',
    ipa: '/ˈpɾestame ˈmuntʃo faˈlaɾ nastuˈɾjanu konˈtiɣo/', syllables: 'Prés-ta-me mun-cho fa-lar nas-tu-ria-nu con-ti-go',
    meaningCa: 'M’agrada molt parlar en asturià amb tu.',
    tipCa: 'L’apòstrof en «n’asturianu» enllaça la preposició «en» amb la vocal següent sense pausa.',
  },
  {
    id: 'pr-ast-3', languageId: 'ast', level: 'A2', contextCa: 'Temps atmosfèric',
    text: 'Paéz que va orbayar esta tarde pela costa.',
    ipa: '/paˈeθ ke ba oɾβaˈʝaɾ ˈesta ˈtaɾðe ˈpela ˈkosta/', syllables: 'Pa-éz ke ba or-ba-yar es-ta tar-de pe-la cos-ta',
    meaningCa: 'Sembla que plourà fi aquesta tarda per la costa.',
    tipCa: 'Recorda la «y» sonora suau de «orbayar» i l’accent a «paéz» que manté el hiat.',
  },

  // Francès
  {
    id: 'pr-fr-1', languageId: 'fr', level: 'A1', contextCa: 'Al restaurant',
    text: 'Je voudrais réserver une table pour deux personnes.',
    ipa: '/ʒə vu.dʁɛ ʁe.zɛʁ.ve yn tabl puʁ dø pɛʁ.sɔn/', syllables: 'Je vou-drais ré-ser-ver une ta-ble pour deux per-sonnes',
    meaningCa: 'Voldria reservar una taula per a dues persones.',
    tipCa: 'Mantén les vocals finals ben clares i recorda que la «r» francesa es pronuncia al fons de la gola (uvular).',
  },
  {
    id: 'pr-fr-2', languageId: 'fr', level: 'A2', contextCa: 'Enllaços (Liaisons)',
    text: 'Nous avons un très bon ami à Paris.',
    ipa: '/nu.z‿a.vɔ̃ œ̃ tʁɛ bɔ.n‿a.mi a pa.ʁi/', syllables: 'Nou-za-vons un très bo-na-mi à Pa-ris',
    meaningCa: 'Tenim un molt bon amic a París.',
    tipCa: 'Practica la liaison obligatòria entre «nous» i «avons»: sona com una [z] suau que uneix totes dues paraules.',
  },

  // Català
  {
    id: 'pr-ca-1', languageId: 'ca', level: 'A1', contextCa: 'Quotidiana',
    text: 'Aquesta tarda anirem a passejar vora el mar.',
    ipa: '/əˈkɛs.tə ˈtaɾ.ðə ə.niˈɾɛm ə pə.səˈʒa ˈβɔ.ɾə əl ˈmaɾ/', syllables: 'A-ques-ta tar-da a-ni-rem a pas-se-jar vo-ra el mar',
    meaningCa: 'Aquesta tarda anirem a passejar prop del mar.',
    tipCa: 'En català oriental, les «a» i «e» àtones conflueixen en vocal neutra [ə], mentre que la «o» àtona sona [u].',
  },
  {
    id: 'pr-ca-2', languageId: 'ca', level: 'A2', contextCa: 'Fonètica característica',
    text: 'La col·laboració entre cultures enriqueix la llengua.',
    ipa: '/lə kul.lə.βu.ɾə.siˈo ˈɛn.tɾə kulˈtu.ɾəs ən.riˈkɛʃ lə ˈʎɛŋ.ɡwə/', syllables: 'La col·la-bo-ra-ci-ó en-tre cul-tu-res en-ri-queix la llen-gua',
    meaningCa: 'La col·laboració entre cultures enriqueix la llengua.',
    tipCa: 'La ela geminada «l·l» es pronuncia allargant lleugerament el so [l] entre les dues síl·labes.',
  },

  // Castellà
  {
    id: 'pr-es-1', languageId: 'es', level: 'A1', contextCa: 'Viatge',
    text: '¿Me podría indicar cómo llegar al casco antiguo?',
    ipa: '/me poˈðɾia indiˈkaɾ ˈkomo ʎeˈɣaɾ al ˈkasko anˈtiɣwo/', syllables: 'Me po-drí-a in-di-car có-mo lle-gar al cas-co an-ti-guo',
    meaningCa: 'Em podria indicar com arribar al nucli antic?',
    tipCa: 'La «g» i «d» entre vocals s’estoven notablement en castellà (aproximants [ð] i [ɣ]).',
  },

  // Italià
  {
    id: 'pr-it-1', languageId: 'it', level: 'A1', contextCa: 'Cortesia',
    text: 'Vorrei un caffè macchiato e un bicchiere d’acqua.',
    ipa: '/vorˈrɛj un kafˈfɛ makˈkjaːto e um bikˈkjɛːre ˈdakkwa/', syllables: 'Vor-rei un caf-fè mac-chia-to e un bic-chie-re d’ac-qua',
    meaningCa: 'Voldria un cafè tallat i un got d’aigua.',
    tipCa: 'Marca clarament les consonants dobles («ff», «cc», «rr»): en italià canvien el ritme i el significat.',
  },

  // Alemany
  {
    id: 'pr-de-1', languageId: 'de', level: 'A1', contextCa: 'Conversa',
    text: 'Können wir uns morgen früh am Bahnhof treffen?',
    ipa: '/ˈkœnən viːɐ̯ ʊns ˈmɔʁɡən fʁyː am ˈbaːnhoːf ˈtʁɛfən/', syllables: 'Kön-nen wir uns mor-gen früh am Bahn-hof tref-fen',
    meaningCa: 'Ens podem trobar demà al matí a l’estació?',
    tipCa: 'La «ö» de «können» es forma dient [e] però arrodonint els llavis com una [o].',
  },
];

export const VOCAB_CARDS: VocabCard[] = [
  // Rus
  { id: 'vc-ru-1', languageId: 'ru', level: 'A1', word: 'Свобода', transliteration: 'Svoboda', ipa: '/svɐˈbodə/', meaningCa: 'Llibertat', exampleTarget: 'Я ценю свободу.', exampleCa: 'Valoro la llibertat.', categoryCa: 'Conceptes' },
  { id: 'vc-ru-2', languageId: 'ru', level: 'A1', word: 'Утро', transliteration: 'Utro', ipa: '/ˈutrə/', meaningCa: 'Matí', exampleTarget: 'Доброе утро!', exampleCa: 'Bon dia (matí)!', categoryCa: 'Temps' },
  { id: 'vc-ru-3', languageId: 'ru', level: 'A2', word: 'Путешествие', transliteration: 'Puteshestviye', ipa: '/pʊtʲɪˈʂɛstvʲɪjə/', meaningCa: 'Viatge', exampleTarget: 'Это прекрасное путешествие.', exampleCa: 'És un viatge meravellós.', categoryCa: 'Viatges' },

  // Grec
  { id: 'vc-el-1', languageId: 'el', level: 'A1', word: 'Θάλασσα', transliteration: 'Thálassa', ipa: '/ˈθalasa/', meaningCa: 'Mar', exampleTarget: 'Η θάλασσα είναι ήρεμη.', exampleCa: 'El mar està tranquil.', categoryCa: 'Natura' },
  { id: 'vc-el-2', languageId: 'el', level: 'A1', word: 'Φίλος', transliteration: 'Fílos', ipa: '/ˈfilos/', meaningCa: 'Amic', exampleTarget: 'Είναι καλός μου φίλος.', exampleCa: 'És un bon amic meu.', categoryCa: 'Persones' },
  { id: 'vc-el-3', languageId: 'el', level: 'A2', word: 'Γέφυρα', transliteration: 'Yéfira', ipa: '/ˈʝefira/', meaningCa: 'Pont', exampleTarget: 'Η γέφυρα συνδέει τις δύο πόλεις.', exampleCa: 'El pont uneix les dues ciutats.', categoryCa: 'Ciutat' },

  // Asturià
  { id: 'vc-ast-1', languageId: 'ast', level: 'A1', word: 'Llingua', ipa: '/ˈʎiŋɡwa/', meaningCa: 'Llengua / idioma', exampleTarget: 'La llingua ye patrimoniu de toos.', exampleCa: 'La llengua és patrimoni de tothom.', categoryCa: 'Cultura' },
  { id: 'vc-ast-2', languageId: 'ast', level: 'A1', word: 'Güeyu', ipa: '/ˈɣweʝu/', meaningCa: 'Ull', exampleTarget: 'Abre bien el güeyu.', exampleCa: 'Obre bé l’ull.', categoryCa: 'Cos humà' },
  { id: 'vc-ast-3', languageId: 'ast', level: 'A2', word: 'Sidrería', ipa: '/siðɾeˈɾia/', meaningCa: 'Sidreria', exampleTarget: 'Quedamos na sidrería a les ocho.', exampleCa: 'Quedem a la sidreria a les vuit.', categoryCa: 'Vida social' },

  // Francès
  { id: 'vc-fr-1', languageId: 'fr', level: 'A1', word: 'Le bonheur', ipa: '/lə bɔ.nœʁ/', meaningCa: 'La felicitat', exampleTarget: 'C’est un petit bonheur quotidien.', exampleCa: 'És una petita felicitat quotidiana.', categoryCa: 'Emocions' },
  { id: 'vc-fr-2', languageId: 'fr', level: 'A2', word: 'La librairie', ipa: '/la li.bʁɛ.ʁi/', meaningCa: 'La llibreria', exampleTarget: 'Je vais à la librairie du quartier.', exampleCa: 'Vaig a la llibreria del barri.', categoryCa: 'Ciutat' },

  // Català
  { id: 'vc-ca-1', languageId: 'ca', level: 'A1', word: 'Xerrar', ipa: '/ʃəˈra/', meaningCa: 'Conversar animadament', exampleTarget: 'Hem quedat per xerrar una estona.', exampleCa: 'Hem quedat per fer petar la xerrada.', categoryCa: 'Comunicació' },
  { id: 'vc-ca-2', languageId: 'ca', level: 'A2', word: 'Recer', ipa: '/rəˈse/', meaningCa: 'Lloc protegit del vent', exampleTarget: 'Ens posem a recer de la tramuntana.', exampleCa: 'Ens posem a cobert del vent del nord.', categoryCa: 'Natura' },

  // Castellà
  { id: 'vc-es-1', languageId: 'es', level: 'A1', word: 'Sobremesa', ipa: '/soβɾeˈmesa/', meaningCa: 'Conversa després de dinar', exampleTarget: 'La sobremesa duró dos horas.', exampleCa: 'La sobretaula va durar dues hores.', categoryCa: 'Cultura' },

  // Italià
  { id: 'vc-it-1', languageId: 'it', level: 'A1', word: 'Passeggiata', ipa: '/passedˈdʒaːta/', meaningCa: 'Passejada vespertina', exampleTarget: 'Facciamo una passeggiata sul lungomare.', exampleCa: 'Fem un passeig pel passeig marítim.', categoryCa: 'Vida social' },

  // Alemany
  { id: 'vc-de-1', languageId: 'de', level: 'A1', word: 'Fernweh', ipa: '/ˈfɛʁnveː/', meaningCa: 'Enyorança de viatjar lluny', exampleTarget: 'Im Winter habe ich oft Fernweh.', exampleCa: 'A l’hivern tinc sovint ganes de viatjar.', categoryCa: 'Emocions' },
];
