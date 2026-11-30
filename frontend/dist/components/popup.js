import { h } from "../../core/view.js";
import { popup } from "../state.js";
export function PopUp() {
  return h("div", {
    id: "popup",
    class: "popup"
  }, h("div", {
    class: "panel popup-content",
    role: "status"
  }, h("h2", null, popup.message.value), h("p", null, "Returning to the join screen")));
}