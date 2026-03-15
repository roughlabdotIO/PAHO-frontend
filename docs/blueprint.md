# **App Name**: PahoConnect

## Core Features:

- MQTT Broker Connection: Allow users to configure and connect to an MQTT broker using hostname, port, and optional authentication.
- Secure User Authorization: Implement a robust user authorization system using code verification (e.g., OTP or pre-shared keys) to ensure secure access to chat sessions and control over message publishing.
- Multi-Chat Session Management: Enable users to create, join, and switch between multiple chat sessions, each mapped to a distinct MQTT topic, facilitating segmented conversations.
- Topic Subscription & Management: Enable users to subscribe to and unsubscribe from specific MQTT topics, with a display of active subscriptions.
- Message Publishing: Provide an input field to compose and publish messages to selected MQTT topics.
- Real-time Message Display: Display incoming and outgoing MQTT messages in a scrollable, chat-like interface, organized by topic.
- Topic Selector: Present a clear list of subscribed topics, allowing users to switch between them to view their respective message feeds.
- AI Message Tone Analysis Tool: Utilize AI to analyze the sentiment or tone of a user's drafted message before publishing, offering feedback or suggesting alternative phrasings to improve communication clarity or intent.

## Style Guidelines:

- Primary color: A vibrant, deep purple (#7B1FA2) to evoke sophistication and digital depth, standing out against the dark interface.
- Background color: A very dark, subtle purplish-gray (#1A1A2E) for a modern, tech-inspired dark mode that ensures high contrast and readability.
- Accent color: A bright, clear yellow (#FFD700) for interactive elements, highlights, and status indicators, providing strong contrast and visual interest.
- All text will use 'Inter', a modern sans-serif typeface, selected for its objective, clear, and highly legible characteristics, perfect for displaying real-time data and chat messages.
- Modern and clean line-art icons should be used for connection status, message actions, and topic management, maintaining a cohesive and intuitive user experience.
- A multi-panel layout reminiscent of classic chat clients like mIRC32, with a dedicated area for topic lists, a main message display, and a distinct message input section.
- Subtle, smooth transition animations for switching between topics, sending messages, and updating connection status, providing a responsive and fluid feel without being distracting.