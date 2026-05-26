import { useEffect, useState, type FormEvent } from 'react';
import { Search, Trash2, Send, Users, Mail, RefreshCw, CheckCircle } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useToast } from '../../context/ToastContext';

type Subscriber = {
  id: string;
  email: string;
  name: string;
  confirmed: boolean;
  created_at: string;
  unsubscribed_at: string | null;
};

type Campaign = {
  id: string;
  subject: string;
  status: string;
  recipient_count: number;
  sent_at: string | null;
  created_at: string;
};

export default function AdminNewsletterPage() {
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'subscribers' | 'compose' | 'campaigns'>('subscribers');
  const [compose, setCompose] = useState({ subject: '', body: '' });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const { showToast } = useToast();

  const load = async () => {
    setLoading(true);
    const [sRes, cRes] = await Promise.all([
      supabase.from('newsletter_subscribers').select('*').order('created_at', { ascending: false }),
      supabase.from('newsletter_campaigns').select('*').order('created_at', { ascending: false }),
    ]);
    setSubscribers((sRes.data as Subscriber[]) || []);
    setCampaigns((cRes.data as Campaign[]) || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const deleteSubscriber = async (id: string, email: string) => {
    if (!confirm(`Remove ${email} from subscribers?`)) return;
    await supabase.from('newsletter_subscribers').delete().eq('id', id);
    setSubscribers(ss => ss.filter(s => s.id !== id));
    showToast(`${email} removed`);
  };

  const sendNewsletter = async (e: FormEvent) => {
    e.preventDefault();
    if (!compose.subject || !compose.body) return;
    setSending(true);

    const activeSubscribers = subscribers.filter(s => !s.unsubscribed_at);

    // Save campaign record
    const { data: campaign } = await supabase
      .from('newsletter_campaigns')
      .insert({
        subject: compose.subject,
        body: compose.body,
        status: 'sent',
        sent_at: new Date().toISOString(),
        recipient_count: activeSubscribers.length,
      })
      .select()
      .maybeSingle();

    // Call edge function to actually send emails
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-newsletter`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session?.access_token}`,
        },
        body: JSON.stringify({
          subject: compose.subject,
          body: compose.body,
          campaign_id: campaign?.id,
        }),
      });
      if (!res.ok) throw new Error('Send failed');
      setSent(true);
      showToast(`Newsletter sent to ${activeSubscribers.length} subscribers!`);
      setCompose({ subject: '', body: '' });
      await load();
      setTimeout(() => setSent(false), 3000);
    } catch {
      showToast('Failed to send. Campaign saved as draft.');
    }
    setSending(false);
  };

  const activeCount = subscribers.filter(s => !s.unsubscribed_at).length;
  const filteredSubs = subscribers.filter(s => !search || s.email.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-serif font-semibold text-white">Newsletter</h1>
          <p className="text-slate-400 text-sm mt-0.5">
            <span className="text-emerald-400 font-semibold">{activeCount}</span> active subscribers
          </p>
        </div>
        <button onClick={load} className="flex items-center gap-2 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-xl text-sm transition-all">
          <RefreshCw size={14} />
          Refresh
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: 'Total Subscribers', value: subscribers.length, icon: Users, color: 'text-blue-400', bg: 'bg-blue-900/30' },
          { label: 'Active', value: activeCount, icon: Mail, color: 'text-emerald-400', bg: 'bg-emerald-900/30' },
          { label: 'Campaigns Sent', value: campaigns.filter(c => c.status === 'sent').length, icon: Send, color: 'text-amber-400', bg: 'bg-amber-900/30' },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center gap-3">
            <div className={`${bg} p-2 rounded-xl`}><Icon size={18} className={color} /></div>
            <div>
              <div className="text-white font-bold text-xl">{value}</div>
              <div className="text-slate-500 text-xs">{label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-900 border border-slate-800 rounded-xl p-1 mb-5 w-fit">
        {(['subscribers', 'compose', 'campaigns'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize ${
              activeTab === tab ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Subscribers tab */}
      {activeTab === 'subscribers' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-slate-800">
            <div className="relative max-w-sm">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search subscribers..."
                className="w-full pl-10 pr-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-600 text-sm"
              />
            </div>
          </div>
          {loading ? (
            <div className="py-16 text-center text-slate-500">Loading...</div>
          ) : filteredSubs.length === 0 ? (
            <div className="py-16 text-center text-slate-500">No subscribers yet.</div>
          ) : (
            <div className="divide-y divide-slate-800">
              {filteredSubs.map(sub => (
                <div key={sub.id} className="flex items-center gap-4 px-6 py-3.5 hover:bg-slate-800/50 transition-colors">
                  <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 text-xs font-bold flex-shrink-0">
                    {sub.email[0].toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-white text-sm">{sub.email}</div>
                    <div className="text-slate-500 text-xs">
                      Joined {new Date(sub.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {sub.unsubscribed_at ? (
                      <span className="text-xs bg-slate-800 text-slate-500 px-2 py-0.5 rounded-full">Unsubscribed</span>
                    ) : (
                      <span className="text-xs bg-emerald-900/40 text-emerald-400 px-2 py-0.5 rounded-full">Active</span>
                    )}
                    <button
                      onClick={() => deleteSubscriber(sub.id, sub.email)}
                      className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-all"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Compose tab */}
      {activeTab === 'compose' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
          <h2 className="text-white font-semibold mb-5">Compose Newsletter</h2>
          {sent ? (
            <div className="flex flex-col items-center py-16 gap-4">
              <CheckCircle size={48} className="text-emerald-400" />
              <div className="text-white font-semibold text-lg">Newsletter Sent!</div>
              <div className="text-slate-400 text-sm">Your newsletter has been sent to {activeCount} subscribers.</div>
            </div>
          ) : (
            <form onSubmit={sendNewsletter} className="space-y-5">
              <div>
                <label className="admin-label">Subject Line *</label>
                <input
                  type="text"
                  value={compose.subject}
                  onChange={e => setCompose(c => ({ ...c, subject: e.target.value }))}
                  required
                  className="admin-input"
                  placeholder="Your newsletter subject"
                />
              </div>
              <div>
                <label className="admin-label">Email Body (HTML supported) *</label>
                <textarea
                  value={compose.body}
                  onChange={e => setCompose(c => ({ ...c, body: e.target.value }))}
                  required
                  rows={14}
                  className="admin-input font-mono text-sm resize-none"
                  placeholder="<p>Hello subscribers,</p><p>Here's your weekly update...</p>"
                />
              </div>
              <div className="flex items-center justify-between">
                <p className="text-slate-400 text-sm">Will be sent to <strong className="text-white">{activeCount}</strong> active subscribers.</p>
                <button
                  type="submit"
                  disabled={sending}
                  className="flex items-center gap-2 px-6 py-2.5 bg-emerald-700 hover:bg-emerald-600 disabled:bg-slate-700 disabled:text-slate-500 text-white rounded-xl text-sm font-medium transition-all"
                >
                  <Send size={14} />
                  {sending ? 'Sending...' : 'Send Newsletter'}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Campaigns tab */}
      {activeTab === 'campaigns' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
          {campaigns.length === 0 ? (
            <div className="py-16 text-center text-slate-500">No campaigns sent yet.</div>
          ) : (
            <div className="divide-y divide-slate-800">
              {campaigns.map(camp => (
                <div key={camp.id} className="flex items-center gap-4 px-6 py-4 hover:bg-slate-800/50 transition-colors">
                  <div className="flex-1 min-w-0">
                    <div className="text-white text-sm font-medium">{camp.subject}</div>
                    <div className="text-slate-500 text-xs mt-0.5">
                      {camp.sent_at ? new Date(camp.sent_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Draft'}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-slate-400 text-sm flex items-center gap-1.5">
                      <Users size={13} />
                      {camp.recipient_count}
                    </div>
                    <span className={`text-xs px-2.5 py-1 rounded-full ${
                      camp.status === 'sent' ? 'bg-emerald-900/40 text-emerald-400' : 'bg-slate-800 text-slate-400'
                    }`}>
                      {camp.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
