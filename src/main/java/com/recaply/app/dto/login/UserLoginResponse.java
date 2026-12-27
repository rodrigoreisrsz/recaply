package com.recaply.app.dto.login;

public record UserLoginResponse (
      Integer user_id, String name, String email, String token
){
}
