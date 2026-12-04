"""
Génère les deux graphiques de la solution, à partir des mêmes CSV.

Sert à illustrer la correction. Les images produites vont dans solution_figures/.
A besoin de matplotlib (pip install matplotlib).

Usage, depuis le dossier du challenge :
    python outils/figures.py
"""

import os
import numpy as np
import pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

ICI = os.path.dirname(__file__)
RACINE = os.path.join(ICI, "..")
SORTIE = os.path.join(RACINE, "solution_figures")
os.makedirs(SORTIE, exist_ok=True)

posts = pd.read_csv(os.path.join(RACINE, "donnees", "posts.csv"),
                    parse_dates=["timestamp"])
comptes = pd.read_csv(os.path.join(RACINE, "donnees", "comptes.csv"))
bots = set(pd.read_csv(os.path.join(ICI, "verite_bots.csv")).account_id)
humains_actifs = {101, 102, 103}

# Graphique 1 : activité par heure de la journée
posts["heure"] = posts["timestamp"].dt.hour
fig, ax = plt.subplots(figsize=(7, 4))
for libelle, ids, couleur in [("bots", bots, "#ef4444"),
                              ("humains actifs", humains_actifs, "#38bdf8")]:
    h = posts[posts.account_id.isin(ids)].heure.value_counts(normalize=True).sort_index()
    ax.plot(h.index, h.values, marker="o", label=libelle, color=couleur)
ax.set_xlabel("heure de publication")
ax.set_ylabel("part des posts")
ax.set_title("Activite par heure : les bots publient aussi la nuit (1h-6h)")
ax.legend()
ax.grid(alpha=0.3)
fig.tight_layout()
fig.savefig(os.path.join(SORTIE, "activite_par_heure.png"), dpi=110)

# Graphique 2 : régularité en fonction du volume
lignes = []
for aid in comptes.account_id:
    s = posts[posts.account_id == aid].sort_values("timestamp")
    d = s.timestamp.diff().dt.total_seconds().dropna() / 60
    cv = d.std() / d.mean() if len(d) > 2 and d.mean() else np.nan
    lignes.append((len(s), cv, aid in bots))
df = pd.DataFrame(lignes, columns=["n", "cv", "bot"]).dropna()
fig, ax = plt.subplots(figsize=(7, 4))
ax.scatter(df[~df.bot].n, df[~df.bot].cv, c="#38bdf8", label="humains", s=30)
ax.scatter(df[df.bot].n, df[df.bot].cv, c="#ef4444", label="bots", s=30)
ax.set_xlabel("nombre de posts (volume)")
ax.set_ylabel("regularite : coefficient de variation des intervalles")
ax.set_title("Un gros volume n'est pas suspect ; une regularite extreme (cv bas) oui")
ax.legend()
ax.grid(alpha=0.3)
fig.tight_layout()
fig.savefig(os.path.join(SORTIE, "regularite_vs_volume.png"), dpi=110)

print("Graphiques generes dans", os.path.abspath(SORTIE))
