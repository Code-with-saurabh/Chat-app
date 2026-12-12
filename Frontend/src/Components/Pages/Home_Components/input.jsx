import React, { useState, useEffect, useRef, useCallback } from "react";
import "./input.css";
import { useSelector, useDispatch } from 'react-redux';
import { addMessage } from '../../../store/chatSlice.js';
import { socket } from '../../../socket.js';
import axios from '../../../Utilities/axios.js';
import { ENDPOINTS } from '../../../constants/api.js';
import { MAX_MEDIA_BYTES } from '../../../Utilities/media.js';
import { ArrowUpIcon, ImageIcon, PlusIcon } from '../../common/Icons.jsx';

function Input() {
	const activeConversation = useSelector(
		(state) => state.chat.activeConversation
	);
	const currentUserId = sessionStorage.getItem("id");
	const conversationId = activeConversation?._id;

	const secondUserId =
		activeConversation?.members?.find(
			(id) => id.toString() !== currentUserId.toString()
		);

	const [currentMessage, setCurrentMessage] = useState("");
	const [uploading, setUploading] = useState(false);
	const [uploadError, setUploadError] = useState("");
	const dispatch = useDispatch();
	const typingTimeoutRef = useRef(null);

	const stopTyping = useCallback(() => {
		if (socket.connected && secondUserId) {
			socket.emit("stopTyping", {
				receiverId: secondUserId
			});
		}
	}, [secondUserId]);

	useEffect(() => {
		const handleMessage = (data) => {
			dispatch(addMessage({
				_id: data._id,
				senderId: data.sender,
				message: data.text,
				media: data.media,
				messageType: data.messageType,
				timestamp: data.createdAt,
				conversationId: data.conversationId
			}));
		};

		socket.on("receiveMessage", handleMessage);

		return () => {
			socket.off("receiveMessage", handleMessage);
		};
	}, [dispatch]);

	function handleMessage() {
		if (!conversationId) return;
		if (!currentMessage.trim()) return;

		const timestamp = new Date().toISOString();

		dispatch(
			addMessage({
				_id: Date.now(),
				senderId: currentUserId,
				message: currentMessage,
				timestamp: timestamp,
				conversationId,
			})
		);

		socket.emit("sendMessage", {
			conversationId: conversationId,
			text: currentMessage,
			messageType: "text"
		});

		setCurrentMessage("");
		stopTyping();
	}

	async function handleFile(e) {
		const file = e.target.files[0];
		// Lets the same file be picked again.
		e.target.value = "";
		if (!file || !conversationId) return;

		if (file.size > MAX_MEDIA_BYTES) {
			setUploadError("File must be 25 MB or smaller.");
			return;
		}

		const formData = new FormData();
		formData.append("file", file);
		setUploadError("");
		setUploading(true);

		try {
			const res = await axios.post(ENDPOINTS.MESSAGES.MEDIA(conversationId), formData);
			const data = res.data.data;
			dispatch(addMessage({
				_id: data._id,
				senderId: data.sender,
				media: data.media,
				messageType: data.messageType,
				timestamp: data.createdAt,
				conversationId: data.conversationId
			}));
		} catch (error) {
			setUploadError(error.response?.data?.message || "Could not send the file.");
		} finally {
			setUploading(false);
		}
	}

	function handleKeyDown(e) {
		if (e.key === "Enter") {
			handleMessage();
		}
	}

	function handleCurrentMessage(e) {
		setCurrentMessage(e.target.value);
		e.preventDefault();

		if (socket.connected) {
			socket.emit("typing", {
				receiverId: secondUserId
			});

			if (typingTimeoutRef.current) {
				clearTimeout(typingTimeoutRef.current);
			}

			typingTimeoutRef.current = setTimeout(() => {
				stopTyping();
			}, 2000);
		}
	}

	return (
		<>
		{(uploading || uploadError) && (
			<p className={`uploadStatus ${uploadError && !uploading ? "is-error" : ""}`} role="status">
				{uploading ? "Sending file..." : uploadError}
			</p>
		)}
		<div className="input">
			<input type="file" style={{ display: "none" }} id="file" accept="image/*,video/*,audio/*,application/pdf" onChange={handleFile} disabled={uploading} />
			<label htmlFor="file" className="icon-btn" title="Send video, audio or PDF">
				<PlusIcon />
			</label>
			<input type="file" style={{ display: 'none' }} id="img" accept="image/*" onChange={handleFile} disabled={uploading} />
			<label htmlFor="img" className="icon-btn" title="Send image">
				<ImageIcon />
			</label>
			<input type="text"
				className="composer"
				placeholder="Type a message"
				aria-label="Type a message"
				value={currentMessage}
				onChange={handleCurrentMessage}
				onKeyDown={handleKeyDown}
			/>
			<button type="button" className="btn-primary" onClick={handleMessage} disabled={!currentMessage.trim()}>
				Send
				<ArrowUpIcon size={15} />
			</button>
		</div>
		</>
	);
}

export default React.memo(Input);
