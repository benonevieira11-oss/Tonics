export type MemoryCategory =
  | 'pessoal'
  | 'projetos'
  | 'preferencias'
  | 'pessoas'
  | 'decisoes';

export interface MemoryItem {
  id: string;
  texto: string;
  categoria: MemoryCategory;
  dataCriacao: string;
}

export const MEMORY_CATEGORIES: { id: MemoryCategory; label: string }[] = [
  { id: 'pessoal', label: 'Pessoal' },
  { id: 'projetos', label: 'Projetos' },
  { id: 'preferencias', label: 'Preferências' },
  { id: 'pessoas', label: 'Pessoas' },
  { id: 'decisoes', label: 'Decisões' },
];

const STORAGE_KEY = 'orion_memoria';

const VALID_CATEGORIES: MemoryCategory[] = [
  'pessoal',
  'projetos',
  'preferencias',
  'pessoas',
  'decisoes',
];

function normalizeCategory(cat: string): MemoryCategory {
  const clean = (cat || '').toLowerCase().trim();
  if (clean === 'preferências') return 'preferencias';
  if (clean === 'decisões') return 'decisoes';
  if (VALID_CATEGORIES.includes(clean as MemoryCategory)) {
    return clean as MemoryCategory;
  }
  return 'pessoal';
}

function normalizeItem(raw: any): MemoryItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const texto = String(raw.texto ?? raw.text ?? '').trim();
  if (!texto) return null;
  return {
    id: String(raw.id || 'mem_' + Math.random().toString(36).substring(2, 9)),
    texto,
    categoria: normalizeCategory(raw.categoria ?? raw.category ?? 'pessoal'),
    dataCriacao: String(
      raw.dataCriacao ?? raw.createdAt ?? new Date().toISOString()
    ),
  };
}

export function isSensitiveFinancialOrSecret(text: string): boolean {
  const lower = (text || '').toLowerCase();
  const sensitiveWords =
    /(senha|password|pin\b|cvv|cvc|código de segurança|codigo de seguranca|cart[aã]o de cr[eé]dito|cart[aã]o de d[eé]bito|credit card|debit card|conta banc[aá]ria|bank account|ag[eê]ncia e conta|chave pix|token secreto|api[_\s-]?key|routing number|iban\b|swift\b)/i;
  const cardDigits = /\b(?:\d{4}[-\s]?){3}\d{4}\b/;
  const amexDigits = /\b\d{4}[-\s]?\d{6}[-\s]?\d{5}\b/;
  return (
    sensitiveWords.test(lower) ||
    cardDigits.test(text) ||
    amexDigits.test(text)
  );
}

export function listar_memorias(categoria?: MemoryCategory): MemoryItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const normalized = parsed
      .map(normalizeItem)
      .filter((item): item is MemoryItem => item !== null);
    if (categoria) {
      return normalized.filter((m) => m.categoria === categoria);
    }
    return normalized;
  } catch (err) {
    console.error('Erro ao ler orion_memoria:', err);
    return [];
  }
}

export function salvar_memoria(
  texto: string,
  categoria: MemoryCategory = 'preferencias'
): { success: boolean; message: string; item?: MemoryItem } {
  const cleanText = (texto || '').trim();
  if (!cleanText) {
    return { success: false, message: 'O texto da memória não pode estar vazio.' };
  }

  if (isSensitiveFinancialOrSecret(cleanText)) {
    return {
      success: false,
      message:
        'Recusado por segurança: nunca salvo senhas, números de cartão ou dados bancários.',
    };
  }

  const memories = listar_memorias();
  const normalizedTarget = cleanText.toLowerCase();
  const duplicate = memories.find(
    (m) => m.texto.trim().toLowerCase() === normalizedTarget
  );
  if (duplicate) {
    return {
      success: false,
      message: 'Item duplicado ignorado: essa memória já está salva.',
      item: duplicate,
    };
  }

  const newItem: MemoryItem = {
    id: 'mem_' + Date.now().toString(36) + '_' + Math.random().toString(36).substring(2, 6),
    texto: cleanText,
    categoria: normalizeCategory(categoria),
    dataCriacao: new Date().toISOString(),
  };

  memories.push(newItem);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(memories));
  return { success: true, message: 'Memória salva com sucesso.', item: newItem };
}

