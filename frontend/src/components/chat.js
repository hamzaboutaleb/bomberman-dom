import { For } from "../../core/For.js";
import { h } from "../../core/view.js";
import { ws } from "../app.js";
import { MAX_CHAT_MESSAGE_LENGTH, PLAYER_EVENTS } from "../constant.js";
import { room } from "../state.js";

export function Chat() {
  function onSubmitMessage(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const message = formData.get("message").trim();
    if (!message) return;
    ws.emit(PLAYER_EVENTS.MESSAGE, { message });
    e.target.reset();
  }
  return (
    <section class="panel chat-container" aria-labelledby="chat-title">
      <h2 id="chat-title">Chat</h2>
      <div class="chat-history">
        <For
          each={room.messages}
          container={<div class="chat-messages" role="log" aria-label="Chat messages" tabindex="0"></div>}
          component={(m) => (
            <div class="chat-message">
              <strong>{m.name}</strong>
              <span>{m.message}</span>
            </div>
          )}
        />
        <p class="chat-empty">No messages yet</p>
      </div>
      <form onSubmit={onSubmitMessage} class="chat-input">
        <input
          type="text"
          name="message"
          id="messageInput"
          aria-label="Message"
          placeholder="Write a message"
          maxlength={MAX_CHAT_MESSAGE_LENGTH}
          required
        />
        <button type="submit">Send</button>
      </form>
    </section>
  );
}
