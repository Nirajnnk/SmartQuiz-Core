package com.quizapp.repository;

import com.quizapp.model.Question;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface QuestionRepository extends JpaRepository<Question, Long> {
    @Query("SELECT q FROM Question q JOIN FETCH q.topic t WHERE t.id = :topicId")
    List<Question> findByTopicId(@org.springframework.data.repository.query.Param("topicId") Long topicId);

    @Query("SELECT q FROM Question q JOIN FETCH q.topic t JOIN FETCH t.subject s WHERE s.id = :subjectId")
    List<Question> findByTopicSubjectId(@org.springframework.data.repository.query.Param("subjectId") Long subjectId);

    List<Question> findByIdIn(List<Long> ids);
}
