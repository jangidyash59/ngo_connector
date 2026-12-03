import React, { useState, useEffect, useCallback } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from '../contexts/AuthContext';
import { volunteerAPI, ngoAPI } from '../services/api';
import './NotificationCenter.css';

// Socket server = API URL without the trailing "/api"
const SOCKET_URL =
  process.env.REACT_APP_SOCKET_URL ||
  (process.env.REACT_APP_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');

const NotificationCenter = () => {
  const { user, token } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showPanel, setShowPanel] = useState(false);
  const [loading, setLoading] = useState(false);
  const [hasNew, setHasNew] = useState(false);

  const fetchNotifications = useCallback(async () => {
    if (!user) return;
    try {
      setLoading(true);
      const api = user.role === 'volunteer' ? volunteerAPI : ngoAPI;
      const [listRes, countRes] = await Promise.all([
        api.getNotifications(),
        api.getUnreadCount()
      ]);
      const data = listRes.data.data;
      setNotifications(data.data || data.notifications || []);
      setUnreadCount(countRes.data.data?.unreadCount || 0);
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Load once when the user logs in.
  useEffect(() => {
    if (user) fetchNotifications();
  }, [user, fetchNotifications]);

  // Real-time updates: one WebSocket per logged-in session, no polling.
  // The server verifies the JWT and puts this socket in the private room
  // "user_<id>", so only this user's notifications arrive here.
  useEffect(() => {
    if (!user || !token) return undefined;

    const socket = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling']
    });

    socket.on('notification', (notification) => {
      // The full, saved notification is in MongoDB: refresh the list and count.
      setHasNew(true);
      fetchNotifications();

      // Optional native popup when the tab is in the background.
      if (
        document.hidden &&
        'Notification' in window &&
        window.Notification.permission === 'granted'
      ) {
        new window.Notification(notification?.title || 'NGO Connector', {
          body: notification?.message || ''
        });
      }
    });

    // After a reconnect, catch up on anything sent while we were offline.
    socket.io.on('reconnect', fetchNotifications);

    socket.on('connect_error', (err) => {
      console.error('Notification socket error:', err.message);
    });

    // Runs on logout (token becomes null) or unmount.
    return () => {
      socket.disconnect();
    };
  }, [user, token, fetchNotifications]);

  const togglePanel = () => {
    setShowPanel(!showPanel);
    setHasNew(false);
    if (
      'Notification' in window &&
      window.Notification.permission === 'default'
    ) {
      window.Notification.requestPermission().catch(() => {});
    }
  };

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
          className={`bell-button ${hasNew ? 'has-new' : ''}`}
          onClick={togglePanel}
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
                    className={`notification-item ${!notification.isRead ? 'unread' : ''}`}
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

                    {!notification.isRead && (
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
