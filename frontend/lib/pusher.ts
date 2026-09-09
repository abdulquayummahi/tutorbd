import Pusher from 'pusher-js';

// Ensure these variables are set in your .env.local file
export const pusherClient = new Pusher(process.env.NEXT_PUBLIC_PUSHER_KEY || 'dummy_key', {
    cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER || 'ap2',
});