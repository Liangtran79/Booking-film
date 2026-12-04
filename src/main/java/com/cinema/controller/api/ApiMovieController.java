package com.cinema.controller.api;

import com.cinema.entity.Category;
import com.cinema.entity.Movie;
import com.cinema.service.MovieService;
import com.cinema.service.ShowtimeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ApiMovieController {

    private final MovieService movieService;
    private final ShowtimeService showtimeService;

    @GetMapping("/movies")
    public ResponseEntity<List<Movie>> getAllMovies(
            @RequestParam(value = "categoryId", required = false) Integer categoryId,
            @RequestParam(value = "keyword", required = false) String keyword) {
        List<Movie> movies = (keyword != null && !keyword.isBlank())
                ? movieService.searchMovies(keyword.trim())
                : movieService.getAllMovies();

        if (categoryId != null) {
            movies = movies.stream()
                    .filter(m -> m.getCategory() != null && categoryId.equals(m.getCategory().getId()))
                    .toList();
        }
        return ResponseEntity.ok(movies);
    }

    @GetMapping("/movies/now-playing")
    public ResponseEntity<List<Movie>> getNowPlaying() {
        return ResponseEntity.ok(movieService.getNowPlaying());
    }

    @GetMapping("/movies/coming-soon")
    public ResponseEntity<List<Movie>> getComingSoon() {
        return ResponseEntity.ok(movieService.getComingSoon());
    }

    @GetMapping("/movies/{id}")
    public ResponseEntity<Movie> getMovieById(@PathVariable Integer id) {
        return movieService.getMovieById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/movies/{id}/detail")
    public ResponseEntity<?> getMovieDetail(@PathVariable Integer id) {
        Optional<Movie> movieOpt = movieService.getMovieById(id);
        if (movieOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        Movie movie = movieOpt.get();
        Integer categoryId = movie.getCategory() != null ? movie.getCategory().getId() : null;
        List<Movie> related = categoryId != null
                ? movieService.getRelatedMovies(categoryId, id, 6)
                : List.of();
        Map<String, Object> res = new HashMap<>();
        res.put("movie", movie);
        res.put("relatedMovies", related);
        res.put("showDates", showtimeService.getShowDatesForMovie(id));
        return ResponseEntity.ok(res);
    }

    @GetMapping("/categories")
    public ResponseEntity<List<Category>> getAllCategories() {
        return ResponseEntity.ok(movieService.getAllCategories());
    }
}
