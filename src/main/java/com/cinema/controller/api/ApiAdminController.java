package com.cinema.controller.api;

import com.cinema.dto.AiSqlResult;
import com.cinema.entity.Bill;
import com.cinema.entity.Category;
import com.cinema.entity.Movie;
import com.cinema.entity.Room;
import com.cinema.entity.Showtime;
import com.cinema.entity.User;
import com.cinema.service.BillService;
import com.cinema.service.MovieService;
import com.cinema.service.OllamaService;
import com.cinema.service.RoomService;
import com.cinema.service.ShowtimeService;
import com.cinema.service.TelegramService;
import com.cinema.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class ApiAdminController {

    private final MovieService movieService;
    private final RoomService roomService;
    private final ShowtimeService showtimeService;
    private final BillService billService;
    private final UserService userService;
    private final OllamaService ollamaService;
    private final TelegramService telegramService;

    @GetMapping("/dashboard")
    public ResponseEntity<?> getDashboard() {
        List<Movie> allMovies = movieService.getAllMovies();
        List<Movie> nowPlaying = movieService.getNowPlaying();
        List<Movie> comingSoon = movieService.getComingSoon();
        List<Bill> allBills = billService.getAllBills();
        List<User> allUsers = userService.getAllUsers();

        int totalTicketsSold = allBills.stream()
                .mapToInt(b -> b.getQuantity() != null ? b.getQuantity() : 1)
                .sum();

        long verifiedUsersCount = allUsers.stream()
                .filter(u -> Boolean.TRUE.equals(u.getEmailVerified()))
                .count();

        List<Bill> recentBills = allBills.stream()
                .sorted(Comparator.comparing(Bill::getId, Comparator.nullsLast(Comparator.reverseOrder())))
                .limit(8)
                .toList();

        List<Movie> recentMovies = allMovies.stream()
                .sorted(Comparator.comparing(Movie::getId, Comparator.nullsLast(Comparator.reverseOrder())))
                .limit(8)
                .toList();

        Map<String, Object> res = new HashMap<>();
        res.put("totalMovies", allMovies.size());
        res.put("nowPlayingCount", nowPlaying.size());
        res.put("comingSoonCount", comingSoon.size());
        res.put("totalRooms", roomService.getAllRooms().size());
        res.put("totalShowtimes", showtimeService.getAllShowtimes().size());
        res.put("totalBills", allBills.size());
        res.put("totalTicketsSold", totalTicketsSold);
        res.put("totalUsers", allUsers.size());
        res.put("verifiedUsersCount", verifiedUsersCount);
        res.put("totalRevenue", billService.getTotalRevenue());
        res.put("revenueByMovie", billService.getRevenueByMovie());
        res.put("recentBills", recentBills);
        res.put("recentMovies", recentMovies);
        return ResponseEntity.ok(res);
    }

    // --- MOVIES ---

    @GetMapping("/movies")
    public ResponseEntity<List<Movie>> getMovies() {
        return ResponseEntity.ok(movieService.getAllMovies());
    }

    @GetMapping("/categories")
    public ResponseEntity<List<Category>> getCategories() {
        return ResponseEntity.ok(movieService.getAllCategories());
    }

    @PostMapping("/movies")
    public ResponseEntity<?> createMovie(
            @RequestParam("title") String title,
            @RequestParam(value = "categoryId", required = false) Integer categoryId,
            @RequestParam(value = "releaseDate", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate releaseDate,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam(value = "imageFile", required = false) MultipartFile imageFile) {
        try {
            Movie movie = new Movie();
            movie.setTitle(title);
            movie.setReleaseDate(releaseDate);
            movie.setDescription(description);
            if (categoryId != null) {
                movieService.getCategoryById(categoryId).ifPresent(movie::setCategory);
            }
            return ResponseEntity.ok(movieService.saveMovie(movie, imageFile));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PutMapping("/movies/{id}")
    public ResponseEntity<?> updateMovie(
            @PathVariable Integer id,
            @RequestParam("title") String title,
            @RequestParam(value = "categoryId", required = false) Integer categoryId,
            @RequestParam(value = "releaseDate", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate releaseDate,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam(value = "imageFile", required = false) MultipartFile imageFile) {
        try {
            return ResponseEntity.ok(movieService.updateMovie(id, title, categoryId, releaseDate, description, imageFile));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @DeleteMapping("/movies/{id}")
    public ResponseEntity<?> deleteMovie(@PathVariable Integer id) {
        movieService.deleteMovie(id);
        return ResponseEntity.ok(Map.of("message", "Đã xóa phim."));
    }

    // --- ROOMS ---

    @GetMapping("/rooms")
    public ResponseEntity<List<Room>> getRooms() {
        return ResponseEntity.ok(roomService.getAllRooms());
    }

    @PostMapping("/rooms")
    public ResponseEntity<?> createRoom(@RequestBody Map<String, String> body) {
        String name = body.get("name");
        if (name == null || name.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Tên phòng không được để trống."));
        }
        Room room = new Room();
        room.setName(name.trim());
        return ResponseEntity.ok(roomService.saveRoom(room));
    }

    @PutMapping("/rooms/{id}")
    public ResponseEntity<?> updateRoom(@PathVariable Integer id, @RequestBody Map<String, String> body) {
        String name = body.get("name");
        if (name == null || name.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Tên phòng không được để trống."));
        }
        return ResponseEntity.ok(roomService.updateRoom(id, name.trim()));
    }

    @DeleteMapping("/rooms/{id}")
    public ResponseEntity<?> deleteRoom(@PathVariable Integer id) {
        roomService.deleteRoom(id);
        return ResponseEntity.ok(Map.of("message", "Đã xóa phòng chiếu."));
    }

    // --- SHOWTIMES ---

    @GetMapping("/showtimes")
    public ResponseEntity<List<Showtime>> getShowtimes() {
        return ResponseEntity.ok(showtimeService.getAllShowtimes());
    }

    @PostMapping("/showtimes")
    public ResponseEntity<?> createShowtime(@RequestBody Map<String, Object> body) {
        try {
            Integer movieId = Integer.valueOf(body.get("movieId").toString());
            Integer roomId = Integer.valueOf(body.get("roomId").toString());
            LocalDate showDate = LocalDate.parse(body.get("showDate").toString());
            String timeStr = body.get("startTime").toString();
            LocalTime startTime = LocalTime.parse(timeStr.length() == 5 ? timeStr + ":00" : timeStr);
            BigDecimal price = new BigDecimal(body.get("price").toString());
            return ResponseEntity.ok(showtimeService.createShowtime(movieId, roomId, showDate, startTime, price));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Dữ liệu suất chiếu không hợp lệ: " + e.getMessage()));
        }
    }

    @PutMapping("/showtimes/{id}")
    public ResponseEntity<?> updateShowtime(@PathVariable Integer id, @RequestBody Map<String, Object> body) {
        try {
            Integer movieId = Integer.valueOf(body.get("movieId").toString());
            Integer roomId = Integer.valueOf(body.get("roomId").toString());
            LocalDate showDate = LocalDate.parse(body.get("showDate").toString());
            String timeStr = body.get("startTime").toString();
            LocalTime startTime = LocalTime.parse(timeStr.length() == 5 ? timeStr + ":00" : timeStr);
            BigDecimal price = new BigDecimal(body.get("price").toString());
            return ResponseEntity.ok(showtimeService.updateShowtime(id, movieId, roomId, showDate, startTime, price));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Dữ liệu suất chiếu không hợp lệ: " + e.getMessage()));
        }
    }

    @DeleteMapping("/showtimes/{id}")
    public ResponseEntity<?> deleteShowtime(@PathVariable Integer id) {
        showtimeService.deleteShowtime(id);
        return ResponseEntity.ok(Map.of("message", "Đã xóa suất chiếu."));
    }

    // --- BILLS ---

    @GetMapping("/bills")
    public ResponseEntity<?> getBills(
            @RequestParam(value = "keyword", required = false) String keyword,
            @RequestParam(value = "page", defaultValue = "0") int page,
            @RequestParam(value = "size", defaultValue = "10") int size) {
        PageRequest pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "id"));
        Page<Bill> billPage = (keyword != null && !keyword.isBlank())
                ? billService.searchBillsPaginated(keyword.trim(), pageable)
                : billService.getBillsPaginated(pageable);

        Map<String, Object> res = new HashMap<>();
        res.put("content", billPage.getContent());
        res.put("totalElements", billPage.getTotalElements());
        res.put("totalPages", billPage.getTotalPages());
        res.put("number", billPage.getNumber());
        return ResponseEntity.ok(res);
    }

    @PostMapping("/bills")
    public ResponseEntity<?> createBill(@RequestBody Map<String, Object> body) {
        try {
            Integer showtimeId = Integer.valueOf(body.get("showtimeId").toString());
            Integer userId = body.get("userId") != null && !body.get("userId").toString().isBlank()
                    ? Integer.valueOf(body.get("userId").toString()) : null;
            String seats = body.get("seats").toString();
            Integer quantity = Integer.valueOf(body.get("quantity").toString());
            BigDecimal totalAmount = new BigDecimal(body.get("totalAmount").toString());
            String guestName = body.get("guestName") != null ? body.get("guestName").toString() : "";
            String guestEmail = body.get("guestEmail") != null ? body.get("guestEmail").toString() : "";
            String guestPhone = body.get("guestPhone") != null ? body.get("guestPhone").toString() : "";
            return ResponseEntity.ok(billService.createBill(showtimeId, userId, seats, quantity, totalAmount, guestName, guestEmail, guestPhone));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PutMapping("/bills/{id}")
    public ResponseEntity<?> updateBill(@PathVariable Integer id, @RequestBody Map<String, Object> body) {
        try {
            Integer showtimeId = Integer.valueOf(body.get("showtimeId").toString());
            String seats = body.get("seats").toString();
            Integer quantity = Integer.valueOf(body.get("quantity").toString());
            BigDecimal totalAmount = new BigDecimal(body.get("totalAmount").toString());
            String guestName = body.get("guestName") != null ? body.get("guestName").toString() : "";
            String guestEmail = body.get("guestEmail") != null ? body.get("guestEmail").toString() : "";
            String guestPhone = body.get("guestPhone") != null ? body.get("guestPhone").toString() : "";
            return ResponseEntity.ok(billService.updateBill(id, showtimeId, seats, quantity, totalAmount, guestName, guestEmail, guestPhone));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @DeleteMapping("/bills/{id}")
    public ResponseEntity<?> deleteBill(@PathVariable Integer id) {
        billService.deleteBill(id);
        return ResponseEntity.ok(Map.of("message", "Đã xóa hóa đơn."));
    }

    // --- USERS ---

    @GetMapping("/users")
    public ResponseEntity<List<Map<String, Object>>> getUsers() {
        return ResponseEntity.ok(userService.getAllUsers().stream().map(this::toUserDto).toList());
    }

    @PostMapping("/users")
    public ResponseEntity<?> createUser(@RequestBody Map<String, Object> body) {
        try {
            String username = body.get("username").toString();
            String email = body.get("email").toString();
            String password = body.get("password").toString();
            String role = body.get("role") != null ? body.get("role").toString() : "Customer";
            Boolean isStaff = body.get("isStaff") != null && Boolean.parseBoolean(body.get("isStaff").toString());
            User user = userService.register(username, email, password, role, isStaff);
            return ResponseEntity.ok(toUserDto(user));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PutMapping("/users/{id}")
    public ResponseEntity<?> updateUser(@PathVariable Integer id, @RequestBody Map<String, Object> body) {
        try {
            String username = body.get("username").toString();
            String email = body.get("email").toString();
            String role = body.get("role") != null ? body.get("role").toString() : "Customer";
            Boolean isStaff = body.get("isStaff") != null && Boolean.parseBoolean(body.get("isStaff").toString());
            User user = userService.updateUser(id, username, email, role, isStaff);
            if (body.get("newPassword") != null && !body.get("newPassword").toString().isBlank()) {
                userService.updatePassword(id, body.get("newPassword").toString());
            }
            return ResponseEntity.ok(toUserDto(user));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Integer id) {
        userService.deleteUser(id);
        return ResponseEntity.ok(Map.of("message", "Đã xóa người dùng."));
    }

    // --- OLLAMA AI ---

    @GetMapping("/ai/status")
    public ResponseEntity<?> getAiStatus() {
        return ResponseEntity.ok(Map.of(
                "available", ollamaService.isAvailable(),
                "model", ollamaService.getConfiguredModel()
        ));
    }

    @PostMapping("/ai/sql")
    public ResponseEntity<AiSqlResult> runAiSql(@RequestBody Map<String, String> body) {
        String question = body.getOrDefault("question", "");
        return ResponseEntity.ok(ollamaService.queryDatabaseWithAi(question));
    }

    @PostMapping("/ai/promo/generate")
    public ResponseEntity<?> generatePromo(@RequestBody Map<String, Integer> body) {
        Integer movieId = body.get("movieId");
        if (movieId == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Vui lòng chọn phim."));
        }
        Movie movie = movieService.getMovieById(movieId).orElse(null);
        if (movie == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Không tìm thấy phim ID: " + movieId));
        }
        try {
            String draft = ollamaService.generateMoviePromo(movie);
            return ResponseEntity.ok(Map.of("draft", draft));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(Map.of("message", "Lỗi sinh nội dung từ Ollama: " + e.getMessage()));
        }
    }

    @PostMapping("/ai/promo/send")
    public ResponseEntity<?> sendPromo(@RequestBody Map<String, String> body) {
        String promoText = body.get("promoText");
        if (promoText == null || promoText.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Nội dung tin nhắn không được để trống."));
        }
        telegramService.sendMessage(promoText.trim());
        return ResponseEntity.ok(Map.of("message", "Đã gửi bài quảng bá phim qua Telegram Bot thành công!"));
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
