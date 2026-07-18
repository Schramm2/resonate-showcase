"use client";

import React, { useCallback, useState, useEffect } from 'react';
import { Button, Input, TextArea } from '../components/Components';
import { Plus, Edit, X, AlertCircle, MoreHorizontal, Copy, Trash2, Settings } from 'lucide-react';
import { PageView } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

interface Persona {
  id: string;
  name: string;
  formality: 'High Formality' | 'Low Formality' | 'Medium Formality';
  description: string;
  isActive: boolean;
  lastUsed?: string; // e.g. "2 hours ago"
}

interface ApiPersona {
  id: string;
  name: string | null;
  identity_json: {
    name?: string;
    formality?: string;
    description?: string;
  };
  is_active: boolean;
  created_at: string;
  last_used_at?: string;
}

// Helper function to format relative time
function timeAgo(dateString?: string) {
  if (!dateString) return "Never used";
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  let interval = Math.floor(seconds / 31536000);
  if (interval >= 1) return interval + "y ago";
  interval = Math.floor(seconds / 2592000);
  if (interval >= 1) return interval + "mo ago";
  interval = Math.floor(seconds / 86400);
  if (interval >= 1) return interval + "d ago";
  interval = Math.floor(seconds / 3600);
  if (interval >= 1) return interval + "h ago";
  interval = Math.floor(seconds / 60);
  if (interval >= 1) return interval + "m ago";
  return "Just now";
}

// Helper to get initials and color
const getAvatarConfig = (name: string) => {
  const initials = name
    .split(' ')
    .map(n => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const colors = [
    'bg-blue-100 text-blue-600',
    'bg-green-100 text-green-600',
    'bg-purple-100 text-purple-600',
    'bg-orange-100 text-orange-600',
    'bg-pink-100 text-pink-600',
    'bg-indigo-100 text-indigo-600'
  ];

  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }

  const colorIndex = Math.abs(hash % colors.length);

  return { initials, colorClass: colors[colorIndex] };
};

