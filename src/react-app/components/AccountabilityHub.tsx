import { useState, useEffect } from 'react';
import { Users, Plus, Trash2, Send, TrendingUp } from 'lucide-react';
import type { AccountabilityPartner } from '../../shared/types';

export default function AccountabilityHub() {
  const [partners, setPartners] = useState<AccountabilityPartner[]>([]);
  const [sharedProgress, setSharedProgress] = useState<any[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [partnerEmail, setPartnerEmail] = useState('');
  const [partnerName, setPartnerName] = useState('');
  const [shareMessage, setShareMessage] = useState('');
  const [selectedPartnerId, setSelectedPartnerId] = useState<number | null>(null);
  const [isSharing, setIsSharing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadPartners();
    loadSharedProgress();
  }, []);

  const loadPartners = async () => {
    try {
      const response = await fetch('/api/accountability-partners');
      if (response.ok) {
        const data = await response.json();
        setPartners(data);
      }
    } catch (error) {
      console.error('Failed to load partners:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadSharedProgress = async () => {
    try {
      const response = await fetch('/api/shared-progress');
      if (response.ok) {
        const data = await response.json();
        setSharedProgress(data);
      }
    } catch (error) {
      console.error('Failed to load shared progress:', error);
    }
  };

  const handleAddPartner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!partnerEmail.trim() || !partnerName.trim()) return;

    setIsAdding(true);
    try {
      const response = await fetch('/api/accountability-partners', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          partner_email: partnerEmail.trim(),
          partner_name: partnerName.trim(),
        }),
      });

      if (response.ok) {
        setPartnerEmail('');
        setPartnerName('');
        await loadPartners();
      }
    } catch (error) {
      console.error('Failed to add partner:', error);
    } finally {
      setIsAdding(false);
    }
  };

  const handleDeletePartner = async (partnerId: number) => {
    try {
      const response = await fetch(`/api/accountability-partners/${partnerId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setPartners(partners.filter(p => p.id !== partnerId));
      }
    } catch (error) {
      console.error('Failed to delete partner:', error);
    }
  };

  const handleShareProgress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPartnerId) return;

    setIsSharing(true);
    try {
      const response = await fetch('/api/share-progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          partner_id: selectedPartnerId,
          message: shareMessage.trim() || undefined,
        }),
      });

      if (response.ok) {
        setShareMessage('');
        setSelectedPartnerId(null);
        await loadSharedProgress();
      }
    } catch (error) {
      console.error('Failed to share progress:', error);
    } finally {
      setIsSharing(false);
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
        <div className="text-center py-8">
          <div className="w-8 h-8 border-4 border-cyan-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-cyan-600 rounded-xl flex items-center justify-center">
          <Users className="w-5 h-5 text-white" />
        </div>
        <h3 className="text-xl font-bold text-gray-900">Accountability Hub</h3>
      </div>

      {/* Add Partner Form */}
      <form onSubmit={handleAddPartner} className="space-y-3 mb-6 p-4 bg-cyan-50 rounded-xl border border-cyan-200">
        <h4 className="text-sm font-semibold text-gray-700">Add Accountability Partner</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            value={partnerName}
            onChange={(e) => setPartnerName(e.target.value)}
            placeholder="Partner's name"
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
            maxLength={100}
            required
          />
          <input
            type="email"
            value={partnerEmail}
            onChange={(e) => setPartnerEmail(e.target.value)}
            placeholder="Partner's email"
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
            required
          />
        </div>
        <button
          type="submit"
          disabled={isAdding || !partnerEmail.trim() || !partnerName.trim()}
          className="w-full bg-cyan-600 text-white px-4 py-2 rounded-lg hover:bg-cyan-700 transition-all font-semibold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Plus className="w-5 h-5" />
          Add Partner
        </button>
      </form>

      {/* Partners List */}
      <div className="mb-6">
        <h4 className="text-sm font-semibold text-gray-600 mb-3">Your Partners</h4>
        {partners.length === 0 ? (
          <div className="text-center py-8 bg-gradient-to-br from-cyan-50 to-blue-50 rounded-xl border border-cyan-200">
            <Users className="w-12 h-12 text-cyan-400 mx-auto mb-3" />
            <p className="text-gray-600">No accountability partners yet</p>
          </div>
        ) : (
          <div className="space-y-2">
            {partners.map((partner) => (
              <div
                key={partner.id}
                className="flex items-center justify-between p-3 bg-cyan-50 rounded-lg border border-cyan-200 group hover:border-cyan-300 transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-cyan-600 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-sm">
                      {partner.partner_name?.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">{partner.partner_name}</div>
                    <div className="text-sm text-gray-600">{partner.partner_email}</div>
                  </div>
                </div>
                <button
                  onClick={() => handleDeletePartner(partner.id)}
                  className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-600 transition-all"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Share Progress */}
      {partners.length > 0 && (
        <form onSubmit={handleShareProgress} className="space-y-3 mb-6 p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl border border-green-200">
          <h4 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            Share Today's Progress
          </h4>
          <select
            value={selectedPartnerId || ''}
            onChange={(e) => setSelectedPartnerId(e.target.value ? Number(e.target.value) : null)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            required
          >
            <option value="">Select a partner...</option>
            {partners.map((partner) => (
              <option key={partner.id} value={partner.id}>
                {partner.partner_name}
              </option>
            ))}
          </select>
          <textarea
            value={shareMessage}
            onChange={(e) => setShareMessage(e.target.value)}
            placeholder="Add a message (optional)"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none"
            rows={2}
            maxLength={500}
          />
          <button
            type="submit"
            disabled={isSharing || !selectedPartnerId}
            className="w-full bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-all font-semibold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-5 h-5" />
            Share Progress
          </button>
        </form>
      )}

      {/* Shared Progress History */}
      {sharedProgress.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-gray-600 mb-3">Recent Shares</h4>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {sharedProgress.map((share) => (
              <div
                key={share.id}
                className="p-3 bg-gray-50 rounded-lg border border-gray-200"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-gray-900 text-sm">
                    {share.partner_name}
                  </span>
                  <span className="text-xs text-gray-500">
                    {formatDate(share.shared_date)}
                  </span>
                </div>
                <div className="flex gap-4 text-sm">
                  <div className="flex items-center gap-1">
                    <span className="font-semibold text-blue-600">{share.tasks_completed}</span>
                    <span className="text-gray-600">tasks</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="font-semibold text-orange-600">{share.focus_minutes}</span>
                    <span className="text-gray-600">min</span>
                  </div>
                </div>
                {share.message && (
                  <p className="text-sm text-gray-600 mt-2 italic">"{share.message}"</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
