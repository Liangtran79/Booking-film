package com.cinema.controller.api;

import com.cinema.dto.BookingRequestDto;
import com.cinema.entity.Bill;
import com.cinema.entity.Movie;
import com.cinema.entity.Room;
import com.cinema.service.BillService;
import com.cinema.service.MovieService;
import com.cinema.service.RoomService;
import com.cinema.service.TelegramService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
public class ApiBookingController {

    private final BillService billService;
    private final MovieService movieService;
    private final RoomService roomService;
    private final TelegramService telegramService;

    @PostMapping
    public ResponseEntity<?> createBooking(@RequestBody BookingRequestDto request) {
        if (request.getShowtimeId() == null ||
                request.getSelectedSeats() == null ||
                request.getSelectedSeats().isBlank()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Thiếu thông tin suất chiếu hoặc ghế ngồi."));
        }

        List<String> seatsList = Arrays.stream(request.getSelectedSeats().split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .toList();

        if (seatsList.isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Danh sách ghế không hợp lệ."));
        }

        BigDecimal totalAmount = request.getTotalPrice() != null
                ? request.getTotalPrice()
                : BigDecimal.ZERO;

        Bill bill = billService.createBill(
                request.getShowtimeId(),
                request.getUserId(),
                String.join(",", seatsList),
                seatsList.size(),
                totalAmount,
                request.getGuestName(),
                request.getGuestEmail(),
                request.getGuestPhone()
        );

        try {
            Movie movie = request.getMovieId() != null
                    ? movieService.getMovieById(request.getMovieId()).orElse(null)
                    : null;
            Room room = request.getRoomId() != null
                    ? roomService.getRoomById(request.getRoomId()).orElse(null)
                    : null;
            if (movie != null && room != null) {
                telegramService.sendBookingAlert(
                        bill,
                        movie,
                        room,
                        bill.getSeats(),
                        request.getDate() != null ? request.getDate() : "",
                        request.getTime() != null ? request.getTime() : ""
                );
            }
        } catch (Exception ignored) {
            // Do not fail API response if Telegram notification fails
        }

        Map<String, Object> response = new HashMap<>();
        response.put("id", bill.getId());
        response.put("seats", bill.getSeats());
        response.put("quantity", bill.getQuantity());
        response.put("totalAmount", bill.getTotalAmount());
        response.put("guestName", bill.getGuestName());
        response.put("guestEmail", bill.getGuestEmail());
        response.put("guestPhone", bill.getGuestPhone());
        response.put("paymentMethod", request.getPaymentMethod() != null ? request.getPaymentMethod() : "momo");

        return ResponseEntity.ok(response);
    }
}
