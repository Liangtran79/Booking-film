package com.cinema.controller.api;

import com.cinema.entity.User;
import com.cinema.service.UserService;
import jakarta.servlet.http.HttpSession;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class ApiAuthController {

    private final UserService userService;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body, HttpSession session) {
        String email = body.get("email");
        String password = body.get("password");

        if (email == null || email.isBlank() || password == null || password.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Vui lòng nhập đầy đủ tài khoản và mật khẩu!"));
        }

        Optional<User> userOpt = userService.authenticate(email.trim(), password);
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Tài khoản hoặc mật khẩu không chính xác!"));
        }

        User user = userOpt.get();
        if (Boolean.FALSE.equals(user.getEmailVerified())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Tài khoản chưa kích hoạt email. Vui lòng kiểm tra hộp thư!"));
        }

        session.setAttribute("currentUser", user);
        return ResponseEntity.ok(toUserDto(user));
    }

    @GetMapping("/me")
    public ResponseEntity<?> me(HttpSession session) {
        User currentUser = (User) session.getAttribute("currentUser");
        if (currentUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Chưa đăng nhập"));
        }
        return ResponseEntity.ok(toUserDto(currentUser));
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpSession session) {
        session.invalidate();
        return ResponseEntity.ok(Map.of("message", "Đã đăng xuất thành công."));
    }

    @GetMapping("/verify")
    public ResponseEntity<?> verifyEmail(@RequestParam("token") String token) {
        boolean verified = userService.verifyEmail(token);
        if (verified) {
            return ResponseEntity.ok(Map.of("verified", true, "message", "Xác thực email thành công! Bạn có thể đăng nhập ngay."));
        }
        return ResponseEntity.badRequest()
                .body(Map.of("verified", false, "message", "Liên kết xác thực không hợp lệ hoặc đã hết hạn."));
    }

    @PostMapping("/resend-verification")
    public ResponseEntity<?> resendVerification(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        if (email == null || email.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Vui lòng nhập email."));
        }
        boolean sent = userService.resendVerificationEmail(email.trim());
        if (sent) {
            return ResponseEntity.ok(Map.of("message", "Đã gửi lại email xác thực!"));
        }
        return ResponseEntity.badRequest().body(Map.of("message", "Không tìm thấy tài khoản chưa kích hoạt với email này."));
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Map<String, String> body) {
        String username = body.get("username");
        String email = body.get("email");
        String password = body.get("password");

        if (username == null || username.isBlank() ||
                email == null || email.isBlank() ||
                password == null || password.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Vui lòng nhập đầy đủ thông tin!"));
        }

        try {
            User user = userService.register(
                    username.trim(),
                    email.trim(),
                    password,
                    "Customer",
                    false
            );
            return ResponseEntity.ok(toUserDto(user));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage() != null ? e.getMessage() : "Đăng ký thất bại!"));
        }
    }

    private Map<String, Object> toUserDto(User user) {
        Map<String, Object> dto = new HashMap<>();
        dto.put("id", user.getId());
        dto.put("username", user.getUsername());
        dto.put("email", user.getEmail());
        dto.put("role", user.getRole());
        dto.put("isStaff", user.getIsStaff());
        dto.put("emailVerified", user.getEmailVerified());
        return dto;
    }
}
