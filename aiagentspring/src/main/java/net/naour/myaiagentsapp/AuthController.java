package net.naour.myaiagentsapp;

import net.naour.myaiagentsapp.Repositories.UserRepository;
import net.naour.myaiagentsapp.Services.AuthService;
import net.naour.myaiagentsapp.entity.Users;
import net.naour.myaiagentsapp.utils.JwtUtil;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    private final AuthService authService;
    private final JwtUtil jwtUtil;
    private final UserRepository userRepository;

    public AuthController(AuthService authService, JwtUtil jwtUtil, UserRepository userRepository) {
        this.authService = authService;
        this.jwtUtil = jwtUtil;
        this.userRepository = userRepository;
    }

    // LOGIN
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest req) {
        if (authService.login(req.email(), req.password())) {
            String token = jwtUtil.generateToken(req.email());
            return ResponseEntity.ok(new AuthResponse(token));
        }
        return ResponseEntity.status(401).body("Identifiants invalides");
    }
    @GetMapping("/user/me")
    public ResponseEntity<?> getCurrentUser(@RequestHeader("Authorization") String authHeader) {
        try {
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                return ResponseEntity.status(401).body("Token manquant");
            }
            String token = authHeader.substring(7);
            String email = jwtUtil.extractEmail(token);
            Users user = userRepository.findByEmail(email).orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));
            return ResponseEntity.ok(user);
        } catch (Exception e) {
            return ResponseEntity.status(401).body("Token invalide");
        }
    }


    // REGISTER
    @PostMapping("/register")
    public ResponseEntity<?> register(
            @RequestParam String name,
            @RequestParam String email,
            @RequestParam String passwordHash,
            @RequestParam(required = false) MultipartFile photo) {
        try {
            if (name == null || name.isEmpty()) {
                return ResponseEntity.badRequest().body("Le champ 'name' est requis");
            }

            Users user = new Users();
            user.setName(name);
            user.setEmail(email);
            user.setPasswordHash(passwordHash);

            if (photo != null && !photo.isEmpty()) {
                user.setPhoto(photo.getBytes());
            }

            Users savedUser = userRepository.save(user);
            return ResponseEntity.ok(savedUser);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body("Erreur serveur: " + e.getMessage());
        }
    }

    // LOGOUT (stateless : juste pour informer)
    @PostMapping("/logout")
    public ResponseEntity<?> logout() {
        return ResponseEntity.ok("Déconnecté avec succès");
    }

    record LoginRequest(String email, String password) {}
    record AuthResponse(String token) {}
}
