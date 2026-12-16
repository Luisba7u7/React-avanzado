import React, { useEffect, useState } from "react";
import { NewChatIcon } from "./assets/new-chat-icon.jsx";
import { useGlobal } from "./context/global-context.jsx";

export default function History() {
  const [messages, setMessages] = useState([]);
  const hook = useGlobal();

  useEffect(() => {
    const event = { type: "@load_messages" };
    setMessages(hook.dispatch(event));
    // eslint-disable-next-line
  }, []);

  const saveHistory = () => {
    const event = { type: "@save_history" };
    hook.dispatch(event);
    setTimeout(() => {
      window.location.reload();
    }, 1000);
  };

  return (
    <aside className="history">
      <div className="history-brand">
        <div className="brand-mark">D</div>
        <span>DevSeek</span>
      </div>
      <button className="history-action" onClick={saveHistory}>
        <NewChatIcon />
        <span>Nuevo chat</span>
      </button>
      <div className="history-list">
        <ul>
          {hook?.state?.messages?.map((msg, index) => (
            <li key={index} className="history-item" title={msg.title}>
              {msg.title}
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}