package com.quizapp.controller;

import com.quizapp.dto.DashboardStats;
import com.quizapp.model.Role;
import com.quizapp.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/admin/stats")
public class DashboardController {

    @Autowired
    private SubjectRepository subjectRepository;

    @Autowired
    private TopicRepository topicRepository;

    @Autowired
    private QuestionRepository questionRepository;

    @Autowired
    private QuizRepository quizRepository;

    @Autowired
    private UserRepository userRepository;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<DashboardStats> getStats() {
        DashboardStats stats = DashboardStats.builder()
                .totalSubjects(subjectRepository.count())
                .totalTopics(topicRepository.count())
                .totalQuestions(questionRepository.count())
                .totalQuizzes(quizRepository.count())
                .totalStudents(userRepository.countByRole(Role.ROLE_STUDENT))
                .totalAdmins(userRepository.countByRole(Role.ROLE_ADMIN))
                .build();
        return ResponseEntity.ok(stats);
    }
}
