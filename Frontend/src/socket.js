import { io } from "socket.io-client";
import { SOCKET_URL } from "./constants/api";

export const socket = io(SOCKET_URL, {
    autoConnect: false,
    // Read at connect time: there is no token yet when this module first loads.
    auth: (cb) => cb({ token: sessionStorage.getItem("accessToken") })
});
