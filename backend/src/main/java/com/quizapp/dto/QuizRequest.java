package com.quizapp.dto;

import lombok.Data;
import java.util.List;

@Data
public class QuizRequest {
    private String title;
    private Long subjectId;
    private Long topicId;
    private List<Long> questionIds;
    private Integer durationInMinutes;
    private String scheduledTime;
    private Boolean isActive;
    private Integer numberOfQuestions;
}
