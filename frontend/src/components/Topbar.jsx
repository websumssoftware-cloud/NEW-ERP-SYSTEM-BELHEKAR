import React, { useState } from 'react';
import {
  Search,
  Sun,
  Bell,
  Settings,
  ChevronDown,
  UserPlus,
  CalendarCheck
} from 'lucide-react';

export default function Topbar({
  institutions,
  selectedInstitution,
  setSelectedInstitution,
  currentUser,
  onSyncBiometrics,
  isSyncingBiometrics,
  notifications = [],
  onMarkNotificationsRead
}) {
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const unreadCount = notifications.filter(notification => !notification.read).length;
  const displayName = currentUser?.username || currentUser?.role || 'Admin';
  const avatarLetter = (currentUser?.role || 'Admin').charAt(0) || 'A';
  const roleSubtitle = currentUser?.role === 'Admin' ? 'System Administrator' : currentUser?.role || 'Administrator';

  return (
    <header className="app-topbar no-print">
      <div className="topbar-left">
        {/* Global Search Bar */}
        <div className="topbar-search-wrap">
          <Search size={16} />
          <input
            type="text"
            className="topbar-search-input"
            placeholder="Search students, faculty, enrollment no, department..."
          />
          <kbd className="search-shortcut-badge">Ctrl + K</kbd>
        </div>
      </div>

      {/* Topbar Actions */}
      <div className="topbar-actions">
        {/* Light / Theme Switch */}
        <button className="icon-btn-round" title="Toggle Theme" style={{ background: '#fff' }}>
          <Sun size={17} color="#f59e0b" />
        </button>

        <div className="notification-menu-wrap">
          <button
            className="icon-btn-round"
            type="button"
            title={unreadCount ? `${unreadCount} unread notifications` : 'Notifications'}
            aria-label={unreadCount ? `${unreadCount} unread notifications` : 'Notifications'}
            aria-expanded={notificationsOpen}
            aria-controls="notification-popover"
            onClick={() => setNotificationsOpen(open => !open)}
            style={{ background: '#fff' }}
          >
            <Bell size={17} color="#334155" />
            {unreadCount > 0 && (
              <span className="icon-btn-badge">{unreadCount > 99 ? '99+' : unreadCount}</span>
            )}
          </button>

          {notificationsOpen && (
            <section className="notification-popover" id="notification-popover" aria-label="Notifications">
              <div className="notification-popover-header">
                <div>
                  <strong>Notifications</strong>
                  <span>{unreadCount ? `${unreadCount} unread` : 'Recent activity'}</span>
                </div>
                {unreadCount > 0 && (
                  <button
                    className="notification-mark-read"
                    type="button"
                    onClick={onMarkNotificationsRead}
                  >
                    Mark all read
                  </button>
                )}
              </div>

              {notifications.length === 0 ? (
                <div className="notification-empty">
                  <Bell size={20} />
                  <span>No notifications yet</span>
                  <small>Student registrations and attendance updates will appear here.</small>
                </div>
              ) : (
                <div className="notification-list">
                  {notifications.map(notification => {
                    const NotificationIcon = notification.type === 'student-attendance'
                      ? CalendarCheck
                      : UserPlus;
                    return (
                      <article
                        className={`notification-item${notification.read ? '' : ' unread'}`}
                        key={notification.id}
                      >
                        <span className={`notification-item-icon ${notification.type}`}>
                          <NotificationIcon size={16} />
                        </span>
                        <div className="notification-item-content">
                          <strong>{notification.title}</strong>
                          <p>{notification.message}</p>
                          <time dateTime={notification.createdAt}>
                            {new Date(notification.createdAt).toLocaleString([], {
                              dateStyle: 'medium',
                              timeStyle: 'short'
                            })}
                          </time>
                        </div>
                        {!notification.read && <span className="notification-unread-dot" aria-label="Unread" />}
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </div>

        {/* Settings Gear */}
        <button className="icon-btn-round" title="Settings" style={{ background: '#fff' }}>
          <Settings size={17} color="#334155" />
        </button>

        {/* User Profile Pill */}
        <div
          className="topbar-profile-pill"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '5px 14px 5px 6px',
            borderRadius: '24px',
            border: '1px solid #e2e8f0',
            background: '#ffffff',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.03)',
            cursor: 'pointer'
          }}
        >
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: '800',
              fontSize: '15px',
              boxShadow: '0 2px 6px rgba(249, 115, 22, 0.3)',
              flexShrink: 0
            }}
          >
            {avatarLetter}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'left', lineHeight: 1.2 }}>
            <span style={{ fontSize: '13px', fontWeight: '800', color: '#0f172a' }}>
              {displayName}
            </span>
            <span style={{ fontSize: '10.5px', color: '#64748b', fontWeight: '500' }}>
              {roleSubtitle}
            </span>
          </div>
          <ChevronDown size={14} color="#64748b" style={{ marginLeft: '4px' }} />
        </div>
      </div>
    </header>
  );
}
