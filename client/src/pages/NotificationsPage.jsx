import React, { useEffect, useState } from 'react';
import { Bell, CheckCheck, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  deleteNotification,
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../services/notificationService';
import toast from 'react-hot-toast';

export default function NotificationsPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1 });

  const load = async (page = 1) => {
    try {
      const response = await getNotifications({ page, limit: 15 });
      setItems(response.data.notifications);
      setPagination(response.data.pagination);
    } catch (error) {
      toast.error(error.friendlyMessage || 'Unable to load notifications');
    }
  };

  useEffect(() => { load(); }, []);

  const read = async (item) => {
    if (!item.isRead) {
      await markNotificationRead(item._id);
      setItems((current) => current.map((entry) => entry._id === item._id ? { ...entry, isRead: true } : entry));
    }
    if (item.link) navigate(item.link);
  };

  const readAll = async () => {
    await markAllNotificationsRead();
    setItems((current) => current.map((item) => ({ ...item, isRead: true })));
  };

  const remove = async (id) => {
    await deleteNotification(id);
    setItems((current) => current.filter((item) => item._id !== id));
  };

  return (
    <div className="mx-auto max-w-4xl py-8">
      <div className="mb-6 flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-slate-900">Notifications</h1><p className="mt-1 text-sm text-slate-500">Updates about your CampusPulse activity.</p></div>
        <button type="button" onClick={readAll} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"><CheckCheck className="h-4 w-4" />Mark all read</button>
      </div>
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {items.length === 0 ? <div className="px-6 py-16 text-center text-sm text-slate-500"><Bell className="mx-auto mb-3 h-8 w-8 text-slate-300" />No notifications yet.</div> : items.map((item) => (
          <div key={item._id} className={`flex items-center gap-4 border-b border-slate-100 px-5 py-4 ${item.isRead ? '' : 'bg-indigo-50/50'}`}>
            <button type="button" onClick={() => read(item)} className="min-w-0 flex-1 text-left"><p className="text-sm text-slate-700">{item.message}</p><p className="mt-1 text-xs text-slate-400">{new Date(item.createdAt).toLocaleString()}</p></button>
            <button type="button" onClick={() => remove(item._id)} className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600" aria-label="Delete notification"><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
      </div>
      {pagination.pages > 1 && <div className="mt-5 flex justify-center gap-2">{Array.from({ length: pagination.pages }, (_, index) => index + 1).map((page) => <button key={page} type="button" onClick={() => load(page)} className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${page === pagination.page ? 'bg-indigo-600 text-white' : 'border border-slate-200 text-slate-600'}`}>{page}</button>)}</div>}
    </div>
  );
}
