package com.kipured.backend.config;

import com.kipured.backend.model.Usuario;
import com.kipured.backend.repository.UsuarioRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataSeeder implements CommandLineRunner {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        crearSiNoExiste("Administrador KipuRed", "admin@kipured.com", "Admin123*", "ADMIN");
        crearSiNoExiste("Técnico Prueba", "tecnico@kipured.com", "Tecnico123*", "TECNICO");
    }

    private void crearSiNoExiste(String nombre, String email, String rawPassword, String rol) {
        if (!usuarioRepository.existsByEmail(email)) {
            Usuario u = new Usuario(nombre, email, passwordEncoder.encode(rawPassword), rol);
            usuarioRepository.save(u);
            System.out.println("[DataSeeder] Usuario creado: " + email + " (" + rol + ")");
        }
    }
}