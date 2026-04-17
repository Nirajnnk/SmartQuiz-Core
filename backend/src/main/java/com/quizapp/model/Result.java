package com.quizapp.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "results")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Result {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "attempt_id")
    private Attempt attempt;

    private Integer totalMarks;
    private Integer obtainedMarks;
    private Double percentage;

    @Enumerated(EnumType.STRING)
    private QuizStatus status; // COMPLETED, MISSED

    private LocalDateTime calculationDate;
}

