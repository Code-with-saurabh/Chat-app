import React from "react";

const EMOJIS = [..."😀😂🤣😊😍😘😎🤔😴😢😭😡👍👎👏🙏💪👌✌️🤝❤️🔥🎉✨💯✅❌⭐🎂☕🍕🚀"].filter(
  (symbol) => symbol !== "\uFE0F"
);

function EmojiPicker({ onPick }) {
  return (
    <div className="emojiPicker">
      {EMOJIS.map((emoji) => (
        <button type="button" key={emoji} onClick={() => onPick(emoji)}>
          {emoji}
        </button>
      ))}
    </div>
  );
}

export default EmojiPicker;
