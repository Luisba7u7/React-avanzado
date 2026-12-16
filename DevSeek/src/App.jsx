import { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { SendHorizontal } from "lucide-react";
import { useGlobal } from "./context/global-context";
import useOllamaHook from "./api/useOllamaHook";

// Esquema de validación con Zod
const messageSchema = z.object({
  text: z
    .string()
    .min(3, "El mensaje debe tener al menos 3 caracteres")
    .max(200, "El mensaje es demasiado largo"),
});

export default function App() {
  const hook = useGlobal();
  const ollamaHook = useOllamaHook();
  const [messages, setMessages] = useState([]);
  const messagesEndRef = useRef(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(messageSchema),
  });

  const onSubmit = (data) => {
    setMessages((prev) => [
      ...prev,
      { text: data.text, sender: "user" },
      { text: "", sender: "bot" },
    ]);
    reset();

    ollamaHook.handleSubmit(data.text);
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, ollamaHook.response, ollamaHook.loading]);

  // Al recibir chunks de streaming: actualiza SOLO el último mensaje del bot
  useEffect(() => {
    if (!ollamaHook.response) return;

    setMessages((prevMessages) => {
      const updatedMessages = [...prevMessages];
      // Encuentra el último mensaje del bot (de atrás hacia adelante)
      const lastBotIndex = [...updatedMessages]
        .reverse()
        .findIndex((msg) => msg.sender === "bot");

      if (lastBotIndex !== -1) {
        const realIndex = updatedMessages.length - 1 - lastBotIndex;
        updatedMessages[realIndex] = {
          ...updatedMessages[realIndex],
          text: ollamaHook.response,
        };
      } else {
        // fallback: si no había, lo agrega
        updatedMessages.push({ text: ollamaHook.response, sender: "bot" });
      }

      return updatedMessages;
    });
  }, [ollamaHook.response]);

  // Dispara eventos al contexto global cuando cambia el historial
  useEffect(() => {
    if (!messages.length) return;
    const event = { type: "@current_chat", payload: messages };
    hook.dispatch(event);
  }, [messages]);

  return (
    <main className="chat">
      <header className="chat-header">
        <div className="chat-title">
          <span className="status-dot" />
          <span>Asistente DevSeek</span>
        </div>
        <span className="model-pill">DeepSeek R1</span>
      </header>

      <section className="chat-messages">
        {messages.length === 0 ? (
          <div className="empty-chat">
            <div className="empty-icon">D</div>
            <h1>¿En qué te puedo ayudar?</h1>
            <p>Pregunta lo que quieras sobre desarrollo de software.</p>
          </div>
        ) : (
          <div className="messages-list">
            {messages.map((msg, index) => (
              <div key={index} className={`message-row ${msg.sender}`}>
                <div className="message-bubble">
                  {msg.text ||
                    (ollamaHook.loading &&
                      index === messages.length - 1 && (
                        <div className="typing" aria-label="Escribiendo">
                          <span />
                          <span />
                          <span />
                        </div>
                      ))}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </section>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="chat-footer"
      >
        <div className="chat-form">
          <input
            type="text"
            placeholder="Escribe un mensaje..."
            className="chat-input"
            {...register("text")}
          />
          <button
            type="submit"
            className="send-button"
            aria-label="Enviar mensaje"
            disabled={ollamaHook.loading}
          >
            <SendHorizontal size={20} />
          </button>
        </div>
        {errors.text && (
          <div className="form-error">{errors.text.message}</div>
        )}
        {ollamaHook.error && (
          <div className="chat-error">
            No se pudo conectar con Ollama. Verifica que esté ejecutándose.
          </div>
        )}
      </form>
    </main>
  );
}