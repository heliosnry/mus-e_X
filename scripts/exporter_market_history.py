"""
Exporte src/data/market_history.json : 8 vraies courbes boursières MENSUELLES (2006-2026) récupérées
une seule fois avec yfinance, puis anonymisées sous des noms d'indices du musée.

Le site n'appelle jamais Yahoo Finance : il lit ce fichier statique (aucun risque réseau pendant la soutenance).

Utilisation (une seule fois, avec une connexion internet) :
    pip install yfinance
    python scripts/exporter_market_history.py
"""
import json
from datetime import date
from pathlib import Path

import yfinance as yf

DEBUT = "2006-01-01"
FIN = "2026-12-01"
SEUIL_KRACH = -0.18  # un mois à -18 % ou pire est considéré comme un krach

# Nom anonyme affiché pendant la partie -> identité réelle révélée par Chronos à la fin.
INDICES = [
    {
        "id": "calcul",
        "nom": "Fonds Calcul & Semi-conducteurs",
        "ticker": "NVDA",
        "vrai_nom": "NVIDIA",
        "carte": "inv_05",
        "revelation": "Derrière la courbe : NVIDIA. Ses cartes graphiques, conçues pour le jeu vidéo, se sont révélées idéales "
        "pour entraîner les réseaux de neurones, et la vague de l'IA générative a fait exploser la demande à partir de 2023.",
    },
    {
        "id": "arn",
        "nom": "Indice Biotechnologie ARN",
        "ticker": "MRNA",
        "vrai_nom": "Moderna",
        "carte": "inv_09",
        "revelation": "Derrière la courbe : Moderna, entrée en bourse fin 2018. Son vaccin à ARN messager contre la Covid-19, "
        "autorisé fin 2020, a fait bondir l'action avant un long reflux quand la demande de vaccins a chuté.",
    },
    {
        "id": "solaire",
        "nom": "Fonds Énergie Solaire",
        "ticker": "FSLR",
        "vrai_nom": "First Solar",
        "carte": "inv_17",
        "revelation": "Derrière la courbe : First Solar, fabricant de panneaux solaires à couches minces. L'action a connu une "
        "bulle spectaculaire en 2007-2008 avant de s'effondrer avec la crise financière et la concurrence des panneaux chinois.",
    },
    {
        "id": "tactile",
        "nom": "Fonds Écrans Tactiles",
        "ticker": "AAPL",
        "vrai_nom": "Apple",
        "carte": "inv_02",
        "revelation": "Derrière la courbe : Apple. L'iPhone, lancé en 2007, a transformé un fabricant d'ordinateurs en géant "
        "du smartphone, au point d'en faire l'une des plus grosses capitalisations boursières du monde.",
    },
    {
        "id": "batteries",
        "nom": "Fonds Batteries & Mobilité électrique",
        "ticker": "TSLA",
        "vrai_nom": "Tesla",
        "carte": "inv_11",
        "revelation": "Derrière la courbe : Tesla, entrée en bourse en 2010. Ses voitures électriques ont convaincu les "
        "investisseurs jusqu'à une envolée vertigineuse en 2020-2021, suivie d'une chute brutale en 2022.",
    },
    {
        "id": "registres",
        "nom": "Indice Registres Distribués",
        "ticker": "BTC-USD",
        "vrai_nom": "Bitcoin (en dollars)",
        "carte": "inv_03",
        "revelation": "Derrière la courbe : le bitcoin lui-même, coté en dollars (données disponibles à partir de 2014). Sa "
        "blockchain a lancé toute la filière des cryptomonnaies, célèbre pour ses envolées et ses krachs répétés, comme en 2018 et 2022.",
    },
    {
        "id": "numerique",
        "nom": "Indice Grand Numérique",
        "ticker": "^IXIC",
        "vrai_nom": "Nasdaq Composite",
        "carte": "inv_10",
        "revelation": "Derrière la courbe : le Nasdaq Composite, l'indice des valeurs technologiques américaines. Il a traversé "
        "la crise de 2008, le krach éclair de la Covid en 2020 et la chute de 2022, porté à chaque fois par une nouvelle vague du numérique.",
    },
    {
        "id": "genome",
        "nom": "Fonds Séquençage Génomique",
        "ticker": "ILMN",
        "vrai_nom": "Illumina",
        "carte": "inv_04",
        "revelation": "Derrière la courbe : Illumina, leader du séquençage de l'ADN. La chute spectaculaire du coût de lecture "
        "d'un génome a porté l'action pendant les années 2010, avant un net repli à partir de 2021.",
    },
]


def telecharger(ticker):
    """Cours de clôture mensuels ajustés (dividendes, divisions d'actions)."""
    donnees = yf.download(ticker, start=DEBUT, end=FIN, interval="1mo", auto_adjust=True, progress=False)
    cloture = donnees["Close"]
    if hasattr(cloture, "columns"):  # selon la version de yfinance, une colonne par ticker
        cloture = cloture.iloc[:, 0]
    return cloture.dropna()


def main():
    sortie = {
        "meta": {
            "version": 2,
            "titre": "Bourse de l'Innovation",
            "source": "Yahoo Finance via yfinance (cours mensuels ajustés), exporté une seule fois",
            "exporte_le": date.today().isoformat(),
            "base": "100 = premier mois disponible",
            "seuil_krach": SEUIL_KRACH,
            "avertissement": "Vraies données de marché, anonymisées pendant la partie. Les performances passées ne préjugent pas des performances futures.",
        },
        "indices": [],
    }

    for indice in INDICES:
        cours = telecharger(indice["ticker"])
        if cours.empty:
            raise SystemExit(f"Aucune donnée pour {indice['ticker']} : vérifier le ticker ou la connexion.")
        base = float(cours.iloc[0])
        points = [[d.strftime("%Y-%m"), round(float(v) / base * 100, 2)] for d, v in cours.items()]

        # Krachs : mois où l'indice perd au moins 18 % par rapport au mois précédent.
        krachs = []
        for (_, avant), (mois, apres) in zip(points, points[1:]):
            variation = apres / avant - 1
            if variation <= SEUIL_KRACH:
                krachs.append({"date": mois, "chute": round(variation, 3)})

        sortie["indices"].append({**indice, "debut": points[0][0], "fin": points[-1][0], "points": points, "krachs": krachs})
        print(f"{indice['ticker']:8} {points[0][0]} -> {points[-1][0]}  {len(points):3} mois  {len(krachs)} krach(s)")

    cible = Path(__file__).resolve().parent.parent / "src" / "data" / "market_history.json"
    cible.write_text(json.dumps(sortie, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"\nÉcrit : {cible}")


if __name__ == "__main__":
    main()
