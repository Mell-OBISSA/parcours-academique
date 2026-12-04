public class Personne {

    // ATTRIBUTS (données caractéristiques de chaque personne)
    protected String nom;
    protected String prenom;
    protected int age;

    // ATTRIBUT STATIQUE (partagé entre toutes les personnes)
    protected static int nbPersonnes = 0;

    // CONSTRUCTEUR 1 : avec 3 paramètres
    public Personne(String leNom, String lePrenom, int lAge) {
        this.nom = leNom;
        this.prenom = lePrenom;
        this.age = lAge;
        nbPersonnes++; // chaque fois qu'on crée une personne, on incrémente le compteur
    }

    // CONSTRUCTEUR 2 : avec 1 paramètre
    public Personne(String lePrenom) {
        this.nom = "Snow";
        this.prenom = lePrenom;
        this.age = 0;
        nbPersonnes++;
    }

    // MÉTHODE : afficher l'âge
    public void afficheAge() {
        System.out.println(age);
    }
}
