import React, { useState } from "react";
import "./ThemeSwitcher.css";
import { getTheme, saveTheme, THEMES } from "../../theme/theme.js";
import { MonitorIcon, MoonIcon, SunIcon } from "./Icons.jsx";

const OPTIONS = {
  light: { label: "Light", Icon: SunIcon },
  dark: { label: "Dark", Icon: MoonIcon },
  system: { label: "System", Icon: MonitorIcon },
};

const ThemeSwitcher = ({ placement = "right" }) => {
  const [theme, setTheme] = useState(getTheme);
  const [open, setOpen] = useState(false);
  const CurrentIcon = OPTIONS[theme].Icon;

  const choose = (next) => {
    saveTheme(next);
    setTheme(next);
    setOpen(false);
  };

  return (
    <div className="themeSwitcher" onMouseLeave={() => setOpen(false)}>
      <button type="button" className="icon-btn" onClick={() => setOpen(!open)} title="Theme" aria-label="Theme">
        <CurrentIcon />
      </button>
      {open && (
        <div className={`themeMenu ${placement}`}>
          {THEMES.map((name) => {
            const { label, Icon } = OPTIONS[name];
            return (
              <button type="button" key={name} className={name === theme ? "selected" : ""} onClick={() => choose(name)}>
                <Icon size={15} />
                {label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ThemeSwitcher;
