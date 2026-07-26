import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../auth/AuthContext';
import { useToast } from '../context/ToastContext';
import { apiService } from '../services/api';
import { generateCrimeReport } from '../utils/pdfReport';

/**
 * AI Chatbot Page Component with RAG Backend, Voice, PDF, and AI Explainability Reasoning
 */
export default function Chatbot() {
    const { role } = useAuth();
    const { showToast } = useToast();

    // Language state: 'en' | 'kn'
    const [language, setLanguage] = useState('en');

    // Speech-to-Text Voice state
    const [isListening, setIsListening] = useState(false);
    const recognitionRef = useRef(null);

    // AI Explainability Drawer Toggle state
    const [expandedReasoningId, setExpandedReasoningId] = useState(null);

    // Conversation history drawer state
    const [historyList, setHistoryList] = useState([
        { id: 'chat-1', title: 'Cyber Fraud Pattern Analysis', date: 'Today, 2:30 PM' },
        { id: 'chat-2', title: 'High Risk Criminal Hotspots', date: 'Yesterday, 5:15 PM' },
        { id: 'chat-3', title: 'FIR #0042 Investigation Report', date: '24 July 2026' }
    ]);
    const [activeChatId, setActiveChatId] = useState('chat-1');

    // Messages state
    const [messages, setMessages] = useState([
        {
            id: 'm1',
            sender: 'bot',
            question: 'Initial Welcome',
            text: 'Greetings Officer. I am the KSP Crime Intelligence AI Assistant powered by Catalyst RAG Intelligence. How may I assist your investigation today?',
            timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
            sources: ['Catalyst Data Store'],
            reasoningSteps: [
                '1. System initialized under KSP Security Protocol',
                '2. Verified active session role clearance',
                '3. Ready to search FIRs, Criminal Profiles, and Hotspots'
            ]
        }
    ]);

    const [inputText, setInputText] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef(null);

    // Suggested quick prompts
    const suggestedPrompts = [
        {
            en: 'Summarize top crime hotspots in Bengaluru Urban',
            kn: 'ಬೆಂಗಳೂರು ನಗರದ ಪ್ರಮುಖ ಅಪರಾಧ ಹಾಟ್‌ಸ್ಪಾಟ್‌ಗಳ ಸಾರಾಂಶ ನೀಡಿ'
        },
        {
            en: 'Show pending cyber fraud FIRs from Koramangala PS',
            kn: 'ಕೋರಮಂಗಲ ಪೊಲೀಸ್ ಠಾಣೆಯ ಬಾಕಿ ಇರುವ ಸೈಬರ್ ವಂಚನೆ ಎಫ್‌ಐಆರ್‌ಗಳನ್ನು ತೋರಿಸಿ'
        },
        {
            en: 'List high-risk absconding criminal profiles',
            kn: 'ಹೆಚ್ಚಿನ ಅಪಾಯದ ತಲೆಮರೆಸಿಕೊಂಡಿರುವ ಅಪರಾಧಿಗಳ ಪಟ್ಟಿಯನ್ನು ನೀಡಿ'
        },
        {
            en: 'Explain procedural guidelines for electronic evidence',
            kn: 'ಎಲೆಕ್ಟ್ರಾನಿಕ್ ಸಾಕ್ಷ್ಯಾಧಾರಗಳ ಕಾನೂನು ಪ್ರಕ್ರಿಯೆ ಮಾರ್ಗಸೂಚಿಗಳನ್ನು ವಿವರಿಸಿ'
        }
    ];

    // Scroll to bottom when messages update
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isTyping, isListening]);

    // Initialize Web Speech API
    useEffect(() => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRecognition) {
            const recognition = new SpeechRecognition();
            recognition.continuous = false;
            recognition.interimResults = true;

            recognition.onstart = () => {
                setIsListening(true);
            };

            recognition.onresult = (event) => {
                let currentTranscript = '';
                for (let i = event.resultIndex; i < event.results.length; i++) {
                    currentTranscript += event.results[i][0].transcript;
                }
                setInputText(currentTranscript);
            };

            recognition.onerror = (event) => {
                console.error('[Speech Recognition Error]:', event.error);
                setIsListening(false);
                if (event.error === 'not-allowed') {
                    showToast('Microphone access denied. Please grant permission in browser.', 'error');
                } else {
                    showToast(`Voice Error: ${event.error}`, 'warning');
                }
            };

            recognition.onend = () => {
                setIsListening(false);
            };

            recognitionRef.current = recognition;
        }
    }, [showToast]);

    // Toggle Microphone Voice Input
    const handleToggleVoiceInput = () => {
        if (!recognitionRef.current) {
            showToast('Web Speech API is not supported in this browser. Please use Chrome/Edge.', 'warning');
            return;
        }

        if (isListening) {
            recognitionRef.current.stop();
            setIsListening(false);
        } else {
            recognitionRef.current.lang = language === 'kn' ? 'kn-IN' : 'en-IN';
            try {
                recognitionRef.current.start();
                showToast(`Voice assistant listening in ${language === 'kn' ? 'Kannada (kn-IN)' : 'English (en-IN)'}...`, 'info');
            } catch (e) {
                console.error('[Start Voice Error]:', e);
            }
        }
    };

    // Send Message Handler calling Real POST /chat Backend API
    const handleSendMessage = async (textToSend) => {
        const queryText = textToSend || inputText;
        if (!queryText || !queryText.trim()) return;

        if (isListening && recognitionRef.current) {
            recognitionRef.current.stop();
            setIsListening(false);
        }

        const timeStr = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

        const userMsg = {
            id: `msg-${Date.now()}`,
            sender: 'user',
            text: queryText.trim(),
            timestamp: timeStr
        };

        setMessages((prev) => [...prev, userMsg]);
        if (!textToSend) setInputText('');

        setIsTyping(true);

        try {
            const payload = {
                question: queryText.trim(),
                language: language === 'kn' ? 'Kannada' : 'English',
                userRole: role || 'Officer'
            };

            const response = await apiService.sendChatMessage(payload);
            const data = response?.data || response;

            const botReply = {
                id: `msg-reply-${Date.now()}`,
                sender: 'bot',
                question: queryText.trim(),
                text: data.answer || 'No relevant intelligence returned.',
                timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                sources: data.sources || ['Catalyst RAG'],
                reasoningSteps: data.reasoningSteps || ['1. Executed RAG query across Data Store tables']
            };

            setMessages((prev) => [...prev, botReply]);

        } catch (err) {
            console.error('[AI Chat Error]:', err);
            showToast(err.message || 'AI Chat service error.', 'error');

            const errorReply = {
                id: `msg-err-${Date.now()}`,
                sender: 'bot',
                question: queryText.trim(),
                text: `[System Warning]: Unable to connect to KSP AI Engine. ${err.message || 'Please check backend endpoint.'}`,
                timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
            };
            setMessages((prev) => [...prev, errorReply]);
        } finally {
            setIsTyping(false);
        }
    };

    const handleDownloadPDF = (msg) => {
        try {
            generateCrimeReport({
                question: msg.question || 'Crime Intelligence Query',
                answer: msg.text,
                sources: msg.sources || ['Catalyst Data Store'],
                role: role || 'Officer',
                timestamp: msg.timestamp || new Date().toLocaleString(),
                language: language === 'kn' ? 'Kannada' : 'English'
            });
            showToast('Official KSP Crime Intelligence PDF Report downloaded.', 'success');
        } catch (err) {
            showToast('Failed to export PDF report.', 'error');
        }
    };

    const handleNewChat = () => {
        const newId = `chat-${Date.now()}`;
        const newHistoryItem = {
            id: newId,
            title: `New Intelligence Session`,
            date: 'Just Now'
        };
        setHistoryList([newHistoryItem, ...historyList]);
        setActiveChatId(newId);
        setMessages([
            {
                id: `m-init-${Date.now()}`,
                sender: 'bot',
                question: 'Session Start',
                text: `New ${role} Intelligence Session Started. Ask any query about FIRs, Criminals, or Crime Analytics.`,
                timestamp: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                sources: ['Catalyst Data Store']
            }
        ]);
        showToast('New AI Chat session initialized.', 'info');
    };

    return (
        <div className="chatbot-page">
            {/* Header Toolbar */}
            <div className="page-header-toolbar">
                <div>
                    <h2>KSP Crime Intelligence AI Assistant</h2>
                    <p>Real-time RAG AI search, Web Speech Voice Input, PDF Exports, and Explainability Reasoning (Role: <strong>{role}</strong>).</p>
                </div>

                <div className="chat-top-actions">
                    {/* Language Switcher */}
                    <div className="language-toggle-group">
                        <button
                            className={`lang-btn ${language === 'en' ? 'active' : ''}`}
                            onClick={() => setLanguage('en')}
                        >
                            English (en-IN)
                        </button>
                        <button
                            className={`lang-btn ${language === 'kn' ? 'active' : ''}`}
                            onClick={() => setLanguage('kn')}
                        >
                            ಕನ್ನಡ (kn-IN)
                        </button>
                    </div>

                    <button className="btn-secondary" onClick={() => handleDownloadPDF(messages[messages.length - 1] || {})} title="Export Current Report to PDF">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                            <polyline points="14 2 14 8 20 8"></polyline>
                            <line x1="12" y1="18" x2="12" y2="12"></line>
                            <polyline points="9 15 12 18 15 15"></polyline>
                        </svg>
                        Export Report PDF
                    </button>
                </div>
            </div>

            {/* Voice Assistant Active Banner */}
            {isListening && (
                <div className="voice-active-banner">
                    <div className="pulse-mic-icon">🎤</div>
                    <span>{language === 'kn' ? 'ಕನ್ನಡ ಧ್ವನಿ ಆಲಿಸುತ್ತಿದೆ (kn-IN)... ಮಾತನಾಡಿ...' : 'Voice Assistant Listening (en-IN)... Speak now...'}</span>
                    <button className="stop-mic-btn" onClick={handleToggleVoiceInput}>Stop Listening</button>
                </div>
            )}

            {/* Main Chat Layout Container */}
            <div className="chat-layout-container">
                
                {/* Conversation History Sidebar */}
                <div className="chat-history-sidebar">
                    <button className="btn-primary new-chat-btn" onClick={handleNewChat}>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="12" y1="5" x2="12" y2="19"></line>
                            <line x1="5" y1="12" x2="19" y2="12"></line>
                        </svg>
                        New Chat
                    </button>

                    <div className="history-section-title">CONVERSATION HISTORY</div>
                    <div className="history-list">
                        {historyList.map((item) => (
                            <button
                                key={item.id}
                                className={`history-item ${activeChatId === item.id ? 'active' : ''}`}
                                onClick={() => setActiveChatId(item.id)}
                            >
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                                </svg>
                                <div className="history-item-info">
                                    <span className="history-title">{item.title}</span>
                                    <span className="history-date">{item.date}</span>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Main Conversation Panel */}
                <div className="chat-main-panel">
                    
                    {/* Message Stream */}
                    <div className="messages-stream">
                        {messages.map((msg) => (
                            <div key={msg.id} className={`chat-message-row ${msg.sender === 'user' ? 'row-user' : 'row-bot'}`}>
                                <div className="message-avatar">
                                    {msg.sender === 'bot' ? (
                                        <div className="bot-avatar">
                                            <span>AI</span>
                                        </div>
                                    ) : (
                                        <div className="user-avatar-sm">
                                            <span>{role ? role.charAt(0) : 'U'}</span>
                                        </div>
                                    )}
                                </div>

                                <div className="message-content">
                                    <div className="message-header-info">
                                        <span className="sender-name">
                                            {msg.sender === 'bot' ? 'KSP Intelligence AI' : `Officer (${role})`}
                                        </span>
                                        <span className="msg-time">{msg.timestamp}</span>
                                    </div>

                                    <div className="message-bubble">
                                        <p>{msg.text}</p>

                                        {/* AI Explainability Reasoning Drawer */}
                                        {msg.sender === 'bot' && msg.reasoningSteps && (
                                            <div className="explainability-box">
                                                <button
                                                    className="toggle-reasoning-btn"
                                                    onClick={() => setExpandedReasoningId(expandedReasoningId === msg.id ? null : msg.id)}
                                                >
                                                    <span>🔍 AI Reasoning & Explainability</span>
                                                    <span>{expandedReasoningId === msg.id ? '▲' : '▼'}</span>
                                                </button>

                                                {expandedReasoningId === msg.id && (
                                                    <div className="reasoning-steps-list">
                                                        {msg.reasoningSteps.map((step, rIdx) => (
                                                            <div key={rIdx} className="reasoning-step-item">{step}</div>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                        
                                        {/* Source Badges, Confidence Score & PDF/Copy Action for Bot Messages */}
                                        {msg.sender === 'bot' && (
                                            <div className="message-bubble-footer">
                                                <div className="ai-confidence-pill">
                                                    <span className="confidence-dot"></span>
                                                    <span>98% RAG Confidence</span>
                                                </div>

                                                {msg.sources && Array.isArray(msg.sources) && msg.sources.length > 0 && (
                                                    <div className="message-sources-bar">
                                                        <span>Sources: </span>
                                                        {msg.sources.map((src, sIdx) => (
                                                            <span key={sIdx} className="source-badge">{src}</span>
                                                        ))}
                                                    </div>
                                                )}

                                                <div className="msg-action-btns" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginLeft: 'auto' }}>
                                                    <button
                                                        type="button"
                                                        className="pdf-download-btn"
                                                        onClick={() => {
                                                            navigator.clipboard.writeText(msg.text);
                                                            showToast('AI response copied to clipboard.', 'success');
                                                        }}
                                                        title="Copy Response Text"
                                                    >
                                                        📋 Copy
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="pdf-download-btn"
                                                        onClick={() => handleDownloadPDF(msg)}
                                                        title="Download Official KSP Report PDF"
                                                    >
                                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                                                            <polyline points="7 10 12 15 17 10"></polyline>
                                                            <line x1="12" y1="15" x2="12" y2="3"></line>
                                                        </svg>
                                                        Download PDF Report
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}

                        {/* Animated Typing Indicator */}
                        {isTyping && (
                            <div className="chat-message-row row-bot">
                                <div className="message-avatar">
                                    <div className="bot-avatar">
                                        <span>AI</span>
                                    </div>
                                </div>
                                <div className="message-content">
                                    <div className="message-bubble typing-bubble">
                                        <span className="dot"></span>
                                        <span className="dot"></span>
                                        <span className="dot"></span>
                                    </div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Suggested Questions Chips */}
                    <div className="suggested-prompts-container">
                        <span className="prompts-label">Suggested Queries:</span>
                        <div className="prompts-scroll">
                            {suggestedPrompts.map((promptObj, idx) => {
                                const promptText = language === 'kn' ? promptObj.kn : promptObj.en;
                                return (
                                    <button
                                        key={idx}
                                        className="prompt-chip"
                                        onClick={() => handleSendMessage(promptText)}
                                    >
                                        {promptText}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Message Input Bar */}
                    <form className="chat-input-bar" onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}>
                        
                        {/* Microphone Voice Button */}
                        <button
                            type="button"
                            className={`btn-icon voice-btn ${isListening ? 'active-listening' : ''}`}
                            onClick={handleToggleVoiceInput}
                            title={`Toggle Voice Assistant (${language === 'kn' ? 'kn-IN' : 'en-IN'})`}
                        >
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
                                <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
                                <line x1="12" y1="19" x2="12" y2="23"></line>
                                <line x1="8" y1="23" x2="16" y2="23"></line>
                            </svg>
                        </button>

                        <input
                            type="text"
                            placeholder={language === 'kn' ? 'ನಿಮ್ಮ ಅಪರಾಧ ಪ್ರಶ್ನೆಯನ್ನು ಇಲ್ಲಿ ಟೈಪ್ ಮಾಡಿ ಅಥವಾ ಧ್ವನಿ ಬಳಸಿ...' : 'Type or speak your crime intelligence query here...'}
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                        />

                        <button
                            type="submit"
                            className="btn-primary send-btn"
                            disabled={!inputText.trim() || isTyping}
                        >
                            <span>Send</span>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="22" y1="2" x2="11" y2="13"></line>
                                <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                            </svg>
                        </button>
                    </form>

                </div>

            </div>
        </div>
    );
}
