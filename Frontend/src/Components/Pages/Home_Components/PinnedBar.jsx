import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { highlightMessage } from "../../../store/chatSlice.js";
import { PinIcon } from "../../common/Icons.jsx";
import { previewText } from "../../../Utilities/media.js";

function PinnedBar() {
  const dispatch = useDispatch();
  const messages = useSelector((state) => state.chat.messages);
  const [index, setIndex] = useState(0);
  const pinned = messages.filter((message) => message.isPinned && !message.isDeleted);
  if (!pinned.length) return null;

  const position = index % pinned.length;
  const current = pinned[pinned.length - 1 - position];

  const show = () => {
    dispatch(highlightMessage(current._id));
    setIndex(position + 1);
  };

  return (
    <div className="pinnedBar">
      <PinIcon size={15} />
      <button type="button" className="pinnedText" onClick={show}>
        {previewText(current) || current.fileName}
      </button>
      {pinned.length > 1 && <span>{position + 1}/{pinned.length}</span>}
    </div>
  );
}

export default PinnedBar;
