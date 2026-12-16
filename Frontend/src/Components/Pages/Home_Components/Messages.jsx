import React, { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useVirtualizer } from "@tanstack/react-virtual";
import "./Messages.css";
import Message from "./Message.jsx";
import { highlightMessage } from "../../../store/chatSlice.js";
import { getUserId } from "../../../Utilities/session.js";
import { dayLabel } from "../../../Utilities/format.js";
import { ArrowDownIcon } from "../../common/Icons.jsx";

const MessagesSkeleton = () => (
  <div className="Messages">
    <div className="Skeltoe-message-wrapper">
      {Array.from({ length: 10 }, (_, index) => (
        <div key={index} className={`Skeltoe-message-row ${index % 2 === 0 ? "owner" : "receiver"}`}>
          <div className="Skeltoe-message-bubble" />
        </div>
      ))}
    </div>
  </div>
);

function Messages({ onOpenMedia }) {
  const dispatch = useDispatch();
  const parentRef = useRef(null);
  const [showScrollDown, setShowScrollDown] = useState(false);
  const { messages, loadingMessages, highlightId } = useSelector((state) => state.chat);
  const currentUser = getUserId();
  const lastId = messages[messages.length - 1]?._id;
  const activeChat = useSelector((state) => state.chat.activeChat);
  const users = useSelector((state) => state.users.list);
  const group = useSelector((state) =>
    state.groups.list.find((item) => item.conversationId === state.chat.activeChat?.conversationId)
  );
  const recipients = activeChat?.isGroup ? (group?.members.length || 1) - 1 : 1;
  const mentionNames = useMemo(() => (group?.members || []).map((member) => member.username), [group]);

  const nameOf = (userId) => {
    if (userId === currentUser) return "You";
    const member = group?.members.find((item) => item.id === userId) || users.find((item) => item.id === userId);
    return member?.username || "Former member";
  };

  const virtualizer = useVirtualizer({
    count: messages.length,
    getScrollElement: () => parentRef.current,
    getItemKey: (index) => messages[index]._id,
    estimateSize: () => 72,
    overscan: 8,
  });

  const scrollToBottom = () => virtualizer.scrollToIndex(messages.length - 1, { align: "end" });

  useEffect(() => {
    if (!lastId || highlightId) return undefined;
    scrollToBottom();
    const frame = requestAnimationFrame(scrollToBottom);
    return () => cancelAnimationFrame(frame);
  }, [lastId, loadingMessages]);

  useEffect(() => {
    if (!highlightId || loadingMessages) return undefined;
    const index = messages.findIndex((message) => message._id === highlightId);
    if (index === -1) return undefined;

    const scroll = () => virtualizer.scrollToIndex(index, { align: "center" });
    scroll();
    const retry = setTimeout(scroll, 120);
    const clear = setTimeout(() => dispatch(highlightMessage(null)), 2200);
    return () => {
      clearTimeout(retry);
      clearTimeout(clear);
    };
  }, [highlightId, loadingMessages]);

  const handleScroll = () => {
    const { scrollHeight, scrollTop, clientHeight } = parentRef.current;
    setShowScrollDown(scrollHeight - scrollTop - clientHeight > 300);
  };

  if (loadingMessages) return <MessagesSkeleton />;

  return (
    <div className="messagesArea">
      <div className="Messages" ref={parentRef} onScroll={handleScroll}>
        {messages.length === 0 && <p className="messagesEmpty">No messages yet. Say hello 👋</p>}
        <div style={{ height: virtualizer.getTotalSize(), width: "100%", position: "relative" }}>
          {virtualizer.getVirtualItems().map((row) => {
            const message = messages[row.index];
            const day = dayLabel(message.createdAt);
            const showDay = row.index === 0 || day !== dayLabel(messages[row.index - 1].createdAt);

            return (
              <div
                key={row.key}
                ref={virtualizer.measureElement}
                data-index={row.index}
                style={{ position: "absolute", top: 0, left: 0, width: "100%", transform: `translateY(${row.start}px)` }}
              >
                {showDay && <div className="dayLabel"><span>{day}</span></div>}
                <Message
                  message={message}
                  isOwner={message.sender === currentUser}
                  isHighlighted={message._id === highlightId}
                  onOpenMedia={onOpenMedia}
                  senderName={activeChat?.isGroup && message.sender !== currentUser ? nameOf(message.sender) : ""}
                  replyName={message.replyTo ? nameOf(message.replyTo.sender) : ""}
                  recipients={recipients}
                  mentionNames={mentionNames}
                />
              </div>
            );
          })}
        </div>
      </div>

      {showScrollDown && (
        <button type="button" className="icon-btn scrollDown" onClick={scrollToBottom} aria-label="Scroll to latest">
          <ArrowDownIcon />
        </button>
      )}
    </div>
  );
}

export default Messages;
