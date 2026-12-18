import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import api from "../../../Utilities/axios.js";
import { ENDPOINTS } from "../../../constants/api.js";
import { highlightMessage } from "../../../store/chatSlice.js";
import { getUserId } from "../../../Utilities/session.js";
import { dayLabel, formatTime } from "../../../Utilities/format.js";
import { CloseIcon, SearchIcon } from "../../common/Icons.jsx";

function ConversationSearch({ conversationId, username, members, onClose }) {
  const dispatch = useDispatch();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    if (!query.trim()) return undefined;

    let active = true;
    const timer = setTimeout(async () => {
      try {
        const res = await api.get(ENDPOINTS.MESSAGES.SEARCH(conversationId), { params: { q: query } });
        if (active) {
          setResults(res.data.data || []);
          setSearched(true);
        }
      } catch (error) {
        console.error("Search error:", error);
      }
    }, 300);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, conversationId]);

  return (
    <div className="searchBar">
      <SearchIcon size={16} />
      <input
        type="text"
        placeholder="Search in conversation..."
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setSearched(false);
        }}
        onKeyDown={(event) => event.key === "Escape" && onClose()}
        autoFocus
      />
      <button type="button" className="icon-btn" aria-label="Close search" onClick={onClose}>
        <CloseIcon size={15} />
      </button>
      {query.trim() && searched && results.length === 0 && (
        <div className="searchResults"><p className="searchEmpty">No messages found</p></div>
      )}
      {query.trim() && results.length > 0 && (
        <div className="searchResults">
          {results.map((message) => (
            <button
              type="button"
              key={message._id}
              className="searchResultItem"
              onClick={() => dispatch(highlightMessage(message._id))}
            >
              <span className="searchResultSender">{message.sender === getUserId()
                  ? "You"
                  : members?.find((member) => member.id === message.sender)?.username || username || "Member"}</span>
              <span className="searchResultText">{message.text}</span>
              <span className="searchResultTime">{dayLabel(message.createdAt)}, {formatTime(message.createdAt)}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default ConversationSearch;
