import { useEffect, useState } from 'react';
import api from '../api/axios';
import AnimatedPage from '../components/AnimatedPage';
import Skeleton from '../components/Skeleton';
import { ClipboardList, RefreshCw } from 'lucide-react';

const STATUSES = ['Applied', 'Shortlisted', 'Interview', 'Selected', 'Rejected'];

export default function Applications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState(null);

  const fetchApplications = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/applications');
      setApplications(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load applications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchApplications(); }, []);

  const updateStatus = async (id, status) => {
    setUpdating(id);
    try {
      const { data } = await api.patch(`/applications/${id}`, { status });
      setApplications((items) => items.map((item) => item.id === id ? data : item));
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update application.');
    } finally {
      setUpdating(null);
    }
  };

  return (
    <AnimatedPage className="space-y-6 pb-12">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-3"><ClipboardList className="text-blue-400" size={24} /> Applications</h2>
          <p className="text-zinc-500 text-sm mt-1">Track recruitment progress from application to final outcome.</p>
        </div>
        <button onClick={fetchApplications} className="inline-flex items-center gap-2 rounded-lg border border-[#333] px-3 py-2 text-sm text-zinc-300 hover:text-white hover:border-blue-400/50 cursor-pointer"><RefreshCw size={15} /> Refresh</button>
      </div>

      {error && <div role="alert" className="rounded-xl border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">{error}</div>}

      {loading ? <div className="space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-20" />)}</div> : applications.length === 0 ? <div className="rounded-2xl border border-[#333] bg-[#1e1e1e] p-12 text-center"><ClipboardList className="mx-auto mb-3 text-zinc-600" size={42} /><h3 className="text-lg font-semibold text-white">No applications yet</h3><p className="mt-1 text-sm text-zinc-500">Apply to a company opportunity to see your recruitment progress here.</p></div> : <div className="overflow-x-auto rounded-2xl border border-[#333] bg-[#1e1e1e]"><table className="w-full text-left"><thead className="border-b border-[#333] bg-[#121212] text-xs uppercase tracking-wider text-zinc-400"><tr><th className="px-5 py-4">Application</th><th className="px-5 py-4">Company</th><th className="px-5 py-4">Applied</th><th className="px-5 py-4">Status</th></tr></thead><tbody className="divide-y divide-[#2d2d2d]">{applications.map((application) => <tr key={application.id} className="hover:bg-[#181818]"><td className="px-5 py-4 font-medium text-white">{application.role || application.id}</td><td className="px-5 py-4 text-zinc-400">{application.company_name || application.company_id}</td><td className="px-5 py-4 text-sm text-zinc-500">{application.created_at ? new Date(application.created_at).toLocaleDateString() : '—'}</td><td className="px-5 py-4">{application.can_update ? <select value={application.status} disabled={updating === application.id} onChange={(e) => updateStatus(application.id, e.target.value)} className="rounded-lg border border-[#444] bg-[#121212] px-2 py-1.5 text-sm text-white"><option value="">Select status</option>{STATUSES.map((status) => <option key={status}>{status}</option>)}</select> : <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-300">{application.status}</span>}</td></tr>)}</tbody></table></div>}
    </AnimatedPage>
  );
}
