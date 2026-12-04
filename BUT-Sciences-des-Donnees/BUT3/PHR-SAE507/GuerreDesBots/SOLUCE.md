# Solution du challenge : La Guerre des Bots

Ce fichier décrit la démarche de résolution et donne la réponse. Il ne doit pas être transmis aux camarades qui résolvent le challenge.

## La réponse en bref

Les bots sont les comptes d'identifiant 1 à 12. Le meneur, qui coordonne la campagne, est le compte 1 (handle `camille_officiel_bot`). Les comptes 101, 102 et 103 sont des humains très actifs, ce ne sont pas des bots. Ils constituent le piège.

Code à trouver : `PHR{coordination_temporelle_demasque_les_bots}`. Il est encodé en base64 dans la bio du compte 1.

Code trompeur à ne pas rendre : `PHR{trop_actif_nest_pas_un_bot}`. Il est dans la bio du compte 101, qui est un humain.

## 1. Le piège du volume

Si on classe les comptes par nombre de publications, les bots et les humains très actifs se retrouvent mélangés en haut du classement. Les humains 101 à 103 publient autant que certains bots. Trancher sur le seul volume conduirait donc à accuser des humains à tort. Il faut regarder le comportement.

## 2. Les indicateurs qui séparent les deux groupes

```python
import pandas as pd, numpy as np
posts = pd.read_csv("donnees/posts.csv", parse_dates=["timestamp"])
comptes = pd.read_csv("donnees/comptes.csv")

g = posts.sort_values("timestamp").groupby("account_id")
feat = pd.DataFrame({"n": g.size()})

h = posts["timestamp"].dt.hour
feat["part_nuit"] = posts.assign(h=h).groupby("account_id").apply(
    lambda s: ((s.h >= 1) & (s.h < 6)).mean())

def cv(s):
    d = s["timestamp"].diff().dt.total_seconds().dropna()
    return d.std() / d.mean() if len(d) > 2 and d.mean() else np.nan
feat["cv_intervalle"] = g.apply(cv)

feat["taux_dup"] = 1 - g["texte"].nunique() / feat["n"]

comptes["ratio"] = comptes["following"] / comptes["followers"].clip(lower=1)
feat = feat.join(comptes.set_index("account_id")[["ratio", "date_creation"]])
```

Valeurs typiques obtenues :

| Indicateur | Bots (1 à 12) | Humains actifs (101 à 103) | Humains normaux |
|---|---|---|---|
| Volume de posts | 240 à 370 | 150 à 240 | 3 à 25 |
| Part de posts la nuit (1 h à 6 h) | environ 0,21 | environ 0,00 | environ 0,00 |
| Régularité (coefficient de variation) | environ 0,16 | environ 1,46 | élevé |
| Taux de textes dupliqués | environ 0,65 | environ 0,48 | faible |
| Rapport abonnements sur abonnés | environ 53 | environ 0,4 | faible |
| Date de création | en rafale mi-avril 2026 | ancienne, étalée | étalée |

Trois indicateurs indépendants pointent le même groupe, les comptes 1 à 12 : l'activité nocturne, la régularité quasi mécanique des intervalles, et le rapport abonnements sur abonnés très élevé. La création en rafale confirme. Les humains actifs échouent à tous ces tests, sauf celui du volume.

## 3. La coordination et le meneur

En triant tous les posts par date et heure, on repère douze rafales où une dizaine de comptes publient en moins d'une minute, avec le même hashtag et des textes très proches. À chaque rafale, le même compte publie en premier dans la grande majorité des cas, le compte 1. C'est le meneur de la campagne.

```python
p = posts.sort_values("timestamp").copy()
bots = set(range(1, 13))
bp = p[p.account_id.isin(bots)].copy()
bp["grp"] = (bp.timestamp.diff().dt.total_seconds() > 120).cumsum()
for _, groupe in bp.groupby("grp"):
    if len(groupe) >= 10:
        print(groupe.sort_values("timestamp").account_id.iloc[0])
```

## 4. Le verdict

Bots : comptes 1 à 12. La preuve est la convergence de plusieurs signaux, pas un seul.

Pas des bots : 101, 102 et 103, malgré leur fort volume. Ils dorment la nuit, publient de façon irrégulière, ont un vrai réseau avec un rapport abonnements sur abonnés d'environ 0,4, et un vocabulaire varié. C'est le coeur du piège du challenge.

## 5. Récupérer le code

Une fois le meneur identifié, on lit sa bio et on décode la partie `ref=` en base64.

```python
import base64
bio = comptes.loc[comptes.account_id == 1, "bio"].iloc[0]
print(base64.b64decode(bio.split("ref=")[1]).decode())
# PHR{coordination_temporelle_demasque_les_bots}
```

Le compte 101 contient aussi un `ref=` qui décode en `PHR{trop_actif_nest_pas_un_bot}`. C'est le piège, car 101 est un humain. D'autres comptes ont un `ref=` qui ne donne qu'un texte anodin. Chercher le premier base64 venu ne suffit donc pas, il faut avoir identifié le bon compte.

## 6. Le renforcement

Du point de vue d'une plateforme ou d'un analyste :
1. combiner plusieurs signaux et ne jamais conclure sur un seul critère ;
2. détecter la coordination, c'est-à-dire les comptes qui publient les mêmes contenus aux mêmes instants ;
3. limiter les abus avec des quotas de publication, un CAPTCHA et une vérification à la création de compte pour casser les créations en rafale ;
4. rester prudent sur les faux positifs, prévoir une relecture humaine et un recours, car un internaute très actif n'est pas un bot. C'est la leçon centrale du challenge.

## Tableau récapitulatif

| Élément | Réponse | Preuve |
|---|---|---|
| Bots | comptes 1 à 12 | activité nocturne, régularité, rapport abonnements sur abonnés, rafales |
| Faux positifs | 101, 102, 103 | diurnes, irréguliers, rapport d'environ 0,4 |
| Meneur | compte 1, handle camille_officiel_bot | premier à publier dans les rafales |
| Code | PHR{coordination_temporelle_demasque_les_bots} | base64 dans sa bio |
