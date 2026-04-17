package com.quizapp.repository;

import com.quizapp.model.Result;
import com.quizapp.model.User;
import com.quizapp.model.Attempt;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;
import java.util.Optional;

public interface ResultRepository extends JpaRepository<Result, Long> {
    @Query("SELECT r FROM Result r JOIN r.attempt a WHERE a.student = :student")
    List<Result> findByStudent(User student);
    
    Optional<Result> findByAttempt(Attempt attempt);
}