export const Personas: React.FC<{ onNavigate: (page: PageView) => void }> = ({ onNavigate }) => {
  const { user, loading: authLoading } = useAuth();
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [personaName, setPersonaName] = useState('');
  const [baseConfig, setBaseConfig] = useState<'scratch' | 'clone'>('scratch');
  const [description, setDescription] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [isActivating, setIsActivating] = useState<string | null>(null);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);

  // Delete Modal State
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [personaToDelete, setPersonaToDelete] = useState<{ id: string, name: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDuplicating, setIsDuplicating] = useState<string | null>(null);

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = () => setActiveMenu(null);
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const fetchPersonas = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      // Use client-side supabase directly so it handles auth session automatically
      const { data, error } = await supabase
        .from('identities')
        .select('id, identity_json, is_active, created_at, name, last_used_at')
        .eq('user_id', user.id)
        .order('is_active', { ascending: false })
        .order('created_at', { ascending: false });

      if (error) {
        throw error;
      }

      const transformedPersonas: Persona[] = (data || []).map((p: any) => {
        const formalityMap: Record<string, 'High Formality' | 'Low Formality' | 'Medium Formality'> = {
          'High': 'High Formality',
          'Low': 'Low Formality',
          'Medium': 'Medium Formality',
          'High Formality': 'High Formality',
          'Low Formality': 'Low Formality',
          'Medium Formality': 'Medium Formality',
        };
        const apiFormality = p.identity_json?.formality || 'Medium';
        const formality = formalityMap[apiFormality] || 'Medium Formality';

        return {
          id: p.id,
          name: p.name || p.identity_json?.name || 'Unnamed Persona',
          formality,
          description: p.identity_json?.description || '',
          isActive: p.is_active,
          lastUsed: timeAgo(p.last_used_at)
        };
      });

      setPersonas(transformedPersonas);
    } catch (err: any) {
      console.error('Error fetching personas:', err);
      setError(err.message || 'Failed to load personas. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (authLoading) return;
    if (user) {
      fetchPersonas();
    } else {
      setLoading(false);
    }
  }, [user, authLoading, fetchPersonas]);

  const handleCreateNew = () => {
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setPersonaName('');
    setBaseConfig('scratch');
    setDescription('');
  };

  const handleCreatePersona = async () => {
    if (!personaName.trim()) return;

    setIsCreating(true);
    setError(null);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        setError('You must be logged in to create personas.');
        setIsCreating(false);
        return;
      }

      const response = await fetch('/api/personas/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          name: personaName.trim(),
          baseConfig,
          description: description.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create persona');
      }

      await fetchPersonas();
      handleCloseModal();
    } catch (err: any) {
      console.error('Error creating persona:', err);
      setError(err.message || 'Failed to create persona. Please try again.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleActivate = async (id: string, onSuccess?: () => void) => {
    setIsActivating(id);
    setError(null);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        setError('You must be logged in to activate personas.');
        setIsActivating(null);
        return;
      }

      const response = await fetch('/api/personas/switch', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ id }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to activate persona');
      }

      await fetchPersonas();
      onSuccess?.();
    } catch (err: any) {
      console.error('Error activating persona:', err);
      setError(err.message || 'Failed to activate persona. Please try again.');
    } finally {
      setIsActivating(null);
    }
  };

  const handleDuplicate = async (id: string) => {
    setIsDuplicating(id);
    setError(null);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        setError('You must be logged in to duplicate personas.');
        setIsDuplicating(null);
        return;
      }

      const response = await fetch('/api/personas/duplicate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ id }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to duplicate persona');
      }

      await fetchPersonas();
      setActiveMenu(null); // Close the menu
    } catch (err: any) {
      console.error('Error duplicating persona:', err);
      setError(err.message || 'Failed to duplicate persona. Please try again.');
    } finally {
      setIsDuplicating(null);
    }
  };

  const confirmDelete = (e: React.MouseEvent, persona: Persona) => {
    e.stopPropagation();
    setPersonaToDelete({ id: persona.id, name: persona.name });
    setIsDeleteModalOpen(true);
    setActiveMenu(null); // Close menu
  };

  const handleDeletePersona = async () => {
    if (!personaToDelete) return;

    setIsDeleting(true);
    setError(null);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        setError('You must be logged in to delete personas.');
        setIsDeleting(false);
        return;
      }

      const response = await fetch('/api/personas/delete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ id: personaToDelete.id }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete persona');
      }

      await fetchPersonas();
      setIsDeleteModalOpen(false);
      setPersonaToDelete(null);
    } catch (err: any) {
      console.error('Error deleting persona:', err);
      setError(err.message || 'Failed to delete persona. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCardClick = (persona: Persona) => {
    // If active, go to editor. If not, just select/preview (but request says open drawer)
    // For now we'll route to editor as "Quick View"
    if (persona.isActive) {
      onNavigate('editor');
    }
  };

  const handleMenuClick = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    e.nativeEvent.stopImmediatePropagation();
    setActiveMenu(activeMenu === id ? null : id);
  };

  const activePersona = personas.find(p => p.isActive);

  return (
    <>
      <div className="mx-auto max-w-6xl space-y-6 pb-24">
        {error && (
          <div className="flex items-start justify-between rounded-xl border border-red-200 bg-red-50 p-4">
            <div className="flex items-start gap-3 flex-1">
              <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
              <div className="flex-1">
                <p className="text-sm font-semibold text-red-900 mb-1">Error</p>
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
            <button
              onClick={() => setError(null)}
              className="text-red-400 hover:text-red-600 transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        )}

        <section className="grid gap-5 lg:grid-cols-[1fr_22rem] lg:items-end">
          <div className="max-w-3xl">
            <p className="mb-3 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-azure">Voice profiles</p>
            <h1 className="display-type text-4xl font-semibold tracking-[-0.04em] text-ink md:text-5xl">Switch perspective without hiding the rules.</h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-ink/60">
              Each synthetic persona changes the identity and memory constraints used by the deterministic transformer. Nothing is synced to an external account.
            </p>
          </div>
          <div className="rounded-2xl border border-azure/15 bg-azure/5 p-5 text-sm leading-6 text-ink/65">
            <span className="font-semibold text-ink">Browser-local boundary.</span> Activate, duplicate, create, or remove persona states without remote writes.
          </div>
        </section>

        {(loading || authLoading) ? (
          <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-surface">
            {[1, 2, 3].map((i) => <div key={i} className="h-32 animate-pulse border-b border-border bg-ink/[0.03] last:border-0" />)}
          </div>
        ) : (
          <div className="overflow-visible rounded-2xl border border-border bg-surface shadow-surface">
            {personas.map((persona) => {
              const avatar = getAvatarConfig(persona.name);

              return (
                <div
                  key={persona.id}
                  onClick={() => handleCardClick(persona)}
                  className={`relative grid cursor-pointer gap-5 border-b border-border p-5 transition-colors last:border-0 md:grid-cols-[auto_1fr_auto] md:items-center md:p-6 ${persona.isActive ? 'bg-azure/[0.045]' : 'hover:bg-ink/[0.025]'}`}
                >
                  <div className={`flex h-12 w-12 items-center justify-center rounded-xl text-sm font-bold ${avatar.colorClass}`}>{avatar.initials}</div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-semibold text-ink">{persona.name}</h2>
                      {persona.isActive && <span className="rounded-md bg-azure/10 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-azure">Active</span>}
                    </div>
                    <p className="mt-1 text-sm text-ink/45">{persona.formality} · Last used {persona.lastUsed}</p>
                    <p className="mt-3 max-w-2xl text-sm leading-6 text-ink/65">{persona.description || 'Synthetic voice profile with an inspectable identity configuration.'}</p>
                  </div>
                  <div className="relative flex items-center gap-2 md:justify-end">
                    {persona.isActive ? (
                      <Button variant="secondary" size="md" onClick={(e) => { e.stopPropagation(); onNavigate('editor'); }}><Edit size={15} /> Inspect</Button>
                    ) : (
                      <Button variant="secondary" size="md" onClick={(e) => { e.stopPropagation(); handleActivate(persona.id); }} isLoading={isActivating === persona.id} disabled={isActivating === persona.id}>Activate</Button>
                    )}
                    <button onClick={(e) => handleMenuClick(e, persona.id)} aria-label={`More actions for ${persona.name}`} className="rounded-lg p-2.5 text-ink/45 transition-colors hover:bg-ink/5 hover:text-ink"><MoreHorizontal size={19} /></button>
                    {activeMenu === persona.id && (
                      <div className="absolute right-0 top-12 z-30 w-48 rounded-xl border border-border bg-surface py-1 shadow-elevated">
                        <button onClick={(e) => { e.stopPropagation(); persona.isActive ? onNavigate('editor') : handleActivate(persona.id, () => onNavigate('editor')); }} className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-ink/70 hover:bg-ink/5"><Settings size={14} /> Edit configuration</button>
                        <button onClick={(e) => { e.stopPropagation(); handleDuplicate(persona.id); }} disabled={isDuplicating === persona.id} className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-ink/70 hover:bg-ink/5 disabled:opacity-50"><Copy size={14} /> {isDuplicating === persona.id ? 'Duplicating...' : 'Duplicate'}</button>
                        <button onClick={(e) => confirmDelete(e, persona)} className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50"><Trash2 size={14} /> Delete</button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            <button
              onClick={handleCreateNew}
              className="flex w-full items-center gap-4 border-t border-dashed border-border p-5 text-left transition-colors hover:bg-azure/[0.04] md:p-6"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-dashed border-azure/40 text-azure"><Plus size={20} /></span>
              <span><span className="block font-semibold text-ink">Create a synthetic persona</span><span className="mt-1 block text-sm text-ink/50">Add another browser-local voice profile for comparison.</span></span>
            </button>
          </div>
        )}
      </div>

      {activePersona && (
        <div className="fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-xl rounded-xl border border-white/10 bg-ink px-5 py-3 text-center text-sm text-white shadow-elevated md:left-[17.5rem]">
          Active browser-local persona: <span className="font-semibold">{activePersona.name}</span>
        </div>
      )}

      {/* Create Persona Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
          onClick={handleCloseModal}
        >
          <div
            className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-md max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-200">
              <h2 className="text-2xl font-bold text-slate-900">Create New Persona</h2>
              <button
                onClick={handleCloseModal}
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-lg transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6">
              {/* Identity Name */}
              <div>
                <Input
                  label="Identity Name"
                  placeholder="e.g., LinkedIn Professional"
                  value={personaName}
                  onChange={(e) => setPersonaName(e.target.value)}
                  required
                  className="w-full"
                />
              </div>

              {/* Base Configuration */}
              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-2">
                  Base Configuration
                </label>
                <div className="space-y-2">
                  <label className="flex items-center p-4 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-50 transition-colors">
                    <input
                      type="radio"
                      name="baseConfig"
                      value="scratch"
                      checked={baseConfig === 'scratch'}
                      onChange={(e) => setBaseConfig(e.target.value as 'scratch' | 'clone')}
                      className="mr-3 h-4 w-4 text-azure focus:ring-azure border-slate-300"
                    />
                    <div className="flex-1">
                      <div className="font-medium text-slate-900">Start from Scratch</div>
                      <div className="text-xs text-slate-500 mt-0.5">Default option</div>
                    </div>
                  </label>
                  <label className="flex items-center p-4 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-50 transition-colors">
                    <input
                      type="radio"
                      name="baseConfig"
                      value="clone"
                      checked={baseConfig === 'clone'}
                      onChange={(e) => setBaseConfig(e.target.value as 'scratch' | 'clone')}
                      className="mr-3 h-4 w-4 text-azure focus:ring-azure border-slate-300"
                    />
                    <div className="flex-1">
                      <div className="font-medium text-slate-900">Clone Existing</div>
                      <div className="text-xs text-slate-500 mt-0.5">Copy active identity</div>
                    </div>
                  </label>
                </div>
              </div>

              {/* Short Description */}
              <div>
                <TextArea
                  label="Short Description"
                  placeholder="e.g., Strictly for technical documentation..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  className="w-full"
                />
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-3 p-6 border-t border-slate-200">
              <Button
                variant="secondary"
                size="md"
                onClick={handleCloseModal}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="md"
                onClick={handleCreatePersona}
                disabled={!personaName.trim() || isCreating}
                isLoading={isCreating}
              >
                Create Persona
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && personaToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
          onClick={() => setIsDeleteModalOpen(false)}
        >
          <div
            className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-md p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-4 mb-4">
              <div className="p-3 bg-red-100 rounded-full flex-shrink-0">
                <AlertCircle className="text-red-600" size={24} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900">Delete Persona?</h3>
                <p className="text-slate-600 mt-1">
                  Remove <span className="font-bold text-slate-900">{personaToDelete.name}</span> from this browser-local demo? Reloading after clearing site data restores the seeded personas.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 mt-6">
              <Button
                variant="secondary"
                size="md"
                onClick={() => setIsDeleteModalOpen(false)}
                disabled={isDeleting}
              >
                Cancel
              </Button>
              <Button
                variant="ghost"
                className="bg-red-600 text-white hover:bg-red-700 hover:text-white"
                size="md"
                onClick={handleDeletePersona}
                isLoading={isDeleting}
              >
                Delete Persona
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
