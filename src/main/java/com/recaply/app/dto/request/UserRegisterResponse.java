package com.recaply.app.dto.request;

public record UserRegisterResponse (
        Integer user_id, String name, String email
){}
