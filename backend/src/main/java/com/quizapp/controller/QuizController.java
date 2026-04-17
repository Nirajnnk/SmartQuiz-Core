package com.quizapp.controller;

import com.quizapp.dto.QuizRequest;
import com.quizapp.model.Question;
import com.quizapp.model.Quiz;
import com.quizapp.model.Subject;
import com.quizapp.model.Topic;
import com.quizapp.repository.QuestionRepository;
import com.quizapp.repository.QuizRepository;
import com.quizapp.repository.SubjectRepository;
import com.quizapp.repository.TopicRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/quizzes")
public class QuizController {
    @Autowired
    QuizRepository quizRepository;

    @Autowired
    SubjectRepository subjectRepository;

    @Autowired
    TopicRepository topicRepository;

    @Autowired
    QuestionRepository questionRepository;

    private static final DateTimeFormatter DATE_TIME_FORMATTER = DateTimeFormatter.ISO_LOCAL_DATE_TIME;

    @GetMapping
    public List<Quiz> getAllQuizzes() {
        return quizRepository.findAll();
    }

    @GetMapping("/today")
    public List<Quiz> getTodayQuizzes() {
        LocalDateTime startOfDay = LocalDateTime.now().withHour(0).withMinute(0).withSecond(0).withNano(0);
        LocalDateTime endOfDay = LocalDateTime.now().withHour(23).withMinute(59).withSecond(59).withNano(999999999);
        return quizRepository.findQuizzesByDate(startOfDay, endOfDay);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> createQuiz(@RequestBody QuizRequest request) {
        if (request.getTitle() == null || request.getTitle().isBlank()) {
            return ResponseEntity.badRequest().body("Quiz title is required.");
        }

        Subject subject = subjectRepository.findById(request.getSubjectId()).orElse(null);
        Topic topic = topicRepository.findById(request.getTopicId()).orElse(null);
        if (subject == null || topic == null) {
            return ResponseEntity.badRequest().body("Invalid subject or topic.");
        }

        List<Question> questions;
        if (request.getQuestionIds() != null && !request.getQuestionIds().isEmpty()) {
            questions = questionRepository.findByIdIn(request.getQuestionIds());
        } else if (request.getNumberOfQuestions() != null && request.getNumberOfQuestions() > 0) {
            questions = questionRepository.findByTopicId(topic.getId());
            if (questions.size() < request.getNumberOfQuestions()) {
                return ResponseEntity.badRequest().body("Not enough questions available in this topic. Available: " + questions.size());
            }
            Collections.shuffle(questions);
            questions = questions.subList(0, request.getNumberOfQuestions());
        } else {
            return ResponseEntity.badRequest().body("Either question IDs or number of questions must be provided.");
        }

        if (questions.isEmpty()) {
            return ResponseEntity.badRequest().body("No valid questions found for the given criteria.");
        }

        LocalDateTime scheduledTime;
        try {
            scheduledTime = parseScheduledTime(request.getScheduledTime());
            if (scheduledTime != null && scheduledTime.isBefore(LocalDateTime.now().minusMinutes(1))) {
                // Allow a small margin for network latency
                return ResponseEntity.badRequest().body("Cannot schedule a quiz in the past.");
            }
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Invalid date format. Expected YYYY-MM-DDTHH:mm");
        }

        Quiz quiz = Quiz.builder()
                .title(request.getTitle())
                .subject(subject)
                .topic(topic)
                .questions(questions)
                .durationInMinutes(request.getDurationInMinutes() != null ? request.getDurationInMinutes() : 60)
                .scheduledTime(scheduledTime)
                .isActive(request.getIsActive() == null ? true : request.getIsActive())
                .build();

        return ResponseEntity.ok(quizRepository.save(quiz));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateQuiz(@PathVariable Long id, @RequestBody QuizRequest request) {
        Quiz quiz = quizRepository.findById(id).orElse(null);
        if (quiz == null) return ResponseEntity.notFound().build();

        Subject subject = subjectRepository.findById(request.getSubjectId()).orElse(null);
        Topic topic = topicRepository.findById(request.getTopicId()).orElse(null);
        if (subject == null || topic == null) {
            return ResponseEntity.badRequest().body("Invalid subject or topic.");
        }

        List<Question> questions;
        if (request.getQuestionIds() != null && !request.getQuestionIds().isEmpty()) {
            questions = questionRepository.findByIdIn(request.getQuestionIds());
        } else if (request.getNumberOfQuestions() != null && request.getNumberOfQuestions() > 0) {
            questions = questionRepository.findByTopicId(topic.getId());
            if (questions.size() < request.getNumberOfQuestions()) {
                return ResponseEntity.badRequest().body("Not enough questions available in this topic. Available: " + questions.size());
            }
            Collections.shuffle(questions);
            questions = questions.subList(0, request.getNumberOfQuestions());
        } else {
             // If neither provided, keep existing questions
             questions = quiz.getQuestions();
        }

        if (questions != null && questions.isEmpty()) {
            return ResponseEntity.badRequest().body("No valid questions found for the given criteria.");
        }

        LocalDateTime scheduledTime;
        try {
            scheduledTime = parseScheduledTime(request.getScheduledTime());
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Invalid date format. Expected YYYY-MM-DDTHH:mm");
        }

        quiz.setTitle(request.getTitle());
        quiz.setSubject(subject);
        quiz.setTopic(topic);
        quiz.setQuestions(questions);
        quiz.setDurationInMinutes(request.getDurationInMinutes() != null ? request.getDurationInMinutes() : quiz.getDurationInMinutes());
        quiz.setScheduledTime(scheduledTime);
        quiz.setIsActive(request.getIsActive() == null ? true : request.getIsActive());

        return ResponseEntity.ok(quizRepository.save(quiz));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteQuiz(@PathVariable Long id) {
        quizRepository.deleteById(id);
        return ResponseEntity.ok().build();
    }

    private LocalDateTime parseScheduledTime(String scheduledTime) {
        if (scheduledTime == null || scheduledTime.isBlank()) return null;
        String formattedTime = scheduledTime.replace(" ", "T");
        if (formattedTime.length() == 16) {
            formattedTime = formattedTime + ":00";
        }
        return LocalDateTime.parse(formattedTime, DATE_TIME_FORMATTER);
    }
}
