import { useEffect, useRef, useState } from 'react';
import { Bot, LoaderCircle, Send, Sparkles, UserRound } from 'lucide-react';
import { askForHelp } from '../services/AiApi';

const suggestedQuestions = [
    'How do I review a suspicious transaction?',
    'What can a member do?',
    'How do I manage my tasks?'
];

function Settings() {
    const [messages, setMessages] = useState([]);
    const [draft, setDraft] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const messagesEndRef = useRef(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isLoading]);

    const sendMessage = async (value) => {
        const content = value.trim();

        if (!content || isLoading) return;

        const conversation = [
            ...messages,
            { role: 'user', content }
        ].slice(-10);

        setMessages(conversation);
        setDraft('');
        setError('');
        setIsLoading(true);

        try {
            const response = await askForHelp(conversation);
            setMessages((current) => [
                ...current,
                { role: 'assistant', content: response.data.reply }
            ]);
        } catch (requestError) {
            setError(
                requestError.response?.data?.message
                || 'Could not get help right now. Please try again.'
            );
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        void sendMessage(draft);
    };

    return (
        <main className="settings-page">
            <header className="settings-heading">
                <div>
                    <p className="settings-eyebrow">PREFERENCES & SUPPORT</p>
                    <h1>Settings</h1>
                    <p>Get help using FraudShield from the AI assistant.</p>
                </div>
            </header>

            <section className="ai-help-card" aria-labelledby="ai-help-title">
                <div className="ai-help-header">
                    <div className="ai-help-icon" aria-hidden="true">
                        <Sparkles size={21} />
                    </div>
                    <div>
                        <h2 id="ai-help-title">AI Help</h2>
                        <p>Ask questions about transactions, tasks, and account roles.</p>
                    </div>
                    <span className="ai-help-status">
                        <span aria-hidden="true" />
                        Assistant
                    </span>
                </div>

                <div className="ai-chat-body" aria-live="polite">
                    {messages.length === 0 ? (
                        <div className="ai-welcome">
                            <Bot size={30} aria-hidden="true" />
                            <h3>How can I help?</h3>
                            <p>
                                Ask me how to use FraudShield. Avoid sharing customer,
                                payment, or other sensitive information.
                            </p>
                            <div className="ai-suggestions">
                                {suggestedQuestions.map((question) => (
                                    <button
                                        key={question}
                                        type="button"
                                        onClick={() => void sendMessage(question)}
                                        disabled={isLoading}
                                    >
                                        {question}
                                    </button>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="ai-messages">
                            {messages.map((message, index) => (
                                <div
                                    className={`ai-message ai-message--${message.role}`}
                                    key={`${index}-${message.role}`}
                                >
                                    <span className="ai-message-avatar" aria-hidden="true">
                                        {message.role === 'assistant'
                                            ? <Bot size={17} />
                                            : <UserRound size={17} />}
                                    </span>
                                    <p>{message.content}</p>
                                </div>
                            ))}
                            {isLoading && (
                                <div className="ai-loading" role="status">
                                    <LoaderCircle size={17} className="ai-spinner" />
                                    Thinking…
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>
                    )}
                </div>

                {error && <p className="ai-error" role="alert">{error}</p>}

                <form className="ai-composer" onSubmit={handleSubmit}>
                    <label className="sr-only" htmlFor="ai-help-message">
                        Ask the AI assistant
                    </label>
                    <textarea
                        id="ai-help-message"
                        value={draft}
                        onChange={(event) => setDraft(event.target.value)}
                        onKeyDown={(event) => {
                            if (event.key === 'Enter' && !event.shiftKey) {
                                event.preventDefault();
                                void sendMessage(draft);
                            }
                        }}
                        placeholder="Ask a question about FraudShield…"
                        maxLength={2000}
                        rows={1}
                        disabled={isLoading}
                    />
                    <button
                        type="submit"
                        aria-label="Send message"
                        disabled={isLoading || !draft.trim()}
                    >
                        <Send size={18} />
                    </button>
                </form>
                <p className="ai-disclaimer">
                    AI responses can be inaccurate. Do not share sensitive information.
                </p>
            </section>
        </main>
    );
}

export default Settings;
