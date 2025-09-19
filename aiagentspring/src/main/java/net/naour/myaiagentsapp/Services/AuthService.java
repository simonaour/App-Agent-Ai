package net.naour.myaiagentsapp.Services;

import net.naour.myaiagentsapp.Repositories.UserRepository;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {
    private final UserRepository repo;


    public AuthService(UserRepository repo) {
        this.repo = repo;
    }

    public boolean login(String email, String password) {
        return repo.findByEmail(email)
                .map(user -> password.equals(user.getPasswordHash()))
                .orElse(false);
    }
}
