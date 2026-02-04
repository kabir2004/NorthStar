import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Send, LineChart, History, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

interface ConversationHistoryItem {
  id: string;
  title: string;
  messages: Message[];
}

const SUGGESTED_PROMPTS = [
  'What were my top expenses last month?',
  'Summarize my spending by category',
  'Break down my income vs expenses',
  'Compare this month to last month',
  'How is my budget trending?',
  'Where can I save more?',
];

function getPlaceholderReply(_userMessage: string): string {
  return "I'm analyzing your data. In a full integration, I'd pull your transactions and budgets to answer this. For now, try asking about spending, budgets, or trends—I'll respond with sample insights once connected to your data.";
}

function getConversationTitle(messages: Message[]): string {
  const firstUser = messages.find((m) => m.role === 'user');
  if (!firstUser) return 'New chat';
  const text = firstUser.content.trim();
  return text.length > 40 ? text.slice(0, 40) + '…' : text || 'New chat';
}

export default function AnalystPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [history, setHistory] = useState<ConversationHistoryItem[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const startNewChat = () => {
    if (messages.length > 0) {
      setHistory((h) => [
        { id: crypto.randomUUID(), title: getConversationTitle(messages), messages: [...messages] },
        ...h,
      ]);
    }
    setMessages([]);
  };

  const loadConversation = (item: ConversationHistoryItem) => {
    setMessages(item.messages);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: trimmed,
    };
    setMessages((m) => [...m, userMsg]);
    setInput('');
    setIsLoading(true);

    setTimeout(() => {
      const reply: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: getPlaceholderReply(trimmed),
      };
      setMessages((m) => [...m, reply]);
      setIsLoading(false);
    }, 600);
  };

  const handleSend = () => {
    sendMessage(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const isEmpty = messages.length === 0;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.15 }}
      className="relative flex flex-col h-[calc(100vh-8rem)] min-h-[420px] w-full"
    >
      {/* History dropdown - top left */}
      <div className="absolute top-0 left-0 z-10">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="gap-2 text-muted-foreground hover:text-foreground"
            >
              <History className="h-4 w-4" />
              History
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="min-w-[220px] max-w-[320px]">
            <DropdownMenuItem onClick={startNewChat} className="gap-2">
              <Plus className="h-4 w-4" />
              New chat
            </DropdownMenuItem>
            {history.length > 0 && (
              <>
                {history.map((item) => (
                  <DropdownMenuItem
                    key={item.id}
                    onClick={() => loadConversation(item)}
                    className="block truncate"
                  >
                    {item.title}
                  </DropdownMenuItem>
                ))}
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {isEmpty ? (
        /* Empty: welcome + prompts + chat box centered in the middle of the page */
        <div className="flex-1 flex flex-col items-center justify-center w-full px-4 sm:px-6">
          <div className="flex flex-col items-center justify-center w-full max-w-[48rem] mx-auto text-center">
            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-muted/60 mb-6">
              <LineChart className="h-6 w-6 text-muted-foreground" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-medium text-foreground mb-3 tracking-tight">
              How can I help you today?
            </h1>
            <p className="text-sm text-muted-foreground mb-8 max-w-md mx-auto">
              Ask anything about your finances—spending, budgets, or trends.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-2xl mx-auto mb-10">
              {SUGGESTED_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  className="rounded-xl px-4 py-4 text-sm text-foreground bg-muted/50 hover:bg-muted border border-border/50 text-left transition-colors min-h-[56px] flex items-center"
                >
                  {prompt}
                </button>
              ))}
            </div>
            {/* Chat input - centered in the middle with the rest */}
            <div className="w-full max-w-[42rem] mx-auto">
              <div className="flex items-center gap-1 rounded-2xl bg-muted/60 dark:bg-muted/40 border border-border/50 shadow-sm p-2 min-h-[52px]">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Message Analyst..."
                  rows={1}
                  className="flex-1 min-h-[24px] max-h-[200px] resize-none bg-transparent px-3 py-2.5 text-[15px] text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-0 border-0 leading-[1.5]"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={handleSend}
                  disabled={!input.trim() || isLoading}
                  className={cn(
                    'h-8 w-8 rounded-lg shrink-0 transition-opacity text-muted-foreground hover:text-foreground',
                    input.trim() && !isLoading ? 'opacity-100' : 'opacity-40 cursor-not-allowed'
                  )}
                  aria-label="Send"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
              <p className="text-[11px] text-muted-foreground/70 text-center mt-2.5">
                Robo-Analyst can make mistakes. Check important numbers.
              </p>
            </div>
          </div>
        </div>
      ) : (
        /* Has messages: scrollable messages + fixed input at bottom */
        <>
      <div className="flex-1 flex flex-col items-center min-h-0 w-full px-4 sm:px-0">
        <div className="flex-1 overflow-y-auto overflow-x-hidden w-full flex justify-center">
          <div className="w-full max-w-[48rem]">
            <div className="pt-6 pb-32 space-y-8">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn(
                    'flex gap-3 items-start',
                    msg.role === 'user' ? 'justify-end' : 'justify-start'
                  )}
                >
                  {msg.role === 'assistant' && (
                    <div
                      className="flex-shrink-0 w-8 h-8 rounded-full bg-muted/80 flex items-center justify-center mt-0.5"
                      aria-hidden
                    >
                      <span className="flex items-center gap-0.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-foreground/60" />
                        <span className="h-1.5 w-1.5 rounded-full bg-foreground/60" />
                      </span>
                    </div>
                  )}
                  <div
                    className={cn(
                      'rounded-2xl px-4 py-3 text-[15px] leading-[1.6] max-w-[85%]',
                      msg.role === 'user'
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-foreground'
                        : 'bg-muted/40 dark:bg-muted/30 text-foreground'
                    )}
                  >
                    {msg.content}
                  </div>
                  {msg.role === 'user' && <div className="w-8 flex-shrink-0" />}
                </div>
              ))}
              {isLoading && (
                <div className="flex gap-3 items-start justify-start">
                  <div
                    className="flex-shrink-0 w-8 h-8 rounded-full bg-muted/80 flex items-center justify-center mt-0.5"
                    aria-hidden
                  >
                    <span className="flex items-center gap-0.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-foreground/50 animate-pulse" />
                      <span className="h-1.5 w-1.5 rounded-full bg-foreground/50 animate-pulse [animation-delay:0.15s]" />
                    </span>
                  </div>
                  <div className="rounded-2xl px-4 py-3 bg-muted/40 dark:bg-muted/30 text-muted-foreground text-[15px]">
                    Thinking...
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </div>
        </div>
      </div>

      {/* Input area - centered at bottom when in chat */}
      <div className="absolute bottom-0 left-0 right-0 flex justify-center px-4 pb-6 pt-4 bg-gradient-to-t from-background via-background/98 to-transparent pointer-events-none">
        <div className="w-full max-w-[48rem] px-4 sm:px-0 pointer-events-auto flex flex-col items-center">
          <div className="w-full flex items-center gap-1 rounded-2xl bg-muted/60 dark:bg-muted/40 border border-border/50 shadow-sm p-2 min-h-[52px]">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Message Analyst..."
              rows={1}
              className="flex-1 min-h-[24px] max-h-[200px] resize-none bg-transparent px-3 py-2.5 text-[15px] text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-0 border-0 leading-[1.5]"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              className={cn(
                'h-8 w-8 rounded-lg shrink-0 transition-opacity text-muted-foreground hover:text-foreground',
                input.trim() && !isLoading ? 'opacity-100' : 'opacity-40 cursor-not-allowed'
              )}
              aria-label="Send"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-[11px] text-muted-foreground/70 text-center mt-2.5">
            Robo-Analyst can make mistakes. Check important numbers.
          </p>
        </div>
      </div>
        </>
      )}
    </motion.div>
  );
}
