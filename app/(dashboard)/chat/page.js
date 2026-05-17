'use client';
import { useState, useEffect, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useAuth } from '@/hooks/useAuth';
import Ably from 'ably';
import { Send, Loader, MessageSquare, Zap, Bot } from 'lucide-react';
import { timeAgo } from '@/utils/helpers';
import toast from 'react-hot-toast';

let ablyClient = null;

function ChatContent() {
  const { user, authFetch } = useAuth();
  const searchParams = useSearchParams();
  const targetUserId = searchParams.get('userId');
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const messagesEndRef = useRef(null);
  const ablyChannelRef = useRef(null);

  useEffect(() => {
    if (user) {
      fetchConversations();
      initAbly();
    }
    return () => {
      if (ablyChannelRef.current) ablyChannelRef.current.unsubscribe();
      if (ablyClient) { ablyClient.close(); ablyClient = null; }
    };
  }, [user]);

  useEffect(() => {
    if (targetUserId && conversations.length > 0) {
      const convId = [user._id, targetUserId].sort().join('_');
      const existing = conversations.find(c => c.conversationId === convId);
      if (existing) setActiveConversation(existing);
      else {
        setActiveConversation({ conversationId: convId, participants: [{ _id: targetUserId }] });
      }
    }
  }, [targetUserId, conversations]);

  useEffect(() => {
    if (activeConversation) fetchMessages(activeConversation.conversationId);
  }, [activeConversation]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const initAbly = async () => {
    try {
      if (!ablyClient) {
        ablyClient = new Ably.Realtime({ key: process.env.NEXT_PUBLIC_ABLY_API_KEY });
      }
    } catch (err) {
      console.error('Ably init error:', err);
    }
  };

  const subscribeToConversation = (conversationId) => {
    if (!ablyClient) return;
    if (ablyChannelRef.current) ablyChannelRef.current.unsubscribe();
    const channel = ablyClient.channels.get(`chat:${conversationId}`);
    channel.subscribe('message', (msg) => {
      const msgData = msg.data;
      if (msgData.sender !== user._id) {
        setMessages(prev => {
          if (prev.some(m => m._id === msgData._id)) return prev;
          return [...prev, { ...msgData, _id: msgData._id || Date.now().toString(), createdAt: msgData.timestamp || new Date() }];
        });
      }
    });
    ablyChannelRef.current = channel;
  };

  const fetchConversations = async () => {
    try {
      const res = await authFetch('/api/chat?type=conversations');
      const data = await res.json();
      setConversations(data.conversations || []);
    } finally {
      setLoadingConvs(false);
    }
  };

  const fetchMessages = async (conversationId) => {
    setLoadingMsgs(true);
    try {
      const res = await authFetch(`/api/chat?conversationId=${conversationId}`);
      const data = await res.json();
      setMessages(data.messages || []);
      subscribeToConversation(conversationId);
    } finally {
      setLoadingMsgs(false);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !activeConversation) return;
    const recipientId = activeConversation.participants?.find(p => p._id !== user._id)?._id || targetUserId;
    if (!recipientId) return;
    setSending(true);
    const tempMsg = { _id: Date.now().toString(), content: newMessage, sender: { _id: user._id, name: user.name, avatar: user.avatar }, createdAt: new Date(), isTemp: true };
    setMessages(prev => [...prev, tempMsg]);
    setNewMessage('');
    try {
      const res = await authFetch('/api/chat', {
        method: 'POST',
        body: JSON.stringify({ recipientId, content: newMessage }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setMessages(prev => prev.map(m => m._id === tempMsg._id ? data.message : m));
      fetchConversations();
    } catch (err) {
      toast.error(err.message);
      setMessages(prev => prev.filter(m => m._id !== tempMsg._id));
    } finally {
      setSending(false);
    }
  };

  const getOtherParticipant = (conv) => {
    return conv.participants?.find(p => (p._id || p) !== user._id) || {};
  };

  return (
    <DashboardLayout>
      <div className="flex h-[calc(100vh-0px)] lg:h-screen overflow-hidden" style={{ maxHeight: 'calc(100vh - 10px)' }}>
        {/* Conversations Sidebar */}
        <div className={`${activeConversation ? 'hidden lg:flex' : 'flex'} w-full lg:w-80 flex-col border-r`} style={{ borderColor: 'var(--border)', background: 'var(--bg-card)' }}>
          <div className="p-4 border-b" style={{ borderColor: 'var(--border)' }}>
            <h2 className="font-bold text-base">Messages</h2>
          </div>
          <div className="flex-1 overflow-y-auto">
            {loadingConvs ? (
              <div className="flex justify-center py-8"><Loader size={20} className="animate-spin" style={{ color: '#6c63ff' }} /></div>
            ) : conversations.length === 0 ? (
              <div className="text-center py-12 px-4">
                <MessageSquare size={32} className="mx-auto mb-3" style={{ color: 'var(--text-muted)' }} />
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>No messages yet</p>
                <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>Apply to jobs to start chatting with employers</p>
              </div>
            ) : (
              conversations.map(conv => {
                const other = getOtherParticipant(conv);
                const isActive = activeConversation?.conversationId === conv.conversationId;
                return (
                  <button key={conv.conversationId} onClick={() => setActiveConversation(conv)}
                    className={`w-full flex items-center gap-3 p-4 text-left hover:bg-white/5 transition-colors border-b ${isActive ? 'bg-violet-500/10' : ''}`}
                    style={{ borderColor: 'var(--border-light)' }}>
                    <div className="w-10 h-10 rounded-full overflow-hidden flex items-center justify-center font-bold text-sm flex-shrink-0"
                      style={{ background: 'linear-gradient(135deg, #6c63ff, #e040fb)' }}>
                      {other.avatar ? <img src={other.avatar} alt="" className="w-full h-full object-cover" /> : other.name?.[0] || '?'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold truncate">{other.companyName || other.name || 'Unknown'}</p>
                      <p className="text-xs truncate mt-0.5" style={{ color: 'var(--text-muted)' }}>{conv.lastMessage || 'No messages yet'}</p>
                    </div>
                    {conv.lastMessageAt && <span className="text-xs flex-shrink-0" style={{ color: 'var(--text-muted)' }}>{timeAgo(conv.lastMessageAt)}</span>}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Chat Window */}
        <div className={`${activeConversation ? 'flex' : 'hidden lg:flex'} flex-1 flex-col`}>
          {activeConversation ? (
            <>
              {/* Chat Header */}
              <div className="flex items-center gap-3 p-4 border-b" style={{ borderColor: 'var(--border)', background: 'var(--bg-card)' }}>
                <button onClick={() => setActiveConversation(null)} className="lg:hidden p-1.5 rounded-lg hover:bg-white/5">←</button>
                <div className="w-9 h-9 rounded-full overflow-hidden flex items-center justify-center font-bold text-sm"
                  style={{ background: 'linear-gradient(135deg, #6c63ff, #e040fb)' }}>
                  {getOtherParticipant(activeConversation)?.avatar
                    ? <img src={getOtherParticipant(activeConversation).avatar} alt="" className="w-full h-full object-cover" />
                    : getOtherParticipant(activeConversation)?.name?.[0] || '?'}
                </div>
                <div>
                  <p className="font-semibold text-sm">{getOtherParticipant(activeConversation)?.companyName || getOtherParticipant(activeConversation)?.name || 'User'}</p>
                  <p className="text-xs flex items-center gap-1" style={{ color: '#00e5a0' }}>
                    <span className="w-1.5 h-1.5 rounded-full bg-current" />Online
                  </p>
                </div>
                <div className="ml-auto flex items-center gap-1 text-xs px-2 py-1 rounded-full" style={{ background: 'rgba(108,99,255,0.1)', color: '#6c63ff' }}>
                  <Zap size={10} />Real-time
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {loadingMsgs ? (
                  <div className="flex justify-center py-8"><Loader size={20} className="animate-spin" style={{ color: '#6c63ff' }} /></div>
                ) : messages.length === 0 ? (
                  <div className="text-center py-12">
                    <MessageSquare size={32} className="mx-auto mb-3" style={{ color: 'var(--text-muted)' }} />
                    <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>No messages yet. Say hi!</p>
                  </div>
                ) : (
                  messages.map(msg => {
                    const isMine = (msg.sender?._id || msg.sender) === user._id;
                    const isAuto = msg.isAutomatic || msg.messageType === 'system';
                    return (
                      <div key={msg._id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                        {!isMine && (
                          <div className="w-7 h-7 rounded-full overflow-hidden flex items-center justify-center font-bold text-xs mr-2 flex-shrink-0"
                            style={{ background: 'linear-gradient(135deg, #6c63ff, #e040fb)' }}>
                            {msg.sender?.avatar ? <img src={msg.sender.avatar} alt="" className="w-full h-full object-cover" /> : msg.sender?.name?.[0] || '?'}
                          </div>
                        )}
                        <div className={`max-w-xs lg:max-w-md ${isAuto ? 'w-full' : ''}`}>
                          {isAuto ? (
                            <div className="ably-message-auto">
                              <div className="flex items-center gap-1 mb-1 text-xs font-semibold" style={{ color: '#6c63ff' }}>
                                <Bot size={11} />Auto Message
                              </div>
                              <p className="text-sm whitespace-pre-wrap" style={{ color: 'var(--text-primary)' }}>{msg.content}</p>
                            </div>
                          ) : (
                            <div className={`px-4 py-2.5 rounded-2xl text-sm ${isMine ? 'text-white rounded-tr-sm' : 'rounded-tl-sm'}`}
                              style={{
                                background: isMine ? 'linear-gradient(135deg, #6c63ff, #e040fb)' : 'var(--bg-card)',
                                border: isMine ? 'none' : '1px solid var(--border)',
                                color: isMine ? 'white' : 'var(--text-primary)',
                              }}>
                              {msg.content}
                            </div>
                          )}
                          <p className={`text-xs mt-1 ${isMine ? 'text-right' : ''}`} style={{ color: 'var(--text-muted)' }}>
                            {timeAgo(msg.createdAt)} {msg.isTemp && '• Sending...'}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="p-4 border-t" style={{ borderColor: 'var(--border)', background: 'var(--bg-card)' }}>
                <div className="flex items-center gap-3">
                  <input
                    className="flex-1 px-4 py-3 rounded-xl border bg-transparent text-sm outline-none focus:border-violet-500 transition-colors"
                    style={{ borderColor: 'var(--border)', color: 'var(--text-primary)' }}
                    placeholder="Type a message..."
                    value={newMessage}
                    onChange={e => setNewMessage(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                  />
                  <button onClick={sendMessage} disabled={sending || !newMessage.trim()}
                    className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 disabled:opacity-50 transition-opacity"
                    style={{ background: 'linear-gradient(135deg, #6c63ff, #e040fb)' }}>
                    {sending ? <Loader size={16} className="animate-spin text-white" /> : <Send size={16} className="text-white" />}
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: 'rgba(108,99,255,0.1)' }}>
                  <MessageSquare size={28} style={{ color: '#6c63ff' }} />
                </div>
                <h3 className="font-bold text-lg mb-2">Select a conversation</h3>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Choose from your conversations or start a new one</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

export default function ChatPage() {
  return <Suspense><ChatContent /></Suspense>;
}
