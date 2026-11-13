import React, { useEffect, useState } from 'react';
import { Activity, Play, Save, Sliders } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import {
  getSLAConfig,
  getSLAStats,
  runSLAEscalation,
  updateSLAConfig,
} from '../../services/slaService';

const priorities = ['Critical', 'High', 'Medium', 'Low'];

export default function SLAConfigPage() {
  const { role } = useAuth();
  const canEdit = role === 'admin';
  const [configs, setConfigs] = useState({});
  const [stats, setStats] = useState([]);
  const [recalculate, setRecalculate] = useState({});
  const [running, setRunning] = useState(false);

  const load = async () => {
    try {
      const [configResponse, statsResponse] = await Promise.all([getSLAConfig(), getSLAStats()]);
      const next = {};
      configResponse.data.configs.forEach((config) => { next[config.priority] = config.hours; });
      setConfigs(next);
      setStats(statsResponse.data.stats);
    } catch (error) {
      toast.error(error.friendlyMessage || 'Unable to load SLA configuration');
    }
  };

  useEffect(() => { load(); }, []);

  const save = async (priority) => {
    const hours = Number(configs[priority]);
    if (!Number.isInteger(hours) || hours < 1 || hours > 720) {
      toast.error('SLA hours must be an integer from 1 to 720');
      return;
    }
    try {
      await updateSLAConfig(priority, { hours, recalculateOpen: Boolean(recalculate[priority]) });
      toast.success(`${priority} SLA updated`);
      await load();
    } catch (error) {
      toast.error(error.friendlyMessage || 'Unable to update SLA');
    }
  };

  const runNow = async () => {
    setRunning(true);
    try {
      const response = await runSLAEscalation();
      const { processed, escalated, errors } = response.data.result;
      toast.success(`Processed ${processed}, escalated ${escalated}, errors ${errors}`);
    } catch (error) {
      toast.error(error.friendlyMessage || 'Escalation run failed');
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="space-y-8 py-8">
      <div><h1 className="text-2xl font-bold text-slate-900">SLA Engine</h1><p className="mt-1 text-sm text-slate-500">Configure response windows and monitor escalation health.</p></div>
      <div className="grid gap-4 md:grid-cols-2">
        {priorities.map((priority) => (
          <div key={priority} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between"><div><p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{priority}</p><p className="mt-1 text-sm text-slate-500">Current response window</p></div><Sliders className="h-5 w-5 text-indigo-500" /></div>
            <div className="flex items-center gap-3">
              <input type="number" min="1" max="720" value={configs[priority] || ''} disabled={!canEdit} onChange={(event) => setConfigs((current) => ({ ...current, [priority]: event.target.value }))} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500" />
              <span className="text-sm text-slate-500">hours</span>
              {canEdit && <button type="button" onClick={() => save(priority)} className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700"><Save className="h-3.5 w-3.5" />Save</button>}
            </div>
            {canEdit && <label className="mt-4 flex items-center gap-2 text-xs text-slate-600"><input type="checkbox" checked={Boolean(recalculate[priority])} onChange={(event) => setRecalculate((current) => ({ ...current, [priority]: event.target.checked }))} />Recalculate open complaints</label>}
          </div>
        ))}
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between"><h2 className="font-bold text-slate-800">SLA statistics</h2>{canEdit && <button type="button" disabled={running} onClick={runNow} className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-3 py-2 text-xs font-semibold text-white hover:bg-amber-600"><Play className="h-3.5 w-3.5" />Run escalation now</button>}</div>
        <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="border-b border-slate-100 text-xs uppercase text-slate-400"><th className="py-3">Priority</th><th>Within SLA</th><th>At risk</th><th>Breached</th><th>Avg resolution (hours)</th></tr></thead><tbody>{stats.map((item) => <tr key={item.priority} className="border-b border-slate-50"><td className="py-3 font-semibold text-slate-700">{item.priority}</td><td>{item.withinSla}</td><td>{item.atRisk}</td><td>{item.breached}</td><td>{item.averageResolutionHours}</td></tr>)}</tbody></table></div>
      </div>
      <div className="flex items-center gap-2 text-xs text-slate-400"><Activity className="h-4 w-4" />Escalation status is available from the admin dashboard.</div>
    </div>
  );
}
