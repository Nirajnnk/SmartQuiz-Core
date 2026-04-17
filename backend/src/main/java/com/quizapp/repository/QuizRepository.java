package com.quizapp.repository;

import com.quizapp.model.Quiz;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.time.LocalDateTime;
import java.util.List;

public interface QuizRepository extends JpaRepository<Quiz, Long> {
    @Query("SELECT q FROM Quiz q WHERE q.scheduledTime >= :startOfDay AND q.scheduledTime <= :endOfDay AND q.isActive = true")
    List<Quiz> findQuizzesByDate(LocalDateTime startOfDay, LocalDateTime endOfDay);

    @Query("SELECT q FROM Quiz q WHERE q.scheduledTime >= :now AND q.isActive = true ORDER BY q.scheduledTime ASC")
    List<Quiz> findUpcomingQuizzes(LocalDateTime now);
}
