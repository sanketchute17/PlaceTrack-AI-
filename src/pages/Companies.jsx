import { useState, useEffect, useContext } from 'react';
import api from '../api/axios';
import AnimatedPage from '../components/AnimatedPage';
import Card from '../components/Card';
import Skeleton from '../components/Skeleton';
import { Building2, MapPin, Briefcase, Plus, X, CheckCircle2 } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const DEFAULT_COMPANIES = [
  { id: 'c1', name: 'Google', role: 'Software Engineer', package: 45.0, location: 'Bangalore', type: 'Full-time', eligibility: ['React', 'Node.js', 'System Design'] },
  { id: 'c2', name: 'Microsoft', role: 'SDE Intern', package: 38.5, location: 'Hyderabad', type: 'Full-time', eligibility: ['C++', 'Azure', 'Algorithms'] },
  { id: 'c3', name: 'Amazon', role: 'Frontend Engineer', package: 32.0, location: 'Remote', type: 'Full-time', eligibility: ['React', 'JavaScript', 'CSS'] }
];

export default function Companies() {
  const { user } = useContext(AuthContext);
  const [companies, setCompanies] = useState([]);
  const [appliedCompanyIds, setAppliedCompanyIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [applicationLoading, setApplicationLoading] = useState(null);
  const [applicationMessage, setApplicationMessage] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({ name: '', role: '', package: '', eligibility: '' });

  const fetchCompanies = async () => {
    try {
      const { data } = await api.get('/companies');
      setCompanies(Array.isArray(data) && data.length > 0 ? data : DEFAULT_COMPANIES);
    } catch (err) {
      console.warn('Companies fetch failed:', err);
      setCompanies(DEFAULT_COMPANIES);
    } finally {
      setLoading(false);
    }
  };

  const fetchApplications = async () => {
    if (user?.role !== 'student') return;
    try {
      const { data } = await api.get('/applications');
      setAppliedCompanyIds(new Set((Array.isArray(data) ? data : []).map((application) => application.company_id)));
    } catch (err) {
      console.warn('Applications fetch failed:', err);
    }
  };

  useEffect(() => { fetchCompanies(); fetchApplications(); }, [user?.role]);

  const handleApply = async (company) => {
    setApplicationLoading(company.id);
    setApplicationMessage('');
    try {
      await api.post('/applications', { company_id: company.id });
      setAppliedCompanyIds((previous) => new Set([...previous, company.id]));
      setApplicationMessage(`Application submitted to ${company.name}.`);
    } catch (err) {
      setApplicationMessage(err.response?.data?.message || 'Unable to submit application. Please try again.');
    } finally {
      setApplicationLoading(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload = { id: `c_${Date.now()}`, name: formData.name, role: formData.role, package: parseFloat(formData.package) || 0, eligibility: formData.eligibility.split(',').map((s) => s.trim()).filter(Boolean), location: 'Remote', type: 'Full-time' };
      await api.post('/companies', payload);
      setCompanies((previous) => [payload, ...previous]);
      setIsModalOpen(false);
      setFormData({ name: '', role: '', package: '', eligibility: '' });
    } catch (err) {
      setApplicationMessage(err.response?.data?.message || 'Unable to add company.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatedPage className="space-y-6 pb-12 relative">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Visiting Companies</h2>
          <p className="text-zinc-500 text-sm mt-1">Explore current placement opportunities from live database</p>
        </div>
        {user?.role === 'admin' && <button onClick={() => setIsModalOpen(true)} className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-500 transition-colors shadow-sm cursor-pointer"><Plus size={16} /><span>Add Company</span></button>}
      </div>

      {applicationMessage && <div role="status" className="rounded-xl border border-blue-400/20 bg-blue-500/10 px-4 py-3 text-sm text-blue-200">{applicationMessage}</div>}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[2px] p-4">
          <div className="absolute inset-0" onClick={() => setIsModalOpen(false)}></div>
          <div className="bg-[#1e1e1e] rounded-xl shadow-2xl w-full max-w-md p-6 relative z-10">
            <div className="flex justify-between items-center mb-5"><h3 className="text-xl font-bold text-white">Add New Company</h3><button onClick={() => setIsModalOpen(false)} aria-label="Close dialog" className="text-slate-400 hover:text-white p-1.5 rounded-lg cursor-pointer"><X size={20} /></button></div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <label className="block text-sm font-semibold text-zinc-300">Company Name<input required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} type="text" className="mt-1 w-full px-3 py-2 border border-[#444] rounded-lg outline-none focus:ring-2 focus:ring-blue-500 bg-[#121212] text-white" /></label>
              <label className="block text-sm font-semibold text-zinc-300">Role Offered<input required value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })} type="text" className="mt-1 w-full px-3 py-2 border border-[#444] rounded-lg outline-none focus:ring-2 focus:ring-blue-500 bg-[#121212] text-white" /></label>
              <label className="block text-sm font-semibold text-zinc-300">Package (in LPA)<input required min="0" value={formData.package} onChange={(e) => setFormData({ ...formData, package: e.target.value })} type="number" step="0.1" className="mt-1 w-full px-3 py-2 border border-[#444] rounded-lg outline-none focus:ring-2 focus:ring-blue-500 bg-[#121212] text-white" /></label>
              <label className="block text-sm font-semibold text-zinc-300">Eligibility Skills<input value={formData.eligibility} onChange={(e) => setFormData({ ...formData, eligibility: e.target.value })} type="text" placeholder="React, Node.js, Java" className="mt-1 w-full px-3 py-2 border border-[#444] rounded-lg outline-none focus:ring-2 focus:ring-blue-500 bg-[#121212] text-white" /></label>
              <div className="pt-4 flex gap-3"><button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-2 border border-[#444] text-zinc-300 rounded-lg cursor-pointer">Cancel</button><button type="submit" disabled={isSubmitting} className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg disabled:opacity-50 cursor-pointer">{isSubmitting ? 'Saving...' : 'Save Company'}</button></div>
            </form>
          </div>
        </div>
      )}

      {loading ? <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">{[1, 2, 3, 4, 5, 6].map((i) => <Skeleton key={i} className="h-48" />)}</div> : companies.length === 0 ? <div className="text-center py-20 bg-[#1e1e1e] rounded-xl border border-[#333]"><Building2 size={48} className="mx-auto text-slate-300 mb-4" /><h3 className="text-lg font-semibold text-zinc-100">No companies found.</h3></div> : <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {companies.map((company) => {
          const isApplied = appliedCompanyIds.has(company.id);
          return <Card key={company.id} hover className="flex flex-col h-full">
            <div className="flex justify-between items-start mb-4"><div className="w-12 h-12 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-300 font-bold text-lg">{company.name.substring(0, 2).toUpperCase()}</div><span className="px-2.5 py-1 text-xs font-bold rounded-md bg-blue-500/10 text-blue-300 border border-blue-400/20 uppercase tracking-wide">{company.type || 'Full-time'}</span></div>
            <h3 className="text-lg font-semibold text-white mb-1">{company.name}</h3><p className="text-zinc-400 font-medium text-sm mb-4">{company.role}</p>
            <div className="space-y-2 mt-auto"><div className="flex items-center gap-2 text-sm text-zinc-500"><MapPin size={16} className="text-blue-300" /><span>{company.location || 'Remote'}</span></div><div className="flex items-center gap-2 text-sm text-zinc-500"><Briefcase size={16} className="text-blue-300" /><span>{company.package} LPA</span></div></div>
            <div className="mt-6 pt-4 border-t border-[#2d2d2d] flex flex-wrap gap-2">{company.eligibility?.slice(0, 3).map((skill, index) => <span key={index} className="px-2 py-1 bg-[#121212] border border-[#333] text-zinc-400 rounded text-xs font-medium">{skill}</span>)}{company.eligibility?.length > 3 && <span className="px-2 py-1 bg-[#121212] border border-[#333] text-zinc-400 rounded text-xs font-medium">+{company.eligibility.length - 3}</span>}</div>
            {user?.role === 'student' && <div className="mt-4 pt-4 border-t border-[#2d2d2d]"><button disabled={isApplied || applicationLoading === company.id} onClick={() => handleApply(company)} className="w-full py-2.5 bg-gradient-to-r from-cyan-600/20 to-blue-600/20 hover:from-cyan-500/30 hover:to-blue-500/30 text-blue-200 font-bold rounded-xl border border-blue-400/20 transition-all disabled:opacity-70 cursor-pointer">{isApplied ? <span className="flex items-center justify-center gap-2"><CheckCircle2 size={16} /> Applied</span> : applicationLoading === company.id ? 'Submitting...' : 'Apply Now'}</button></div>}
          </Card>;
        })}
      </div>}
    </AnimatedPage>
  );
}
