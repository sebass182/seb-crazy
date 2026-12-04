/* Contenu du site. Pour ajouter un projet, ajoute une ligne ici et l'image dans img/. */
window.SEB_DATA = {
  email: 'sebasslemyre@gmail.com',

  /* Sites web : img = nom du fichier dans img/web (sans .png).
     phone: true  -> utilise aussi img/web/<img>-phone.png
     extra        -> une 2e capture affichée en arrière-plan */
  web: [
    { name: 'Édouard Baron & Fils', img: 'baron', phone: true },
    { name: 'Marina Fortin', img: 'marina', phone: true },
    { name: 'Solution Granite & Quartz', img: 'granite', phone: true },
    { name: 'Inovision', img: 'inovision', phone: true, extra: 'ino-ad' },
    { name: 'Martin Gravel', img: 'gravel' },
    { name: 'Maison du Pull', img: 'pull', phone: true },
    { name: 'Horizon Nautique', img: 'horizon', phone: true },
    { name: 'Pneus Mobile', img: 'pneus' },
    { name: 'Habitation Pointe-du-Lac', img: 'pointe', phone: true },
    { name: 'Juste des Stores', img: 'stores' },
    { name: 'Un cœur pour les autres', img: 'coeur', phone: true },
    { name: 'Diane Balit', img: 'diane' },
    { name: 'Acier Altitube', img: 'altitube', phone: true },
    { name: 'Dumaine Précision', img: 'dumaine' },
    { name: 'Voysis Solution', img: 'voysis-bleu', extra: 'voysis' }
  ],

  /* Autres maquettes web (grille "Et plusieurs autres") */
  more: ['decopierre', 'kitrg', 'robitaille', 'synairgie', 'demenagement', 'simply', 'mec', 'basanerit', 'x150'],

  /* Design graphique : largeur et hauteur de img/design/dNN.jpg, dans l'ordre (d01, d02...) */
  design: [
    '1100 797', '1100 810', '1100 751', '689 900', '1100 825', '1100 803', '1100 348', '1100 745', '1100 686', '1100 716',
    '1100 887', '1100 748', '894 894', '1100 790', '1100 480', '1100 767', '1100 785', '801 900', '1100 825', '1100 732',
    '949 900', '900 900', '1100 829', '1100 790', '1100 733', '1100 734', '785 900', '787 1014', '600 900', '1100 820',
    '600 600', '600 600', '600 600', '600 600', '600 600', '600 600', '600 600', '600 600', '600 600'
  ],
  logosFrom: 30, // à partir de d31, ce sont des logos (affichés plus petits sur le mur)

  /* Photos : largeur et hauteur de img/photos/pNN.jpg (p06 = le panorama) */
  photos: [
    '1400 933', '1500 1000', '1500 1000', '600 900', '1400 933', '3200 920', '1500 975', '517 800', '1350 900', '1500 1018',
    '593 900', '1500 639', '600 900', '1350 900', '1350 900', '1386 793', '1500 406', '1350 900', '1500 846', '1400 933',
    '1500 1000', '1350 900', '1350 900', '600 900', '1440 894', '1500 843', '533 800', '1500 995', '1464 900', '1350 900',
    '1500 945', '1500 1000', '1500 1000'
  ],
  panorama: 6,

  /* Images qui défilent quand on survole l'index */
  preview: {
    web: ['img/web/altitube.png', 'img/web/horizon.png', 'img/web/coeur.png', 'img/web/marina.png', 'img/web/kitrg.png'],
    design: ['img/design/sm/d19.jpg', 'img/design/sm/d27.jpg', 'img/design/sm/d09.jpg', 'img/design/sm/d31.jpg', 'img/design/sm/d22.jpg', 'img/design/sm/d16.jpg'],
    photos: ['img/photos/sm/p05.jpg', 'img/photos/sm/p20.jpg', 'img/photos/sm/p26.jpg', 'img/photos/sm/p13.jpg', 'img/photos/sm/p31.jpg', 'img/photos/sm/p09.jpg']
  },

  /* Photos qui suivent la souris sur le texte "Salut!" */
  trail: ['p01', 'p05', 'p09', 'p11', 'p13', 'p18', 'p20', 'p22', 'p26', 'p27', 'p29', 'p31'].map((p) => 'img/photos/sm/' + p + '.jpg')
};
