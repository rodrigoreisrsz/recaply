package com.recaply.app.service;

import com.recaply.app.dto.login.UserLoginRequest;
import com.recaply.app.dto.login.UserLoginResponse;
import com.recaply.app.dto.request.UserRegisterRequest;
import com.recaply.app.dto.request.UserRegisterResponse;
import com.recaply.app.entity.User;
import com.recaply.app.mapper.UserMapper;
import com.recaply.app.repository.UserRepository;
import com.recaply.info.exception.BusinessException;
import com.recaply.info.exception.NotFoundException;
import com.recaply.info.exception.UnauthorizedException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class UserServiceImpl implements UserService{
    private final UserRepository repository;
    private final UserMapper mapper;
    private final PasswordEncoder encoder;
    private final TokenService tokenService;

    public UserServiceImpl(UserRepository repository, UserMapper mapper, PasswordEncoder encoder, TokenService tokenService) {
        this.repository = repository;
        this.mapper = mapper;
        this.encoder = encoder;
        this.tokenService = tokenService;
    }
    @Override
    public UserRegisterResponse register (UserRegisterRequest request){
        ensureNameIsAvailable(request.name());
        ensureEmailIsAvailable(request.email());
        User user = mapper.toEntity(request);
        user.setPassword(encoder.encode(request.password()));
        repository.save(user);

        return mapper.toRegisterResponse(user);
    }

    @Override
    public UserLoginResponse login (UserLoginRequest request){
        User user = repository.findByEmail(request.email())
                .orElseThrow(() -> new UnauthorizedException("E-mail ou senha inválidos."));
        if (!encoder.matches(request.password(), user.getPassword())){
            throw new UnauthorizedException("E-mail ou senha inválidos.");
            
        }
        return mapper.toLoginResponse(user, tokenService.generateToken(user));
            
    }




















    private User getRequired(Integer id) {
        return repository.findById(id).orElseThrow(() ->
                new NotFoundException("Nenhum usuário cadastrado com o id: " + id));
    }

    private void ensureNameIsAvailable(String name) {
        if (repository.findByName(name).isPresent())
            throw conflict("Nome já cadastrado");
    }

    private void ensureEmailIsAvailable(String email) {
        if (repository.findByEmail(email).isPresent())
            throw conflict("E-mail já cadastrado");
    }

    private void ensureNameIsAvailable(String name, Integer id) {
        if (repository.existsByNameAndUserIdNot(name, id))
            throw conflict("Nome já cadastrado");
    }

    private void ensureEmailIsAvailable(String email, Integer id) {
        if (repository.existsByEmailAndUserIdNot(email, id))
            throw conflict("E-mail já cadastrado");
    }

    private BusinessException conflict(String message) {
        return new BusinessException(message);
    }


}
