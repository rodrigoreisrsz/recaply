package com.recaply.app.repository;

import com.recaply.app.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Integer> {
    Optional<User> findByEmail(String email);
    boolean existsByEmailAndUserIdNot(String email, Integer userId);
    boolean existsByNameAndUserIdNot(String name, Integer userId);

    Optional<Object> findByName(String name);
}
