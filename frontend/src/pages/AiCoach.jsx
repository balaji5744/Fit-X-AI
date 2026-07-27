import React, { useState, useEffect, useRef } from 'react';
import apiService from '../services/api.service';
import { useToast } from '../components/ui/ToastNotification';
import GlassCard from '../components/ui/GlassCard';
import Button from '../components/ui/Button';
import { Badge, Tag } from '../components/ui/Badge';
import { LoadingSpinner } from '../components/ui/Tooltip';
import {
  Bot,
  Send,
  User,
  Copy,
  Check,
  Mic,
  Trash2,
  Dumbbell,
  Apple,
  Heart,
  Zap,
  Sparkles,
  CheckCircle2
} from 'lucide-react';

export const AiCoach = () => {
  const { addToast } = useToast();

  const [messages, setMessages] = useState([]);
  const [inputPrompt, setInputPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  const chatEndRef = useRef(null);

  const fetchHistory = async () => {
    try {
      const res = await apiService.fetchApi('/ai-coach/history');
      if (res.data) setMessages(res.data);
    } catch (err) {
      addToast('Failed to load chat history', 'error');
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputPrompt.trim()) return;

    const promptText = inputPrompt;
    setInputPrompt('');
    setLoading(true);

    try {
      const res = await apiService.fetchApi('/ai-coach/chat', {
        method: 'POST',
        body: JSON.stringify({ prompt: promptText })
      });

      if (res.data) {
        setMessages((prev) => [...prev, res.data.userMessage, res.data.aiMessage]);
        if (res.data.executedAction) {
          addToast(`⚡ ${res.data.executedAction.message}`, 'success');
        }
      }
    } catch (err) {
      addToast('Failed to get AI response', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleClearHistory = async () => {
    try {
      await apiService.fetchApi('/ai-coach/clear', { method: 'DELETE' });
      setMessages([
        {
          id: `c_clear_${Date.now()}`,
          sender: 'assistant',
          content: 'Chat history cleared. How can I assist your fitness journey today?',
          createdAt: new Date()
        }
      ]);
      addToast('Chat history cleared', 'info');
    } catch (err) {
      addToast('Failed to clear history', 'error');
    }
  };

  const handleCopyMessage = (id, content) => {
    navigator.clipboard.writeText(content);
    setCopiedId(id);
    addToast('Message copied to clipboard!', 'success');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSimulateVoice = () => {
    setIsListening(true);
    addToast('Listening to voice input...', 'info');
    setTimeout(() => {
      setIsListening(false);
      setInputPrompt('Log 2 bananas for breakfast');
      addToast('Voice converted to text!', 'success');
    }, 2000);
  };

  const suggestedPrompts = [
    { label: 'Log 2 bananas for breakfast', icon: Apple },
    { label: 'Create a 4-day push-pull workout split', icon: Dumbbell },
    { label: 'I injured my shoulder', icon: Zap },
    { label: 'Log 500ml water intake', icon: Heart },
    { label: 'I am travelling next week', icon: Sparkles },
    { label: 'Reduce daily calories by 200', icon: Apple }
  ];

  return (
    <div style={{ width: '100%', padding: '24px 24px 60px' }} className="page-fade-enter">
      {/* Header Bar */}
      <GlassCard style={{ padding: '20px 24px', marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), var(--pink-accent))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#000' }} className="animate-breathe">
            <Bot size={24} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: '800' }}>FitAI Central Autonomous Intelligence Agent</h2>
              <Badge variant="success">AUTONOMOUS CONTROLLER ACTIVE</Badge>
            </div>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
              Connected to all app modules with full read/write permission across Meals, Workouts, Goals & Hydration.
            </p>
          </div>
        </div>

        <Button variant="ghost" size="sm" icon={Trash2} onClick={handleClearHistory}>
          Clear History
        </Button>
      </GlassCard>

      {/* Suggested Prompts Toolbar */}
      <div style={{ marginBottom: '20px' }}>
        <span style={{ fontSize: '11px', fontWeight: '800', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.8px', display: 'block', marginBottom: '8px' }}>
          AUTONOMOUS COMMAND EXAMPLES
        </span>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {suggestedPrompts.map((p) => (
            <Tag
              key={p.label}
              label={p.label}
              icon={p.icon}
              onClick={() => setInputPrompt(p.label)}
              style={{ cursor: 'pointer' }}
            />
          ))}
        </div>
      </div>

      {/* Messages Thread Box */}
      <GlassCard style={{ minHeight: '440px', maxHeight: '540px', overflowY: 'auto', padding: '24px', marginBottom: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          return (
            <div
              key={msg.id}
              style={{
                display: 'flex',
                justify: isUser ? 'flex-end' : 'flex-start',
                gap: '12px'
              }}
            >
              {!isUser && (
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), var(--accent))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#000', flexShrink: 0, marginTop: '4px' }}>
                  <Bot size={16} />
                </div>
              )}

              <div
                style={{
                  maxWidth: '78%',
                  padding: '14px 18px',
                  borderRadius: isUser ? 'var(--radius-lg) var(--radius-lg) 0 var(--radius-lg)' : '0 var(--radius-lg) var(--radius-lg) var(--radius-lg)',
                  background: isUser ? 'linear-gradient(135deg, rgba(245, 196, 0, 0.25), rgba(255, 214, 10, 0.15))' : 'var(--bg-card-alt)',
                  border: isUser ? '1px solid rgba(245, 196, 0, 0.4)' : '1px solid var(--border-color)',
                  color: 'var(--text-main)',
                  position: 'relative'
                }}
              >
                {msg.executedAction && (
                  <div style={{ background: 'rgba(163, 230, 53, 0.15)', border: '1px solid rgba(163, 230, 53, 0.3)', color: 'var(--success)', padding: '6px 10px', borderRadius: 'var(--radius-sm)', fontSize: '11.5px', fontWeight: '800', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <CheckCircle2 size={14} /> {msg.executedAction.message}
                  </div>
                )}

                <div style={{ fontSize: '13.5px', lineHeight: '1.6', whiteSpace: 'pre-line' }}>
                  {msg.content}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px', paddingTop: '6px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                  <span style={{ fontSize: '10px', color: 'var(--text-dim)' }}>
                    {new Date(msg.createdAt || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  {!isUser && (
                    <button
                      onClick={() => handleCopyMessage(msg.id, msg.content)}
                      style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px' }}
                    >
                      {copiedId === msg.id ? <Check size={12} color="var(--success)" /> : <Copy size={12} />}
                      {copiedId === msg.id ? 'Copied' : 'Copy'}
                    </button>
                  )}
                </div>
              </div>

              {isUser && (
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--bg-card-alt)', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', flexShrink: 0, marginTop: '4px' }}>
                  <User size={16} />
                </div>
              )}
            </div>
          );
        })}

        {loading && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-muted)', fontSize: '13px', padding: '10px 0' }}>
            <LoadingSpinner size={18} /> FitAI Agent is parsing command and executing app actions...
          </div>
        )}

        <div ref={chatEndRef} />
      </GlassCard>

      {/* Chat Input Bar */}
      <GlassCard style={{ padding: '12px 16px' }}>
        <form onSubmit={handleSendMessage} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            type="button"
            onClick={handleSimulateVoice}
            style={{
              background: isListening ? 'var(--danger-bg)' : 'var(--bg-card-alt)',
              border: isListening ? '1px solid var(--danger)' : '1px solid var(--border-color)',
              color: isListening ? 'var(--danger)' : 'var(--text-muted)',
              padding: '10px',
              borderRadius: '50%',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            title="Simulate Voice Input"
          >
            <Mic size={18} />
          </button>

          <input
            type="text"
            placeholder="Command AI Agent (e.g. 'Log 2 bananas for breakfast' or 'I injured my shoulder')..."
            value={inputPrompt}
            onChange={(e) => setInputPrompt(e.target.value)}
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              color: 'var(--text-main)',
              fontSize: '14px',
              outline: 'none'
            }}
          />

          <Button type="submit" variant="primary" disabled={loading || !inputPrompt.trim()} icon={Send}>
            Send Command
          </Button>
        </form>
      </GlassCard>
    </div>
  );
};

export default AiCoach;
