package net.naour.myaiagentsapp.entity;
import com.fasterxml.jackson.annotation.JsonCreator;

public enum Severity {
    Low, Medium, High;

    @JsonCreator
    public static Severity fromString(String key) {
        if (key == null) return null;
        key = key.trim().toLowerCase();
        switch (key) {
            case "low": return Low;
            case "medium": return Medium;
            case "high": return High;
            default: throw new IllegalArgumentException("Unknown Severity: " + key);
        }
    }

}
