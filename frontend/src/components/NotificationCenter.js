import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { volunteerAPI, ngoAPI } from '../services/api';
import './NotificationCenter.css';

const NotificationCenter = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showPanel, setShowPanel] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchNotifications = useCallback(async () => {
    if (!user) return;
    try {
      setLoading(true);
      let response;
      if (user.role === 'volunteer') {
        response = await volunteerAPI.getNotifications();
      } else {
        response = await ngoAPI.getNotifications();
      }
      const data = response.data.data;
      setNotifications(data.data || data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [user, fetchNotifications]);

  const handleMarkAsRead = async (notificationId) => {
    try {
      if (user.role === 'volunteer') {
        await volunteerAPI.markNotificationAsRead(notificationId);
      } else {
        await ngoAPI.markNotificationAsRead(notificationId);
      }
      fetchNotifications();
    } catch (err) {
      console.error('Failed to mark as read:', err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      if (user.role === 'volunteer') {
        await volunteerAPI.markAllNotificationsAsRead();
      } else {
        await ngoAPI.markAllNotificationsAsRead();
      }
      fetchNotifications();
    } catch (err) {
      console.error('Failed to mark all as read:', err);
    }
  };

  const getNotificationIcon = (type) => {
    const icons = {
      'application': '📋',
      'assignment': '✓',
      'status-update': '🔄',
      'need-created': '📌',
      'matching': '🤝',
      'verification': '✅',
      'message': '💬',
      'invitation': '🎯'
    };
    return icons[type] || '🔔';
  };

  const getNotificationColor = (type) => {
    const colors = {
      'application': '#3498db',
      'assignment': '#9b59b6',
      'status-update': '#f39c12',
      'need-created': '#e67e22',
      'matching': '#2ecc71',
      'verification': '#27ae60',
      'message': '#1abc9c',
      'invitation': '#e74c3c'
    };
    return colors[type] || '#95a5a6';
  };

  return (
    <div className="notification-center">
      {/* Bell Icon */}
      <div className="notification-bell">
        <button
          className="bell-button"
          onClick={() => setShowPanel(!showPanel)}
        >
          🔔
          {unreadCount > 0 && (
            <span className="unread-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
          )}
        </button>
      </div>

      {/* Notification Panel */}
      {showPanel && (
        <div className="notification-panel">
          <div className="panel-header">
            <h3>Notifications</h3>
            {unreadCount > 0 && (
              <button className="mark-all-btn" onClick={handleMarkAllAsRead}>
                Mark all as read
              </button>
            )}
          </div>

          <div className="panel-content">
            {loading ? (
              <div className="loading-state">Loading...</div>
            ) : notifications.length === 0 ? (
              <div className="empty-state">
                <p>No notifications yet</p>
              </div>
            ) : (
              <div className="notifications-list">
                {notifications.map(notification => (
                  <div
                    key={notification._id}
                    className={`notification-item ${!notification.read ? 'unread' : ''}`}
                    style={{
                      borderLeftColor: getNotificationColor(notification.type)
                    }}
                  >
                    <div className="notification-icon">
                      {getNotificationIcon(notification.type)}
                    </div>

                    <div className="notification-content">
                      <div className="notification-title">{notification.title}</div>
                      <div className="notification-message">{notification.message}</div>
                      <div className="notification-time">
                        {new Date(notification.createdAt).toLocaleString()}
                      </div>
                    </div>

                    {!notification.read && (
                      <button
                        className="mark-read-btn"
                        onClick={() => handleMarkAsRead(notification._id)}
                        title="Mark as read"
                      >
                        ●
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Backdrop */}
      {showPanel && (
        <div className="notification-backdrop" onClick={() => setShowPanel(false)} />
      )}
    </div>
  );
};

export default NotificationCenter;
