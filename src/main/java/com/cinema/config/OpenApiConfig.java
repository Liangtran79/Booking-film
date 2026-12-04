package com.cinema.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI cinemaMobileOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Cinema Booking - Mobile REST API")
                        .description("Tài liệu REST API dùng chung nghiệp vụ với hệ thống Web booking-film cho app Flutter MVVM")
                        .version("1.0.0"));
    }
}
