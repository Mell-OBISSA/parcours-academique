public class Main {
    public static void main(String[] args) {

        // Création de deux objets Personne à partir du modèle
        Personne john = new Personne("Snow", "John", 20);
        Personne arya = new Personne("Stark", "Arya", 10);

        // Affichage d'informations sur les personnes
        System.out.println("Bonjour, je m'appelle " + john.prenom + " " + john.nom +
                " et j'ai " + john.age + " ans.");
        System.out.println("Bonjour, je m'appelle " + arya.prenom + " " + arya.nom +
                " et j'ai " + arya.age + " ans.");

        // Affichage du nombre total de personnes
        System.out.println("Il y a actuellement " + Personne.nbPersonnes + " personnes.");
    }
}
