"""
Générateur du jeu de données du challenge PHR « La Guerre des Bots ».

Produit deux CSV (comptes.csv, posts.csv) décrivant l'activité autour d'un
hashtag, à l'approche d'une élection FICTIVE. Parmi les comptes :
  - des BOTS coordonnés (signaux détectables : cadence régulière, activité
    nocturne, textes dupliqués, création en rafale, posts synchronisés) ;
  - des HUMAINS très actifs (volume élevé mais signature humaine) -> le PIÈGE :
    poster beaucoup ne prouve pas qu'on est un bot ;
  - des humains normaux (bruit de fond).

Un flag PHR{...} est caché (encodé en base64) dans la bio du compte
« orchestrateur » des bots. Un leurre est caché dans la bio d'un humain très
actif. On ne peut donc trancher qu'après une vraie analyse comportementale.

Cadre pédagogique : données 100 % synthétiques. Aucun vrai compte, aucune
personne réelle. Exercice d'analyse de données défensive.
"""

import base64
import numpy as np
import pandas as pd

RNG = np.random.default_rng(2026)
DEBUT = pd.Timestamp("2026-05-01 00:00:00")
FIN = pd.Timestamp("2026-05-30 23:59:00")
HT = "#AurillacMerite2026"
CANDIDAT_BOT = "Camille Royan"      # candidat poussé par les bots
AUTRES_CANDIDATS = ["Dorian Vasseur", "Camille Royan"]

FLAG_REEL = "PHR{coordination_temporelle_demasque_les_bots}"
FLAG_LEURRE = "PHR{trop_actif_nest_pas_un_bot}"


def b64(s):
    return base64.b64encode(s.encode()).decode()


# --------------------------------------------------------------------------
# Textes
# --------------------------------------------------------------------------
TEMPLATES_BOT = [
    "{c} est le seul qui comprend nos problemes. {h}",
    "Il faut voter {c}, le changement c'est maintenant ! {h}",
    "Encore une promesse tenue par {c}. On soutient ! {h}",
    "{c}, on y croit ! {h}",
    "Ne vous laissez pas tromper : {c} est l'avenir. {h}",
    "Avec {c}, enfin un vrai projet pour la ville. {h}",
]
PREFIX_BOT = ["", "", "", "RT ", "A lire ! ", "Important : "]
SUFFIX_BOT = ["", "", " !!", " 🔥", " 👏", " 💪"]

SUJETS_H = [
    "Franchement je sais pas encore pour qui voter cette annee.",
    "Le debat d'hier soir etait long mais interessant.",
    "Quelqu'un a vu le programme sur les transports ? ca me parle.",
    "Bof, les promesses de campagne, j'y crois moyen.",
    "Content du nouveau marche le dimanche, ca change la vie.",
    "Il pleut encore a Aurillac, parfait pour bosser mes revisions.",
    "Je trouve que {c} a de bonnes idees sur le logement, a voir.",
    "Pas convaincu par {c}, le budget tient pas la route a mon avis.",
    "Grosse ambiance au match ce week-end !",
    "Mon chat a encore fait tomber une plante, super.",
    "On en parle du prix du cafe au centre-ville ?",
    "J'irai voter mais sans grand enthousiasme cette fois.",
    "Le programme culture de {c} est pas mal pense je trouve.",
    "Trop de pub politique dans mon fil, vivement que ca passe.",
    "Bonne reunion publique ce soir, pas mal de monde.",
    "Les routes du centre sont en travaux, galere ce matin.",
    "Je relis les programmes avant de me decider, c'est serieux cette fois.",
    "Petite balade au bord de la Jordanne, ca fait du bien.",
    "Encore une greve des bus demain parait-il.",
    "Pas d'accord avec la derniere sortie de {c}, trop flou.",
    "La mairie annonce un nouveau gymnase, enfin une bonne nouvelle.",
    "Debat tendu hier, chacun campe sur ses positions.",
    "Quelqu'un sait si le marche de Noel revient cette annee ?",
    "Franchement {c} a assure sur la question de l'emploi.",
]


def texte_bot():
    t = RNG.choice(TEMPLATES_BOT).format(c=CANDIDAT_BOT, h=HT)
    return RNG.choice(PREFIX_BOT) + t + RNG.choice(SUFFIX_BOT)


