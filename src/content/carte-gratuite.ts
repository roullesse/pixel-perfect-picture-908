/**
 * Spots publics de la carte gratuite : uniquement des lieux ouverts au public ou dont le
 * propriétaire accepte les visites. Commune seulement — jamais de coordonnées précises.
 * Liste vide tant que le propriétaire du site n'a pas fourni de lieux vérifiés.
 */
export type FreeSpot = { name: string; commune: string; status: "Ouvert au public" | "Visite sur autorisation"; image: string; imageAlt: string; imageCredit: string; note?: string };

export const FREE_SPOTS: FreeSpot[] = [];
