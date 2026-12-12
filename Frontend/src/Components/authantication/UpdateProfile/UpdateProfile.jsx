import React, { useEffect, useState } from "react";
import axios from "../../../Utilities/axios.js";
import { useNavigate } from "react-router-dom";
import "./UpdateProfile.css";
import { addUser } from "../../../store/userSlice.js";
import { useDispatch } from "react-redux";
import { ENDPOINTS } from "../../../constants/api.js";
import Avatar from "../../common/Avatar.jsx";
import Navbar from "../../Pages/Home_Components/Navbar.jsx";
import { BackIcon, CameraIcon, LockIcon, MailIcon, UserIcon } from "../../common/Icons.jsx";

const UpdateProfile = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [profileImage, setProfileImage] = useState("");
    const [file, setFile] = useState(null);

    const [loading, setLoading] = useState(false);
    const [fetchLoading, setFetchLoading] = useState(true);
    const [formErr, setFormErr] = useState("");

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const currentUsername = localStorage.getItem("name");

                const res = await axios.get(`${ENDPOINTS.USERS.SEARCH}?username=${currentUsername}`);
                if (!res.data?.data) {
                    throw new Error("Unexpected response shape");
                }

                setUsername(res?.data?.data?.username);
                setEmail(res?.data?.data?.email);
                setProfileImage(res?.data?.data?.profileImage);
            } catch (error) {
                console.error(error);
                setFormErr("Failed to load profile.");
            } finally {
                setFetchLoading(false);
            }
        };

        fetchUser();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);
        setFormErr("");

        try {
            const formData = new FormData();

            formData.append("username", username);
            formData.append("email", email);

            if (password) {
                formData.append("password", password);
            }

            if (file) {
                formData.append("file", file);
            }

            const res = await axios.post(
                ENDPOINTS.USERS.UPDATE_PROFILE,
                formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data",
                    },
                }
            );

            localStorage.setItem("name", res.data.data.username);

            const updatedUser = res.data.data;

            sessionStorage.setItem("Username", updatedUser.username);
            sessionStorage.setItem("profileImage", updatedUser.profileImage);

            dispatch(
                addUser({
                    id: updatedUser.userId,
                    username: updatedUser.username,
                    profileImage: updatedUser.profileImage,
                })
            );

            navigate("/");

        } catch (error) {
            console.error(error);

            if (error.response) {
                setFormErr(error.response.data.message);
            } else {
                setFormErr("Something went wrong.");
            }
        } finally {
            setLoading(false);
        }
    };

    if (fetchLoading) {
        return (
            <div className="UP-page">
                <Navbar />
                <main className="panel">
                    <p className="UP-loading">Loading your profile...</p>
                </main>
            </div>
        );
    }

    return (
        <div className="UP-page">
            <Navbar />

            <main className="panel">
                <header className="panel-header">
                    <button
                        type="button"
                        className="icon-btn"
                        onClick={() => navigate(-1)}
                        aria-label="Go back"
                    >
                        <BackIcon />
                    </button>

                    <h1>Update profile</h1>
                    <span className="spacer" />

                    <button
                        type="submit"
                        form="UP-form"
                        className="btn-primary"
                        disabled={loading}
                    >
                        {loading ? "Saving..." : "Save changes"}
                    </button>
                </header>

                <div className="UP-body">
                    <form id="UP-form" onSubmit={handleSubmit} className="UP-form">
                        <h2>My Profile</h2>
                        <p className="UP-intro">Your changes apply across your account right away.</p>

                        <div className="UP-row">
                            <span className="UP-label">Avatar</span>
                            <div>
                                <div className="UP-avatar-wrap">
                                    <Avatar src={profileImage} alt={username} size={96} />
                                    <label htmlFor="file" className="icon-btn UP-avatar-edit" title="Change profile picture">
                                        <CameraIcon size={15} />
                                    </label>
                                    <input
                                        id="file"
                                        type="file"
                                        accept="image/*"
                                        className="UP-file"
                                        onChange={(e) => setFile(e.target.files[0])}
                                    />
                                </div>
                                {file && <p className="UP-hint">New photo selected -- save to apply</p>}
                            </div>
                        </div>

                        <div className="UP-row">
                            <label htmlFor="username" className="UP-label">Username</label>
                            <span className="UP-input">
                                <UserIcon size={16} />
                                <input
                                    id="username"
                                    type="text"
                                    name="username"
                                    placeholder="Username"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    required
                                />
                            </span>
                        </div>

                        <div className="UP-row">
                            <label htmlFor="email" className="UP-label">Email</label>
                            <span className="UP-input">
                                <MailIcon size={16} />
                                <input
                                    id="email"
                                    type="email"
                                    name="email"
                                    placeholder="Email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </span>
                        </div>

                        <div className="UP-row">
                            <label htmlFor="password" className="UP-label">New password</label>
                            <span className="UP-input">
                                <LockIcon size={16} />
                                <input
                                    id="password"
                                    type="password"
                                    name="password"
                                    placeholder="Leave blank to keep current"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </span>
                        </div>

                        {formErr && (
                            <p className="UP-error" role="alert">
                                {formErr}
                            </p>
                        )}
                    </form>
                </div>
            </main>
        </div>
    );
};

export default UpdateProfile;
