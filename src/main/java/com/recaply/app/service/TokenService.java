package com.recaply.app.service;

import com.recaply.app.entity.User;
import io.jsonwebtoken.SignatureAlgorithm;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import io.jsonwebtoken.security.Keys;
import io.jsonwebtoken.Jwts;
import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;


@Service
public class TokenService {
    @Value("${api.security.token.secret}")
    private String secret;
    @Value("${api.security.token.expiration}")
    private Long expiration;
    private SecretKey getSignInKey(){
        return Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }
    public String generateToken(User user){
        return Jwts.builder()
                .setIssuer("Recaply")
                .setSubject(user.getEmail())
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + expiration))
                .signWith(getSignInKey(), SignatureAlgorithm.HS256)
                .compact();
    }
    public String getSubject(String tokenJWT) {
        // Lança JwtException se o token estiver expirado ou adulterado; quem trata é o SecurityFilter
        return Jwts.parser()
                .verifyWith(getSignInKey())
                .build()
                .parseSignedClaims(tokenJWT)
                .getPayload().getSubject();
    }
}
