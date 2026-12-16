import { NewChatIcon } from "./assets/new-chat-icon.jsx";
import { useGlobal } from "./context/global-context.jsx";

export default function History() {
  const hook = useGlobal();

  const saveHistory = () => {
    const currentChat = hook.state.currentChat;
    if (!currentChat.length) return;

    const history = [
      ...hook.state.messages,
      {
        title: currentChat[0].text,
        content: currentChat,
      },
    ];

    localStorage.setItem("history", JSON.stringify(history));
    hook.dispatch({ type: "@save_history", payload: history });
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