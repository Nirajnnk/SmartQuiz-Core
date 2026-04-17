package com.quizapp.service;

import com.quizapp.model.*;
import com.quizapp.repository.AttemptRepository;
import com.quizapp.repository.ResultRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.Map;

@Service
public class QuizService {
    @Autowired
    private AttemptRepository attemptRepository;

    @Autowired
    private ResultRepository resultRepository;

    @Transactional
    public Result submitQuiz(Attempt attempt) {
        Quiz quiz = attempt.getQuiz();
        Map<Long, String> studentAnswers = attempt.getAnswers();
        
        int totalMarks = 0;
        int obtainedMarks = 0;

        for (Question question : quiz.getQuestions()) {
            totalMarks += question.getMark();
            String studentAnswer = studentAnswers.get(question.getId());
            
            if (studentAnswer != null && studentAnswer.equalsIgnoreCase(question.getCorrectAnswer())) {
                obtainedMarks += question.getMark();
            }
        }

        Result result = resultRepository.findByAttempt(attempt)
                .orElse(new Result());
        
        result.setAttempt(attempt);
        result.setTotalMarks(totalMarks);
        result.setObtainedMarks(obtainedMarks);
        result.setPercentage((double) obtainedMarks / totalMarks * 100);
        result.setStatus(QuizStatus.COMPLETED);
        result.setCalculationDate(LocalDateTime.now());

        attempt.setIsSubmitted(true);
        attempt.setEndTime(LocalDateTime.now());
        attemptRepository.save(attempt);

        return resultRepository.save(result);
    }
}
