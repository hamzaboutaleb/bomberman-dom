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
    ws.emit(PLAYER_EVENTS.MESSAGE, {
      message
    });
    e.target.reset();
  }
  return h("section", {
    class: "panel chat-container",
    "aria-labelledby": "chat-title"
  }, h("h2", {
    id: "chat-title"
  }, "Chat"), h("div", {
    class: "chat-history"
  }, h(For, {
    each: room.messages,
    container: h("div", {
      class: "chat-messages",
      role: "log",
      "aria-label": "Chat messages",
      tabindex: "0"
    }),
    component: m => h("div", {
      class: "chat-message"
    }, h("strong", null, m.name), h("span", null, m.message))
  }), h("p", {
    class: "chat-empty"
  }, "No messages yet")), h("form", {
    onSubmit: onSubmitMessage,
    class: "chat-input"
  }, h("input", {
    type: "text",
    name: "message",
    id: "messageInput",
    "aria-label": "Message",
    placeholder: "Write a message",
    maxlength: MAX_CHAT_MESSAGE_LENGTH,
    required: true
  }), h("button", {
    type: "submit"
  }, "Send")));
}