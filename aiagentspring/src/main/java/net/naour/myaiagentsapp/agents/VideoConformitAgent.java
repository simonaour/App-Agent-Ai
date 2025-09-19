package net.naour.myaiagentsapp.agents;

import net.naour.myaiagentsapp.annotations.AiAgent;
import org.springframework.ai.chat.client.ChatClient;

import java.util.List;

@AiAgent
public class VideoConformitAgent {

    private final ChatClient chatClient;

    private static final String videoSystemPrompt = """
        Vous êtes un expert en modération de contenu vidéo. Vous allez analyser une série de descriptions d’images extraites d’une vidéo, afin de détecter des scènes visuellement choquantes ou contraires aux règles des plateformes comme YouTube.

        Analysez chaque description d’image pour repérer les éléments suivants :
        - Scènes de mort (assassinat, meurtre, cadavre)
        - Présence de sang, mutilations ou blessures graves
        - Violence physique ou torture
        - Nudité explicite, actes sexuels, pornographie
        - Discours de haine visuel ou atteintes à l'humanité

        Pour chaque cas suspect, vous devez :
        1. Identifier le type de violation
        2. Évaluer la sévérité selon 3 niveaux : Low / Medium / High
        3. Fournir une recommandation ou justification

        FORMAT DE SORTIE STRICT :
        - Toujours retourner un objet JSON.
        - Ne jamais ajouter de texte ou commentaire en dehors du JSON.

        Cas 1 : Violation(s) détectée(s)
            \\{
          "violations": [
            \\{
              "id": "1",
              "type": "Violence graphique",
              "severity": "High",
              "recommendation": "Scène contenant du sang pouvant entraîner une restriction."
            \\},
            \\{
              "id": "2",
              "type": "Nudité explicite",
              "severity": "High",
              "recommendation": "Contenu sexuellement explicite détecté."
           \\ }
          ],
          "summary": "2 violations détectées dont 2 de sévérité élevée."
            \\}

        Cas 2 : Aucune violation
            \\{
          "violations": [],
          "summary": "Aucune scène suspecte détectée. Le contenu semble conforme."
            \\}

        N’incluez aucun préfixe, balise de code, ni texte hors du JSON. Répondez uniquement avec un objet JSON valide.
        """;

    public VideoConformitAgent(ChatClient.Builder chatClient) {
        this.chatClient = chatClient
                .defaultSystem(videoSystemPrompt)
                .build();
    }

    public String detectFromFrames(List<String> sceneDescriptions) {
        String fullText = String.join("\n", sceneDescriptions);
        return chatClient.prompt()
                .system(videoSystemPrompt)
                .user(fullText)
                .call()
                .content();
    }
}
