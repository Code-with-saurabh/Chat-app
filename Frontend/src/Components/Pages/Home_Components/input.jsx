import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import "./input.css";
import EmojiPicker from "./EmojiPicker.jsx";
import { setNotice, setReplyingTo } from "../../../store/chatSlice.js";
import { previewText } from "../../../Utilities/media.js";
import { socket } from "../../../socket.js";
import { useSendMessage } from "../../../hooks/useSendMessage.js";
import { ACCEPTED_MEDIA, COUNTER_THRESHOLD, MAX_TEXT_LENGTH } from "../../../constants/limits.js";
import { ClipIcon, CloseIcon, ImageIcon, SendIcon, SmileIcon } from "../../common/Icons.jsx";

function Input({ conversationId, receiverId, members, onFiles }) {
  const dispatch = useDispatch();
  const sendMessage = useSendMessage();
  const notice = useSelector((state) => state.chat.notice);
  const replyingTo = useSelector((state) => state.chat.replyingTo);
  const me = useSelector((state) => state.user.id);
  const users = useSelector((state) => state.users.list);
  const [text, setText] = useState("");
  const [showEmoji, setShowEmoji] = useState(false);
  const textareaRef = useRef(null);
  const typingTimer = useRef(null);

  useEffect(() => {
    const field = textareaRef.current;
    field.style.height = "auto";
    field.style.height = `${Math.min(field.scrollHeight, 130)}px`;
  }, [text]);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => dispatch(setNotice("")), 4000);
    return () => clearTimeout(timer);
  }, [notice, dispatch]);

  const typingTarget = () => (receiverId ? { receiverId } : { conversationId });

  useEffect(
    () => () => {
      clearTimeout(typingTimer.current);
      socket.emit("stopTyping", receiverId ? { receiverId } : { conversationId });
    },
    [receiverId, conversationId]
  );

  useEffect(() => {
    if (replyingTo) textareaRef.current.focus();
  }, [replyingTo]);

  const remaining = MAX_TEXT_LENGTH - text.length;

  const announceTyping = () => {
    if (!socket.connected) return;
    const target = typingTarget();
    socket.emit("typing", target);
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => socket.emit("stopTyping", target), 2000);
  };

  const handleChange = (event) => {
    setText(event.target.value);
    announceTyping();
  };

  const submit = () => {
    if (!text.trim()) return;
    sendMessage(conversationId, text.trim(), replyingTo);
    dispatch(setReplyingTo(null));
    setText("");
    setShowEmoji(false);
    clearTimeout(typingTimer.current);
    socket.emit("stopTyping", typingTarget());
  };

  const mentionQuery = members ? /(?:^|\s)@([^@\n]*)$/.exec(text)?.[1] : undefined;
  const suggestions =
    mentionQuery === undefined
      ? []
      : members.filter((member) => member.id !== me && member.username.toLowerCase().startsWith(mentionQuery.toLowerCase()));

  const mention = (username) => {
    setText((current) => `${current.slice(0, current.lastIndexOf("@"))}@${username} `);
    textareaRef.current.focus();
  };

  const replyName =
    replyingTo &&
    (replyingTo.sender === me
      ? "You"
      : members?.find((member) => member.id === replyingTo.sender)?.username ||
        users.find((user) => user.id === replyingTo.sender)?.username);

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      submit();
    }
  };

  const handlePaste = (event) => {
    if (!event.clipboardData.files.length) return;
    event.preventDefault();
    onFiles(event.clipboardData.files);
  };

  const handleFiles = (event) => {
    onFiles(event.target.files);
    event.target.value = "";
  };

  const addEmoji = (emoji) => {
    setText((current) => (current.length + emoji.length > MAX_TEXT_LENGTH ? current : current + emoji));
    textareaRef.current.focus();
  };

  return (
    <div className="composerArea">
      {notice && <p className="chatNotice" role="alert">{notice}</p>}
      {remaining <= COUNTER_THRESHOLD && (
        <p className={`charCounter ${remaining === 0 ? "is-full" : ""}`}>
          {remaining === 0 ? "Message limit reached" : `${remaining} characters left`}
        </p>
      )}
      {showEmoji && <EmojiPicker onPick={addEmoji} />}
      {suggestions.length > 0 && (
        <div className="popMenu mentionList">
          {suggestions.map((member) => (
            <button type="button" key={member.id} onClick={() => mention(member.username)}>@{member.username}</button>
          ))}
        </div>
      )}
      {replyingTo && (
        <div className="replyBar">
          <div className="replyQuote">
            <strong>{replyName}</strong>
            <span>{previewText(replyingTo)}</span>
          </div>
          <button type="button" className="icon-btn" onClick={() => dispatch(setReplyingTo(null))} aria-label="Cancel reply">
            <CloseIcon size={13} />
          </button>
        </div>
      )}
      <div className="input">
        <button type="button" className="icon-btn" onClick={() => setShowEmoji(!showEmoji)} aria-label="Emoji" title="Emoji">
          <SmileIcon />
        </button>
        <label className="icon-btn" title="Photos and videos">
          <ImageIcon />
          <input type="file" multiple hidden accept="image/*,video/*" onChange={handleFiles} />
        </label>
        <label className="icon-btn" title="Document or audio">
          <ClipIcon />
          <input type="file" multiple hidden accept={ACCEPTED_MEDIA.join(",")} onChange={handleFiles} />
        </label>
        <textarea
          ref={textareaRef}
          className="composer"
          placeholder="Type a message"
          aria-label="Type a message"
          rows={1}
          value={text}
          maxLength={MAX_TEXT_LENGTH}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          autoFocus
        />
        <button type="button" className="btn-primary sendBtn" onClick={submit} disabled={!text.trim()} aria-label="Send">
          <SendIcon size={17} />
        </button>
      </div>
    </div>
  );
}

export default Input;
