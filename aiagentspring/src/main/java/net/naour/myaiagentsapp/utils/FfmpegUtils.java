package net.naour.myaiagentsapp.utils;

import java.io.BufferedReader;
import java.io.File;
import java.io.IOException;
import java.io.InputStreamReader;
import java.util.ArrayList;
import java.util.List;

public class FfmpegUtils {

    public static List<File> extractFrames(File videoFile) throws IOException {
        List<File> frames = new ArrayList<>();

        // Créer un dossier temporaire unique
        String outputDir = System.getProperty("java.io.tmpdir") + File.separator + "frames_" + System.currentTimeMillis();
        File dir = new File(outputDir);
        if (!dir.mkdirs()) {
            throw new IOException("Impossible de créer le dossier : " + outputDir);
        }

        // Préparer la commande FFmpeg
        ProcessBuilder builder = new ProcessBuilder(
                "C:\\Users\\Jacky\\Desktop\\Mon agent\\ffmpegessentials\\bin\\ffmpeg.exe",



                "-i", videoFile.getAbsolutePath(),
                "-vf", "fps=1/5", // 1 image toutes les 5 secondes
                outputDir + File.separator + "frame_%03d.jpg"
        );

        builder.redirectErrorStream(true); // Fusionne stdout + stderr
        Process process = builder.start();

        // Lire la sortie console (utile pour le debug)
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(process.getInputStream()))) {
            String line;
            while ((line = reader.readLine()) != null) {
                System.out.println("[FFmpeg] " + line);
            }
        }

        // Attendre la fin du processus FFmpeg
        try {
            int exitCode = process.waitFor();
            if (exitCode != 0) {
                throw new IOException("FFmpeg a échoué avec le code " + exitCode);
            }
        } catch (InterruptedException e) {
            throw new IOException("Processus FFmpeg interrompu", e);
        }

        // Lister les images générées
        File[] files = dir.listFiles((d, name) -> name.toLowerCase().endsWith(".jpg"));
        if (files != null) {
            for (File f : files) {
                frames.add(f);
            }
        }

        return frames;
    }
}
