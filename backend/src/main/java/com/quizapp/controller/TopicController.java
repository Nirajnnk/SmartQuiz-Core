package com.quizapp.controller;

import com.quizapp.model.Topic;
import com.quizapp.model.Subject;
import com.quizapp.repository.TopicRepository;
import com.quizapp.repository.SubjectRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/topics")
public class TopicController {
    @Autowired
    TopicRepository topicRepository;

    @Autowired
    SubjectRepository subjectRepository;

    @GetMapping
    public List<Topic> getAllTopics() {
        return topicRepository.findAll();
    }

    @GetMapping("/subject/{subjectId}")
    public List<Topic> getTopicsBySubject(@PathVariable Long subjectId) {
        return topicRepository.findBySubjectId(subjectId);
    }

    @PostMapping("/subject/{subjectId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Topic> createTopic(@PathVariable Long subjectId, @RequestBody Topic topic) {
        Subject subject = subjectRepository.findById(subjectId)
                .orElse(null);
        if (subject == null) {
            return ResponseEntity.badRequest().build();
        }
        topic.setSubject(subject);
        return ResponseEntity.ok(topicRepository.save(topic));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteTopic(@PathVariable Long id) {
        topicRepository.deleteById(id);
        return ResponseEntity.ok().build();
    }
}
