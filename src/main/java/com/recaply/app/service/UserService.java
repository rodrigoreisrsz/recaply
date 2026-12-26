package com.recaply.app.service;


import com.recaply.app.dto.login.UserLoginRequest;
import com.recaply.app.dto.login.UserLoginResponse;
import com.recaply.app.dto.request.UserRegisterRequest;
import com.recaply.app.dto.request.UserRegisterResponse;

public interface UserService {
    UserRegisterResponse register(UserRegisterRequest request);
    UserLoginResponse login (UserLoginRequest request);

}
