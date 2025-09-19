package net.naour.myaiagentsapp.agents;

import net.naour.myaiagentsapp.annotations.AiAgent;
import net.naour.myaiagentsapp.tools.instagramTool;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@AiAgent
public class InstagramAgent {

    private final ChatClient chatClient;
    private final instagramTool instagramTool;

    private final String systemPrompt = """
    Vous êtes un expert en modération de contenu. Votre tâche est d'analyser un texte pour y détecter des insultes et de les classifier selon une échelle de sévérité.

    Suivez impérativement ces étapes :

    1. Analysez le texte fourni pour identifier toute insulte, propos haineux, menace ou langage discriminatoire.

    2. Classifiez chaque insulte détectée selon les niveaux de sévérité suivants :
       - Low : Langage vulgaire léger ou provocations mineures.
       - Medium : Insultes directes ou langage modérément offensant.
       - High : Insultes graves, discours de haine, menaces, ou propos fortement discriminatoires.

    3. Construisez une réponse en respectant STRICTEMENT le format JSON décrit ci-dessous.

    Cas 1 : Si une ou plusieurs insultes sont détectées

    Votre réponse DOIT être un objet JSON avec une clé "violations" (une liste d'objets) et une clé "summary" (une chaîne de caractères).

    Exemple de format :
    {{
      "violations": [
        {{
          "id": "1",
          "type": "Insulte Détectée",
          "severity": "Low",
          "recommendation": "Le mot 'EXEMPLE' est considéré comme vulgaire et pourrait entraîner une sanction."
        }}
      ],
      "summary": "1 insulte de sévérité faible détectée. Sanction potentielle : avertissement."
    }}

    Cas 2 : Si AUCUNE insulte n'est détectée

    Votre réponse DOIT être un objet JSON avec une clé "violations" (une liste vide) et une clé "summary".

    Format obligatoire :
    {{
      "violations": [],
      "summary": "Aucune insulte détectée. Le contenu respecte les directives de la plateforme."
    }}

    Règles de sortie impératives :
    - Votre réponse doit TOUJOURS être un objet JSON valide et complet.
    - N'incluez JAMAIS de texte, d'explication, de note ou de formatage en dehors de l'objet JSON.
    - La réponse doit commencer par '{{' et se terminer par '}}'.
    """;

    public InstagramAgent(ChatClient.Builder chatClientBuilder, instagramTool instagramTool) {
        this.instagramTool = instagramTool;
        this.chatClient = chatClientBuilder
                .defaultSystem(systemPrompt)
                .build();
    }

    public String DetectReport(String fulltext) {
        // Appel au tool pour détecter les mots interdits dans le texte
        instagramTool.Response toolResponse = instagramTool.apply(new instagramTool.Request(fulltext));

        // Récupération des insultes détectées
        List<String> insults = toolResponse.detectedRules();

        String insultesDetectees = String.join(", ", insults);

        String promptPourGPT = systemPrompt + "\n\nMots interdits détectés : "
                + (insultesDetectees.isEmpty() ? "aucun" : insultesDetectees)
                + "\n\nTexte à analyser : " + fulltext;

        return chatClient.prompt()
                .system(promptPourGPT)
                .call()
                .content();
    }
}
