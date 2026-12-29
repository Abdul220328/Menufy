package com.menufy.backend;

import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
public class LiveUpdates {

    private final SimpMessagingTemplate messaging;

    public LiveUpdates(SimpMessagingTemplate messaging) {
        this.messaging = messaging;
    }

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onOrderChanged(OrderChangedEvent event) {
        messaging.convertAndSend(
                "/topic/restaurants/" + event.restaurantId() + "/orders", "changed");
        messaging.convertAndSend(
                "/topic/orders/" + event.orderId(), "changed");
    }
}