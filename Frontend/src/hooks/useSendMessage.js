import { useCallback } from "react";
import { useDispatch } from "react-redux";
import { socket } from "../socket.js";
import { addMessage, confirmMessage, failMessage, setNotice } from "../store/chatSlice.js";
import { getUserId } from "../Utilities/session.js";

export const useSendMessage = () => {
  const dispatch = useDispatch();

  return useCallback(
    (conversationId, text, replyTo = null) => {
      const tempId = `temp-${Date.now()}-${Math.random()}`;

      dispatch(
        addMessage({
          _id: tempId,
          conversationId,
          sender: getUserId(),
          text,
          replyTo,
          messageType: "text",
          createdAt: new Date().toISOString(),
          status: "sending",
        })
      );

      socket.timeout(10000).emit("sendMessage", { conversationId, text, replyTo: replyTo?._id }, (error, response) => {
        if (error || response?.error) {
          dispatch(failMessage(tempId));
          dispatch(setNotice(response?.error || "Message not sent. Check your connection."));
          return;
        }
        dispatch(confirmMessage({ tempId, message: response.message }));
      });
    },
    [dispatch]
  );
};
