package com.quizapp.repository;

import com.quizapp.model.Attempt;
import com.quizapp.model.User;
import com.quizapp.model.Quiz;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface AttemptRepository extends JpaRepository<Attempt, Long> {
    List<Attempt> findByStudent(User student);
    Optional<Attempt> findByStudentAndQuiz(User student, Quiz quiz);
}
