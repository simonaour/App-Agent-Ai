package net.naour.myaiagentsapp.utils;

import java.io.File;
import java.util.ArrayList;
import java.util.List;

public class OpenAiVision {


    public static List<String> describeImages(List<File> frames) {
        List<String> descriptions = new ArrayList<>();

        for (File frame : frames) {

            descriptions.add("Image extraite : " + frame.getName() + ", potentiellement violente ou contenant du sang");
        }

        return descriptions;
    }
}
