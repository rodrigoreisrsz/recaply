package com.recaply.app.mapper;

import com.recaply.app.dto.login.UserLoginResponse;
import com.recaply.app.dto.request.UserRegisterRequest;
import com.recaply.app.dto.request.UserRegisterResponse;
import com.recaply.app.entity.User;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface UserMapper {
    @Mapping(target = "userId", ignore = true)
    @Mapping(target = "role", ignore = true)
    User toEntity(UserRegisterRequest request);

    @Mapping(target = "user_id", source = "userId")
    UserRegisterResponse toRegisterResponse(User user);
    @Mapping(target = "user_id", source = "user.userId")
    UserLoginResponse toLoginResponse(User user, String token);

}
