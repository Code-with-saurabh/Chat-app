import React from "react";
import { LockIcon } from "../../common/Icons.jsx";

const PasswordFields = ({ values, onChange }) => {
  const handleChange = (event) => onChange({ ...values, [event.target.name]: event.target.value });

  return (
    <>
      <div className="UP-row">
        <label htmlFor="password" className="UP-label">New password</label>
        <span className="UP-input">
          <LockIcon size={16} />
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="Leave blank to keep current"
            value={values.password}
            onChange={handleChange}
          />
        </span>
      </div>

      {values.password && (
        <div className="UP-row">
          <label htmlFor="currentPassword" className="UP-label">Current password</label>
          <span className="UP-input">
            <LockIcon size={16} />
            <input
              id="currentPassword"
              name="currentPassword"
              type="password"
              autoComplete="current-password"
              value={values.currentPassword}
              onChange={handleChange}
              required
            />
          </span>
        </div>
      )}
    </>
  );
};

export default PasswordFields;
