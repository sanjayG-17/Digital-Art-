package com.example.DigitalArt.config;

import com.example.DigitalArt.Entity.*;
import com.example.DigitalArt.Repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;

@Component
@RequiredArgsConstructor
@SuppressWarnings("null")
public class DataInitializer implements CommandLineRunner {

        private final UserRepository userRepository;
        private final ArtistProfileRepository artistProfileRepository;
        private final ArtworkRepository artworkRepository;
        private final OrderRepository orderRepository;
        private final CustomRequestRepository customRequestRepository;

        @Override
        @Transactional
        public void run(String... args) {
                if (userRepository.count() > 0) {
                        return; // Data already seeded
                }

                // 1. Create Users
                User user = User.builder()
                                .name("Regular User")
                                .email("user@example.com")
                                .password("password")
                                .role(Role.USER)
                                .build();

                User artist = User.builder()
                                .name("Pro Artist")
                                .email("artist@example.com")
                                .password("password")
                                .role(Role.ARTIST)
                                .build();

                userRepository.saveAll(Arrays.asList(user, artist));

                // 2. Create Artist Profile
                ArtistProfile profile = ArtistProfile.builder()
                                .user(artist)
                                .bio("I specialize in Cyberpunk and Neon aesthetics.")
                                .specialties("Digital, NFT, Cyberpunk")
                                .portfolioUrl("https://example.com/portfolio")
                                .build();
                artistProfileRepository.save(profile);

                // 3. Create Artworks
                Artwork art1 = Artwork.builder()
                                .title("Neon Cityscape")
                                .description("A vibrant digital painting of a futuristic city.")
                                .price(150.0)
                                .imageUrl("https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800")
                                .artType(ArtType.DIGITAL)
                                .user(artist)
                                .likesCount(45L)
                                .viewCount(1200L)
                                .build();

                Artwork art2 = Artwork.builder()
                                .title("Cyber Samurai")
                                .description("Hand-drawn sketch of a high-tech warrior.")
                                .price(250.0)
                                .imageUrl("https://images.unsplash.com/photo-1634017835964-50576e52104e?w=800")
                                .artType(ArtType.SKETCH)
                                .user(artist)
                                .likesCount(89L)
                                .viewCount(3500L)
                                .build();

                artworkRepository.saveAll(Arrays.asList(art1, art2));

                // 4. Create Orders
                Order order1 = Order.builder()
                                .user(user)
                                .artwork(art1)
                                .status(OrderStatus.COMPLETED)
                                .build();

                Order order2 = Order.builder()
                                .user(user)
                                .artwork(art2)
                                .status(OrderStatus.ACCEPTED)
                                .build();

                orderRepository.saveAll(Arrays.asList(order1, order2));

                // 5. Create Custom Requests
                CustomRequest req1 = CustomRequest.builder()
                                .description("Looking for a personalized avatar in your style.")
                                .budget(100.0)
                                .user(user)
                                .artist(artist)
                                .status(CustomRequestStatus.OPEN)
                                .build();

                CustomRequest req2 = CustomRequest.builder()
                                .description("Need a background for my stream.")
                                .budget(200.0)
                                .user(user)
                                .artist(artist)
                                .status(CustomRequestStatus.ACCEPTED)
                                .build();

                customRequestRepository.saveAll(Arrays.asList(req1, req2));

                System.out.println("Backend Data Seeding Completed!");
        }
}
