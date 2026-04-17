package com.quizapp.controller;

import com.quizapp.model.Question;
import com.quizapp.model.QuestionType;
import com.quizapp.model.Topic;
import com.quizapp.repository.QuestionRepository;
import com.quizapp.repository.TopicRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/questions")
public class QuestionController {
    @Autowired
    QuestionRepository questionRepository;

    @Autowired
    TopicRepository topicRepository;

    @GetMapping
    public List<Question> getAllQuestions() {
        return questionRepository.findAll();
    }

    @GetMapping("/topic/{topicId}")
    public List<Question> getQuestionsByTopic(@PathVariable Long topicId) {
        List<Question> questions = questionRepository.findByTopicId(topicId);
        System.out.println("Fetched " + questions.size() + " questions for topic ID: " + topicId);
        return questions;
    }

    @GetMapping("/subject/{subjectId}")
    public List<Question> getQuestionsBySubject(@PathVariable Long subjectId) {
        List<Question> questions = questionRepository.findByTopicSubjectId(subjectId);
        System.out.println("Fetched " + questions.size() + " questions for subject ID: " + subjectId);
        return questions;
    }

    @GetMapping("/stats")
    public ResponseEntity<?> getQuestionStats() {
        return ResponseEntity.ok(java.util.Map.of(
            "totalQuestions", questionRepository.count(),
            "status", "Healthy"
        ));
    }

    @PostMapping("/topic/{topicId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Question> createQuestion(@PathVariable Long topicId, @RequestBody Question question) {
        Topic topic = topicRepository.findById(topicId).orElse(null);
        if (topic == null) {
            return ResponseEntity.badRequest().build();
        }
        question.setTopic(topic);
        if (question.getType() == null && question.getCorrectAnswer() != null) {
            question.setType(QuestionType.MCQ);
        }
        return ResponseEntity.ok(questionRepository.save(question));
    }

    @PostMapping(value = "/bulk-upload/topic/{topicId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> bulkUploadQuestions(@PathVariable Long topicId, @RequestParam("file") MultipartFile file) {
        Topic topic = topicRepository.findById(topicId).orElse(null);
        if (topic == null || file.isEmpty()) {
            return ResponseEntity.badRequest().body("Invalid topic or empty file.");
        }

        List<Question> created = new ArrayList<>();
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8))) {
            List<String> lines = reader.lines().collect(Collectors.toList());
            if (lines.isEmpty()) {
                return ResponseEntity.badRequest().body("CSV file is empty.");
            }

            // Header format: text,type,mark,optionA,optionB,optionC,optionD,correctAnswer,codeSnippet
            for (int i = 1; i < lines.size(); i++) {
                try {
                    String line = lines.get(i).trim();
                    if (line.isEmpty()) continue;
                    List<String> columns = parseCsvLine(line);
                    if (columns.size() < 1) continue;

                    String text = columns.get(0).trim();
                    if (text.isEmpty()) continue;

                    String typeValue = columns.size() > 1 ? columns.get(1).trim().toUpperCase() : "MCQ";
                    Integer mark = 1;
                    if (columns.size() > 2) {
                        try {
                            mark = Integer.parseInt(columns.get(2).trim());
                        } catch (NumberFormatException ignored) {}
                    }

                    Question question = new Question();
                    question.setText(text);
                    try {
                        question.setType(QuestionType.valueOf(typeValue));
                    } catch (IllegalArgumentException e) {
                        question.setType(QuestionType.MCQ);
                    }
                    question.setMark(mark);
                    question.setTopic(topic);

                    if (question.getType() == QuestionType.MCQ) {
                        List<String> options = new ArrayList<>();
                        for (int idx = 3; idx < Math.min(columns.size(), 7); idx++) {
                            String option = columns.get(idx).trim();
                            if (!option.isEmpty()) options.add(option);
                        }
                        question.setOptions(options);
                        if (columns.size() > 7) {
                            question.setCorrectAnswer(columns.get(7).trim());
                        }
                        if (columns.size() > 8) {
                            question.setCodeSnippet(columns.get(8).trim());
                        }
                    } else {
                        if (columns.size() > 7) {
                            question.setCorrectAnswer(columns.get(7).trim());
                        }
                        if (columns.size() > 8) {
                            question.setCodeSnippet(columns.get(8).trim());
                        }
                    }

                    created.add(questionRepository.save(question));
                } catch (Exception rowEx) {
                    System.err.println("Error parsing row " + i + ": " + rowEx.getMessage());
                    // Continue with next row
                }
            }
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Failed to parse CSV upload: " + e.getMessage());
        }

        return ResponseEntity.ok(created);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteQuestion(@PathVariable Long id) {
        questionRepository.deleteById(id);
        return ResponseEntity.ok().build();
    }

    private List<String> parseCsvLine(String line) {
        List<String> values = new ArrayList<>();
        boolean inQuotes = false;
        StringBuilder current = new StringBuilder();
        for (int i = 0; i < line.length(); i++) {
            char c = line.charAt(i);
            if (c == '"') {
                inQuotes = !inQuotes;
            } else if (c == ',' && !inQuotes) {
                values.add(current.toString());
                current.setLength(0);
            } else {
                current.append(c);
            }
        }
        values.add(current.toString());
        return values;
    }
}
