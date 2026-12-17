import React, { useState, useRef } from 'react';
import {
  Brain,
  X,
  Plus,
  Trash2,
  Edit3,
  Check,
  Download,
  Upload,
  Sparkles,
  AlertTriangle,
} from 'lucide-react';
import {
  MemoryItem,
  MemoryCategory,
  MEMORY_CATEGORIES,
  listar_memorias,
  salvar_memoria,
  atualizar_memoria,
  apagar_memoria,
  exportarBackup,
  importarBackup,
  substituirTodasMemorias,
} from '../utils/memory';

interface OrionMemoryPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onMemoriesChanged: (items: MemoryItem[]) => void;
}

export const OrionMemoryPanel: React.FC<OrionMemoryPanelProps> = ({
  isOpen,
  onClose,
  onMemoriesChanged,
}) => {
  const [memories, setMemories] = useState<MemoryItem[]>(() => listar_memorias());
  const [activeCategory, setActiveCategory] = useState<MemoryCategory | 'todas'>('todas');
  const [newText, setNewText] = useState('');
  const [newCategory, setNewCategory] = useState<MemoryCategory>('preferencias');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [editCategory, setEditCategory] = useState<MemoryCategory>('pessoal');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Import choice modal state (replace vs merge)
  const [pendingImportJson, setPendingImportJson] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Summarization preview state (> 150 items)
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [proposedSummary, setProposedSummary] = useState<
    Array<{ texto: string; categoria: MemoryCategory }> | null
  >(null);

  if (!isOpen) return null;

  const refresh = () => {
    const updated = listar_memorias();
    setMemories(updated);
    onMemoriesChanged(updated);
  };

  const handleAdd = () => {
    const res = salvar_memoria(newText, newCategory);
    if (res.success) {
      setNewText('');
      setFeedback({ type: 'ok', text: res.message });
      refresh();
    } else {
      setFeedback({ type: 'err', text: res.message });
    }
  };

  const handleSaveEdit = (id: string) => {
    const res = atualizar_memoria(id, editText, editCategory);
    if (res.success) {
      setEditingId(null);
      setFeedback({ type: 'ok', text: res.message });
      refresh();
    } else {
      setFeedback({ type: 'err', text: res.message });
    }
  };

  const handleDelete = (id: string) => {
    const res = apagar_memoria(id);
    if (res.success) {
      setFeedback({ type: 'ok', text: res.message });
      refresh();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = String(ev.target?.result || '');
      setPendingImportJson(content);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const applyImport = (mode: 'replace' | 'merge') => {
    if (!pendingImportJson) return;
    const res = importarBackup(pendingImportJson, mode);
    setPendingImportJson(null);
    setFeedback({ type: res.success ? 'ok' : 'err', text: res.message });
    refresh();
  };

  const handleRequestSummarize = async () => {
    setIsSummarizing(true);
    setFeedback(null);
    try {
      const resp = await fetch('/api/memory/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ memories }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Falha ao resumir');
      if (Array.isArray(data.summarized) && data.summarized.length > 0) {
        setProposedSummary(data.summarized);
      } else {
        setFeedback({ type: 'err', text: 'A IA não retornou itens resumidos.' });
      }
    } catch (err: any) {
      setFeedback({ type: 'err', text: err.message });
    } finally {
      setIsSummarizing(false);
    }
  };

  const confirmReplaceWithSummary = () => {
    if (!proposedSummary) return;
    substituirTodasMemorias(proposedSummary);
    setProposedSummary(null);
    setFeedback({ type: 'ok', text: 'Memórias resumidas e atualizadas!' });
    refresh();
  };

  const displayed =
    activeCategory === 'todas'
      ? memories
      : memories.filter((m) => m.categoria === activeCategory);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#111318] border border-neutral-800 w-full max-w-2xl rounded-3xl p-5 sm:p-6 flex flex-col max-h-[90vh] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
          <div className="flex items-center gap-2.5">
            <Brain className="w-5 h-5 text-emerald-400" />
            <div>
              <h3 className="text-lg font-bold text-white">Memória da IA Orion</h3>
              <p className="text-xs text-neutral-400 tabular-nums">
                {memories.length} itens salvos localmente
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full text-neutral-400 hover:text-white hover:bg-neutral-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Warning banner when > 150 items */}
        {memories.length >= 150 && !proposedSummary && (
          <div className="mt-3 p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 text-xs text-amber-200">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                Você passou de 150 itens na memória. Quer pedir para a IA resumir e juntar itens parecidos?
              </span>
            </div>
            <button
              type="button"
              disabled={isSummarizing}
              onClick={handleRequestSummarize}
              className="px-3.5 py-2 rounded-xl bg-amber-400 text-black text-xs font-bold hover:bg-amber-300 transition whitespace-nowrap shrink-0 flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isSummarizing ? 'Resumindo...' : 'Resumir com IA'}</span>
            </button>
          </div>
        )}

        {/* Proposed summary review before replacing */}
        {proposedSummary && (
          <div className="mt-3 p-4 rounded-2xl bg-neutral-900 border border-emerald-500/40 space-y-3 overflow-y-auto max-h-72">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-emerald-400">
                Prévia do resumo ({proposedSummary.length} itens no lugar de {memories.length})
              </h4>
              <button
                type="button"
                onClick={() => setProposedSummary(null)}
                className="text-xs text-neutral-400 hover:text-white"
              >
                Cancelar
              </button>
            </div>
            <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
              {proposedSummary.map((item, idx) => (
                <div
                  key={idx}
                  className="text-xs bg-neutral-950 border border-neutral-800 rounded-xl p-2.5 flex items-start gap-2"
                >
                  <span className="text-emerald-400 font-semibold capitalize shrink-0">
                    {item.categoria} ·
                  </span>
                  <span className="text-neutral-200">{item.texto}</span>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={confirmReplaceWithSummary}
              className="w-full py-2.5 rounded-xl bg-emerald-500 text-black font-bold text-xs hover:bg-emerald-400 transition"
            >
              Confirmar e substituir memórias
            </button>
          </div>
        )}

        {/* Feedback banner */}
        {feedback && (
          <div
            className={`mt-3 px-3.5 py-2 rounded-xl text-xs border ${
              feedback.type === 'ok'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                : 'bg-red-500/10 border-red-500/30 text-red-300'
            }`}
          >
            {feedback.text}
          </div>
        )}

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto py-3 border-b border-neutral-800/70">
          <button
            type="button"
            onClick={() => setActiveCategory('todas')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
              activeCategory === 'todas'
                ? 'bg-white text-black'
                : 'bg-neutral-900 text-neutral-400 hover:text-white'
            }`}
          >
            Todas ({memories.length})
          </button>
          {MEMORY_CATEGORIES.map((cat) => {
            const count = memories.filter((m) => m.categoria === cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                  activeCategory === cat.id
                    ? 'bg-white text-black'
                    : 'bg-neutral-900 text-neutral-400 hover:text-white'
                }`}
              >
                {cat.label} ({count})
              </button>
            );
          })}
        </div>

        {/* Add Manual Memory Form */}
        <div className="py-3 border-b border-neutral-800/70 flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
            placeholder="Adicionar memória manualmente..."
            className="flex-1 bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500"
          />
          <div className="flex gap-2">
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as MemoryCategory)}
              className="bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none"
            >
              {MEMORY_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleAdd}
              className="px-4 py-2.5 rounded-xl bg-emerald-500 text-black font-bold text-xs hover:bg-emerald-400 transition flex items-center gap-1 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Adicionar</span>
            </button>
          </div>
        </div>

        {/* Memory List */}
        <div className="flex-1 overflow-y-auto py-3 space-y-2 pr-1">
          {displayed.length === 0 ? (
            <div className="text-center py-10 text-sm text-neutral-500">
              Nenhuma memória nesta categoria.
            </div>
          ) : (
            displayed.map((mem) => (
              <div
                key={mem.id}
                className="bg-neutral-950/90 border border-neutral-800/90 rounded-2xl p-3.5 flex flex-col gap-2"
              >
                {editingId === mem.id ? (
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      className="w-full bg-neutral-900 border border-neutral-700 rounded-xl px-3 py-2 text-sm text-white"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <select
                        value={editCategory}
                        onChange={(e) => setEditCategory(e.target.value as MemoryCategory)}
                        className="bg-neutral-900 border border-neutral-700 rounded-xl px-2.5 py-1.5 text-xs text-white"
                      >
                        {MEMORY_CATEGORIES.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="px-3 py-1.5 rounded-lg text-xs text-neutral-400 hover:text-white"
                        >
                          Cancelar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSaveEdit(mem.id)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-500 text-black text-xs font-bold flex items-center gap-1"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Salvar</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="text-[11px] text-neutral-400 flex items-center gap-1.5">
                        <span className="text-emerald-400 font-semibold capitalize">
                          {MEMORY_CATEGORIES.find((c) => c.id === mem.categoria)?.label ||
                            mem.categoria}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {new Date(mem.dataCriacao).toLocaleDateString('pt-BR')}
                        </span>
                      </div>
                      <p className="text-sm text-neutral-100 leading-relaxed">{mem.texto}</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(mem.id);
                          setEditText(mem.texto);
                          setEditCategory(mem.categoria);
                        }}
                        className="p-2 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition"
                        title="Editar"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(mem.id)}
                        className="p-2 rounded-lg text-neutral-400 hover:text-red-400 hover:bg-neutral-800 transition"
                        title="Apagar"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Footer Backup Controls */}
        <div className="pt-3 border-t border-neutral-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={exportarBackup}
              className="px-3.5 py-2.5 rounded-xl bg-neutral-900 border border-neutral-800 hover:border-neutral-700 text-xs font-semibold text-white flex items-center gap-1.5 transition"
            >
              <Download className="w-4 h-4 text-emerald-400" />
              <span>Exportar backup</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-3.5 py-2.5 rounded-xl bg-neutral-900 border border-neutral-800 hover:border-neutral-700 text-xs font-semibold text-white flex items-center gap-1.5 transition"
            >
              <Upload className="w-4 h-4 text-emerald-400" />
              <span>Importar backup</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>
          {memories.length > 0 && memories.length < 150 && (
            <span className="text-[11px] text-neutral-500">
              Chave: orion_memoria
            </span>
          )}
        </div>

        {/* Replace vs Merge In-App Prompt */}
        {pendingImportJson && (
          <div className="fixed inset-0 z-[60] bg-black/75 flex items-center justify-center p-4">
            <div className="bg-neutral-900 border border-neutral-700 rounded-2xl p-5 max-w-sm w-full space-y-4 shadow-2xl">
              <h4 className="text-base font-bold text-white">Como deseja importar o backup?</h4>
              <p className="text-xs text-neutral-400">
                Você pode substituir suas memórias atuais pelas do arquivo ou juntar mantendo as existentes sem duplicar.
              </p>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => applyImport('merge')}
                  className="w-full py-2.5 rounded-xl bg-emerald-500 text-black font-bold text-sm hover:bg-emerald-400 transition"
                >
                  Juntar com as atuais
                </button>
                <button
                  type="button"
                  onClick={() => applyImport('replace')}
                  className="w-full py-2.5 rounded-xl bg-red-600/20 border border-red-500/40 text-red-300 font-bold text-sm hover:bg-red-600/30 transition"
                >
                  Substituir tudo
                </button>
                <button
                  type="button"
                  onClick={() => setPendingImportJson(null)}
                  className="w-full py-2 rounded-xl text-xs text-neutral-400 hover:text-white"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
