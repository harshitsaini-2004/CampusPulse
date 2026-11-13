import React, { useEffect, useRef, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  getNotifications,
  getUnreadNotificationCount,
  markAllNotificationsRead,
  markNotificationRead,
} from '../services/notificationService';

export default function NotificationBell() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [count, setCount] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const wrapperRef = useRef(null);

  const refreshCount = async () => {
    try {
      const response = await getUnreadNotificationCount();
      setCount(response.data.count);
    } catch (error) {
      console.error('Failed to load notification count', error);
    }
  };

  const loadNotifications = async () => {
    try {
      const response = await getNotifications({ limit: 10 });
      setNotifications(response.data.notifications);
    } catch (error) {
      console.error('Failed to load notifications', error);
    }
  };

  useEffect(() => {
    refreshCount();
    const interval = window.setInterval(refreshCount, 30000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const close = (event) => {
      if (!wrapperRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const toggle = async () => {
    const nextOpen = !open;
    setOpen(nextOpen);
    if (nextOpen) await loadNotifications();
  };

  const openNotification = async (notification) => {
    if (!notification.isRead) {
      await markNotificationRead(notification._id);
      setCount((value) => Math.max(0, value - 1));
    }
    setOpen(false);
    if (notification.link) navigate(notification.link);
  };

  const markAll = async () => {
    await markAllNotificationsRead();
    setCount(0);
    setNotifications((items) => items.map((item) => ({ ...item, isRead: true })));
  };

  return (
    <div className="relative" ref={wrapperRef}>
      <button type="button" onClick={toggle} className="relative rounded-xl p-2 text-slate-500 hover:bg-slate-100" aria-label="Notifications">
        <Bell className="h-5 w-5" />
        {count > 0 && <span className="absolute -right-0.5 -top-0.5 min-w-4 rounded-full bg-red-500 px-1 text-center text-[10px] font-bold text-white">{count > 99 ? '99+' : count}</span>}
      </button>
      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <span className="text-sm font-bold text-slate-800">Notifications</span>
            <button type="button" onClick={markAll} className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600"><CheckCheck className="h-3.5 w-3.5" />Mark all read</button>
          </div>
          <div className="max-h-80 overflow-y-auto">
            {notifications.length === 0 ? <p className="px-4 py-8 text-center text-xs text-slate-500">No notifications</p> : notifications.map((notification) => (
              <button type="button" key={notification._id} onClick={() => openNotification(notification)} className={`block w-full border-b border-slate-50 px-4 py-3 text-left hover:bg-indigo-50 ${notification.isRead ? '' : 'bg-indigo-50/50'}`}>
                <p className="text-xs font-medium text-slate-700">{notification.message}</p>
                <p className="mt-1 text-[10px] text-slate-400">{new Date(notification.createdAt).toLocaleString()}</p>
              </button>
            ))}
          </div>
          <button type="button" onClick={() => { setOpen(false); navigate('/notifications'); }} className="w-full px-4 py-3 text-xs font-semibold text-indigo-600 hover:bg-slate-50">View all notifications</button>
        </div>
      )}
    </div>
  );
}
