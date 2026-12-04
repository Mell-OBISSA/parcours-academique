-- =====================================================================
-- SAE 3.02 - Integration de donnees dans un datawarehouse
-- Schema de la base source integree (PostgreSQL)
--
-- Base de gestion commerciale : clients, commandes, produits,
-- fournisseurs, employes, messagers. C'est la source alimentee par
-- l'ETL avant construction de l'entrepot.
--
-- Version remise au propre : bruit d'export retire, mise en forme
-- homogene, et cles primaires et etrangeres explicitees pour rendre
-- le modele relationnel lisible (l'export d'origine ne les portait pas).
-- Les donnees ne sont pas incluses (fournies par la formation).
-- =====================================================================

-- --------------------------------------------------------------------
-- Categories de produits
-- --------------------------------------------------------------------
CREATE TABLE categorie (
    codecateg   smallint      NOT NULL,
    nomcateg    varchar(25),
    description varchar(64),
    CONSTRAINT pk_categorie PRIMARY KEY (codecateg)
);

-- --------------------------------------------------------------------
-- Transporteurs / messagers
-- --------------------------------------------------------------------
CREATE TABLE messager (
    nomess  smallint    NOT NULL,
    nommess varchar(16),
    tel     varchar(14),
    CONSTRAINT pk_messager PRIMARY KEY (nomess)
);

-- --------------------------------------------------------------------
-- Fournisseurs
-- --------------------------------------------------------------------
CREATE TABLE fournisseur (
    nofour      smallint    NOT NULL,
    societe     varchar(40),
    contact     varchar(26),
    fonction    varchar(36),
    adresse     varchar(46),
    ville       varchar(14),
    region      varchar(36),
    codepostal  varchar(8),
    pays        varchar(11),
    tel         varchar(36),
    fax         varchar(36),
    pageaccueil varchar(93),
    CONSTRAINT pk_fournisseur PRIMARY KEY (nofour)
);

-- --------------------------------------------------------------------
-- Employes
-- --------------------------------------------------------------------
CREATE TABLE employe (
    noemp           smallint    NOT NULL,
    nom             varchar(16),
    prenom          varchar(16),
    fonction        varchar(22),
    titrecourtoisie varchar(4),
    datenaissance   varchar(18),
    dateembauche    varchar(18),
    adresse         varchar(30),
    ville           varchar(16),
    region          varchar(36),
    codepostal      varchar(7),
    pays            varchar(11),
    teldom          varchar(14),
    extension       smallint,
    CONSTRAINT pk_employe PRIMARY KEY (noemp)
);

-- --------------------------------------------------------------------
-- Produits (rattaches a une categorie et a un fournisseur)
-- --------------------------------------------------------------------
CREATE TABLE produit (
    refprod      smallint       NOT NULL,
    nomprod      varchar(32),
    nofour       smallint,
    codecateg    smallint,
    qteparunit   varchar(25),
    prixunit     numeric(6,2),
    unitesstock  smallint,
    unitescom    smallint,
    niveaureap   smallint,
    indisponible smallint,
    CONSTRAINT pk_produit PRIMARY KEY (refprod),
    CONSTRAINT fk_produit_categorie   FOREIGN KEY (codecateg) REFERENCES categorie (codecateg),
    CONSTRAINT fk_produit_fournisseur FOREIGN KEY (nofour)    REFERENCES fournisseur (nofour)
);

-- --------------------------------------------------------------------
-- Clients
-- --------------------------------------------------------------------
CREATE TABLE client (
    codecli    varchar(5)  NOT NULL,
    societe    varchar(40),
    contact    varchar(23),
    fonction   varchar(23),
    adresse    varchar(46),
    ville      varchar(15),
    region     varchar(36),
    codepostal varchar(36),
    pays       varchar(11),
    tel        varchar(17),
    fax        varchar(36),
    CONSTRAINT pk_client PRIMARY KEY (codecli)
);

-- --------------------------------------------------------------------
-- Commandes (passees par un client, saisies par un employe,
-- livrees par un messager)
-- --------------------------------------------------------------------
CREATE TABLE commande (
    nocom         integer     NOT NULL,
    codecli       varchar(5),
    noemp         smallint,
    datecom       varchar(10),
    dateobjliv    varchar(10),
    dateenv       varchar(10),
    nomess        smallint,
    port          smallint,
    destinataire  varchar(34),
    adrliv        varchar(46),
    villeliv      varchar(15),
    regionliv     varchar(36),
    codepostalliv varchar(36),
    paysliv       varchar(11),
    CONSTRAINT pk_commande PRIMARY KEY (nocom),
    CONSTRAINT fk_commande_client   FOREIGN KEY (codecli) REFERENCES client (codecli),
    CONSTRAINT fk_commande_employe  FOREIGN KEY (noemp)   REFERENCES employe (noemp),
    CONSTRAINT fk_commande_messager FOREIGN KEY (nomess)  REFERENCES messager (nomess)
);

-- --------------------------------------------------------------------
-- Detail des commandes (lignes de commande : un produit par ligne)
-- --------------------------------------------------------------------
CREATE TABLE detailcommande (
    nocom    integer      NOT NULL,
    refprod  smallint     NOT NULL,
    prixunit smallint,
    qte      smallint,
    remise   numeric(3,2),
    CONSTRAINT pk_detailcommande PRIMARY KEY (nocom, refprod),
    CONSTRAINT fk_detail_commande FOREIGN KEY (nocom)   REFERENCES commande (nocom),
    CONSTRAINT fk_detail_produit  FOREIGN KEY (refprod) REFERENCES produit (refprod)
);
