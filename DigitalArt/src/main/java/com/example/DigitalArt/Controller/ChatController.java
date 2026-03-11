package com.example.DigitalArt.Controller;

import com.example.DigitalArt.Entity.ChatMessage;
import com.example.DigitalArt.Repository.ChatMessageRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/chat")
@CrossOrigin(origins = "http://localhost:5173")
@SuppressWarnings("null")
public class ChatController {

    @Autowired
    private ChatMessageRepository chatMessageRepository;

    @GetMapping("/{requestId}")
    public List<ChatMessage> getMessages(@PathVariable Long requestId) {
        return chatMessageRepository.findByCustomRequestIdOrderByTimestampAsc(requestId);
    }

    @PostMapping
    public ChatMessage sendMessage(@RequestBody @io.micrometer.common.lang.NonNull ChatMessage message) {
        return chatMessageRepository.save(message);
    }
}
