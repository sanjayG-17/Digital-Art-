package com.example.DigitalArt.Repository;

import com.example.DigitalArt.Entity.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {
    List<ChatMessage> findByCustomRequestIdOrderByTimestampAsc(Long customRequestId);
}
