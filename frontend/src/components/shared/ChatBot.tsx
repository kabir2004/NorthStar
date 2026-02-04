import { useState, useRef, useEffect } from 'react';
import { X, Send, LineChart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

const PLACEHOLDER_REPLY = "I'm here to help with your finances. Ask about spending, budgets, or reports.";

const PREPROMPTS = [
  'What were my top expenses last month?',
  'Summarize my spending by category',
  'Break down my income vs expenses',
  'Compare this month to last month',
  'How is my budget trending?',
  'Where can I save more?',
];

export function ChatBot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  useEffect(() => { scrollToBottom(); }, [messages]);

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setInput('');
    const userMsg: Message = { id: crypto.randomUUID(), role: 'user', content: trimmed };
    setMessages((m) => [...m, userMsg]);
    setTimeout(() => {
      setMessages((m) => [
        ...m,
        { id: crypto.randomUUID(), role: 'assistant', content: PLACEHOLDER_REPLY },
      ]);
    }, 400);
  };

  const handleSend = () => sendMessage(input);

  return (
    <>
      {/* Chat panel */}
      <div
        className={cn(
          'fixed bottom-20 right-6 z-50 w-[min(380px,calc(100vw-3rem))] rounded-2xl border border-border bg-card shadow-xl transition-all duration-200',
          open ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 translate-y-2 pointer-events-none'
        )}
      >
        <div className="flex flex-col h-[360px]">
          <div className="flex items-center justify-between px-4 py-3 border-b border-border flex-shrink-0">
            <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted" aria-hidden>
                <LineChart className="h-4 w-4 text-muted-foreground" />
              </span>
              Robo-Analyst
            </span>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-lg"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-0">
            {messages.length === 0 && (
              <div className="space-y-3">
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Ask me about your spending, budgets, or reports.
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {PREPROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendMessage(prompt)}
                      className="text-left text-[11px] leading-tight px-2 py-2 rounded-md border border-border bg-muted/50 hover:bg-muted text-foreground transition-colors min-h-[38px] flex items-center"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={cn(
                  'text-xs leading-relaxed max-w-[85%] rounded-xl px-3 py-2',
                  msg.role === 'user'
                    ? 'ml-auto bg-foreground text-background'
                    : 'bg-muted text-foreground'
                )}
              >
                {msg.content}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
          <div className="p-3 border-t border-border flex gap-2 flex-shrink-0">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Message..."
              className="flex-1 h-9 text-sm rounded-xl border-border bg-muted/50"
            />
            <Button
              size="icon"
              className="h-9 w-9 rounded-xl flex-shrink-0"
              onClick={handleSend}
              aria-label="Send"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Toggle button */}
      <Button
        size="icon"
        onClick={() => setOpen((o) => !o)}
        className="fixed bottom-6 right-6 z-50 h-12 w-12 rounded-full shadow-lg bg-foreground text-background hover:bg-foreground/90 transition-transform hover:scale-105"
        aria-label={open ? 'Close chat' : 'Open chat'}
      >
        <span className="flex items-center justify-center gap-2" aria-hidden>
          <span className="h-2 w-2 rounded-full bg-current opacity-90" />
          <span className="h-2 w-2 rounded-full bg-current opacity-90" />
        </span>
      </Button>
    </>
  );
}
