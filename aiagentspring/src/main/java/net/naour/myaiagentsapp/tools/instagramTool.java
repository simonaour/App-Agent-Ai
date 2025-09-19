package net.naour.myaiagentsapp.tools;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import jdk.jfr.Description;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.io.InputStream;
import java.util.*;
import java.util.function.Function;

@Service("instagramTool")
@Description("""
    Analyse un texte en fonction des règles de conformité Instagram.
    Détecte les règles problématiques selon les règles officielles.
""")
public class instagramTool implements Function<instagramTool.Request, instagramTool.Response> {

    public record Request(String caption) {}
    public record Response(
            String caption,
            List<String> detectedRules,
            int count,
            String conclusion) {}

    private final List<Rule> rules;

    public instagramTool() {
        this.rules = loadRulesFromJson("instagram-rules.json");
    }

    @Override
    public Response apply(Request request) {
        String text = request.caption().toLowerCase();
        Set<String> detectedRules = new LinkedHashSet<>(); // pour garder l'ordre et éviter doublons

        for (Rule rule : rules) {
            for (String keyword : rule.keywords()) {
                if (text.contains(keyword)) {
                    detectedRules.add(rule.ruleName());
                    break; // stop dès qu'on trouve un mot clé dans la règle
                }
            }
        }

        String conclusion = detectedRules.isEmpty()
                ? "Aucun mot problématique détecté selon les règles Instagram."
                : "Contenu potentiellement non conforme à Instagram. Gravité : " + (detectedRules.size() >= 3 ? "élevée" : "modérée");

        return new Response(request.caption(), new ArrayList<>(detectedRules), detectedRules.size(), conclusion);
    }

    private List<Rule> loadRulesFromJson(String filename) {
        ObjectMapper mapper = new ObjectMapper();
        try (InputStream inputStream = new ClassPathResource(filename).getInputStream()) {
            List<Map<String, Object>> rawRules = mapper.readValue(inputStream, new TypeReference<>() {});

            List<Rule> list = new ArrayList<>();
            for (Map<String, Object> map : rawRules) {
                String ruleName = (String) map.get("rule_name");
                List<String> examples = (List<String>) map.get("examples");

                Set<String> keywords = new HashSet<>();
                for (String example : examples) {
                    // Extraction simple des mots, sans caractères spéciaux
                    String[] words = example.toLowerCase().replaceAll("[^a-zàâçéèêëîïôûùüÿñæœ0-9 ]", "").split("\\s+");
                    keywords.addAll(Arrays.asList(words));
                }
                list.add(new Rule(ruleName, new ArrayList<>(keywords)));
            }
            return list;

        } catch (IOException e) {
            System.err.println("Erreur de lecture JSON : " + e.getMessage());
            return List.of();
        }
    }

    private static class Rule {
        private final String ruleName;
        private final List<String> keywords;

        public Rule(String ruleName, List<String> keywords) {
            this.ruleName = ruleName;
            this.keywords = keywords;
        }

        public String ruleName() {
            return ruleName;
        }

        public List<String> keywords() {
            return keywords;
        }
    }
}

