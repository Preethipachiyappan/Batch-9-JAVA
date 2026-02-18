package com.campus.booking.dto;

import com.campus.booking.enums.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class RegisterRequest {
    private String name;
    private String email;
    private String password;
    private String phone;
    private Role role; // Optional? Or let them register as Student/Staff. Admin should be pre-seeded
                       // or manual.
}
