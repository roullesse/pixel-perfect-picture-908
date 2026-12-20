import { selectVisits, type FreeSpot } from "./carte-gratuite";

// Public visitor information only, checked against the operators on 2026-12-21.
const visits: FreeSpot[] = [
  {
    "name": "Château de Coucy",
    "country": "France",
    "region": "Hauts-de-France",
    "dep": "Aisne",
    "commune": "Coucy-le-Château-Auffrique",
    "category": "Forteresse",
    "note": "Domaine fortifié de Coucy",
    "source": "https://www.chateau-coucy.fr/visiter/informations-pratiques"
  },
  {
    "name": "Château de Pierrefonds",
    "country": "France",
    "region": "Hauts-de-France",
    "dep": "Oise",
    "commune": "Pierrefonds",
    "category": "Château",
    "note": "Monument restauré",
    "source": "https://www.chateau-pierrefonds.fr/visiter/informations-pratiques"
  },
  {
    "name": "Abbaye de Hambye",
    "country": "France",
    "region": "Normandie",
    "dep": "Manche",
    "commune": "Hambye",
    "category": "Abbaye",
    "note": "Ensemble monastique et vestiges",
    "source": "https://abbaye-hambye.manche.fr/infos-pratiques/preparer-ma-visite/"
  },
  {
    "name": "Abbaye de Beauport",
    "country": "France",
    "region": "Bretagne",
    "dep": "Côtes-d’Armor",
    "commune": "Paimpol",
    "category": "Abbaye",
    "note": "Vestiges monastiques du littoral",
    "source": "https://abbayebeauport.com/fr/"
  },
  {
    "name": "Abbaye de Bon-Repos",
    "country": "France",
    "region": "Bretagne",
    "dep": "Côtes-d’Armor",
    "commune": "Bon Repos sur Blavet",
    "category": "Abbaye",
    "note": "Ancien monastère et expositions",
    "source": "https://www.bon-repos.com/horaires-et-tarifs/"
  },
  {
    "name": "Château de Tiffauges",
    "country": "France",
    "region": "Pays de la Loire",
    "dep": "Vendée",
    "commune": "Tiffauges",
    "category": "Château",
    "note": "Ancienne place forte",
    "source": "https://nossites.vendee.fr/chateau-de-tiffauges/informations-pratiques/acces"
  },
  {
    "name": "Château de Clisson",
    "country": "France",
    "region": "Pays de la Loire",
    "dep": "Loire-Atlantique",
    "commune": "Clisson",
    "category": "Château",
    "note": "Enceinte médiévale",
    "source": "https://www.chateau-clisson.fr/44/preparez-votre-visite/horaires-et-acces/cli_5603"
  },
  {
    "name": "Abbaye de Maillezais",
    "country": "France",
    "region": "Pays de la Loire",
    "dep": "Vendée",
    "commune": "Maillezais",
    "category": "Abbaye",
    "note": "Ruines dans le Marais poitevin",
    "source": "https://www.vendee-maraispoitevin.com/vos-aventures/les-passeurs-dhistoires/visite-abbaye-maillezais/"
  },
  {
    "name": "Château de Commarque",
    "country": "France",
    "region": "Nouvelle-Aquitaine",
    "dep": "Dordogne",
    "commune": "Les Eyzies",
    "category": "Château",
    "note": "Site fortifié du Périgord",
    "source": "https://commarque.com/informations-pratiques-chateau-commarque-dordogne/"
  },
  {
    "name": "Abbaye de La Sauve-Majeure",
    "country": "France",
    "region": "Nouvelle-Aquitaine",
    "dep": "Gironde",
    "commune": "La Sauve",
    "category": "Abbaye",
    "note": "Vestiges de l’abbaye bénédictine",
    "source": "https://www.abbaye-la-sauve-majeure.fr/visiter/informations-pratiques"
  },
  {
    "name": "Château de Peyrepertuse",
    "country": "France",
    "region": "Occitanie",
    "dep": "Aude",
    "commune": "Duilhac-sous-Peyrepertuse",
    "category": "Château",
    "note": "Forteresse sur une crête",
    "source": "https://www.peyrepertuse.com/produit/visite-libre-avec-un-depliant-donne-a-laccueil-disponible-en-7-langues/"
  },
  {
    "name": "Château de Quéribus",
    "country": "France",
    "region": "Occitanie",
    "dep": "Aude",
    "commune": "Cucugnan",
    "category": "Château",
    "note": "Citadelle des Corbières",
    "source": "https://www.cucugnan.fr/tarifs_horaires/"
  },
  {
    "name": "Château de Puilaurens",
    "country": "France",
    "region": "Occitanie",
    "dep": "Aude",
    "commune": "Puilaurens",
    "category": "Château",
    "note": "Site fortifié en hauteur",
    "source": "https://www.chateau-puilaurens.com/infos-pratiques/"
  },
  {
    "name": "Châteaux de Lastours",
    "country": "France",
    "region": "Occitanie",
    "dep": "Aude",
    "commune": "Lastours",
    "category": "Château",
    "note": "Quatre châteaux sur un parcours commun",
    "source": "https://www.les4chateauxdelastours.fr/infos-pratiques/tarifs-horaires/"
  },
  {
    "name": "Forteresse de Salses",
    "country": "France",
    "region": "Occitanie",
    "dep": "Pyrénées-Orientales",
    "commune": "Salses-le-Château",
    "category": "Forteresse",
    "note": "Ouvrage militaire",
    "source": "https://www.forteresse-salses.fr/visiter/informations-pratiques"
  },
  {
    "name": "Abbaye de Montmajour",
    "country": "France",
    "region": "Provence-Alpes-Côte d’Azur",
    "dep": "Bouches-du-Rhône",
    "commune": "Arles",
    "category": "Abbaye",
    "note": "Ancien domaine monastique",
    "source": "https://www.abbaye-montmajour.fr/visiter/informations-pratiques"
  },
  {
    "name": "Château de Murol",
    "country": "France",
    "region": "Auvergne-Rhône-Alpes",
    "dep": "Puy-de-Dôme",
    "commune": "Murol",
    "category": "Château",
    "note": "Château aménagé pour la visite",
    "source": "https://www.murolchateau.com/"
  },
  {
    "name": "Château du Hohlandsbourg",
    "country": "France",
    "region": "Grand Est",
    "dep": "Haut-Rhin",
    "commune": "Wintzenheim",
    "category": "Château",
    "note": "Enceinte dominant la plaine d’Alsace",
    "source": "https://www.chateau-hohlandsbourg.com/"
  },
  {
    "name": "Château de Fleckenstein",
    "country": "France",
    "region": "Grand Est",
    "dep": "Bas-Rhin",
    "commune": "Lembach",
    "category": "Château",
    "note": "Forteresse intégrée au rocher",
    "source": "https://www.fleckenstein.fr/pratique/horaires/"
  },
  {
    "name": "Château de Falaise",
    "country": "France",
    "region": "Normandie",
    "dep": "Calvados",
    "commune": "Falaise",
    "category": "Château",
    "note": "Ancien château ducal",
    "source": "https://www.chateau-guillaume-leconquerant.fr/"
  },
  {
    "name": "Château de Montaigle",
    "country": "Belgique",
    "region": "Wallonie",
    "dep": "Namur",
    "commune": "Onhaye",
    "category": "Château",
    "note": "Ruines de Montaigle",
    "source": "https://chateau-fort-de-montaigle.be/"
  },
  {
    "name": "Abbaye de Villers",
    "country": "Belgique",
    "region": "Wallonie",
    "dep": "Brabant wallon",
    "commune": "Villers-la-Ville",
    "category": "Abbaye",
    "note": "Vestiges monastiques en Wallonie",
    "source": "https://villers.be/fr/visiter"
  },
  {
    "name": "Abbaye d’Aulne",
    "country": "Belgique",
    "region": "Wallonie",
    "dep": "Hainaut",
    "commune": "Thuin",
    "category": "Abbaye",
    "note": "Ancien ensemble monastique",
    "source": "https://abbayedaulne.be/fr"
  },
  {
    "name": "Fort de Douaumont",
    "country": "France",
    "region": "Grand Est",
    "dep": "Meuse",
    "commune": "Douaumont-Vaux",
    "category": "Fort",
    "note": "Lieu de mémoire du champ de bataille de Verdun",
    "source": "https://www.lameuse.fr/je-visite/activites-et-visites/visiter/p/fort-de-douaumont-douaumont-vaux"
  },
  {
    "name": "La Manufacture",
    "country": "France",
    "region": "Hauts-de-France",
    "dep": "Nord",
    "commune": "Roubaix",
    "category": "Textile",
    "note": "Musée installé dans une ancienne usine",
    "source": "https://lamanufacture-roubaix.com/fr/infos-pratiques/"
  },
  {
    "name": "Parc de Wesserling",
    "country": "France",
    "region": "Grand Est",
    "dep": "Haut-Rhin",
    "commune": "Husseren-Wesserling",
    "category": "Textile",
    "note": "Grande Chaufferie de l’ancien site textile",
    "source": "https://www.parc-wesserling.fr/preparez-votre-visite/acces/"
  },
  {
    "name": "Parc minier Tellure",
    "country": "France",
    "region": "Grand Est",
    "dep": "Haut-Rhin",
    "commune": "Sainte-Marie-aux-Mines",
    "category": "Mine",
    "note": "Parcours minier encadré",
    "source": "https://tellure.fr/informations-pratiques/"
  },
  {
    "name": "Corderie royale",
    "country": "France",
    "region": "Nouvelle-Aquitaine",
    "dep": "Charente-Maritime",
    "commune": "Rochefort",
    "category": "Arsenal",
    "note": "Ancien bâtiment de fabrication de cordages",
    "source": "https://www.corderie-royale.com/preparez-votre-visite/foire-aux-questions/"
  },
  {
    "name": "Musée Les Mineurs Wendel",
    "country": "France",
    "region": "Grand Est",
    "dep": "Moselle",
    "commune": "Petite-Rosselle",
    "category": "Mine",
    "note": "Musée de l’ancien bassin houiller",
    "source": "https://tourismefreyming-merlebach.fr/fiche-sit/f1306002309_musee-les-mineurs-wendel-petite-rosselle/"
  },
  {
    "name": "Centre historique minier",
    "country": "France",
    "region": "Hauts-de-France",
    "dep": "Nord",
    "commune": "Lewarde",
    "category": "Mine",
    "note": "Le musée occupe l’ancienne fosse Delloye.",
    "source": "https://www.chm-lewarde.com/fr/le-centre-historique-minier/le-musee/"
  },
  {
    "name": "9-9bis",
    "country": "France",
    "region": "Hauts-de-France",
    "dep": "Pas-de-Calais",
    "commune": "Oignies",
    "category": "Mine",
    "note": "Ensemble associant fosse, terril et cité-jardin.",
    "source": "https://9-9bis.com/"
  },
  {
    "name": "Site verrier de Meisenthal",
    "country": "France",
    "region": "Grand Est",
    "dep": "Moselle",
    "commune": "Meisenthal",
    "category": "Verrerie",
    "note": "Parcours reliant musée, atelier et halle.",
    "source": "https://ciav-meisenthal.fr/rubrique/tourisme"
  },
  {
    "name": "Saline royale",
    "country": "France",
    "region": "Bourgogne-Franche-Comté",
    "dep": "Doubs",
    "commune": "Arc-et-Senans",
    "category": "Saline",
    "note": "Ancienne manufacture de sel et jardins.",
    "source": "https://www.salineroyale.com/"
  },
  {
    "name": "Grande Saline",
    "country": "France",
    "region": "Bourgogne-Franche-Comté",
    "dep": "Jura",
    "commune": "Salins-les-Bains",
    "category": "Saline",
    "note": "Ancien site de production de sel.",
    "source": "https://www.grande-saline.com/"
  },
  {
    "name": "Forges de Paimpont",
    "country": "France",
    "region": "Bretagne",
    "dep": "Ille-et-Vilaine",
    "commune": "Paimpont",
    "category": "Métallurgie",
    "note": "Ancien site métallurgique de Brocéliande.",
    "source": "https://forgesdepaimpont.fr/Visites-des-Forges-de-Paimpont"
  },
  {
    "name": "Bois-du-Luc",
    "country": "Belgique",
    "region": "Wallonie",
    "dep": "Hainaut",
    "commune": "La Louvière",
    "category": "Mine",
    "note": "Parcours des ateliers et de la fosse.",
    "source": "https://www.boisdulucmmdd.be/fr/informations-pratiques/tarifs/copy_of_tarifs"
  },
  {
    "name": "Bois du Cazier",
    "country": "Belgique",
    "region": "Wallonie",
    "dep": "Hainaut",
    "commune": "Charleroi",
    "category": "Mine",
    "note": "Ancien charbonnage devenu lieu de mémoire.",
    "source": "https://www.leboisducazier.be/horaires-tarifs/"
  },
  {
    "name": "Zollverein",
    "country": "Allemagne",
    "region": "Rhénanie-du-Nord-Westphalie",
    "dep": "",
    "commune": "Essen",
    "category": "Mine",
    "note": "Ancien complexe de mine et de cokerie.",
    "source": "https://www.zollverein.de/zollverein-unesco-world-heritage-site/guided-tours-zollverein/"
  },
  {
    "name": "Landschaftspark Duisburg-Nord",
    "country": "Allemagne",
    "region": "Rhénanie-du-Nord-Westphalie",
    "dep": "",
    "commune": "Duisbourg",
    "category": "Métallurgie",
    "note": "Parc aménagé autour des hauts-fourneaux.",
    "source": "https://en.landschaftspark.de/en/leisure-activities/fuehrungen/"
  },
  {
    "name": "Couriot",
    "country": "France",
    "region": "Auvergne-Rhône-Alpes",
    "dep": "Loire",
    "commune": "Saint-Étienne",
    "category": "Mine",
    "note": "Musée de l’ancien puits Couriot.",
    "source": "https://musee-mine.saint-etienne.fr/votre-visite/mus%C3%A9e-pratique"
  },
  {
    "name": "Mine témoin",
    "country": "France",
    "region": "Occitanie",
    "dep": "Gard",
    "commune": "Alès",
    "category": "Mine",
    "note": "Parcours de découverte du travail minier.",
    "source": "https://www.mine-temoin.fr/"
  },
  {
    "name": "Friche la Belle de Mai",
    "country": "France",
    "region": "Provence-Alpes-Côte d’Azur",
    "dep": "Bouches-du-Rhône",
    "commune": "Marseille",
    "category": "Manufacture",
    "note": "Ancienne manufacture de tabac devenue lieu culturel.",
    "source": "https://www.lafriche.org/la-friche/le-projet/"
  }
];
export const publicVisits = () => selectVisits(visits);
