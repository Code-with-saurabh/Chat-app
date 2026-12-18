import React from "react";
import { useSelector } from "react-redux";
import "./features.css";
import CreateGroupModal from "../Groups/CreateGroupModal.jsx";
import GroupInfoModal from "../Groups/GroupInfoModal.jsx";
import InvitationsModal from "../Groups/InvitationsModal.jsx";
import ForwardModal from "./ForwardModal.jsx";
import StarredModal from "./StarredModal.jsx";
import ProfileModal from "./ProfileModal.jsx";
import SettingsModal from "./SettingsModal.jsx";
import { DisappearingModal, WallpaperModal } from "./ChatOptionsModal.jsx";

const MODALS = {
  createGroup: CreateGroupModal,
  groupInfo: GroupInfoModal,
  invitations: InvitationsModal,
  forward: ForwardModal,
  starred: StarredModal,
  settings: SettingsModal,
  wallpaper: WallpaperModal,
  disappearing: DisappearingModal,
  profile: ProfileModal,
};

function ModalHost() {
  const modal = useSelector((state) => state.ui.modal);
  if (!modal) return null;

  const { name, ...props } = modal;
  const Component = MODALS[name];
  return Component ? <Component {...props} /> : null;
}

export default ModalHost;
