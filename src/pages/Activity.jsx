import { useEffect, useRef, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useWorkspaceActivity } from '../contexts/WorkspaceActivityContext.js';

const formatAction = (action) => action
    .split('.')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

const formatTime = (date) => new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short'
}).format(new Date(date));

function Activity() {
    const { user } = useOutletContext();
    const {
        activity,
        messages,
        connectionStatus,
        error,
        sendMessage,
        markRead
    } = useWorkspaceActivity();
    const [messageText, setMessageText] = useState('');
    const [messageError, setMessageError] = useState('');
    const [sending, setSending] = useState(false);
    const messageListRef = useRef(null);

    useEffect(() => {
        markRead();
    }, [markRead]);

    useEffect(() => {
        if (messageListRef.current) {
            messageListRef.current.scrollTop = messageListRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSubmit = async (event) => {
        event.preventDefault();
        const text = messageText.trim();
        if (!text || sending) return;

        setSending(true);
        setMessageError('');
        try {
            await sendMessage(text);
            setMessageText('');
        } catch (sendError) {
            setMessageError(sendError.message);
        } finally {
            setSending(false);
        }
    };

    return (
        <main className="workspace-page">
            <header className="workspace-heading">
                <div>
                    <p className="settings-eyebrow">WORKSPACE</p>
                    <h1>Activity &amp; Chat</h1>
                    <p>Follow team updates and coordinate in real time.</p>
                </div>
                <span className={`workspace-connection workspace-connection--${connectionStatus}`}>
                    <span />
                    {connectionStatus === 'connected' ? 'Live' : 'Reconnecting'}
                </span>
            </header>

            {error && <p className="workspace-error" role="status">{error}</p>}

            <div className="workspace-panels">
                <section className="workspace-panel" aria-labelledby="activity-title">
                    <div className="workspace-panel-heading">
                        <div>
                            <h2 id="activity-title">Live activity</h2>
                            <p>Recent task and transaction updates</p>
                        </div>
                        <span className="workspace-count">{activity.length}</span>
                    </div>
                    <div className="workspace-activity-list" aria-live="polite">
                        {activity.length === 0 ? (
                            <p className="workspace-empty">New workspace updates will appear here.</p>
                        ) : activity.map((item) => (
                            <article className="workspace-activity-item" key={item._id}>
                                <span className="workspace-activity-dot" />
                                <div>
                                    <p className="workspace-activity-summary">{item.summary}</p>
                                    <p className="workspace-meta">
                                        {item.actorName} · {formatAction(item.action)}
                                    </p>
                                    <time className="workspace-meta" dateTime={item.createdAt}>
                                        {formatTime(item.createdAt)}
                                    </time>
                                </div>
                            </article>
                        ))}
                    </div>
                </section>

                <section className="workspace-panel workspace-chat" aria-labelledby="chat-title">
                    <div className="workspace-panel-heading">
                        <div>
                            <h2 id="chat-title">Workspace chat</h2>
                            <p>Messages are visible to signed-in members</p>
                        </div>
                        <span className="workspace-chat-user">{user?.name}</span>
                    </div>
                    <div className="workspace-chat-messages" ref={messageListRef} aria-live="polite">
                        {messages.length === 0 ? (
                            <p className="workspace-empty">Start the conversation with your team.</p>
                        ) : messages.map((message) => {
                            const ownMessage = String(message.authorId) === String(user?._id || user?.id);
                            return (
                                <article
                                    className={`workspace-message${ownMessage ? ' workspace-message--own' : ''}`}
                                    key={message._id}
                                >
                                    <div className="workspace-message-heading">
                                        <strong>{ownMessage ? 'You' : message.authorName}</strong>
                                        <time dateTime={message.createdAt}>{formatTime(message.createdAt)}</time>
                                    </div>
                                    <p>{message.text}</p>
                                </article>
                            );
                        })}
                    </div>
                    {messageError && <p className="workspace-error" role="alert">{messageError}</p>}
                    <form className="workspace-composer" onSubmit={handleSubmit}>
                        <label className="sr-only" htmlFor="workspace-message">Message</label>
                        <input
                            id="workspace-message"
                            value={messageText}
                            onChange={(event) => setMessageText(event.target.value)}
                            placeholder="Write a message..."
                            maxLength={1000}
                            disabled={connectionStatus !== 'connected' || sending}
                        />
                        <button
                            type="submit"
                            disabled={!messageText.trim() || connectionStatus !== 'connected' || sending}
                        >
                            {sending ? 'Sending...' : 'Send'}
                        </button>
                    </form>
                </section>
            </div>
        </main>
    );
}

export default Activity;
