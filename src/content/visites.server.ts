import { selectVisits, type FreeSpot } from "./carte-gratuite";

// Public visitor information only, checked against the operators on 2026-12-21.
// Town centres only, rounded to 0.01°. GeoNames CC BY 4.0 and municipal reference points.
// Administrative names checked against Etalab, découpage administratif 6.1.0.
// Town centres only, rounded to 0.01°. GeoNames CC BY 4.0 and municipal reference points.
// Administrative names checked against Etalab, découpage administratif 6.1.0.
const visits: FreeSpot[] = [
  {
    "name": "Château de Coucy",
    "country": "France",
    "region": "Hauts-de-France",
    "dep": "Aisne",
    "commune": "Coucy-le-Château-Auffrique",
    "category": "Forteresse",
    "note": "Domaine fortifié de Coucy",
    "source": "https://www.chateau-coucy.fr/visiter/informations-pratiques",
    "center": [
      49.52,
      3.32
    ]
  },
  {
    "name": "Château de Pierrefonds",
    "country": "France",
    "region": "Hauts-de-France",
    "dep": "Oise",
    "commune": "Pierrefonds",
    "category": "Château",
    "note": "Monument restauré",
    "source": "https://www.chateau-pierrefonds.fr/visiter/informations-pratiques",
    "center": [
      49.35,
      2.98
    ]
  },
  {
    "name": "Abbaye de Hambye",
    "country": "France",
    "region": "Normandie",
    "dep": "Manche",
    "commune": "Hambye",
    "category": "Abbaye",
    "note": "Ensemble monastique et vestiges",
    "source": "https://abbaye-hambye.manche.fr/infos-pratiques/preparer-ma-visite/",
    "center": [
      48.95,
      -1.26
    ]
  },
  {
    "name": "Abbaye de Beauport",
    "country": "France",
    "region": "Bretagne",
    "dep": "Côtes-d’Armor",
    "commune": "Paimpol",
    "category": "Abbaye",
    "note": "Vestiges monastiques du littoral",
    "source": "https://abbayebeauport.com/fr/",
    "center": [
      48.78,
      -3.04
    ]
  },
  {
    "name": "Abbaye de Bon-Repos",
    "country": "France",
    "region": "Bretagne",
    "dep": "Côtes-d’Armor",
    "commune": "Bon Repos sur Blavet",
    "category": "Abbaye",
    "note": "Ancien monastère et expositions",
    "source": "https://www.bon-repos.com/horaires-et-tarifs/",
    "center": [
      48.24,
      -3.12
    ]
  },
  {
    "name": "Château de Tiffauges",
    "country": "France",
    "region": "Pays de la Loire",
    "dep": "Vendée",
    "commune": "Tiffauges",
    "category": "Château",
    "note": "Ancienne place forte",
    "source": "https://nossites.vendee.fr/chateau-de-tiffauges/informations-pratiques/acces",
    "center": [
      47.01,
      -1.11
    ]
  },
  {
    "name": "Château de Clisson",
    "country": "France",
    "region": "Pays de la Loire",
    "dep": "Loire-Atlantique",
    "commune": "Clisson",
    "category": "Château",
    "note": "Enceinte médiévale",
    "source": "https://www.chateau-clisson.fr/44/preparez-votre-visite/horaires-et-acces/cli_5603",
    "center": [
      47.09,
      -1.28
    ]
  },
  {
    "name": "Abbaye de Maillezais",
    "country": "France",
    "region": "Pays de la Loire",
    "dep": "Vendée",
    "commune": "Maillezais",
    "category": "Abbaye",
    "note": "Ruines dans le Marais poitevin",
    "source": "https://www.vendee-maraispoitevin.com/vos-aventures/les-passeurs-dhistoires/visite-abbaye-maillezais/",
    "center": [
      46.37,
      -0.74
    ]
  },
  {
    "name": "Château de Commarque",
    "country": "France",
    "region": "Nouvelle-Aquitaine",
    "dep": "Dordogne",
    "commune": "Les Eyzies",
    "category": "Château",
    "note": "Site fortifié du Périgord",
    "source": "https://commarque.com/informations-pratiques-chateau-commarque-dordogne/",
    "center": [
      44.94,
      1.01
    ]
  },
  {
    "name": "Abbaye de La Sauve-Majeure",
    "country": "France",
    "region": "Nouvelle-Aquitaine",
    "dep": "Gironde",
    "commune": "La Sauve",
    "category": "Abbaye",
    "note": "Vestiges de l’abbaye bénédictine",
    "source": "https://www.abbaye-la-sauve-majeure.fr/visiter/informations-pratiques",
    "center": [
      44.77,
      -0.31
    ]
  },
  {
    "name": "Château de Peyrepertuse",
    "country": "France",
    "region": "Occitanie",
    "dep": "Aude",
    "commune": "Duilhac-sous-Peyrepertuse",
    "category": "Château",
    "note": "Forteresse sur une crête",
    "source": "https://www.peyrepertuse.com/produit/visite-libre-avec-un-depliant-donne-a-laccueil-disponible-en-7-langues/",
    "center": [
      42.86,
      2.57
    ]
  },
  {
    "name": "Château de Quéribus",
    "country": "France",
    "region": "Occitanie",
    "dep": "Aude",
    "commune": "Cucugnan",
    "category": "Château",
    "note": "Citadelle des Corbières",
    "source": "https://www.cucugnan.fr/tarifs_horaires/",
    "center": [
      42.85,
      2.6
    ]
  },
  {
    "name": "Château de Puilaurens",
    "country": "France",
    "region": "Occitanie",
    "dep": "Aude",
    "commune": "Puilaurens",
    "category": "Château",
    "note": "Site fortifié en hauteur",
    "source": "https://www.chateau-puilaurens.com/infos-pratiques/",
    "center": [
      42.81,
      2.31
    ]
  },
  {
    "name": "Châteaux de Lastours",
    "country": "France",
    "region": "Occitanie",
    "dep": "Aude",
    "commune": "Lastours",
    "category": "Château",
    "note": "Quatre châteaux sur un parcours commun",
    "source": "https://www.les4chateauxdelastours.fr/infos-pratiques/tarifs-horaires/",
    "center": [
      43.33,
      2.38
    ]
  },
  {
    "name": "Forteresse de Salses",
    "country": "France",
    "region": "Occitanie",
    "dep": "Pyrénées-Orientales",
    "commune": "Salses-le-Château",
    "category": "Forteresse",
    "note": "Ouvrage militaire",
    "source": "https://www.forteresse-salses.fr/visiter/informations-pratiques",
    "center": [
      42.83,
      2.92
    ]
  },
  {
    "name": "Abbaye de Montmajour",
    "country": "France",
    "region": "Provence-Alpes-Côte d'Azur",
    "dep": "Bouches-du-Rhône",
    "commune": "Arles",
    "category": "Abbaye",
    "note": "Ancien domaine monastique",
    "source": "https://www.abbaye-montmajour.fr/visiter/informations-pratiques",
    "center": [
      43.68,
      4.63
    ]
  },
  {
    "name": "Château de Murol",
    "country": "France",
    "region": "Auvergne-Rhône-Alpes",
    "dep": "Puy-de-Dôme",
    "commune": "Murol",
    "category": "Château",
    "note": "Château aménagé pour la visite",
    "source": "https://www.murolchateau.com/",
    "center": [
      45.57,
      2.94
    ]
  },
  {
    "name": "Château du Hohlandsbourg",
    "country": "France",
    "region": "Grand Est",
    "dep": "Haut-Rhin",
    "commune": "Wintzenheim",
    "category": "Château",
    "note": "Enceinte dominant la plaine d’Alsace",
    "source": "https://www.chateau-hohlandsbourg.com/",
    "center": [
      48.07,
      7.29
    ]
  },
  {
    "name": "Château de Fleckenstein",
    "country": "France",
    "region": "Grand Est",
    "dep": "Bas-Rhin",
    "commune": "Lembach",
    "category": "Château",
    "note": "Forteresse intégrée au rocher",
    "source": "https://www.fleckenstein.fr/pratique/horaires/",
    "center": [
      49.0,
      7.79
    ]
  },
  {
    "name": "Château de Falaise",
    "country": "France",
    "region": "Normandie",
    "dep": "Calvados",
    "commune": "Falaise",
    "category": "Château",
    "note": "Ancien château ducal",
    "source": "https://www.chateau-guillaume-leconquerant.fr/",
    "center": [
      48.89,
      -0.2
    ]
  },
  {
    "name": "Château de Montaigle",
    "country": "Belgique",
    "region": "Wallonie",
    "dep": "Namur",
    "commune": "Onhaye",
    "category": "Château",
    "note": "Ruines de Montaigle",
    "source": "https://chateau-fort-de-montaigle.be/",
    "center": [
      50.24,
      4.84
    ]
  },
  {
    "name": "Abbaye de Villers",
    "country": "Belgique",
    "region": "Wallonie",
    "dep": "Brabant wallon",
    "commune": "Villers-la-Ville",
    "category": "Abbaye",
    "note": "Vestiges monastiques en Wallonie",
    "source": "https://villers.be/fr/visiter",
    "center": [
      50.57,
      4.52
    ]
  },
  {
    "name": "Abbaye d’Aulne",
    "country": "Belgique",
    "region": "Wallonie",
    "dep": "Hainaut",
    "commune": "Thuin",
    "category": "Abbaye",
    "note": "Ancien ensemble monastique",
    "source": "https://abbayedaulne.be/fr",
    "center": [
      50.34,
      4.29
    ]
  },
  {
    "name": "Fort de Douaumont",
    "country": "France",
    "region": "Grand Est",
    "dep": "Meuse",
    "commune": "Douaumont-Vaux",
    "category": "Fort",
    "note": "Lieu de mémoire du champ de bataille de Verdun",
    "source": "https://www.lameuse.fr/je-visite/activites-et-visites/visiter/p/fort-de-douaumont-douaumont-vaux",
    "center": [
      49.21,
      5.47
    ]
  },
  {
    "name": "La Manufacture",
    "country": "France",
    "region": "Hauts-de-France",
    "dep": "Nord",
    "commune": "Roubaix",
    "category": "Textile",
    "note": "Musée installé dans une ancienne usine",
    "source": "https://lamanufacture-roubaix.com/fr/infos-pratiques/",
    "center": [
      50.69,
      3.17
    ]
  },
  {
    "name": "Parc de Wesserling",
    "country": "France",
    "region": "Grand Est",
    "dep": "Haut-Rhin",
    "commune": "Husseren-Wesserling",
    "category": "Textile",
    "note": "Grande Chaufferie de l’ancien site textile",
    "source": "https://www.parc-wesserling.fr/preparez-votre-visite/acces/",
    "center": [
      47.88,
      6.99
    ]
  },
  {
    "name": "Parc minier Tellure",
    "country": "France",
    "region": "Grand Est",
    "dep": "Haut-Rhin",
    "commune": "Sainte-Marie-aux-Mines",
    "category": "Mine",
    "note": "Parcours minier encadré",
    "source": "https://tellure.fr/informations-pratiques/",
    "center": [
      48.25,
      7.18
    ]
  },
  {
    "name": "Corderie royale",
    "country": "France",
    "region": "Nouvelle-Aquitaine",
    "dep": "Charente-Maritime",
    "commune": "Rochefort",
    "category": "Arsenal",
    "note": "Ancien bâtiment de fabrication de cordages",
    "source": "https://www.corderie-royale.com/preparez-votre-visite/foire-aux-questions/",
    "center": [
      45.94,
      -0.97
    ]
  },
  {
    "name": "Musée Les Mineurs Wendel",
    "country": "France",
    "region": "Grand Est",
    "dep": "Moselle",
    "commune": "Petite-Rosselle",
    "category": "Mine",
    "note": "Musée de l’ancien bassin houiller",
    "source": "https://tourismefreyming-merlebach.fr/fiche-sit/f1306002309_musee-les-mineurs-wendel-petite-rosselle/",
    "center": [
      49.21,
      6.86
    ]
  },
  {
    "name": "Centre historique minier",
    "country": "France",
    "region": "Hauts-de-France",
    "dep": "Nord",
    "commune": "Lewarde",
    "category": "Mine",
    "note": "Le musée occupe l’ancienne fosse Delloye.",
    "source": "https://www.chm-lewarde.com/fr/le-centre-historique-minier/le-musee/",
    "center": [
      50.34,
      3.17
    ]
  },
  {
    "name": "9-9bis",
    "country": "France",
    "region": "Hauts-de-France",
    "dep": "Pas-de-Calais",
    "commune": "Oignies",
    "category": "Mine",
    "note": "Ensemble associant fosse, terril et cité-jardin.",
    "source": "https://9-9bis.com/",
    "center": [
      50.46,
      2.99
    ]
  },
  {
    "name": "Site verrier de Meisenthal",
    "country": "France",
    "region": "Grand Est",
    "dep": "Moselle",
    "commune": "Meisenthal",
    "category": "Verrerie",
    "note": "Parcours reliant musée, atelier et halle.",
    "source": "https://ciav-meisenthal.fr/rubrique/tourisme",
    "center": [
      48.97,
      7.35
    ]
  },
  {
    "name": "Saline royale",
    "country": "France",
    "region": "Bourgogne-Franche-Comté",
    "dep": "Doubs",
    "commune": "Arc-et-Senans",
    "category": "Saline",
    "note": "Ancienne manufacture de sel et jardins.",
    "source": "https://www.salineroyale.com/",
    "center": [
      47.03,
      5.77
    ]
  },
  {
    "name": "Grande Saline",
    "country": "France",
    "region": "Bourgogne-Franche-Comté",
    "dep": "Jura",
    "commune": "Salins-les-Bains",
    "category": "Saline",
    "note": "Ancien site de production de sel.",
    "source": "https://www.grande-saline.com/",
    "center": [
      46.95,
      5.88
    ]
  },
  {
    "name": "Forges de Paimpont",
    "country": "France",
    "region": "Bretagne",
    "dep": "Ille-et-Vilaine",
    "commune": "Paimpont",
    "category": "Métallurgie",
    "note": "Ancien site métallurgique de Brocéliande.",
    "source": "https://forgesdepaimpont.fr/Visites-des-Forges-de-Paimpont",
    "center": [
      48.02,
      -2.17
    ]
  },
  {
    "name": "Bois-du-Luc",
    "country": "Belgique",
    "region": "Wallonie",
    "dep": "Hainaut",
    "commune": "La Louvière",
    "category": "Mine",
    "note": "Parcours des ateliers et de la fosse.",
    "source": "https://www.boisdulucmmdd.be/fr/informations-pratiques/tarifs/copy_of_tarifs",
    "center": [
      50.49,
      4.19
    ]
  },
  {
    "name": "Bois du Cazier",
    "country": "Belgique",
    "region": "Wallonie",
    "dep": "Hainaut",
    "commune": "Charleroi",
    "category": "Mine",
    "note": "Ancien charbonnage devenu lieu de mémoire.",
    "source": "https://www.leboisducazier.be/horaires-tarifs/",
    "center": [
      50.41,
      4.44
    ]
  },
  {
    "name": "Zollverein",
    "country": "Allemagne",
    "region": "Rhénanie-du-Nord-Westphalie",
    "dep": "",
    "commune": "Essen",
    "category": "Mine",
    "note": "Ancien complexe de mine et de cokerie.",
    "source": "https://www.zollverein.de/zollverein-unesco-world-heritage-site/guided-tours-zollverein/",
    "center": [
      51.46,
      7.01
    ]
  },
  {
    "name": "Landschaftspark Duisburg-Nord",
    "country": "Allemagne",
    "region": "Rhénanie-du-Nord-Westphalie",
    "dep": "",
    "commune": "Duisbourg",
    "category": "Métallurgie",
    "note": "Parc aménagé autour des hauts-fourneaux.",
    "source": "https://en.landschaftspark.de/en/leisure-activities/fuehrungen/",
    "center": [
      51.43,
      6.77
    ]
  },
  {
    "name": "Couriot",
    "country": "France",
    "region": "Auvergne-Rhône-Alpes",
    "dep": "Loire",
    "commune": "Saint-Étienne",
    "category": "Mine",
    "note": "Musée de l’ancien puits Couriot.",
    "source": "https://musee-mine.saint-etienne.fr/votre-visite/mus%C3%A9e-pratique",
    "center": [
      45.43,
      4.39
    ]
  },
  {
    "name": "Mine témoin",
    "country": "France",
    "region": "Occitanie",
    "dep": "Gard",
    "commune": "Alès",
    "category": "Mine",
    "note": "Parcours de découverte du travail minier.",
    "source": "https://www.mine-temoin.fr/",
    "center": [
      44.12,
      4.08
    ]
  },
  {
    "name": "Friche la Belle de Mai",
    "country": "France",
    "region": "Provence-Alpes-Côte d'Azur",
    "dep": "Bouches-du-Rhône",
    "commune": "Marseille",
    "category": "Manufacture",
    "note": "Ancienne manufacture de tabac devenue lieu culturel.",
    "source": "https://www.lafriche.org/la-friche/le-projet/",
    "center": [
      43.3,
      5.38
    ]
  },
  {
    "name": "Abbaye de Fontenay",
    "country": "France",
    "region": "Bourgogne-Franche-Comté",
    "dep": "Côte-d'Or",
    "commune": "Marmagne",
    "category": "Abbaye",
    "note": "Ensemble cistercien et ancienne forge.",
    "source": "https://www.abbayedefontenay.com/horaires-des-visites",
    "center": [
      47.62,
      4.37
    ]
  },
  {
    "name": "Abbaye de Noirlac",
    "country": "France",
    "region": "Centre-Val de Loire",
    "dep": "Cher",
    "commune": "Bruère-Allichamps",
    "category": "Abbaye",
    "note": "Ancienne abbaye aménagée en centre culturel.",
    "source": "https://www.abbayedenoirlac.fr/fr/horaires-tarifs-et-services",
    "center": [
      46.77,
      2.43
    ]
  },
  {
    "name": "Abbaye de Silvacane",
    "country": "France",
    "region": "Provence-Alpes-Côte d'Azur",
    "dep": "Bouches-du-Rhône",
    "commune": "La Roque-d’Anthéron",
    "category": "Abbaye",
    "note": "Ensemble monastique de la vallée de la Durance.",
    "source": "https://abbaye-silvacane.com/infos-pratiques_fr/horaires-et-tarifs/",
    "center": [
      43.72,
      5.31
    ]
  },
  {
    "name": "Abbaye du Thoronet",
    "country": "France",
    "region": "Provence-Alpes-Côte d'Azur",
    "dep": "Var",
    "commune": "Le Thoronet",
    "category": "Abbaye",
    "note": "Architecture cistercienne du Var.",
    "source": "https://www.le-thoronet.fr/visiter/informations-pratiques",
    "center": [
      43.45,
      6.3
    ]
  },
  {
    "name": "Abbaye de Valmagne",
    "country": "France",
    "region": "Occitanie",
    "dep": "Hérault",
    "commune": "Villeveyrac",
    "category": "Abbaye",
    "note": "Ancienne église abbatiale transformée en chai.",
    "source": "https://www.valmagne.com/preparez-votre-visite/",
    "center": [
      43.5,
      3.61
    ]
  },
  {
    "name": "Abbaye de Saint-Roman",
    "country": "France",
    "region": "Occitanie",
    "dep": "Gard",
    "commune": "Beaucaire",
    "category": "Abbaye",
    "note": "Vestiges d’une abbaye troglodytique.",
    "source": "https://abbaye-saint-roman.com/pratique/",
    "center": [
      43.81,
      4.64
    ]
  },
  {
    "name": "Abbaye de Montivilliers",
    "country": "France",
    "region": "Normandie",
    "dep": "Seine-Maritime",
    "commune": "Montivilliers",
    "category": "Abbaye",
    "note": "Ancien domaine monastique au cœur de la ville.",
    "source": "https://abbaye-montivilliers.fr/informations-pratiques/",
    "center": [
      49.55,
      0.19
    ]
  },
  {
    "name": "Château-Gaillard",
    "country": "France",
    "region": "Normandie",
    "dep": "Eure",
    "commune": "Les Andelys",
    "category": "Château",
    "note": "Vestiges d’une forteresse dominant la Seine.",
    "source": "https://www.lesandelys-tourisme.fr/decouverte/chateau-gaillard/les-visites/",
    "center": [
      49.25,
      1.41
    ]
  },
  {
    "name": "Château de Gisors",
    "country": "France",
    "region": "Normandie",
    "dep": "Eure",
    "commune": "Gisors",
    "category": "Château",
    "note": "Ancienne place forte du Vexin normand.",
    "source": "https://www.ville-gisors.fr/preparer-votre-visite",
    "center": [
      49.28,
      1.78
    ]
  },
  {
    "name": "Château de la Hunaudaye",
    "country": "France",
    "region": "Bretagne",
    "dep": "Côtes-d'Armor",
    "commune": "Plédéliac",
    "category": "Château",
    "note": "Vestiges d’une forteresse entourée de douves.",
    "source": "https://www.la-hunaudaye.com/infos-pratiques/",
    "center": [
      48.45,
      -2.38
    ]
  },
  {
    "name": "Château de Tonquédec",
    "country": "France",
    "region": "Bretagne",
    "dep": "Côtes-d'Armor",
    "commune": "Tonquédec",
    "category": "Château",
    "note": "Ruines d’un château fort du Trégor.",
    "source": "https://tonquedec.com/visite/",
    "center": [
      48.67,
      -3.4
    ]
  },
  {
    "name": "Fort La Latte",
    "country": "France",
    "region": "Bretagne",
    "dep": "Côtes-d'Armor",
    "commune": "Plévenon",
    "category": "Fort",
    "note": "Forteresse côtière également appelée château de la Roche Goyon.",
    "source": "https://www.cotesdarmor.com/fr/fiche/patrimoine-culturel/chateau-de-la-roche-goyon-ou-fort-la-latte-plevenon_TFOPCUBRE0220U00017/",
    "center": [
      48.65,
      -2.33
    ]
  },
  {
    "name": "Château de Fougères",
    "country": "France",
    "region": "Bretagne",
    "dep": "Ille-et-Vilaine",
    "commune": "Fougères",
    "category": "Château",
    "note": "Enceinte médiévale et tours de défense.",
    "source": "https://chateau-fougeres.com/horaires/",
    "center": [
      48.35,
      -1.2
    ]
  },
  {
    "name": "Domaine de Suscinio",
    "country": "France",
    "region": "Bretagne",
    "dep": "Morbihan",
    "commune": "Sarzeau",
    "category": "Château",
    "note": "Ancienne résidence des ducs de Bretagne.",
    "source": "https://www.damgan-larochebernard-tourisme.com/activites/domaine-de-suscinio/",
    "center": [
      47.53,
      -2.77
    ]
  },
  {
    "name": "Forteresse royale de Chinon",
    "country": "France",
    "region": "Centre-Val de Loire",
    "dep": "Indre-et-Loire",
    "commune": "Chinon",
    "category": "Forteresse",
    "note": "Ensemble fortifié au-dessus de la Vienne.",
    "source": "https://forteressechinon.fr/infos-pratiques/periodes-et-horaires-douverture",
    "center": [
      47.17,
      0.24
    ]
  },
  {
    "name": "Donjon de Loches",
    "country": "France",
    "region": "Centre-Val de Loire",
    "dep": "Indre-et-Loire",
    "commune": "Loches",
    "category": "Forteresse",
    "note": "Ancien donjon intégré à la Cité royale.",
    "source": "https://citeroyaleloches.fr/visite-chateau/horaires-tarifs",
    "center": [
      47.13,
      1.0
    ]
  },
  {
    "name": "Château de Châteaudun",
    "country": "France",
    "region": "Centre-Val de Loire",
    "dep": "Eure-et-Loir",
    "commune": "Châteaudun",
    "category": "Château",
    "note": "Château dominant le Loir avec un ancien donjon.",
    "source": "https://www.chateau-chateaudun.fr/visiter/informations-pratiques",
    "center": [
      48.07,
      1.34
    ]
  },
  {
    "name": "Château de Blandy",
    "country": "France",
    "region": "Île-de-France",
    "dep": "Seine-et-Marne",
    "commune": "Blandy",
    "category": "Château",
    "note": "Enceinte fortifiée et tours médiévales en Seine-et-Marne.",
    "source": "https://www.chateau-blandy.fr/fr/horaires-tarifs",
    "center": [
      48.57,
      2.78
    ]
  },
  {
    "name": "Château de Vincennes",
    "country": "France",
    "region": "Île-de-France",
    "dep": "Val-de-Marne",
    "commune": "Vincennes",
    "category": "Château",
    "note": "Ancienne résidence royale et donjon.",
    "source": "https://www.chateau-de-vincennes.fr/visiter/informations-pratiques",
    "center": [
      48.85,
      2.44
    ]
  },
  {
    "name": "Fort de Cormeilles",
    "country": "France",
    "region": "Île-de-France",
    "dep": "Val-d'Oise",
    "commune": "Cormeilles-en-Parisis",
    "category": "Fort",
    "note": "Ancien fort de défense de Paris. Visite accompagnée uniquement.",
    "source": "https://valparisis.fr/tourisme/voir-faire-saerer/patrimoine-et-culture/le-fort-de-cormeilles",
    "center": [
      48.97,
      2.2
    ]
  },
  {
    "name": "Citadelle de Montreuil",
    "country": "France",
    "region": "Hauts-de-France",
    "dep": "Pas-de-Calais",
    "commune": "Montreuil-sur-Mer",
    "category": "Forteresse",
    "note": "Ancien site militaire dans une ville fortifiée.",
    "source": "https://www.musees-montreuilsurmer.fr/2017/04/26/infos-pratiques/",
    "center": [
      50.46,
      1.76
    ]
  },
  {
    "name": "Fort de Condé",
    "country": "France",
    "region": "Hauts-de-France",
    "dep": "Aisne",
    "commune": "Chivres-Val",
    "category": "Fort",
    "note": "Ouvrage militaire du XIXe siècle.",
    "source": "https://www.fortdeconde.com/infos-pratiques/",
    "center": [
      49.4,
      3.44
    ]
  },
  {
    "name": "Fort de la Pompelle",
    "country": "France",
    "region": "Grand Est",
    "dep": "Marne",
    "commune": "Reims",
    "category": "Fort",
    "note": "Fort aménagé en musée de la Première Guerre mondiale.",
    "source": "https://musees-reims.fr/fr/musees/musee-du-fort-de-la-pompelle",
    "center": [
      49.27,
      4.03
    ]
  },
  {
    "name": "Ouvrage de Fermont",
    "country": "France",
    "region": "Grand Est",
    "dep": "Meurthe-et-Moselle",
    "commune": "Montigny-sur-Chiers",
    "category": "Fort",
    "note": "Ouvrage de la ligne Maginot.",
    "source": "https://fort-de-fermont.fr/horaires-et-tarifs/",
    "center": [
      49.48,
      5.67
    ]
  },
  {
    "name": "Citadelle de Bitche",
    "country": "France",
    "region": "Grand Est",
    "dep": "Moselle",
    "commune": "Bitche",
    "category": "Forteresse",
    "note": "Fortifications sur un promontoire rocheux.",
    "source": "https://www.citadelle-bitche.com/FR/Horaires-tarifs-accessibilite/Dates-horaires-ouverture.html",
    "center": [
      49.05,
      7.43
    ]
  },
  {
    "name": "Citadelle de Besançon",
    "country": "France",
    "region": "Bourgogne-Franche-Comté",
    "dep": "Doubs",
    "commune": "Besançon",
    "category": "Forteresse",
    "note": "Ensemble fortifié de Vauban et musées.",
    "source": "https://www.citadelle.com/informations-pratiques/infos-pratiques/periodes-douverture/",
    "center": [
      47.25,
      6.02
    ]
  },
  {
    "name": "Château de Joux",
    "country": "France",
    "region": "Bourgogne-Franche-Comté",
    "dep": "Doubs",
    "commune": "La Cluse-et-Mijoux",
    "category": "Fort",
    "note": "Ancienne forteresse et prison du massif du Jura.",
    "source": "https://chateaudejoux.com/organisez-votre-visite/visitez-joux/",
    "center": [
      46.88,
      6.38
    ]
  },
  {
    "name": "Musée du Textile et de la Mode",
    "country": "France",
    "region": "Pays de la Loire",
    "dep": "Maine-et-Loire",
    "commune": "Cholet",
    "category": "Textile",
    "note": "Ancienne blanchisserie reconvertie en musée.",
    "source": "https://www.ot-cholet.fr/sites-visites/musee-du-textile-et-de-la-mode-cholet.html",
    "center": [
      47.06,
      -0.88
    ]
  },
  {
    "name": "Centre minier de Faymoreau",
    "country": "France",
    "region": "Pays de la Loire",
    "dep": "Vendée",
    "commune": "Faymoreau",
    "category": "Mine",
    "note": "Musée et cité minière du bassin houiller vendéen.",
    "source": "https://billetterie.vendee-maraispoitevin.com/sites-de-visites/culturel/centre-minier-faymoreau",
    "center": [
      46.54,
      -0.63
    ]
  },
  {
    "name": "Musée de la Mine de Noyant",
    "country": "France",
    "region": "Auvergne-Rhône-Alpes",
    "dep": "Allier",
    "commune": "Noyant-d’Allier",
    "category": "Mine",
    "note": "Mémoire du bassin minier de l’Allier.",
    "source": "https://centre-animation-m.wixsite.com/musee-mine-noyant",
    "center": [
      46.48,
      3.12
    ]
  },
  {
    "name": "Mines de Bruoux",
    "country": "France",
    "region": "Provence-Alpes-Côte d'Azur",
    "dep": "Vaucluse",
    "commune": "Gargas",
    "category": "Carrière",
    "note": "Anciennes galeries d’extraction de l’ocre.",
    "source": "https://minesdebruoux.fr/infos-pratiques/",
    "center": [
      43.9,
      5.36
    ]
  },
  {
    "name": "Mine de fer de Neufchef",
    "country": "France",
    "region": "Grand Est",
    "dep": "Moselle",
    "commune": "Neufchef",
    "category": "Mine",
    "note": "Parcours souterrain sur l’extraction du minerai de fer.",
    "source": "https://www.musee-minesdefer-lorraine.com/infos-pratiques/",
    "center": [
      49.32,
      6.02
    ]
  },
  {
    "name": "Mine d’Hussigny-Godbrange",
    "country": "France",
    "region": "Grand Est",
    "dep": "Meurthe-et-Moselle",
    "commune": "Hussigny-Godbrange",
    "category": "Mine",
    "note": "Ancien site d’extraction du fer. Inscription préalable obligatoire.",
    "source": "https://www.mine-hussigny.fr/heures-d-ouverture/",
    "center": [
      49.49,
      5.87
    ]
  },
  {
    "name": "Hautes-Mynes du Thillot",
    "country": "France",
    "region": "Grand Est",
    "dep": "Vosges",
    "commune": "Le Thillot",
    "category": "Mine",
    "note": "Anciennes mines de cuivre des Vosges.",
    "source": "https://www.hautesmynes.com/",
    "center": [
      47.88,
      6.76
    ]
  },
  {
    "name": "Musée de la Mine de Gréasque",
    "country": "France",
    "region": "Provence-Alpes-Côte d'Azur",
    "dep": "Bouches-du-Rhône",
    "commune": "Gréasque",
    "category": "Mine",
    "note": "Patrimoine minier du puits Hély d’Oissel.",
    "source": "https://museeminegreasque.fr/horaires-tarifs/",
    "center": [
      43.43,
      5.54
    ]
  },
  {
    "name": "Blegny-Mine",
    "country": "Belgique",
    "region": "Wallonie",
    "dep": "Liège",
    "commune": "Blegny",
    "category": "Mine",
    "note": "Ancien charbonnage proposant des visites guidées.",
    "source": "https://www.blegnymine.be/fr/le-musee-de-la-mine",
    "center": [
      50.67,
      5.73
    ]
  },
  {
    "name": "Mines de sel de Bex",
    "country": "Suisse",
    "region": "Vaud",
    "dep": "",
    "commune": "Bex",
    "category": "Saline",
    "note": "Site d’extraction du sel avec un parcours de visite.",
    "source": "https://www.alpesvaudoises.ch/fr/P394/bex/mines-de-sel-de-bex",
    "center": [
      46.25,
      7.01
    ]
  }
];
export const publicVisits = () => selectVisits(visits);
