"use client";

import { useEffect, useState } from 'react';
import { pusherClient } from '@/lib/pusher';

export function usePusherNotification(channelName: string, eventName: string) {
    const [notification, setNotification] = useState<string | null>(null);

    useEffect(() => {
        const channel = pusherClient.subscribe(channelName);
        channel.bind(eventName, (data: { message: string }) => {
            setNotification(data.message);
            setTimeout(() => setNotification(null), 5000);
        });

        return () => {
            pusherClient.unsubscribe(channelName);
        };
    }, [channelName, eventName]);

    return notification;
}