# Exercice 11 : dashboard global (SteamSpy + CheapShark)

Un seul dashboard qui regroupe les exercices 4 et 8, organisé en trois onglets comme dans la maquette de l'exercice 9.

![Capture du dashboard](capture.png)

## Lancer le dashboard

```powershell
cd ex11-dashboard-global\backend
pip install fastapi uvicorn requests
uvicorn main:app --reload --port 8002
```

Puis ouvrir `dashboard/index.html` dans le navigateur.

## Organisation

- Onglet « Popularité des jeux » : le dashboard de l'exercice 4, sans rien enlever.
- Onglet « Prix et promotions » : le dashboard de l'exercice 8, sans rien enlever.
- Onglet « Jeux à suivre » : nouveau, il met en relation un même jeu dans les deux sources.

L'onglet ouvert est gardé dans l'adresse (`index.html#promotions`), un rafraîchissement revient donc au même onglet. L'onglet 3 fait une dizaine d'appels à CheapShark, il n'est chargé que quand on l'ouvre.

Le backend reprend les routes des exercices 4 et 8 (`/jeux`, `/genres`, `/offres`, `/reductions`) et ajoute `/correspondances?liste=recents`. Le code JavaScript des onglets 1 et 2 est celui des exercices 4 et 8 (`popularite.js` et `promotions.js`), le nouvel onglet est dans `suivi.js`, et `app.js` gère les onglets.

## Relier un même jeu dans les deux sources

Le lien se fait avec l'identifiant Steam du jeu : `appid` chez SteamSpy (un nombre) et `steamAppID` chez CheapShark (un texte, donc on compare les deux en texte). C'est plus sûr que le nom, qui peut être écrit différemment d'une source à l'autre (« DOOM » / « Doom », éditions « GOTY »...).

CheapShark accepte plusieurs `steamAppID` dans un même appel, mais renvoie au plus 60 offres. Le backend demande donc les jeux par paquets de 10 (10 appels pour 100 jeux), et garde pour chaque jeu son offre la moins chère.

Différences de structure gérées : les prix SteamSpy sont en centimes et en texte, ceux de CheapShark en dollars et en texte ; `owners` est une fourchette ; un jeu peut avoir plusieurs offres chez CheapShark.

| Cas | Statut dans le tableau |
|---|---|
| Offre trouvée avec une réduction | « en promotion » |
| Offre trouvée sans réduction | « pas en promotion » |
| Aucune offre (souvent un jeu gratuit, ou vendu seulement sur Steam) | « pas d'offre trouvée », le jeu reste dans le tableau |
| CheapShark n'a pas répondu pour ce jeu | « prix non vérifiés » |

Un jeu « à suivre » est un jeu de la liste SteamSpy qui a au moins 30 % de réduction.

## Une source en panne

| Situation | Résultat |
|---|---|
| CheapShark ne répond pas | onglet 2 en erreur ; onglet 3 affiche quand même les jeux SteamSpy avec le statut « prix non vérifiés » et un bandeau ; onglet 1 normal |
| SteamSpy ne répond pas | onglet 1 en erreur ; onglet 2 normal ; onglet 3 en erreur (on ne sait pas quels jeux chercher) |
| Backend arrêté | message et bouton Réessayer dans chaque bloc |

Le bouton Actualiser vide le cache du backend et recharge les trois onglets.
