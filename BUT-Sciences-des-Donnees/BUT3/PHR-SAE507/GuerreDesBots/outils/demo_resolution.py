"""
Script de demonstration du challenge La Guerre des Bots.

Il reproduit la demarche attendue des camarades : calcul des indicateurs,
detection des bots, identification du meneur, et decodage du code.

Usage, depuis le dossier du challenge :
    python outils/demo_resolution.py

"""

import base64
import numpy as np
import pandas as pd

posts = pd.read_csv("donnees/posts.csv", parse_dates=["timestamp"])
comptes = pd.read_csv("donnees/comptes.csv")

print("1. Panorama")
print(f"   {len(comptes)} comptes, {len(posts)} publications")
print(f"   periode : du {posts.timestamp.min().date()} au {posts.timestamp.max().date()}")
top = posts.account_id.value_counts().head(5)
print(f"   comptes les plus actifs : {list(top.index)}")

print("\n2. Le volume ne suffit pas")
print("   Les comptes 101 a 103 publient beaucoup, mais ce sont des humains.")

# indicateurs par compte
g = posts.sort_values("timestamp").groupby("account_id")
feat = pd.DataFrame({"n": g.size()})
h = posts["timestamp"].dt.hour
feat["part_nuit"] = posts.assign(h=h).groupby("account_id").apply(
    lambda s: ((s.h >= 1) & (s.h < 6)).mean(), include_groups=False)

def cv(s):
    d = s["timestamp"].diff().dt.total_seconds().dropna()
    return d.std() / d.mean() if len(d) > 2 and d.mean() else np.nan
feat["cv"] = g.apply(cv, include_groups=False)
comptes["ratio"] = comptes["following"] / comptes["followers"].clip(lower=1)
feat = feat.join(comptes.set_index("account_id")["ratio"])

print("\n3. Detection par croisement de signaux")
print("   Regle : activite nocturne > 0,1 ET regularite (cv) < 0,4")
bots = sorted(feat[(feat.part_nuit > 0.1) & (feat.cv < 0.4)].index.tolist())
print(f"   Comptes detectes comme bots : {bots}")

print("\n4. Identification du meneur (premier a publier dans les rafales)")
p = posts.sort_values("timestamp").copy()
bp = p[p.account_id.isin(bots)].copy()
bp["grp"] = (bp.timestamp.diff().dt.total_seconds() > 120).cumsum()
premiers = [grp.sort_values("timestamp").account_id.iloc[0]
            for _, grp in bp.groupby("grp") if len(grp) >= 10]
meneur = pd.Series(premiers).mode().iloc[0]
print(f"   {len(premiers)} rafales detectees, meneur le plus frequent : compte {meneur}")

print("\n5. Decodage du code dans la bio du meneur")
bio = comptes.loc[comptes.account_id == meneur, "bio"].iloc[0]
code = base64.b64decode(bio.split("ref=")[1]).decode()
print(f"   Code trouve : {code}")

print("\n6. Verification du piege")
bio101 = comptes.loc[comptes.account_id == 101, "bio"].iloc[0]
leurre = base64.b64decode(bio101.split("ref=")[1]).decode()
print(f"   Le compte 101 (humain tres actif) contient un leurre : {leurre}")
