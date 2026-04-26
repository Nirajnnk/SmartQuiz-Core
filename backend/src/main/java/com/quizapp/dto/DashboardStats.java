package com.quizapp.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DashboardStats {
    private long totalSubjects;
    private long totalTopics;
    private long totalQuestions;
    private long totalQuizzes;
    private long totalStudents;
    private long totalAdmins;
}
