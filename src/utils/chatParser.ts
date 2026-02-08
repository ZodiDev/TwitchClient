import { type ChatMessage } from '../hooks/useChat';
import { type Emote } from '../services/emotes';

export interface MessagePart {
  type: 'text' | 'emote';
  content: string;
  url?: string;
  provider?: string;
}

export const parseMessage = (msg: ChatMessage, customEmotes: Record<string, Emote>): MessagePart[] => {
  // 1. Handle Twitch Emotes
  // tmi.js emotes: { "25": ["0-4", "12-16"] }
  
  const parts: { start: number; end: number; type: 'emote' | 'text'; url?: string; code?: string }[] = [];
  
  // Flatten Twitch emotes
  if (msg.emotes) {
    Object.entries(msg.emotes).forEach(([id, ranges]) => {
      ranges.forEach(range => {
        const [start, end] = range.split('-').map(Number);
        parts.push({
          start,
          end: end + 1, // exclusive
          type: 'emote',
          url: `https://static-cdn.jtvnw.net/emoticons/v2/${id}/default/dark/1.0`,
          code: msg.message.substring(start, end + 1)
        });
      });
    });
  }

  // Sort by start index
  parts.sort((a, b) => a.start - b.start);

  // Fill gaps with text
  const finalParts: MessagePart[] = [];
  let currentIndex = 0;

  parts.forEach(part => {
    if (part.start > currentIndex) {
      // Text segment
      const text = msg.message.substring(currentIndex, part.start);
      finalParts.push(...parseText(text, customEmotes));
    }
    // Emote segment
    finalParts.push({ type: 'emote', content: part.code!, url: part.url, provider: 'Twitch' });
    currentIndex = part.end;
  });

  if (currentIndex < msg.message.length) {
    const text = msg.message.substring(currentIndex);
    finalParts.push(...parseText(text, customEmotes));
  }

  return finalParts;
};

const parseText = (text: string, customEmotes: Record<string, Emote>): MessagePart[] => {
  // Be careful with splitting only by space, some emotes might be bordered by punctuation? 
  // Standard Twitch behavior: emotes must be surrounded by spaces.
  const words = text.split(' ');
  const parts: MessagePart[] = [];

  words.forEach((word, index) => {
    if (customEmotes[word]) {
      parts.push({
        type: 'emote',
        content: word,
        url: customEmotes[word].url,
        provider: customEmotes[word].provider
      });
    } else {
      parts.push({ type: 'text', content: word });
    }
    if (index < words.length - 1) {
       parts.push({ type: 'text', content: ' ' }); // Restore spaces
    }
  });
  
  // Optimize: Merge adjacent text
  return parts.reduce((acc, curr) => {
      if (acc.length > 0 && acc[acc.length - 1].type === 'text' && curr.type === 'text') {
          acc[acc.length - 1].content += curr.content;
          return acc;
      }
      return [...acc, curr];
  }, [] as MessagePart[]);
};
