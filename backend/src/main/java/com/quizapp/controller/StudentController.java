package com.quizapp.controller;

import com.quizapp.model.*;
import com.quizapp.repository.AttemptRepository;
import com.quizapp.repository.QuizRepository;
import com.quizapp.repository.ResultRepository;
import com.quizapp.repository.UserRepository;
import com.quizapp.security.UserDetailsImpl;
import com.quizapp.service.QuizService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/student")
public class StudentController {
    @Autowired
    private QuizRepository quizRepository;

    @Autowired
    private AttemptRepository attemptRepository;

    @Autowired
    private ResultRepository resultRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private QuizService quizService;

    @GetMapping("/quizzes/today")
    public List<Quiz> getTodayQuizzes() {
        return quizRepository.findUpcomingQuizzes(LocalDateTime.now().minusHours(24));
    }

    @PostMapping("/quiz/{quizId}/start")
    public ResponseEntity<?> startQuiz(@PathVariable Long quizId) {
        UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        User student = userRepository.findById(userDetails.getId()).orElse(null);
        Quiz quiz = quizRepository.findById(quizId).orElse(null);

        if (student == null || quiz == null) return ResponseEntity.badRequest().build();

        LocalDateTime now = LocalDateTime.now();
        LocalDateTime startTime = quiz.getScheduledTime();
        LocalDateTime endTime = (startTime != null && quiz.getDurationInMinutes() != null) 
                                ? startTime.plusMinutes(quiz.getDurationInMinutes()) 
                                : null;

        if (startTime != null && now.isBefore(startTime)) {
            return ResponseEntity.badRequest().body("Quiz has not started yet. Schedule: " + startTime);
        }
        if (endTime != null && now.isAfter(endTime)) {
            return ResponseEntity.badRequest().body("Quiz has already ended.");
        }

        Optional<Attempt> existingAttempt = attemptRepository.findByStudentAndQuiz(student, quiz);
        if (existingAttempt.isPresent() && existingAttempt.get().getIsSubmitted()) {
            return ResponseEntity.badRequest().body("You have already submitted this quiz.");
        }

        Attempt attempt = existingAttempt.orElse(Attempt.builder()
                .student(student)
                .quiz(quiz)
                .startTime(LocalDateTime.now())
                .isSubmitted(false)
                .build());

        return ResponseEntity.ok(attemptRepository.save(attempt));
    }

    @PostMapping("/quiz/{quizId}/submit")
    public ResponseEntity<?> submitQuiz(@PathVariable Long quizId, @RequestBody Attempt attemptData) {
        UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        User student = userRepository.findById(userDetails.getId()).orElse(null);
        Quiz quiz = quizRepository.findById(quizId).orElse(null);

        if (student == null || quiz == null) return ResponseEntity.badRequest().build();

        Attempt attempt = attemptRepository.findByStudentAndQuiz(student, quiz)
                .orElse(null);

        if (attempt == null) return ResponseEntity.notFound().build();
        if (attempt.getIsSubmitted()) return ResponseEntity.badRequest().body("Quiz already submitted.");

        attempt.setAnswers(attemptData.getAnswers());
        Result result = quizService.submitQuiz(attempt);

        return ResponseEntity.ok(result);
    }

    @GetMapping("/results")
    public List<Result> getMyResults() {
        UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        User student = userRepository.findById(userDetails.getId()).orElse(null);
        if (student == null) return List.of();

        List<Result> results = resultRepository.findByStudent(student);
        List<Quiz> allPastQuizzes = quizRepository.findAll().stream()
                .filter(q -> q.getScheduledTime() != null && q.getScheduledTime().plusMinutes(q.getDurationInMinutes() != null ? q.getDurationInMinutes() : 0).isBefore(LocalDateTime.now()))
                .filter(q -> q.getIsActive())
                .collect(java.util.stream.Collectors.toList());

        // For quizzes not in results, create "MISSED" placeholder results (not saved to DB, just for UI)
        for (Quiz quiz : allPastQuizzes) {
            boolean attempted = results.stream().anyMatch(r -> r.getAttempt().getQuiz().getId().equals(quiz.getId()));
            if (!attempted) {
                Result missed = new Result();
                missed.setCalculationDate(quiz.getScheduledTime());
                missed.setStatus(QuizStatus.MISSED);
                missed.setTotalMarks(0);
                missed.setObtainedMarks(0);
                missed.setPercentage(0.0);
                
                // We need a dummy attempt for the UI to read title etc.
                Attempt dummy = new Attempt();
                dummy.setQuiz(quiz);
                missed.setAttempt(dummy);
                
                results.add(missed);
            }
        }

        return results;
    }
}
