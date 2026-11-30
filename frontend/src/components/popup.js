import { h } from "../../core/view.js";
import { popup } from "../state.js";

export function PopUp() {
  return (
    <div id="popup" class="popup">
      <div class="panel popup-content" role="status">
        <h2>{popup.message.value}</h2>
        <p>Returning to the join screen</p>
      </div>
    </div>
  );
}
