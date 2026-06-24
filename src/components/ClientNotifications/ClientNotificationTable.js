import { useRequest } from "hooks";
import { useEffect, useState } from "react";
import clientNotificationSettings from "requests/clientNotificationSettings";
import updateClientNotificationSettings from "requests/updateClientNotificationSettings";
import { toast } from "react-toastify";
import { Spinner } from "react-bootstrap";

const capitalize = (str) =>
  str
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

const ClientNotificationsTable = () => {
  const [getSettings] = useRequest(clientNotificationSettings);
  const [updateSettings] = useRequest(updateClientNotificationSettings);
  const [notificationSettings, setNotificationSettings] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    getSettings().then((response) => {
      setNotificationSettings({
        notifications: response.data.defaults.map((n) => {
          const found = response.data.notifications.find((nt) => nt.name === n.name);
          return found ?? n;
        }),
        defaults: response.data.defaults,
      });
      setLoading(false);
    });
  }, []);

  const handleChange = (e) => {
    const { name, checked } = e.target;
    setNotificationSettings((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.name === name ? { ...n, value: checked ? 1 : 0 } : n
      ),
    }));
    updateSettings({ name, value: checked ? 1 : 0 }).then((response) => {
      if (response.status) toast.success("Settings updated!");
      else toast.error("Error saving settings.");
    });
  };

  return (
    <div className="gc-dashboard-section">
      <div className="gc-dashboard-section__header">
        <h2 className="gc-dashboard-section__title">Notification preferences</h2>
        <p className="gc-dashboard-section__sub">Choose which emails you receive from Georgian Cargo.</p>
      </div>

      {loading && (
        <div className="gc-dashboard-section__loading">
          <Spinner animation="border" size="sm" />
        </div>
      )}

      {!loading && notificationSettings && (
        <div className="gc-notification-list">
          <div className="gc-notification-item">
            <div className="gc-notification-item__info">
              <p className="gc-notification-item__label">Password reset</p>
              <p className="gc-notification-item__sub">Security emails are always sent</p>
            </div>
            <input
              type="checkbox"
              className="gc-toggle"
              id="notif-password-reset"
              checked
              disabled
              aria-label="Password reset notifications (always on)"
            />
            <label className="gc-toggle__label" htmlFor="notif-password-reset">
              <span className="gc-toggle__sr">Password reset</span>
            </label>
          </div>

          <div className="gc-notification-item">
            <div className="gc-notification-item__info">
              <p className="gc-notification-item__label">Payment emails</p>
              <p className="gc-notification-item__sub">Invoice and payment confirmation emails</p>
            </div>
            <input
              type="checkbox"
              className="gc-toggle"
              id="notif-payment-emails"
              checked
              disabled
              aria-label="Payment emails (always on)"
            />
            <label className="gc-toggle__label" htmlFor="notif-payment-emails">
              <span className="gc-toggle__sr">Payment emails</span>
            </label>
          </div>

          {notificationSettings.defaults.map((set) => {
            const current = notificationSettings.notifications.find(
              (n) => n.name === set.name
            );
            const checked = current?.value === 1;
            return (
              <div className="gc-notification-item" key={set.name}>
                <div className="gc-notification-item__info">
                  <p className="gc-notification-item__label">{capitalize(set.name)}</p>
                </div>
                <input
                  type="checkbox"
                  className="gc-toggle"
                  id={`notif-${set.name}`}
                  name={set.name}
                  checked={checked}
                  onChange={handleChange}
                  aria-label={capitalize(set.name)}
                />
                <label className="gc-toggle__label" htmlFor={`notif-${set.name}`}>
                  <span className="gc-toggle__sr">{capitalize(set.name)}</span>
                </label>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ClientNotificationsTable;
