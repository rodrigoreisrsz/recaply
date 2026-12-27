package com.recaply.app.controller;

import com.recaply.app.dto.login.UserLoginRequest;
import com.recaply.app.dto.login.UserLoginResponse;
import com.recaply.app.dto.request.UserRegisterRequest;
import com.recaply.app.dto.request.UserRegisterResponse;
import com.recaply.app.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/")
public class UserController {
    private final UserService service;
    public UserController(UserService service) { this.service = service; }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public UserRegisterResponse register(@Valid @RequestBody UserRegisterRequest request){
        return service.register(request);
    }
    @PostMapping("/login")
    public UserLoginResponse login(@Valid @RequestBody UserLoginRequest request){
        return service.login(request);

    }
}
