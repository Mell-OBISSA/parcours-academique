"""
Collecte automatisee de donnees de la Ligue 1 (saison 2024-2025).

Recupere depuis le web, sans fichier prêt a l'emploi :
- le classement de la saison (Wikipedia) ;
- le classement des buteurs (Wikipedia) ;
- le classement des passeurs (Wikipedia) ;
- les budgets des clubs (Sportune).

Chaque table est enregistree en CSV.

Version remise au propre : le code d'origine repetait le telechargement
et la recherche de table pour chaque cas. Tout est factorise ici en deux
fonctions, chargees une seule fois par page.
"""

import pandas as pd
import requests

HEADERS = {"User-Agent": "Mozilla/5.0"}
URL_WIKI = "https://fr.wikipedia.org/wiki/Championnat_de_France_de_football_2024-2025"
URL_BUDGETS = "https://sportune.20minutes.fr/budgets-ligue-1-saison-2023-2024"


def charger_tables(url):
    """Telecharge une page et renvoie toutes ses tables sous forme de DataFrame."""
    reponse = requests.get(url, headers=HEADERS, timeout=20)
    reponse.raise_for_status()
    return pd.read_html(reponse.text)


def trouver_table(tables, colonnes_attendues):
    """Renvoie la premiere table dont les colonnes contiennent tous les mots attendus."""
    for table in tables:
        colonnes = [str(c).strip().lower() for c in table.columns]
        if all(any(mot in c for c in colonnes) for mot in colonnes_attendues):
            return table
    return None


def main():
    tables_wiki = charger_tables(URL_WIKI)

    extractions = {
        "classement_ligue1_2024_2025.csv": ["rang", "pts", "diff"],
        "buteurs_ligue1_2024_2025.csv": ["buteur", "club", "buts"],
        "passeurs_ligue1_2024_2025.csv": ["passeur", "club", "passes"],
    }
    for fichier, colonnes in extractions.items():
        table = trouver_table(tables_wiki, colonnes)
        if table is None:
            print(f"Table introuvable pour {fichier}")
            continue
        table.to_csv(fichier, index=False, encoding="utf-8-sig")
        print(f"Enregistre : {fichier} ({len(table)} lignes)")

    budgets = trouver_table(charger_tables(URL_BUDGETS), ["club", "budget"])
    if budgets is not None:
        budgets.to_csv("budgets_ligue1.csv", index=False, encoding="utf-8-sig")
        print(f"Enregistre : budgets_ligue1.csv ({len(budgets)} lignes)")


if __name__ == "__main__":
    main()
