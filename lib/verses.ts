import { todayInYaounde } from '@/lib/dates';

type Verse = { fr: { ref: string; text: string }; en: { ref: string; text: string } };

/** Louis Segond 1910 et King James Version, deux textes du domaine public. */
export const verses: Verse[] = [
  {
    fr: { ref: 'Jean 3:16', text: 'Car Dieu a tant aimé le monde qu’il a donné son Fils unique, afin que quiconque croit en lui ne périsse point, mais qu’il ait la vie éternelle.' },
    en: { ref: 'John 3:16', text: 'For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.' },
  },
  {
    fr: { ref: 'Psaume 23:1', text: 'L’Éternel est mon berger : je ne manquerai de rien.' },
    en: { ref: 'Psalm 23:1', text: 'The LORD is my shepherd; I shall not want.' },
  },
  {
    fr: { ref: 'Romains 8:28', text: 'Nous savons, du reste, que toutes choses concourent au bien de ceux qui aiment Dieu, de ceux qui sont appelés selon son dessein.' },
    en: { ref: 'Romans 8:28', text: 'And we know that all things work together for good to them that love God, to them who are the called according to his purpose.' },
  },
  {
    fr: { ref: 'Philippiens 4:13', text: 'Je puis tout par celui qui me fortifie.' },
    en: { ref: 'Philippians 4:13', text: 'I can do all things through Christ which strengtheneth me.' },
  },
  {
    fr: { ref: 'Josué 1:9', text: 'Ne t’ai-je pas donné cet ordre : Fortifie-toi et prends courage ? Ne t’effraie point et ne t’épouvante point, car l’Éternel, ton Dieu, est avec toi dans tout ce que tu entreprendras.' },
    en: { ref: 'Joshua 1:9', text: 'Have not I commanded thee? Be strong and of a good courage; be not afraid, neither be thou dismayed: for the LORD thy God is with thee whithersoever thou goest.' },
  },
  {
    fr: { ref: 'Ésaïe 40:31', text: 'Mais ceux qui se confient en l’Éternel renouvellent leur force. Ils prennent le vol comme les aigles ; ils courent, et ne se lassent point, ils marchent, et ne se fatiguent point.' },
    en: { ref: 'Isaiah 40:31', text: 'But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles; they shall run, and not be weary; and they shall walk, and not faint.' },
  },
  {
    fr: { ref: 'Matthieu 6:33', text: 'Cherchez premièrement le royaume et la justice de Dieu ; et toutes ces choses vous seront données par-dessus.' },
    en: { ref: 'Matthew 6:33', text: 'But seek ye first the kingdom of God, and his righteousness; and all these things shall be added unto you.' },
  },
  {
    fr: { ref: 'Proverbes 3:5-6', text: 'Confie-toi en l’Éternel de tout ton cœur, et ne t’appuie pas sur ta sagesse ; reconnais-le dans toutes tes voies, et il aplanira tes sentiers.' },
    en: { ref: 'Proverbs 3:5-6', text: 'Trust in the LORD with all thine heart; and lean not unto thine own understanding. In all thy ways acknowledge him, and he shall direct thy paths.' },
  },
  {
    fr: { ref: 'Jérémie 29:11', text: 'Car je connais les projets que j’ai formés sur vous, dit l’Éternel, projets de paix et non de malheur, afin de vous donner un avenir et de l’espérance.' },
    en: { ref: 'Jeremiah 29:11', text: 'For I know the thoughts that I think toward you, saith the LORD, thoughts of peace, and not of evil, to give you an expected end.' },
  },
  {
    fr: { ref: '2 Corinthiens 5:7', text: 'Nous marchons par la foi et non par la vue.' },
    en: { ref: '2 Corinthians 5:7', text: 'We walk by faith, not by sight.' },
  },
  {
    fr: { ref: 'Galates 6:9', text: 'Ne nous lassons pas de faire le bien ; car nous moissonnerons au temps convenable, si nous ne nous relâchons pas.' },
    en: { ref: 'Galatians 6:9', text: 'And let us not be weary in well doing: for in due season we shall reap, if we faint not.' },
  },
  {
    fr: { ref: 'Psaume 46:2', text: 'Dieu est pour nous un refuge et un appui, un secours qui ne manque jamais dans la détresse.' },
    en: { ref: 'Psalm 46:1', text: 'God is our refuge and strength, a very present help in trouble.' },
  },
  {
    fr: { ref: 'Romains 10:9', text: 'Si tu confesses de ta bouche le Seigneur Jésus, et si tu crois dans ton cœur que Dieu l’a ressuscité des morts, tu seras sauvé.' },
    en: { ref: 'Romans 10:9', text: 'That if thou shalt confess with thy mouth the Lord Jesus, and shalt believe in thine heart that God hath raised him from the dead, thou shalt be saved.' },
  },
  {
    fr: { ref: '1 Jean 1:9', text: 'Si nous confessons nos péchés, il est fidèle et juste pour nous les pardonner, et pour nous purifier de toute iniquité.' },
    en: { ref: '1 John 1:9', text: 'If we confess our sins, he is faithful and just to forgive us our sins, and to cleanse us from all unrighteousness.' },
  },
  {
    fr: { ref: 'Actes 1:8', text: 'Mais vous recevrez une puissance, le Saint-Esprit survenant sur vous, et vous serez mes témoins à Jérusalem, dans toute la Judée, dans la Samarie, et jusqu’aux extrémités de la terre.' },
    en: { ref: 'Acts 1:8', text: 'But ye shall receive power, after that the Holy Ghost is come upon you: and ye shall be witnesses unto me both in Jerusalem, and in all Judaea, and in Samaria, and unto the uttermost part of the earth.' },
  },
  {
    fr: { ref: 'Matthieu 5:8', text: 'Heureux ceux qui ont le cœur pur, car ils verront Dieu !' },
    en: { ref: 'Matthew 5:8', text: 'Blessed are the pure in heart: for they shall see God.' },
  },
  {
    fr: { ref: '1 Pierre 5:7', text: 'Déchargez-vous sur lui de tous vos soucis, car lui-même prend soin de vous.' },
    en: { ref: '1 Peter 5:7', text: 'Casting all your care upon him; for he careth for you.' },
  },
  {
    fr: { ref: 'Romains 12:2', text: 'Ne vous conformez pas au siècle présent, mais soyez transformés par le renouvellement de l’intelligence, afin que vous discerniez quelle est la volonté de Dieu, ce qui est bon, agréable et parfait.' },
    en: { ref: 'Romans 12:2', text: 'And be not conformed to this world: but be ye transformed by the renewing of your mind, that ye may prove what is that good, and acceptable, and perfect, will of God.' },
  },
  {
    fr: { ref: 'Ésaïe 41:10', text: 'Ne crains rien, car je suis avec toi ; ne promène pas des regards inquiets, car je suis ton Dieu ; je te fortifie, je viens à ton secours, je te soutiens de ma droite triomphante.' },
    en: { ref: 'Isaiah 41:10', text: 'Fear thou not; for I am with thee: be not dismayed; for I am thy God: I will strengthen thee; yea, I will help thee; yea, I will uphold thee with the right hand of my righteousness.' },
  },
  {
    fr: { ref: 'Psaume 119:105', text: 'Ta parole est une lampe à mes pieds, et une lumière sur mon sentier.' },
    en: { ref: 'Psalm 119:105', text: 'Thy word is a lamp unto my feet, and a light unto my path.' },
  },
  {
    fr: { ref: 'Jean 14:6', text: 'Jésus lui dit : Je suis le chemin, la vérité, et la vie. Nul ne vient au Père que par moi.' },
    en: { ref: 'John 14:6', text: 'Jesus saith unto him, I am the way, the truth, and the life: no man cometh unto the Father, but by me.' },
  },
  {
    fr: { ref: 'Hébreux 11:1', text: 'Or la foi est une ferme assurance des choses qu’on espère, une démonstration de celles qu’on ne voit pas.' },
    en: { ref: 'Hebrews 11:1', text: 'Now faith is the substance of things hoped for, the evidence of things not seen.' },
  },
  {
    fr: { ref: 'Luc 1:37', text: 'Car rien n’est impossible à Dieu.' },
    en: { ref: 'Luke 1:37', text: 'For with God nothing shall be impossible.' },
  },
  {
    fr: { ref: 'Apocalypse 3:20', text: 'Voici, je me tiens à la porte, et je frappe. Si quelqu’un entend ma voix et ouvre la porte, j’entrerai chez lui, je souperai avec lui, et lui avec moi.' },
    en: { ref: 'Revelation 3:20', text: 'Behold, I stand at the door, and knock: if any man hear my voice, and open the door, I will come in to him, and will sup with him, and he with me.' },
  },
  {
    fr: { ref: 'Psaume 34:9', text: 'Sentez et voyez combien l’Éternel est bon ! Heureux l’homme qui cherche en lui son refuge !' },
    en: { ref: 'Psalm 34:8', text: 'O taste and see that the LORD is good: blessed is the man that trusteth in him.' },
  },
  {
    fr: { ref: 'Ézéchiel 36:26', text: 'Je vous donnerai un cœur nouveau, et je mettrai en vous un esprit nouveau ; j’ôterai de votre corps le cœur de pierre, et je vous donnerai un cœur de chair.' },
    en: { ref: 'Ezekiel 36:26', text: 'A new heart also will I give you, and a new spirit will I put within you: and I will take away the stony heart out of your flesh, and I will give you an heart of flesh.' },
  },
  {
    fr: { ref: 'Apocalypse 21:4', text: 'Il essuiera toute larme de leurs yeux, et la mort ne sera plus, et il n’y aura plus ni deuil, ni cri, ni douleur, car les premières choses ont disparu.' },
    en: { ref: 'Revelation 21:4', text: 'And God shall wipe away all tears from their eyes; and there shall be no more death, neither sorrow, nor crying, neither shall there be any more pain: for the former things are passed away.' },
  },
  {
    fr: { ref: 'Philippiens 4:6-7', text: 'Ne vous inquiétez de rien ; mais en toute chose faites connaître vos besoins à Dieu par des prières et des supplications, avec des actions de grâces. Et la paix de Dieu, qui surpasse toute intelligence, gardera vos cœurs et vos pensées en Jésus-Christ.' },
    en: { ref: 'Philippians 4:6-7', text: 'Be careful for nothing; but in every thing by prayer and supplication with thanksgiving let your requests be made known unto God. And the peace of God, which passeth all understanding, shall keep your hearts and minds through Christ Jesus.' },
  },
  {
    fr: { ref: 'Colossiens 3:16', text: 'Que la parole de Christ habite parmi vous abondamment ; instruisez-vous et exhortez-vous les uns les autres en toute sagesse, par des psaumes, par des hymnes, par des cantiques spirituels, chantant à Dieu dans vos cœurs sous l’inspiration de la grâce.' },
    en: { ref: 'Colossians 3:16', text: 'Let the word of Christ dwell in you richly in all wisdom; teaching and admonishing one another in psalms and hymns and spiritual songs, singing with grace in your hearts to the Lord.' },
  },
  {
    fr: { ref: '2 Timothée 3:16', text: 'Toute Écriture est inspirée de Dieu, et utile pour enseigner, pour convaincre, pour corriger, pour instruire dans la justice.' },
    en: { ref: '2 Timothy 3:16', text: 'All scripture is given by inspiration of God, and is profitable for doctrine, for reproof, for correction, for instruction in righteousness.' },
  },
];

/** Un verset par jour, le même pour tous, qui change à minuit heure de Yaoundé. */
export function verseOfTheDay(locale: string, now = new Date()): { ref: string; text: string } {
  const dayNumber = Math.floor(Date.parse(`${todayInYaounde(now)}T00:00:00Z`) / 86_400_000);
  const verse = verses[dayNumber % verses.length];
  return locale === 'en' ? verse.en : verse.fr;
}