export function atualizar_memoria(
  id: string,
  texto: string,
  categoria: MemoryCategory
): { success: boolean; message: string; item?: MemoryItem } {
  const cleanText = (texto || '').trim();
  if (!cleanText) {
    return { success: false, message: 'Texto inválido.' };
  }

  if (isSensitiveFinancialOrSecret(cleanText)) {
    return {
      success: false,
      message:
        'Recusado por segurança: não é permitido salvar senhas, cartões ou dados bancários.',
    };
  }

  const memories = listar_memorias();
  const idx = memories.findIndex((m) => m.id === id);
  if (idx === -1) {
    return { success: false, message: 'Memória não encontrada.' };
  }

  memories[idx] = {
    ...memories[idx],
    texto: cleanText,
    categoria: normalizeCategory(categoria),
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(memories));
  return {
    success: true,
    message: 'Memória atualizada com sucesso.',
    item: memories[idx],
  };
}

export function apagar_memoria(id: string): { success: boolean; message: string } {
  const memories = listar_memorias();
  const filtered = memories.filter((m) => m.id !== id);
  if (filtered.length === memories.length) {
    return { success: false, message: 'Memória não encontrada para apagar.' };
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  return { success: true, message: 'Memória apagada com sucesso.' };
}

export function substituirTodasMemorias(
  items: Array<{ texto: string; categoria: MemoryCategory }>
): MemoryItem[] {
  const sanitized: MemoryItem[] = [];
  const seen = new Set<string>();

  for (const raw of items) {
    const cleanText = (raw.texto || '').trim();
    if (!cleanText || isSensitiveFinancialOrSecret(cleanText)) continue;
    const key = cleanText.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    sanitized.push({
      id: 'mem_' + Date.now().toString(36) + '_' + Math.random().toString(36).substring(2, 6),
      texto: cleanText,
      categoria: normalizeCategory(raw.categoria),
      dataCriacao: new Date().toISOString(),
    });
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitized));
  return sanitized;
}

export function executarToolMemoria(
  name: string,
  args: Record<string, any> = {}
): Record<string, any> {
  switch (name) {
    case 'salvar_memoria':
      return salvar_memoria(
        String(args.texto ?? ''),
        normalizeCategory(args.categoria ?? 'preferencias')
      );
    case 'atualizar_memoria':
      return atualizar_memoria(
        String(args.id ?? ''),
        String(args.texto ?? ''),
        normalizeCategory(args.categoria ?? 'preferencias')
      );
    case 'apagar_memoria':
      return apagar_memoria(String(args.id ?? ''));
    case 'listar_memorias':
      return {
        memories: listar_memorias(
          args.categoria ? normalizeCategory(args.categoria) : undefined
        ),
      };
    default:
      return { error: `Função desconhecida: ${name}` };
  }
}

export function exportarBackup(): void {
  const memories = listar_memorias();
  const blob = new Blob([JSON.stringify(memories, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `orion_memoria_${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function importarBackup(
  jsonString: string,
  mode: 'replace' | 'merge'
): { success: boolean; message: string; count: number } {
  try {
    const parsed = JSON.parse(jsonString);
    if (!Array.isArray(parsed)) {
      return {
        success: false,
        message: 'Arquivo JSON inválido (esperada uma lista de memórias).',
        count: 0,
      };
    }

    const validImported = parsed
      .map(normalizeItem)
      .filter(
        (m): m is MemoryItem =>
          m !== null && !isSensitiveFinancialOrSecret(m.texto)
      );

    if (mode === 'replace') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(validImported));
      return {
        success: true,
        message: `Backup restaurado (${validImported.length} memórias).`,
        count: validImported.length,
      };
    }

    const existing = listar_memorias();
    const seenTexts = new Set(existing.map((e) => e.texto.trim().toLowerCase()));
    const merged = [...existing];
    let added = 0;

    for (const item of validImported) {
      const key = item.texto.trim().toLowerCase();
      if (!seenTexts.has(key)) {
        seenTexts.add(key);
        merged.push(item);
        added++;
      }
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    return {
      success: true,
      message: `Backup mesclado (+${added} novas memórias).`,
      count: merged.length,
    };
  } catch (err: any) {
    return {
      success: false,
      message: 'Erro ao ler o arquivo JSON: ' + err.message,
      count: 0,
    };
  }
}