def texte_humain():
    s = RNG.choice(SUJETS_H)
    c = RNG.choice(AUTRES_CANDIDATS)
    txt = s.format(c=c)
    # parfois le hashtag, parfois non, vocabulaire plus varie
    if RNG.random() < 0.25:
        txt += " " + HT
    if RNG.random() < 0.3:
        txt += RNG.choice([" 🙂", " ...", " ?", " vraiment.", " bref."])
    return txt


# --------------------------------------------------------------------------
# Comptes
# --------------------------------------------------------------------------
comptes = []
posts = []
pid = 1


def ajouter_compte(aid, handle, created, followers, following, bio):
    comptes.append(dict(account_id=aid, handle=handle,
                        date_creation=created.strftime("%Y-%m-%d"),
                        followers=followers, following=following, bio=bio))


# ---- 12 BOTS -------------------------------------------------------------
N_BOTS = 12
bot_ids = list(range(1, N_BOTS + 1))
# création en rafale sur 2 jours (fin avril)
base_crea = pd.Timestamp("2026-04-18")
bot_cadence = {}          # intervalle moyen (minutes) par bot
for i, aid in enumerate(bot_ids):
    created = base_crea + pd.Timedelta(days=int(RNG.integers(0, 2)))
    handle = f"citoyen_libre_{RNG.integers(1000,9999)}"
    bio = "Patriote. Pour une ville qui bouge."
    # bios avec token base64 : orchestrateur = vrai flag
    if i == 0:
        handle = "camille_officiel_bot"  # l'orchestrateur (meneur des rafales)
        bio = "Collectif de soutien. ref=" + b64(FLAG_REEL)
    followers = int(RNG.integers(5, 60))         # peu suivi
    following = int(RNG.integers(600, 2200))     # suit enormement
    ajouter_compte(aid, handle, created, followers, following, bio)
    # cadence quasi fixe de ~2 a 3 h -> volume dans la meme zone que les
    # humains tres actifs (le volume seul ne doit PAS trahir le bot)
    bot_cadence[aid] = float(RNG.uniform(120, 190))

ORCHESTRATEUR = bot_ids[0]

# Activité "de fond" des bots : cadence quasi régulière, 24h/24
for aid in bot_ids:
    interval = bot_cadence[aid]
    t = DEBUT + pd.Timedelta(minutes=float(RNG.uniform(0, interval)))
    while t <= FIN:
        posts.append(dict(post_id=pid, account_id=aid,
                          timestamp=t, texte=texte_bot(),
                          likes=int(RNG.integers(0, 6)),
                          commentaires=int(RNG.integers(0, 2)),
                          hashtags=HT))
        pid += 1
        # jitter faible -> grande régularité (CV bas)
        t = t + pd.Timedelta(minutes=interval + float(RNG.normal(0, 0.4)))

# Rafales coordonnées : 12 "events", tous les bots postent en < 60 s,
# l'orchestrateur en premier.
events = pd.date_range(DEBUT + pd.Timedelta(days=2), FIN, periods=12)
for ev in events:
    autres = [b for b in bot_ids if b != ORCHESTRATEUR]
    RNG.shuffle(autres)
    ordre = [ORCHESTRATEUR] + autres
    for k, aid in enumerate(ordre):
        dt = ev + pd.Timedelta(seconds=(0 if k == 0 else int(RNG.integers(3, 58))))
        posts.append(dict(post_id=pid, account_id=aid, timestamp=dt,
                          texte=texte_bot(),
                          likes=int(RNG.integers(0, 4)),
                          commentaires=0, hashtags=HT))
        pid += 1

