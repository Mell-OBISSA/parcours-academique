"""
Groupe 2 - EMS "Crime IUT" : Le mystere de la cagnotte du BDE
Resolution reproductible.

Etapes :
1. Lire badges / etudiants / temoignages.
2. Normaliser dates et heures (formats melanges), isoler les passages au BDE
   le jeudi 5 novembre 2026, reperer le passage sans heure de sortie.
3. Extraire l'indice cache dans l'image PNG (steganographie LSB -> archive ZIP
   contenant le journal de la camera du couloir).
4. Conclure : coupable + heure de sortie.
"""

import io
import re
import struct
import zipfile

import numpy as np
import pandas as pd
from PIL import Image

## 1-2. Donnees badges
b = pd.read_csv("badges.csv", sep=";", encoding="utf-8-sig")
e = pd.read_csv("etudiants.csv", sep=";", encoding="utf-8-sig")

def norm_date(s):
    s = str(s).strip()
    if re.match(r"\d{4}-\d{2}-\d{2}", s):
        return s
    m = re.match(r"(\d{2})/(\d{2})/(\d{4})", s)
    return f"{m.group(3)}-{m.group(2)}-{m.group(1)}" if m else s

def norm_time(s):
    if pd.isna(s):
        return None
    return str(s).strip().replace("h", ":")

b["d"]   = b["date"].map(norm_date)
b["ent"] = b["entree"].map(norm_time)
b["sor"] = b["sortie"].map(norm_time)
b["salle_n"] = b["salle"].str.lower().str.strip()

bde = b[b["salle_n"].isin(["bde", "salle bde"]) & (b["d"] == "2026-11-05")].copy()
infos = e.set_index("badge_id")
bde["prenom"] = bde["badge_id"].map(infos["prenom"])
bde["nom"]    = bde["badge_id"].map(infos["nom"])
bde = bde.sort_values("ent")

manquant = bde[bde["sor"].isna()]
print("Passage au BDE sans heure de sortie le 2026-11-05 :")
print(manquant[["badge_id", "prenom", "nom", "ent", "sor"]].to_string(index=False))
badge_suspect = manquant["badge_id"].iloc[0]

## 3. Extraction de l'indice cache dans l'image (LSB -> conteneur STEGZIP1 -> ZIP)
im = np.array(Image.open("defi_steganographie.png").convert("RGB"))
raw = np.packbits((im.reshape(-1, 3).reshape(-1) & 1).astype(np.uint8)).tobytes()
assert raw[:8] == b"STEGZIP1", "en-tete stegano introuvable"
longueur = struct.unpack(">Q", raw[8:16])[0]
payload = raw[16:16 + longueur]
z = zipfile.ZipFile(io.BytesIO(payload))
log_name = z.namelist()[0]
log = z.read(log_name).decode("utf-8-sig")
open(log_name, "w", encoding="utf-8").write(log)
print("\nJournal camera recupere (" + log_name + ") :")
print(log.strip())

## 4. Conclusion
cam = pd.read_csv(io.StringIO(log), sep=";")
ligne = cam[cam["badge_id"] == badge_suspect].iloc[0]
heure_sortie = str(ligne["heure"])[:5]
prenom = infos.loc[badge_suspect, "prenom"]
print("\n==== CONCLUSION ====")
print(f"Coupable : {prenom} {infos.loc[badge_suspect,'nom']} (badge {badge_suspect})")
print(f"Heure de sortie (camera) : {heure_sortie}")
print(f"Reponse attendue : {prenom}, {heure_sortie}")
