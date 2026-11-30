package com.khotclasses.backend.dto.admin;

import lombok.Data;

@Data
public class StudentRegistrationDto {
    private String name;
    private String email;
    private String password;
    private String standard;
    private String division;
    private String mobileNumber;
    private String parentName;
    private String parentContact;
}