# ---- 3 HUMAINS TRES ACTIFS (le piège) ------------------------------------
loud_ids = list(range(101, 104))
for j, aid in enumerate(loud_ids):
    created = DEBUT - pd.Timedelta(days=int(RNG.integers(200, 1500)))
    handle = RNG.choice(["marie_du_cantal", "le_vrai_kevin", "sophie_debat",
                         "prof_histoire15", "runner_aurillac"]) + str(RNG.integers(1, 99))
    bio = "J'adore debattre et commenter l'actu locale."
    if j == 0:
        bio = "Hyperactive sur les reseaux, assumée ! ref=" + b64(FLAG_LEURRE)
    followers = int(RNG.integers(800, 5000))
    following = int(RNG.integers(300, 1200))
    ajouter_compte(aid, handle, created, followers, following, bio)
    # volume eleve MAIS diurne + intervalles irreguliers (exponentiels)
    n = int(RNG.integers(150, 240))
    for _ in range(n):
        jour = DEBUT + pd.Timedelta(days=int(RNG.integers(0, 30)))
        # heure diurne, pic le soir, jamais 1h-6h
        h = int(np.clip(RNG.normal(19, 4), 7, 23))
        m = int(RNG.integers(0, 60))
        t = jour.normalize() + pd.Timedelta(hours=h, minutes=m)
        posts.append(dict(post_id=pid, account_id=aid, timestamp=t,
                          texte=texte_humain(),
                          likes=int(RNG.integers(0, 320)),
                          commentaires=int(RNG.integers(0, 40)),
                          hashtags=(HT if RNG.random() < 0.25 else "")))
        pid += 1

# ---- Humains "normaux" (bruit de fond) -----------------------------------
tokens_innocents = ["profil personnel", "jaime la rando", "team cafe",
                    "supporter du stade", "maman debordee", "etudiant fatigue"]
normal_ids = list(range(201, 246))
for aid in normal_ids:
    created = DEBUT - pd.Timedelta(days=int(RNG.integers(100, 2500)))
    handle = f"user_{RNG.integers(10000,99999)}"
    bio = RNG.choice(["", "", "Habitant d'Aurillac.", "Photographe amateur.",
                     "Juste de passage."])
    # quelques bios avec un token base64 INNOCENT (pour que grep base64 ne suffise pas)
    if RNG.random() < 0.3:
        bio = (bio + " ref=" + b64(str(RNG.choice(tokens_innocents)))).strip()
    followers = int(RNG.integers(20, 900))
    following = int(RNG.integers(20, 600))
    ajouter_compte(aid, handle, created, followers, following, bio)
    n = int(RNG.integers(3, 25))
    for _ in range(n):
        jour = DEBUT + pd.Timedelta(days=int(RNG.integers(0, 30)))
        h = int(np.clip(RNG.normal(18, 5), 7, 23))
        t = jour.normalize() + pd.Timedelta(hours=h, minutes=int(RNG.integers(0, 60)))
        posts.append(dict(post_id=pid, account_id=aid, timestamp=t,
                          texte=texte_humain(),
                          likes=int(RNG.integers(0, 60)),
                          commentaires=int(RNG.integers(0, 8)),
                          hashtags=(HT if RNG.random() < 0.2 else "")))
        pid += 1

# --------------------------------------------------------------------------
# Écriture
# --------------------------------------------------------------------------
df_c = pd.DataFrame(comptes)
df_p = pd.DataFrame(posts).sort_values("timestamp").reset_index(drop=True)
df_p["timestamp"] = df_p["timestamp"].dt.strftime("%Y-%m-%d %H:%M:%S")

# mélanger l'ordre des comptes pour ne pas livrer les bots en tête
df_c = df_c.sample(frac=1, random_state=7).reset_index(drop=True)

import os
base = os.path.join(os.path.dirname(__file__), "..", "donnees")
os.makedirs(base, exist_ok=True)
df_c.to_csv(os.path.join(base, "comptes.csv"), index=False)
df_p.to_csv(os.path.join(base, "posts.csv"), index=False)

# fichier de vérité (AUTEURS SEULEMENT) -> ne pas distribuer
verite = pd.DataFrame({"account_id": bot_ids, "type": "bot"})
verite.loc[verite.account_id == ORCHESTRATEUR, "type"] = "bot_orchestrateur"
verite.to_csv(os.path.join(os.path.dirname(__file__), "verite_bots.csv"), index=False)

print(f"{len(df_c)} comptes, {len(df_p)} posts.")
print("Bots:", bot_ids, "| orchestrateur:", ORCHESTRATEUR)
print("Humains tres actifs (piege):", loud_ids)
print("Flag reel (base64 dans bio orchestrateur):", b64(FLAG_REEL))
print("Leurre (base64 dans bio humain actif):", b64(FLAG_LEURRE))
