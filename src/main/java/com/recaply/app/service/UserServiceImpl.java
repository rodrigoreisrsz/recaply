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
import org.springframework.stereotype.Service;

@Service
public class UserServiceImpl implements UserService{
    private final UserRepository repository;
    private final UserMapper mapper;

    public UserServiceImpl(UserRepository repository, UserMapper mapper) {
        this.repository = repository;
        this.mapper = mapper;
    }
    @Override
    public UserRegisterResponse register (UserRegisterRequest request){
        ensureNameIsAvailable(request.name());
        ensureEmailIsAvailable(request.email());
        User user = repository.save(mapper.toEntity(request));

        return mapper.toRegisterResponse(user);
    }

    @Override
    public UserLoginResponse login (UserLoginRequest request){
        User user = repository.findByEmail(request.email())
                .orElseThrow(() -> new UnauthorizedException("E-mail ou senha inválidos."));
        if (!user.getPassword().equals(request.password())){
            throw new UnauthorizedException("E-mail ou senha inválidos.");
            
        }
        return mapper.toLoginResponse(user);
            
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
