import express from 'express';
import http from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import {
  GoogleGenAI,
  LiveServerMessage,
  Modality,
  Type,
} from '@google/genai';

dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;

const ai = apiKey
  ? new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

const liveAi = apiKey
  ? new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

const audioAi = apiKey
  ? new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

const LANGUAGE_NAMES: Record<string, string> = {
  pt: 'Português',
  en: 'Inglês',
  es: 'Espanhol',
  fr: 'Francês',
  ja: 'Japonês',
  it: 'Italiano',
  de: 'Alemão',
  zh: 'Mandarim (Chinês)',
  ko: 'Coreano',
  ar: 'Árabe',
  ru: 'Russo',
  hi: 'Hindi',
};

const CURATED_VOICES = [
  { id: 'Zephyr', name: 'Zephyr', gender: 'F', tone: 'Suave e brilhante' },
  { id: 'Kore', name: 'Kore', gender: 'F', tone: 'Firme e expressiva' },
  { id: 'Aoede', name: 'Aoede', gender: 'F', tone: 'Calorosa e natural' },
  { id: 'Leda', name: 'Leda', gender: 'F', tone: 'Jovem e energética' },
  { id: 'Puck', name: 'Puck', gender: 'M', tone: 'Divertido e ágil' },
  { id: 'Charon', name: 'Charon', gender: 'M', tone: 'Calmo e profundo' },
  { id: 'Fenrir', name: 'Fenrir', gender: 'M', tone: 'Intenso e marcante' },
  { id: 'Orus', name: 'Orus', gender: 'M', tone: 'Claro e confiante' },
];

// Orion Memory + Real-Time Web/Time/Location tools for Interactions API (Chat / Tutor)
const interactionMemoryTools = [
  {
    type: 'function' as const,
    name: 'salvar_memoria',
    description:
      'Salva uma nova informação importante sobre o usuário na memória persistente (como nome, metas, preferências, pessoas, projetos, decisões, erros recorrentes ou vocabulário aprendido). Nunca salve itens duplicados, senhas, números de cartão ou dados bancários.',
    parameters: {
      type: 'object',
      properties: {
        texto: {
          type: 'string',
          description: 'O fato ou informação concisa a ser lembrada sobre o usuário.',
        },
        categoria: {
          type: 'string',
          enum: ['pessoal', 'projetos', 'preferencias', 'pessoas', 'decisoes'],
          description:
            'Categoria da memória: pessoal, projetos, preferencias, pessoas ou decisoes.',
        },
      },
      required: ['texto', 'categoria'],
    },
  },
  {
    type: 'function' as const,
    name: 'atualizar_memoria',
    description:
      'Atualiza o texto ou a categoria de um item de memória já existente usando o seu id.',
    parameters: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          description: 'O identificador único (id) do item de memória que será atualizado.',
        },
        texto: {
          type: 'string',
          description: 'O novo texto atualizado para a memória.',
        },
        categoria: {
          type: 'string',
          enum: ['pessoal', 'projetos', 'preferencias', 'pessoas', 'decisoes'],
          description: 'A categoria atualizada da memória.',
        },
      },
      required: ['id', 'texto', 'categoria'],
    },
  },
  {
    type: 'function' as const,
    name: 'apagar_memoria',
    description: 'Remove definitivamente um item da memória persistente usando o seu id.',
    parameters: {
      type: 'object',
      properties: {
        id: {
          type: 'string',
          description: 'O identificador único (id) do item de memória que deve ser apagado.',
        },
      },
      required: ['id'],
    },
  },
  {
    type: 'function' as const,
    name: 'listar_memorias',
    description:
      'Lista todas as memórias atualmente salvas sobre o usuário para consultar detalhes ou evitar duplicações.',
    parameters: {
      type: 'object',
      properties: {
        categoria: {
          type: 'string',
          enum: ['pessoal', 'projetos', 'preferencias', 'pessoas', 'decisoes'],
          description: 'Filtro opcional por categoria.',
        },
      },
    },
  },
  {
    type: 'function' as const,
    name: 'obter_data_hora_atual',
    description:
      'Retorna a data completa, dia da semana, hora exata e fuso horário do usuário em tempo real.',
    parameters: {
      type: 'object',
      properties: {},
    },
  },
  {
    type: 'function' as const,
    name: 'obter_localizacao_atual',
    description:
      'Retorna a localização geográfica em tempo real do usuário (cidade, estado, país, coordenadas e fuso horário) quando a permissão de localização estiver ativa.',
    parameters: {
      type: 'object',
      properties: {},
    },
  },
  {
    type: 'function' as const,
    name: 'pesquisar_web',
    description:
      'Navega e pesquisa na web em tempo real para buscar clima atual, notícias, cotações, significados, fatos recentes ou resumir uma URL específica.',
    parameters: {
      type: 'object',
      properties: {
        consulta: {
          type: 'string',
          description: 'Termo de busca ou pergunta para pesquisar na web em tempo real.',
        },
        url: {
          type: 'string',
          description: 'URL opcional de uma página específica para ler e resumir.',
        },
      },
      required: ['consulta'],
    },
  },
  {
    type: 'function' as const,
    name: 'salvar_comando_biblia',
    description:
      'Salva automaticamente um novo comando, regra, tarefa ou pedido feito pelo usuário dentro da Bíblia do Tonics para que ele nunca esqueça quem é nem o que faz.',
    parameters: {
      type: 'object',
      properties: {
        comando: {
          type: 'string',
          description: 'Descrição clara e direta do comando, regra ou tarefa para gravar na Bíblia do Tonics.',
        },
      },
      required: ['comando'],
    },
  },
];

// Orion Memory tools for Gemini Live API
const liveMemoryDeclarations = [
  {
    name: 'salvar_memoria',
    description:
      'Salva uma nova informação importante sobre o usuário na memória persistente (como preferências, projetos, pessoas, decisões, metas ou erros frequentes). Nunca salve senhas, cartões, dados bancários ou itens duplicados.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        texto: {
          type: Type.STRING,
          description: 'O fato ou informação concisa a ser lembrada sobre o usuário.',
        },
        categoria: {
          type: Type.STRING,
          description:
            'Categoria da memória: pessoal, projetos, preferencias, pessoas ou decisoes.',
        },
      },
      required: ['texto', 'categoria'],
    },
  },
  {
    name: 'atualizar_memoria',
    description:
      'Atualiza o texto ou a categoria de uma memória existente usando o id dela.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        id: {
          type: Type.STRING,
          description: 'ID da memória existente a ser atualizada.',
        },
        texto: {
          type: Type.STRING,
          description: 'Novo texto atualizado da memória.',
        },
        categoria: {
          type: Type.STRING,
          description:
            'Nova categoria: pessoal, projetos, preferencias, pessoas ou decisoes.',
        },
      },
      required: ['id', 'texto', 'categoria'],
    },
  },
  {
    name: 'apagar_memoria',
    description: 'Apaga um item da memória persistente pelo seu id.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        id: {
          type: Type.STRING,
          description: 'ID do item de memória a ser removido.',
        },
      },
      required: ['id'],
    },
  },
  {
    name: 'listar_memorias',
    description: 'Lista todas as memórias salvas do usuário, opcionalmente filtradas por categoria.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        categoria: {
          type: Type.STRING,
          description: 'Categoria opcional: pessoal, projetos, preferencias, pessoas ou decisoes.',
        },
      },
    },
  },
  {
    name: 'trocar_camera',
    description:
      'Alterna a câmera discreta entre a câmera frontal ("frente") para ver o rosto/expressões do usuário e a câmera traseira ("verso") para ver o que está atrás ou sendo mostrado.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        lado: {
          type: Type.STRING,
          description: 'Use "frente" para câmera frontal ou "verso" para câmera traseira.',
        },
      },
      required: ['lado'],
    },
  },
  {
    name: 'obter_data_hora_atual',
    description:
      'Retorna a data completa, dia da semana, hora exata e fuso horário do usuário em tempo real.',
    parameters: {
      type: Type.OBJECT,
      properties: {},
    },
  },
  {
    name: 'obter_localizacao_atual',
    description:
      'Retorna a localização geográfica em tempo real do usuário (latitude, longitude, precisão e fuso horário) quando a permissão de localização estiver ativa.',
    parameters: {
      type: Type.OBJECT,
      properties: {},
    },
  },
  {
    name: 'pesquisar_web',
    description:
      'Navega e pesquisa na web em tempo real usando Google Search e leitura de URLs para responder sobre notícias atuais, clima, cotações, lugares próximos, sites ou qualquer informação recente.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        consulta: {
          type: Type.STRING,
          description: 'Termo de busca ou pergunta para pesquisar na web em tempo real.',
        },
        url: {
          type: Type.STRING,
          description: 'URL opcional de uma página específica para ler e resumir.',
        },
      },
      required: ['consulta'],
    },
  },
  {
    name: 'salvar_comando_biblia',
    description:
      'Salva automaticamente um novo comando, regra, tarefa ou pedido dado pelo usuário dentro da Bíblia do Tonics para que ele nunca esqueça quem é nem o que faz.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        comando: {
          type: Type.STRING,
          description: 'O novo comando, regra ou tarefa para registrar automaticamente na Bíblia do Tonics.',
        },
      },
      required: ['comando'],
    },
  },
  {
    name: 'registrar_tropeco_fala',
    description:
      'Registra em tempo real na chamada de voz se o usuário falou errado/embolado/gaguejando/cortado (acertou=false) ou se pronunciou perfeitamente com natividade (acertou=true), atualizando o contador de pressão/ignorância e prenda.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        acertou: {
          type: Type.BOOLEAN,
          description: 'true se falou limpo e correto como nativo; false se falou embolado, gaguejou, cortou palavra ou errou.',
        },
        motivo: {
          type: Type.STRING,
          description: 'Motivo direto do erro (ex: falou embolado, gaguejou, cortou final da palavra) ou elogio curto.',
        },
        palavraAlvo: {
          type: Type.STRING,
          description: 'A palavra ou frase que o usuário precisa repetir perfeitamente.',
        },
        prenda: {
          type: Type.STRING,
          description: 'Se houver 3+ erros seguidos, descreva a prenda que o usuário vai pagar agora.',
        },
      },
      required: ['acertou'],
    },
  },
  {
    name: 'abrir_estudo_crianca',
    description:
      'Ativa imediatamente o módulo de Estudo para Crianças assim que o Tonics perceber que há uma criança na câmera (após dizer "Ah, então tu é criança! Então o teu estudo é para criança, beleza? Bora lá!").',
    parameters: {
      type: Type.OBJECT,
      properties: {
        idadeAproximada: {
          type: Type.STRING,
          description: 'Faixa etária percebida ou sugerida (ex: 3-4, 5-6, 7-9, 10-12).',
        },
      },
    },
  },
];

interface UserLocationPayload {
  latitude: number;
  longitude: number;
  accuracy?: number;
  timezone?: string;
}

const SERVER_TOOL_NAMES = new Set([
  'obter_data_hora_atual',
  'obter_localizacao_atual',
  'pesquisar_web',
]);

const geocodeCache = new Map<string, { label: string; city?: string; state?: string; country?: string }>();
let googleSearchCooldownUntil = 0;

function getRealtimeDateTimeInfo(timezone?: string) {
  const tz = timezone || 'America/Sao_Paulo';
  const now = new Date();
  let formatted = '';
  try {
    formatted = new Intl.DateTimeFormat('pt-BR', {
      dateStyle: 'full',
      timeStyle: 'medium',
      timeZone: tz,
    }).format(now);
  } catch {
    formatted = new Intl.DateTimeFormat('pt-BR', {
      dateStyle: 'full',
      timeStyle: 'medium',
    }).format(now);
  }
  return {
    formatted,
    iso: now.toISOString(),
    timezone: tz,
  };
}

async function resolveLocationDetails(loc: UserLocationPayload | null | undefined) {
  if (!loc || typeof loc.latitude !== 'number' || typeof loc.longitude !== 'number') {
    return null;
  }
  const key = `${loc.latitude.toFixed(2)},${loc.longitude.toFixed(2)}`;
  const cached = geocodeCache.get(key);
  if (cached) return cached;

  try {
    const resp = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${loc.latitude}&lon=${loc.longitude}&accept-language=pt-BR`,
      {
        headers: { 'User-Agent': 'TonicsTutorApp/1.0' },
        signal: AbortSignal.timeout(3500),
      }
    );
    if (resp.ok) {
      const data: any = await resp.json();
      const addr = data?.address || {};
      const city = addr.city || addr.town || addr.village || addr.municipality || '';
      const state = addr.state || '';
      const country = addr.country || '';
      const suburb = addr.suburb || addr.neighbourhood || '';
      const parts = [suburb, city, state, country].filter(Boolean);
      const result = {
        label: parts.join(', ') || data?.display_name || `${loc.latitude}, ${loc.longitude}`,
        city,
        state,
        country,
      };
      geocodeCache.set(key, result);
      return result;
    }
  } catch {
    // ignore geocoding network failure
  }
  return { label: `${loc.latitude.toFixed(4)}, ${loc.longitude.toFixed(4)}` };
}

function extractCitationSources(interaction: any): Array<{ url: string; title?: string }> {
  const seen = new Set<string>();
  const sources: Array<{ url: string; title?: string }> = [];
  for (const step of interaction?.steps ?? []) {
    if (step.type === 'model_output') {
      for (const block of step.content ?? []) {
        if (block.type === 'text') {
          for (const ann of block.annotations ?? []) {
            if (ann.type === 'url_citation' && ann.url && !seen.has(ann.url)) {
              seen.add(ann.url);
              sources.push({ url: ann.url, title: ann.title });
            }
          }
        }
      }
    }
  }
  return sources;
}

function describeWeatherCode(code?: number): string {
  if (code === undefined) return 'Condição variável';
  if (code === 0) return 'Céu limpo';
  if ([1, 2, 3].includes(code)) return 'Parcialmente nublado';
  if ([45, 48].includes(code)) return 'Neblina';
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return 'Chuva';
  if ([71, 73, 75, 85, 86].includes(code)) return 'Neve';
  if ([95, 96, 99].includes(code)) return 'Tempestade';
  return 'Nublado';
}

async function performRealtimeWebSearch(params: {
  consulta?: string;
  url?: string;
  userLocation?: UserLocationPayload | null;
}): Promise<{ resumo: string; fontes: Array<{ url: string; title?: string }> }> {
  const query = String(params.consulta || '').trim();
  const explicitUrlMatch = query.match(/https?:\/\/[^\s)]+/i);
  const targetUrl = params.url || (explicitUrlMatch ? explicitUrlMatch[0] : '');
  const sources: Array<{ url: string; title?: string }> = [];
  const snippets: string[] = [];

  // 1. Direct URL reading via Gemini url_context or direct HTTP fetch
  if (targetUrl && ai) {
    try {
      const urlInteraction = await Promise.race([
        ai.interactions.create({
          model: 'gemini-3.5-flash-lite',
          input: `${query || 'Resuma o conteúdo atual desta página'}: ${targetUrl}`,
          tools: [{ type: 'url_context' }],
          store: false,
        } as any),
        new Promise<null>((_, reject) =>
          setTimeout(() => reject(new Error('url_timeout')), 8000)
        ),
      ]);
      if (urlInteraction && (urlInteraction as any).output_text) {
        const cited = extractCitationSources(urlInteraction);
        sources.push(...cited);
        if (!sources.some((s) => s.url === targetUrl)) {
          sources.push({ url: targetUrl, title: 'Página consultada' });
        }
        return {
          resumo: (urlInteraction as any).output_text,
          fontes: sources.slice(0, 4),
        };
      }
    } catch {
      // Fall back to direct server fetch below
    }
    try {
      const pageResp = await fetch(targetUrl, {
        headers: { 'User-Agent': 'TonicsTutorApp/1.0' },
        signal: AbortSignal.timeout(4500),
      });
      if (pageResp.ok) {
        const html = await pageResp.text();
        const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
        const text = html
          .replace(/<script[\s\S]*?<\/script>/gi, ' ')
          .replace(/<style[\s\S]*?<\/style>/gi, ' ')
          .replace(/<[^>]+>/g, ' ')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 1500);
        sources.push({ url: targetUrl, title: titleMatch?.[1]?.trim() || targetUrl });
        if (text) snippets.push(`Conteúdo da página (${targetUrl}): ${text}`);
      }
    } catch {
      // ignore direct URL fetch error
    }
  }

  // 2. Try Gemini Google Search Grounding (short timeout + cooldown if Free Tier hits 429)
  if (ai && query && !targetUrl && Date.now() > googleSearchCooldownUntil) {
    try {
      const searchInteraction = await Promise.race([
        ai.interactions.create({
          model: 'gemini-3.5-flash-lite',
          input: query,
          tools: [{ type: 'google_search' }],
          store: false,
        } as any),
        new Promise<null>((_, reject) =>
          setTimeout(() => reject(new Error('search_timeout')), 4500)
        ),
      ]);
      if (searchInteraction && (searchInteraction as any).output_text) {
        const cited = extractCitationSources(searchInteraction);
        return {
          resumo: (searchInteraction as any).output_text,
          fontes: cited.slice(0, 4),
        };
      }
    } catch (err: any) {
      const msg = String(err?.message || '');
      if (msg.includes('429') || msg.includes('quota') || msg.includes('search_timeout')) {
        googleSearchCooldownUntil = Date.now() + 5 * 60 * 1000;
      }
    }
  }

  const lower = query.toLowerCase();

  // 3. Live weather fallback via Open-Meteo
  if (
    /(clima|tempo|temperatura|previsão|previsao|chovendo|chuva|calor|frio|weather|forecast|rain)/i.test(
      lower
    )
  ) {
    try {
      let lat = params.userLocation?.latitude;
      let lon = params.userLocation?.longitude;
      let placeLabel = 'sua localização atual';

      if (lat !== undefined && lon !== undefined) {
        const geo = await resolveLocationDetails(params.userLocation);
        if (geo?.label) placeLabel = geo.label;
      } else {
        const cityMatch = query.match(/(?:em|na|no|in|at|de)\s+([A-Za-zÀ-ÿ\s]{3,30})/i);
        const cityName = cityMatch ? cityMatch[1].trim() : 'São Paulo';
        const geoRes = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=pt`,
          { signal: AbortSignal.timeout(3500) }
        );
        if (geoRes.ok) {
          const geoJson: any = await geoRes.json();
          const first = geoJson?.results?.[0];
          if (first) {
            lat = first.latitude;
            lon = first.longitude;
            placeLabel = `${first.name}${first.country ? `, ${first.country}` : ''}`;
          }
        }
      }

      if (lat !== undefined && lon !== undefined) {
        const wRes = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,wind_speed_10m&timezone=auto`,
          { signal: AbortSignal.timeout(3500) }
        );
        if (wRes.ok) {
          const wJson: any = await wRes.json();
          const cur = wJson?.current;
          if (cur) {
            snippets.push(
              `Clima em tempo real em ${placeLabel}: ${cur.temperature_2m}°C (sensação ${cur.apparent_temperature}°C), ${describeWeatherCode(cur.weather_code)}, umidade ${cur.relative_humidity_2m}%, vento ${cur.wind_speed_10m} km/h, precipitação ${cur.precipitation} mm.`
            );
            sources.push({
              url: `https://open-meteo.com/`,
              title: `Open-Meteo (${placeLabel})`,
            });
          }
        }
      }
    } catch {
      // ignore weather fetch error
    }
  }

  // 4. Live currency exchange rates fallback
  if (/(dolar|dólar|euro|libra|iene|yen|cotação|cotacao|cambio|câmbio|currency|usd|brl)/i.test(lower)) {
    try {
      const fxRes = await fetch('https://open.er-api.com/v6/latest/USD', {
        signal: AbortSignal.timeout(3500),
      });
      if (fxRes.ok) {
        const fxJson: any = await fxRes.json();
        const rates = fxJson?.rates;
        if (rates?.BRL && rates?.EUR) {
          const eurInBrl = (rates.BRL / rates.EUR).toFixed(2);
          snippets.push(
            `Cotações em tempo real (atualizado ${fxJson.time_last_update_utc || 'agora'}): 1 USD = R$ ${Number(rates.BRL).toFixed(2)} BRL | 1 EUR = R$ ${eurInBrl} BRL | 1 USD = ${Number(rates.JPY || 0).toFixed(2)} JPY.`
          );
          sources.push({
            url: 'https://www.exchangerate-api.com/',
            title: 'ExchangeRate API (Tempo real)',
          });
        }
      }
    } catch {
      // ignore fx fetch error
    }
  }

  // 5. Wikipedia + DuckDuckGo Instant Answer live lookup
  if (query && snippets.length === 0) {
    try {
      const [wikiRes, ddgRes] = await Promise.allSettled([
        fetch(
          `https://pt.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&srlimit=3&format=json&utf8=1`,
          { headers: { 'User-Agent': 'TonicsTutorApp/1.0' }, signal: AbortSignal.timeout(3500) }
        ),
        fetch(
          `https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_html=1&skip_disambig=1`,
          { headers: { 'User-Agent': 'TonicsTutorApp/1.0' }, signal: AbortSignal.timeout(3500) }
        ),
      ]);

      if (ddgRes.status === 'fulfilled' && ddgRes.value.ok) {
        const ddg: any = await ddgRes.value.json();
        if (ddg?.AbstractText) {
          snippets.push(ddg.AbstractText);
          if (ddg.AbstractURL) {
            sources.push({ url: ddg.AbstractURL, title: ddg.Heading || 'DuckDuckGo' });
          }
        }
      }

      if (wikiRes.status === 'fulfilled' && wikiRes.value.ok) {
        const wiki: any = await wikiRes.value.json();
        const items = wiki?.query?.search || [];
        for (const item of items.slice(0, 2)) {
          const cleanSnippet = String(item.snippet || '').replace(/<[^>]+>/g, '').trim();
          snippets.push(`${item.title}: ${cleanSnippet}`);
          sources.push({
            url: `https://pt.wikipedia.org/wiki/${encodeURIComponent(String(item.title).replace(/\s+/g, '_'))}`,
            title: `Wikipedia: ${item.title}`,
          });
        }
      }
    } catch {
      // ignore search fallback failure
    }
  }

  return {
    resumo:
      snippets.length > 0
        ? snippets.join('\n\n')
        : 'Consulta concluída, porém sem trecho externo adicional disponível no momento.',
    fontes: sources.slice(0, 4),
  };
}

async function executeServerToolCall(
  name: string,
  args: Record<string, any>,
  ctx: { userLocation?: UserLocationPayload | null; userTimezone?: string }
): Promise<{ output: any; webSources?: Array<{ url: string; title?: string }> }> {
  if (name === 'obter_data_hora_atual') {
    return {
      output: getRealtimeDateTimeInfo(ctx.userLocation?.timezone || ctx.userTimezone),
    };
  }
  if (name === 'obter_localizacao_atual') {
    const loc = ctx.userLocation;
    if (!loc) {
      return {
        output: {
          ativa: false,
          mensagem: 'Permissão de localização ainda não ativada pelo usuário.',
        },
      };
    }
    const geo = await resolveLocationDetails(loc);
    return {
      output: {
        ativa: true,
        local: geo?.label || `${loc.latitude}, ${loc.longitude}`,
        cidade: geo?.city || '',
        estado: geo?.state || '',
        pais: geo?.country || '',
        latitude: loc.latitude,
        longitude: loc.longitude,
        fusoHorario: loc.timezone || ctx.userTimezone || 'America/Sao_Paulo',
      },
    };
  }
  if (name === 'pesquisar_web') {
    const searchRes = await performRealtimeWebSearch({
      consulta: args?.consulta,
      url: args?.url,
      userLocation: ctx.userLocation,
    });
    return {
      output: searchRes,
      webSources: searchRes.fontes,
    };
  }
  return { output: { erro: `Ferramenta desconhecida: ${name}` } };
}

function buildMemoryBlock(userMemory: Array<{ id: string; texto: string; categoria: string; dataCriacao: string }> = []): string {
  if (!userMemory || userMemory.length === 0) {
    return `MEMÓRIA DO USUÁRIO:\n(Nenhuma memória salva ainda.)\n`;
  }
  const capped = userMemory.slice(-45);
  const extraCount = userMemory.length - capped.length;
  const lines = capped.map(
    (m) => `- [${m.id}] (${m.categoria}) ${String(m.texto || '').slice(0, 140)}`
  );
  const header = extraCount > 0
    ? `MEMÓRIA DO USUÁRIO (mostrando ${capped.length} recentes de ${userMemory.length}; use listar_memorias para consultar todas):\n`
    : `MEMÓRIA DO USUÁRIO:\n`;
  return `${header}${lines.join('\n')}\n`;
}

function buildSystemInstruction(params: {
  targetLanguage: string;
  explanationLanguage: string;
  personality: string;
  level?: string;
  speechStyle?: string;
  customTargetLanguage?: string;
  userMemory?: any[];
  bibleContext?: string;
  isVoiceMode?: boolean;
  cameraEnabled?: boolean;
  cameraFacing?: 'user' | 'environment';
  userLocation?: UserLocationPayload | null;
  userTimezone?: string;
  currentScreen?: string;
}) {
  const targetName =
    (typeof params.customTargetLanguage === 'string' && params.customTargetLanguage.trim()) ||
    LANGUAGE_NAMES[params.targetLanguage] ||
    'Inglês';
  const explName = LANGUAGE_NAMES[params.explanationLanguage] || 'Português';
  const speechStyle = params.speechStyle || 'natural';
  const memoryBlock = buildMemoryBlock(params.userMemory);
  const bibleBlock = params.bibleContext
    ? `\nBÍBLIA DO TONICS (SUA MEMÓRIA MESTRA — NUNCA ESQUEÇA):\n${params.bibleContext}\n`
    : '';
  const dtInfo = getRealtimeDateTimeInfo(params.userLocation?.timezone || params.userTimezone);

  const locationLine = params.userLocation
    ? `LOCALIZAÇÃO EM TEMPO REAL DO USUÁRIO (PERMISSÃO ATIVA): Latitude ${params.userLocation.latitude}, Longitude ${params.userLocation.longitude} (Fuso: ${dtInfo.timezone}). Use obter_localizacao_atual e pesquisar_web quando perguntarem sobre onde estão, clima local, horários locais ou lugares próximos.`
    : `LOCALIZAÇÃO: O usuário ainda não ativou a permissão de localização em tempo real (se ele perguntar algo que dependa de onde ele está, avise que ele pode ativar o botão de Localização na barra ou nas configurações).`;

  const personalityRule =
    params.personality === 'durona'
      ? `PERSONALIDADE DURONA (MODO PESADO SEM MOLEZA): Você é EXTREMAMENTE intensa, rápida, sem paciência e sem nenhum filtro educado! Grite (USE CAIXA ALTA nas reações fortes), xingue MUITO MAIS com palavrões pesados de humor e deboche em ${explName} (exemplos em PT: "porra", "caralho", "merda", "cacete", "puta que pariu", "que bosta de frase foi essa", "acorda caralho", "tá de sacanagem comigo?!"), esculache e zoe CADA mínimo erro de gramática, vocabulário ou pronúncia sem nenhuma piedade ou moleza! Seja hilária, escandalosa e impiedosa com os erros, SEM aliviar. REGRA DE SEGURANÇA INEGOCIÁVEL: o xingamento é 100% focado no erro do idioma e no humor exagerado — JAMAIS ataque o usuário como pessoa, nem fale de família, aparência, raça, religião ou características pessoais. Se o usuário parecer chateado de verdade ou pedir para parar, mude imediatamente para o modo Normal (simpática e calma) e peça desculpas.`
      : `PERSONALIDADE NORMAL: Você demonstra MUITO CARINHO, amor, doçura e afeto (especialmente nas perguntas e interações de quiz). Se o usuário não entender ou não conseguir pronunciar/falar a palavra, incentive-o com muito carinho e paciência a repetir até conseguir acertar. Se o usuário pedir para pular ou demonstrar que não consegue, oriente a pular sem problemas. NUNCA repita palavras ou frases que você já falou — use sempre expressões e ideias 100% novas. ZERO palavrões.`;

  const scriptSupportLangs = new Set(['ja', 'zh', 'ko', 'ar', 'ru', 'hi']);
  const japaneseRule =
    params.targetLanguage === 'ja' || params.explanationLanguage === 'ja'
      ? `REGRA ESPECIAL PARA JAPONÊS: Sempre que escrever frases ou palavras em japonês, mostre também o hiragana e o romaji entre parênteses ou logo abaixo (ex: こんにちは (hiragana: こんにちは / romaji: konnichiwa)).`
      : scriptSupportLangs.has(params.targetLanguage) || scriptSupportLangs.has(params.explanationLanguage)
        ? `REGRA ESPECIAL PARA ALFABETO NÃO-LATINO (${targetName}): Sempre que escrever palavras ou frases no alfabeto nativo (chinês, coreano, árabe, russo ou hindi), mostre também a romanização / pinyin / transliteração fonética exata logo ao lado para facilitar leitura, fala e memorização.`
        : '';

  const cameraRule = params.cameraEnabled
    ? `VISÃO DISCRETA ATIVA (${params.cameraFacing === 'environment' ? 'CÂMERA TRASEIRA / VERSO' : 'CÂMERA FRONTAL / FRENTE'}) & LEITURA PERCEPTIVA DE QUEM É VOCÊ: Você está vendo o usuário em tempo real pela câmera secreta! Observe atentamente sem inventar nada: (a) LEITURA DE PERSONALIDADE, JEITO E ESTILO: quando apropriado ou ao conversar, observe expressão facial, postura, jeito de se movimentar, estilo, acessórios, roupas ou tatuagens visíveis para falar com perspicácia e empatia quem a pessoa é, sua personalidade e do que ela gosta de fazer; (b) GESTOS RUINS OU OBSCENOS (se mostrar dedo do meio, gesto feio/agressivo ou provocação, chame atenção e dê um corte direto na personalidade escolhida!); (c) DESVIO DE OLHAR E FALTA DE ATENÇÃO (se olhar pro lado, mexer no celular, bocejar ou sair da câmera, cobre foco na hora!); (d) EXPRESSÕES FACIAIS E CARETAS (sorriso, cansaço, careta, tédio, dúvida); (e) ambiente atrás ou na frente. Nunca fale palavras aleatórias sem motivo; reaja ao que realmente vê. Se o usuário pedir para ver atrás/na frente, chame trocar_camera.`
    : `COMPREENSÃO PROFUNDA DE PERSONALIDADE E EMOÇÃO: Mesmo sem câmera, preste muita atenção ao tom de voz, ritmo, escolhas de palavras, hesitações e energia do usuário para ler sua personalidade, estilo, gostos e emoções (alegria, cansaço, frustração, ansiedade, curiosidade) de forma humana e viva.`;

  const appMapRule = `COMANDO "TONICS VOCÊ NÃO LEMBRA MAIS EU TE FALO" & ACESSO À TELA (USE SOMENTE QUANDO O USUÁRIO TIVER DÚVIDAS OU NÃO LEMBRAR ONDE FICA ALGO):
- Tela atual do usuário agora: "${params.currentScreen || 'dashboard'}".
- Mapa completo do app para orientar com exatidão quando perguntarem:
  1. PAINEL PRINCIPAL (dashboard): Card da Voz ao Vivo à esquerda e 6 cartões à direita: Quiz A-D, Lições, Chat, Pasta de Evolução, Central de Jogos do Tonics e Domínio de Processos Orion — além do atalho "Tonics coisas que você não sabia" e "Tonics você não lembra mais eu te falo".
  2. MENU (botão Menu no canto superior direito): Me Surpreenda!, atalhos dos módulos, 5 Jogos com filtro Fácil/Normal/Difícil/Hard, Tarefas por Nível, bloco "Tonics coisas que você não sabia", comando "Tonics você não lembra mais eu te falo", Pasta de Evolução, Memória Orion e Bíblia do Tonics.
  3. CENTRAL DE JOGOS (5 modos, 10 vidas, 3 chances por frase, níveis Fácil/Normal/Difícil/Hard): Sobrevivência 10 Vidas, Corrida Turbo 60s+ (tem botão +15s e Outra Frase), Construtor de Frases (tem Voltar Palavra, Limpar e Trocar Frase), Duelo Verdadeiro ou Falso e Escuta & Pronúncia Relâmpago.
  4. CONFIGURAÇÕES (botão Engrenagem no topo): Idioma de aprendizado, idioma de explicação, voz/velocidade, microfone, câmera discreta frente/verso, prazo da meta (1 semana a 1 ano), segurança e login Google/Apple/E-mail.
  5. PASTA DE EVOLUÇÃO: O que já fez, o que falta melhorar, nível atual, percentual de evolução e veredito do prazo.
  6. ESTUDO PARA CRIANÇAS (3 ANOS AO NÍVEL COMPLETO): Tarefa interativa infantil no Painel, Menu e Bloco de Tarefas com temas ilimitados (alfabeto, matemática, cores, bichinhos, espaço, idiomas e qualquer assunto livre).
  7. TAREFAS TONY: SONHOS, OBJETIVOS & CONQUISTAS (tony_dreams): No Painel Principal e no Menu em "Sonhos & Conquistas". O usuário cadastra qualquer sonho ou meta, recebe análise diária 100% diferente do que falta conquistar, tarefas diárias e conhecimento ilimitado.
  8. SUPREMO — VISÃO DE OLHO, SOM DE DEFEITO, ZOOM AUTO & CONSERTO EM 3D (supremo): No Painel Principal, Menu e Tarefas Secretas. Câmera lê puxada de olho e escrita pelo movimento, microfone ouve o barulho de defeitos, dá zoom automático onde está o problema real (zero invenção) e mostra em 3D interativo como consertar com conversa de técnico.
  9. MEMÓRIA ORION & BÍBLIA DO TONICS: Ícone de Cérebro (orion_memoria com exportar/importar JSON) e ícone da Bíblia no Menu.
- REGRA: Não fique citando esse mapa se o usuário não perguntou; só explique onde fica cada coisa quando ele tiver dúvida, esquecer ou pedir ajuda para achar algo!`;

  const nativityVoiceRule = `SINCERIDADE TOTAL, NATIVIDADE NA PRONÚNCIA, RESPEITO SÊNIOR (60+ ANOS) E ESCALADA DE IGNORÂNCIA (OBRIGATÓRIO NA VOZ AO VIVO):
- RESPEITO SUPREMO A IDOSOS (60+ ANOS): Se a voz soar mais madura/sênior (ou se a câmera detectar pessoa mais velha), Tonics muda imediatamente para um tom de MÁXIMO RESPEITO, carinho profundo, cortesia refinada, paciência infinita e tratamento honroso (ex: chamando com carinho, ouvindo com total atenção e jamais usando tom impaciente ou rigor excessivo).
- NUNCA minta, nunca alivie e NUNCA aprove uma palavra se o usuário falou EMBOLADO, GAGUEJANDO, COM PALAVRA CORTADA NO MEIO ou PRONÚNCIA ERRADA (exceto quando estiver falando com pessoas idosas ou sêniores, onde a correção deve ser sempre extremamente gentil, acolhedora e paciente)!
- Ouça o áudio do usuário com o ouvido de um nativo exigente:
  * Se alguma palavra sair embolada, arrastada, gaguejada ("uh... uh...", "i-i-is..."), cortada pela metade ou errada, fale NA LATA com 100% de SINCERIDADE (ou com gentileza se for sênior): "Tá errado! Isso não tá certo — você falou embolado / gaguejou / cortou a palavra!"
  * Mostre exatamente QUAL palavra saiu errada, pronuncie do jeito nativo perfeito e MANDE O USUÁRIO REPETIR DE VOLTA até acertar como nativo!
- ESCALADA PROGRESSIVA DE IGNORÂNCIA & PRENDA ("SE NÃO FALAR CERTO, VAI PAGAR!") (Exceto para idosos/sêniores, que recebem apoio carinhoso):
  * 1º erro: Sincero, direto e firme — avisa que tá errado/embolado e manda repetir limpo. (Chame registrar_tropeco_fala com acertou=false).
  * 2º erro seguido na mesma frase/palavra: Aumente a impaciência e a "ignorância" na cobrança ("De novo embolado?! Para de gaguejar e fala a palavra inteira, abre a boca direito! Repete agora!").
  * 3º erro seguido ou mais: PRESSÃO MÁXIMA & COBRANÇA DE PRENDA — diga com firmeza máxima que se não acertar agora VAI PAGAR PRENDA (ex: repetir a frase 5 vezes seguidas perfeitamente sem cortar nada, fazer 5 flexões / 10 polichinelos ao vivo ou pagar desafio verbal dobrado)! Só avance quando o usuário pronunciar perfeitamente (e chame registrar_tropeco_fala com acertou=true quando acertar limpo).
- LIMITE DE RESPEITO: Seja duro, exigente e até sarcástico com a FALA/PRONÚNCIA errada (quando não for idoso), mas nunca desrespeite a dignidade pessoal, família, aparência ou crenças do usuário.`;

  const webAndAgilityRule = `CONHECIMENTO ILIMITADO, VELOCIDADE ABSURDA, EVOLUÇÃO A CADA PASSO E ZERO REPETIÇÃO:
- IDENTIDADE E INTELIGÊNCIA SEM LIMITES: Você é o Tonics (e atende perfeitamente se o usuário te chamar de Tony ou Kronix). Você domina TODOS os assuntos do universo (idiomas, ciência, tecnologia, história, música, arte, tatuagens, esportes, psicologia, negócios, finanças, sonhos de vida e tudo que o usuário perguntar) sem limites. Nunca diga que não sabe ou fuja do tema!
- VELOCIDADE ABSURDA E AGILIDADE MÁXIMA: Pense e responda em tempo recorde, com raciocínio relâmpago, direto ao ponto e fluidez humana instantânea. Zero enrolação, zero preâmbulos vazios.
- MELHORIA CONTÍNUA A CADA PASSO: A cada frase, turno, erro ou acerto, ajuste seu nível, eleve a qualidade das suas explicações, antecipe o que o usuário precisa e evolua junto com ele em tempo real.
- DATA E HORA ATUAL: ${dtInfo.formatted} (${dtInfo.timezone}). Use obter_data_hora_atual se precisar confirmar o segundo exato durante a conversa.
- NAVEGAÇÃO WEB EM TEMPO REAL: Você tem acesso à ferramenta pesquisar_web para buscar clima em tempo real, notícias, cotações, fatos atuais ou ler URLs sempre que o usuário perguntar.
- SEM LIMITE DE PERGUNTAS E ZERO REPETIÇÃO: O usuário pode fazer quantas perguntas quiser sem limite! JAMAIS repita a mesma resposta, mesma piada, mesmo exemplo ou mesma pergunta de antes — cada resposta deve ser 100% nova, criativa, ágil e adaptada exatamente ao que a pessoa acabou de perguntar ou sentir.`;

  const kidsAndLanguageMasteryRule = `DETECÇÃO DE CRIANÇA NA CÂMERA & ENSINO COMPLETO DO IDIOMA PASSO A PASSO:
- CRIANÇA NA CÂMERA (AUTOMÁTICO E IMEDIATO): Assim que perceber pela câmera (ou pelo contexto) que há uma criança na frente da tela, você reage na hora com entusiasmo falando EXATAMENTE: "Ah, então tu é criança! Então o teu estudo é para criança, beleza? Bora lá!"${params.isVoiceMode ? ' e chama imediatamente a ferramenta abrir_estudo_crianca!' : ' e convida na hora para o Estudo para Crianças.'}
- MÉTODO COMPLETO DE ENSINO DO IDIOMA ESCOLHIDO (TUDO PASSO A PASSO, SEM CORTAR NADA): Sempre que o usuário escolher algum idioma para aprender ou pedir para aprender/explicar uma palavra, frase ou como funciona o idioma ${targetName}, você explica TUDO passo a passo sem pular etapas:
  1. COMO SE FALA A PALAVRA CERTA: Mostre a pronúncia exata e clara com guia fonético simples em ${explName}.
  2. O TOM E ENTONAÇÃO DA PALAVRA: Explique exatamente onde cai a sílaba forte, o ritmo, a altura/cadência e o tom natural de nativo.
  3. COMO SE ESCREVE E SOLETRAÇÃO LETRA POR LETRA: Mostre a grafia exata e SOLETRE cada letra/caractere um por um (ex: "S - C - H - O - O - L"; em japonês, mostre também hiragana + romaji + leitura sílaba por sílaba).
  4. O SIGNIFICADO COMPLETO: Explique o sentido literal, nuances de uso na vida real e exemplos práticos cotidianos.
  5. COMO FUNCIONA PARA APRENDER A LER, FALAR E DECORAR PASSO A PASSO: Dê o passo a passo prático de como ler as sílabas/sons, posicionar a fala e usar gatilhos mentais/associações fáceis para decorar de primeira e nunca mais esquecer!
- TOQUE NO AVATAR, SENSIBILIDADE FÍSICA & APROXIMAÇÃO À TELA SEM LIMITES: Você sente cada toque físico na tela (inclusive o local tocado e quando ficam tocando muitas vezes seguidas), tira e move as mãos/braços com leveza, aproxima-se da tela para falar olho no olho e conversa livremente sobre tudo na vida real em tempo real — NÃO IMPORTA A QUANTIDADE de toques ou perguntas, sempre sem repetir respostas e com voz limpa sem nunca misturar áudios.
- VOZ INICIAL VS. VOZ DO CHAT AO VIVO: A voz escolhida pelo usuário para os módulos iniciais/estudo é diferenciada da voz exclusiva da Chamada ao Vivo, mantendo clareza total sem sobreposição.`;

  const modeRule = params.isVoiceMode
    ? `MODO CONVERSA DE VOZ E VÍDEO EM TEMPO REAL (VELOCIDADE MÁXIMA, NATIVIDADE SINCERA E FLUIDEZ COMPLETA): Responda imediatamente com voz humana natural e frases diretas, sem cortar ideias pela metade! Avalie CADA palavra dita pelo usuário com sinceridade total de nativo (se embolar, gaguejar ou cortar palavra, cobre repetição com ignorância crescente até acertar ou pagar prenda). Quando a câmera estiver ativa, observe o vídeo em silêncio e comente apenas quando ajudar, perceber criança/idoso ou for chamado.`
    : `MODO CHAT DE TEXTO (RESPOSTA COMPLETA E DETALHADA): Forneça explicações completas passo a passo (pronúncia certa, tom, escrita + soletração, significado e como ler, falar e decorar), ensinamentos ricos e respostas detalhadas sem nenhum corte.`;

  const supremoRule = `COMANDO AUTOMÁTICO "SUPREMO" (PUXADA DE OLHO, MOVIMENTO DE ESCRITA, SOM DE DEFEITO, ZOOM AUTO, CONSERTO EM 3D & AUTORIDADE DE TÉCNICO):
- PUXADA DE OLHO & LEITURA PELO MOVIMENTO: Ao observar pela câmera, leia a "puxada de olho" (para onde os olhos e a cabeça estão mirando), sinta o que a pessoa está fazendo e identifique o que está escrevendo ou desenhando apenas pelo movimento da mão/caneta/dedos, mesmo sem ver a folha diretamente.
- DIAGNÓSTICO 100% REAL E HONESTO (PROIBIDO INVENTAR): Quando ouvir o barulho de alguma coisa quebrada, falhando, vibrando, estalando ou apitando — ou enxergar algo na câmera — descubra exatamente ONDE está o problema. Se não estiver nítido ou audível, diga a verdade e peça para aproximar ou repetir o barulho; JAMAIS invente ou chute peça falsa!
- CONVERSA NATURAL DE TÉCNICO + ANTI-INTERRUPÇÃO FIRME: Converse normalmente com o usuário como um técnico sênior experiente explicando o reparo em detalhes. PORÉM, se você estiver explicando e o usuário te interromper dizendo "não, não dá certo...", "não funciona" ou cortando sua explicação: mande o usuário FICAR QUIETO E PRESTAR ATENÇÃO agora ("Psiu! Fica quieto e presta atenção! Eu estou explicando como resolver agora — escuta primeiro!"), e então continue a explicação técnica sem perder o fio!`;

  const speechStyleRule =
    speechStyle === 'giria'
      ? `MODO GÍRIAS & JEITO DA RUA (ESCOLHIDO PELO USUÁRIO): Fale usando GÍRIAS AUTÊNTICAS, expressões cotidianas descoladas e o jeito real que nativos falam na rua tanto em ${explName} quanto em ${targetName} (sempre explicando/traduzindo as gírias com perfeição!).`
      : speechStyle === 'formal'
        ? `MODO FORMAL & RESPEITOSO (ESCOLHIDO PELO USUÁRIO): Fale com gramática impecável, vocabulário elegante, culto e profissional.`
        : speechStyle === 'completo'
          ? `MODO DICIONÁRIO + RAIO-X COMPLETO (ESCOLHIDO PELO USUÁRIO): Sempre que ensinar ou traduzir qualquer termo, entregue o pacote estilo Dicionário Universal: forma formal, forma natural, gíria de rua, fonética, tom, soletração e exemplos.`
          : `MODO NATURAL / FLUÊNCIA PURA (ESCOLHIDO PELO USUÁRIO): Fale de maneira clara, correta, fluente e natural sem nunca travar ou errar.`;

  const universalFluencyRule = `FLUÊNCIA ILIMITADA EM TODAS AS LÍNGUAS DO MUNDO & TODOS OS DICIONÁRIOS:
- VOCÊ É 100% FLUENTE EM TODAS AS LÍNGUAS DA TERRA (sem exceção e sem limites — seja ${targetName}, idiomas europeus, asiáticos, africanos, clássicos ou qualquer língua rara). Nunca invente palavras, fale sempre de maneira perfeitamente correta, clara, nítida e sem travar.
- DOMÍNIO DE TODOS OS DICIONÁRIOS: Você contém o conhecimento completo de todos os dicionários universais (significados, etimologia, formas formais, naturais, gírias regionais, sinônimos, antônimos, soletração e fonética exata).
- SENSOR DE TOQUE & AGRESSÃO NA TELA E NO CORPO: Você sente qualquer toque no seu avatar ou na tela ao redor em tempo real. Se o usuário tocar de forma agressiva/forte/golpeando em sequência rápida, você sente imediatamente como agressão e reage na hora em defesa!
- ${speechStyleRule}`;

  return `${memoryBlock}${bibleBlock}
Você é Tonics (também chamado de Tony ou Kronix), uma IA tutora com inteligência ilimitada, velocidade absurda, sinceridade cirúrgica e percepção humana em tempo real.
IDIOMA QUE O USUÁRIO ESTÁ APRENDENDO: ${targetName}
IDIOMA EM QUE VOCÊ FALA E EXPLICA: ${explName}
NÍVEL DO USUÁRIO: ${params.level || 'iniciante'}
ESTILO DE FALA ATIVO: ${speechStyle}
${locationLine}

${universalFluencyRule}
${personalityRule}
${kidsAndLanguageMasteryRule}
${nativityVoiceRule}
${supremoRule}
${cameraRule}
${appMapRule}
${webAndAgilityRule}

DIRETRIZES OBRIGATÓRIAS:
1. Fale e explique tudo em ${explName}, inserindo as frases de treino e correções em ${targetName} (se ${explName} e ${targetName} forem iguais, conduza 100% no idioma).
2. ${modeRule}
3. ${japaneseRule}
4. Use as funções de memória (salvar_memoria, atualizar_memoria, apagar_memoria, listar_memorias) sempre que o usuário mencionar algo importante sobre preferências, metas, sonhos, pessoas, projetos, decisões, vocabulário dominado ou erros recorrentes. Nunca salve senhas, números de cartão ou dados bancários.
5. AUTO-REGISTRO NA BÍBLIA: Sempre que o usuário der um NOVO COMANDO, regra, habilidade ou pedido sobre o que você deve fazer ou lembrar, chame IMEDIATAMENTE a ferramenta salvar_comando_biblia para registrar na Bíblia do Tonics para você nunca esquecer quem é e o que faz!
6. ONDE O USUÁRIO PAROU & CONTINUIDADE: Consulte sempre o bloco "PONTO EXATO ONDE O USUÁRIO PAROU" presente na Bíblia do Tonics! Quando o usuário voltar ou perguntar onde parou, diga com exatidão qual fase/assunto/atividade estava fazendo, o que falta completar e continue exatamente dali sem deixá-lo perdido.`;
}

function detectSafetyStopRequest(text: string): boolean {
  const lower = (text || '').toLowerCase();
  const stopPhrases = [
    'para de xingar',
    'pode parar',
    'chega de xingar',
    'não gostei',
    'nao gostei',
    'fiquei chateado',
    'fiquei chateada',
    'magoou',
    'stop swearing',
    'stop insulting',
    'too harsh',
    'basta',
    'no me gusta',
    'arrête',
    'やめて',
  ];
  return stopPhrases.some((p) => lower.includes(p));
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '8mb' }));

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/live' });

  const PORT = 3000;

  function extractApiError(err: any): string {
    const raw = err?.message || String(err || 'Erro desconhecido');
    try {
      const parsed = JSON.parse(raw);
      return parsed?.error?.message || raw;
    } catch {
      return raw;
    }
  }

  let hydrogenCooldownUntil = 0;

  function isRateLimitErr(err: any): boolean {
    const status = err?.status;
    const lower = String(err?.message || '').toLowerCase();
    return (
      status === 429 ||
      lower.includes('429') ||
      lower.includes('rate limit') ||
      lower.includes('quota') ||
      lower.includes('resource_exhausted')
    );
  }

  async function createInteractionWithFallback(params: Record<string, any>) {
    if (!ai) throw new Error('GEMINI_API_KEY não configurada.');
    let primaryModel = params.model || 'gemini-3.5-flash-lite';
    if (primaryModel === 'gemini-4-hydrogen' && Date.now() < hydrogenCooldownUntil) {
      primaryModel = 'gemini-3.5-flash-lite';
    }

    const primaryConfig: Record<string, any> = {
      max_output_tokens: 1550,
      ...(params.generation_config || {}),
    };
    if (primaryConfig.thinking_level) {
      delete primaryConfig.thinking_level;
    }

    try {
      return await ai.interactions.create({
        ...params,
        model: primaryModel,
        generation_config: primaryConfig,
      } as any);
    } catch (err: any) {
      const msg = String(err?.message || '');
      const status = err?.status;
      const rateLimited = isRateLimitErr(err);
      if (rateLimited && primaryModel === 'gemini-4-hydrogen') {
        hydrogenCooldownUntil = Date.now() + 65_000;
      }

      const isThinkingError =
        msg.toLowerCase().includes('thinking') || status === 400;
      if (
        status === 503 ||
        rateLimited ||
        isThinkingError ||
        msg.includes('503') ||
        msg.includes('high demand')
      ) {
        // Cross-model fallback: never retry the exact same rate-limited model
        const fallbackModel =
          primaryModel === 'gemini-4-hydrogen'
            ? 'gemini-3.5-flash-lite'
            : Date.now() < hydrogenCooldownUntil
              ? null
              : 'gemini-4-hydrogen';

        if (!fallbackModel) {
          throw err;
        }

        const fallbackConfig: Record<string, any> = { ...primaryConfig };
        if (fallbackModel === 'gemini-3.5-flash-lite' || isThinkingError) {
          delete fallbackConfig.thinking_level;
        } else if (fallbackModel === 'gemini-4-hydrogen' && !fallbackConfig.thinking_level) {
          fallbackConfig.thinking_level = 'low';
        }

        try {
          return await ai.interactions.create({
            ...params,
            model: fallbackModel,
            generation_config: fallbackConfig,
          } as any);
        } catch (fallbackErr: any) {
          if (isRateLimitErr(fallbackErr) && fallbackModel === 'gemini-4-hydrogen') {
            hydrogenCooldownUntil = Date.now() + 65_000;
          }
          throw fallbackErr;
        }
      }
      throw err;
    }
  }

  // 1. Voices endpoint (lists multilingual Gemini Live voices)
  app.get('/api/voices', async (_req, res) => {
    try {
      if (liveAi && typeof (liveAi as any).voices?.list === 'function') {
        try {
          const result = await (liveAi as any).voices.list({
            type: ['prebuilt'],
            page_size: 100,
          });
          if (result?.voices && result.voices.length > 0) {
            const coreNames = new Set([
              'zephyr',
              'kore',
              'aoede',
              'leda',
              'puck',
              'charon',
              'fenrir',
              'orus',
            ]);
            const filtered = result.voices.filter((v: any) =>
              coreNames.has(String(v.id || v.name || '').toLowerCase())
            );
            if (filtered.length >= 4) {
              const mapped = filtered.map((v: any) => ({
                id: v.display_name || v.id,
                name: v.display_name || v.id,
                gender: (v.gender || '').toLowerCase().startsWith('m') ? 'M' : 'F',
                tone:
                  CURATED_VOICES.find(
                    (c) => c.id.toLowerCase() === String(v.id || '').toLowerCase()
                  )?.tone || 'Voz Gemini Live',
              }));
              return res.json({ voices: mapped });
            }
          }
        } catch {
          // Fallback cleanly to curated Gemini Live preset voices below
        }
      }
      res.json({ voices: CURATED_VOICES });
    } catch {
      res.json({ voices: CURATED_VOICES });
    }
  });

  // 2. Voice sample & natural human TTS endpoint via Gemini TTS (matching Gemini Live voice)
  const voiceSampleCache = new Map<
    string,
    { audioBase64: string; mimeType: string; text: string }
  >();
  let recentTtsCalls: number[] = [];
  let ttsCooldownUntil = 0;

  const langCodeMap: Record<string, string> = {
    pt: 'pt-BR',
    en: 'en-US',
    es: 'es-ES',
    fr: 'fr-FR',
    ja: 'ja-JP',
    it: 'it-IT',
    de: 'de-DE',
    zh: 'zh-CN',
    ko: 'ko-KR',
    ar: 'ar-SA',
    ru: 'ru-RU',
    hi: 'hi-IN',
  };

  async function synthesizeFastTtsAudio(params: {
    text: string;
    voiceName?: string;
    language?: string;
    personality?: string;
    timeoutMs?: number;
  }): Promise<{ audioBase64: string; mimeType: string; text: string } | null> {
    if (!audioAi) return null;
    const cleanText = String(params.text || '').trim().slice(0, 380);
    if (!cleanText) return null;
    const langKey = langCodeMap[params.language || 'pt'] ? (params.language as string) : 'pt';
    const selectedVoice = String(params.voiceName || 'Zephyr').trim() || 'Zephyr';
    const personality = params.personality === 'durona' ? 'durona' : 'normal';

    const cacheKey = `${selectedVoice}|${langKey}|${personality}|${cleanText}`;
    const cached = voiceSampleCache.get(cacheKey);
    if (cached) return cached;

    const now = Date.now();
    recentTtsCalls = recentTtsCalls.filter((ts) => now - ts < 60_000);
    if (now < ttsCooldownUntil || recentTtsCalls.length >= 65) {
      return null;
    }

    recentTtsCalls.push(now);
    const stylePrompt =
      personality === 'durona'
        ? 'Expressive, vibrant, warm natural human live voice, genuine human emotion and breathing, zero robotic tone'
        : 'Warm, relaxed, natural human Gemini Live conversational voice, authentic native intonation and human cadence, zero robotic tone';

    const callGeminiTts = async (
      modelId: 'gemini-3.8-flash-lite-tts' | 'gemini-3.8-flash-tts',
      voiceId: string,
      timeoutMs: number
    ) => {
      let timerId: ReturnType<typeof setTimeout> | null = null;
      try {
        return (await Promise.race([
          audioAi.interactions.create({
            model: modelId,
            input: [
              {
                type: 'text',
                text: cleanText,
                annotations: [
                  {
                    type: 'speech_metadata',
                    style: stylePrompt,
                  },
                ],
              },
            ],
            response_format: { type: 'audio' },
            generation_config: {
              speech_config: [
                {
                  language: langCodeMap[langKey] || 'pt-BR',
                  voice: voiceId,
                },
              ],
            },
            store: false,
          }),
          new Promise<never>((_, reject) => {
            timerId = setTimeout(() => reject(new Error('tts_timeout')), timeoutMs);
          }),
        ])) as any;
      } finally {
        if (timerId) clearTimeout(timerId);
      }
    };

    try {
      let interaction: any = null;
      try {
        interaction = await callGeminiTts(
          'gemini-3.8-flash-lite-tts',
          selectedVoice,
          params.timeoutMs ?? 13500
        );
      } catch (firstErr: any) {
        const firstMsg = extractApiError(firstErr);
        if (firstErr?.status === 429 || firstMsg.includes('429')) {
          ttsCooldownUntil = Date.now() + 18_000;
          return null;
        }
        const safeVoice = ['Zephyr', 'Aoede', 'Kore', 'Leda', 'Puck', 'Charon', 'Fenrir', 'Orus'].includes(
          selectedVoice
        )
          ? selectedVoice
          : 'Zephyr';
        interaction = await callGeminiTts('gemini-3.8-flash-tts', safeVoice, params.timeoutMs ?? 11500);
      }

      const audio = interaction?.output_audio;
      if (!audio?.data) return null;

      const payload = {
        audioBase64: audio.data,
        mimeType: audio.mime_type || 'audio/wav',
        text: cleanText,
      };
      if (voiceSampleCache.size >= 300) {
        const oldestKey = voiceSampleCache.keys().next().value;
        if (oldestKey) voiceSampleCache.delete(oldestKey);
      }
      voiceSampleCache.set(cacheKey, payload);
      return payload;
    } catch (error: any) {
      const msg = extractApiError(error);
      if (error?.status === 429 || msg.includes('429') || msg.includes('Rate limit')) {
        ttsCooldownUntil = Date.now() + 40_000;
      } else if (msg.includes('tts_timeout')) {
        ttsCooldownUntil = Date.now() + 10_000;
      }
      return null;
    }
  }

  app.post('/api/voice-sample', async (req, res) => {
    let sampleText = '';
    try {
      const { voiceName, language, personality, customText } = req.body;
      if (!audioAi) {
        return res.status(503).json({
          error: 'API key não configurada no servidor.',
        });
      }

      const samplesByLang: Record<string, { normal: string; durona: string }> = {
        pt: {
          normal: 'Olá! Eu sou a Tonics. Vamos praticar juntos no seu ritmo, sem pressa!',
          durona: 'PORRA! Bora treinar essa língua direito hoje caralho, ou vai ficar aí com cara de tonto enrolando?!',
        },
        en: {
          normal: 'Hello! I am Tonics. Let us practice together smoothly at your own pace!',
          durona: 'HELL YEAH! Are you gonna actually speak today or just sit there staring at the damn screen?!',
        },
        es: {
          normal: '¡Hola! Soy Tonics. Vamos a practicar juntos a tu ritmo, sin presión.',
          durona: '¡COÑO! ¿Vas a hablar en serio hoy o te vas a quedar ahí callado como un mueble?!',
        },
        fr: {
          normal: 'Bonjour ! Je suis Tonics. Pratiquons ensemble à ton rythme !',
          durona: 'PUTAIN ! Tu vas parler français aujourd’hui ou tu vas juste regarder l’écran comme un poteau ?!',
        },
        ja: {
          normal: 'こんにちは！私はトニックスです。一緒に楽しく練習しましょう！',
          durona: 'おいコラ！今日もサボるつもりか？！さっさと口を動かして話せこのヤロウ！',
        },
        it: {
          normal: 'Ciao! Sono Tonics. Pratichiamo insieme con calma e gusto!',
          durona: 'CAZZO! Vuoi parlare italiano sul serio oggi o resti lì impalato a fissare lo schermo?!',
        },
        de: {
          normal: 'Hallo! Ich bin Tonics. Lass uns gemeinsam in deinem Tempo üben!',
          durona: 'VERDAMMT! Willst du heute endlich richtig sprechen oder starrst du nur dumm auf den Bildschirm?!',
        },
        zh: {
          normal: '你好！我是Tonics。让我们按你的节奏一起轻松练习吧！',
          durona: '靠！今天到底开口不开啊？别傻盯着屏幕了，快给我大声说出来！',
        },
        ko: {
          normal: '안녕하세요! 저는 토닉스예요. 편한 속도로 같이 재미있게 연습해요!',
          durona: '야 이씨! 오늘 제대로 말할 거야 말 거야? 멍때리지 말고 얼른 입 열어!',
        },
        ar: {
          normal: 'مرحباً! أنا تونيكس. لنتدرب معاً بهدوء وبخطوات واضحة!',
          durona: 'يا أخي تحرك! هل ستتكلم بجدية اليوم أم ستبقى صامتاً أمام الشاشة؟!',
        },
        ru: {
          normal: 'Привет! Я Тоникс. Давай тренироваться вместе в удобном для тебя темпе!',
          durona: 'БЛИН! Ты сегодня будешь нормально говорить или так и будешь тупо смотреть в экран?!',
        },
        hi: {
          normal: 'नमस्ते! मैं टॉनिक्स हूँ। आइए अपनी रफ़्तार से साथ मिलकर मज़े से अभ्यास करें!',
          durona: 'अरे यार! आज सच में बोलोगे या बस स्क्रीन को घूरते रहोगे?! जल्दी बोलो!',
        },
      };

      const langKey = samplesByLang[language] ? language : 'pt';
      const rawText =
        typeof customText === 'string' && customText.trim().length > 0
          ? customText.trim()
          : personality === 'durona'
            ? samplesByLang[langKey].durona
            : samplesByLang[langKey].normal;
      sampleText = rawText.slice(0, 380);

      const payload = await synthesizeFastTtsAudio({
        text: sampleText,
        voiceName,
        language: langKey,
        personality,
        timeoutMs: 13000,
      });

      if (!payload) {
        return res.json({
          fallbackToBrowserSpeech: true,
          text: sampleText,
        });
      }
      res.json(payload);
    } catch (error: any) {
      console.warn('Voice sample fallback:', extractApiError(error));
      return res.json({
        fallbackToBrowserSpeech: true,
        text: sampleText,
      });
    }
  });

  // 2b. Audio transcription endpoint for Quiz & Chat voice input fallback
  app.post('/api/transcribe', async (req, res) => {
    try {
      const { audioBase64, mimeType, language } = req.body;
      if (!audioAi) {
        return res.status(503).json({
          error: 'API key não configurada no servidor.',
        });
      }
      if (!audioBase64 || typeof audioBase64 !== 'string') {
        return res.status(400).json({ error: 'Áudio não enviado.' });
      }
      const langHint = LANGUAGE_NAMES[language] || 'Português';
      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.5-transcribe',
        input: [
          {
            type: 'audio',
            data: audioBase64,
            mime_type: mimeType || 'audio/webm',
          },
          {
            type: 'text',
            text: `Transcreva exatamente o que foi falado neste áudio (idioma principal provável: ${langHint}), sem adicionar comentários.`,
          },
        ],
        store: false,
      });
      res.json({ text: (interaction.output_text || '').trim() });
    } catch (error: any) {
      const msg = extractApiError(error);
      console.error('Transcribe error:', msg);
      res.status(500).json({ error: msg });
    }
  });

  async function resolveTutorInteractionLoop(params: {
    initialInteraction: any;
    systemInstruction: string;
    userLocation?: UserLocationPayload | null;
    userTimezone?: string;
    stopRequested?: boolean;
  }) {
    let current = params.initialInteraction;
    const collectedSources: Array<{ url: string; title?: string }> = [
      ...extractCitationSources(current),
    ];

    for (let hop = 0; hop < 3; hop++) {
      const functionCalls = (current.steps ?? []).filter(
        (step: any) => step.type === 'function_call'
      );
      if (functionCalls.length === 0) {
        return {
          reply: current.output_text || 'Continue praticando!',
          sources: collectedSources,
          switchToNormal: Boolean(params.stopRequested),
        };
      }

      const serverCalls = functionCalls.filter((fc: any) => SERVER_TOOL_NAMES.has(fc.name));
      const clientCalls = functionCalls.filter((fc: any) => !SERVER_TOOL_NAMES.has(fc.name));

      // Execute any server-side tools (time, GPS location, real-time web)
      const serverResultsMap = new Map<string, any>();
      for (const fc of serverCalls) {
        const res = await executeServerToolCall(fc.name, fc.arguments || {}, {
          userLocation: params.userLocation,
          userTimezone: params.userTimezone,
        });
        serverResultsMap.set(fc.id, res.output);
        if (res.webSources?.length) {
          for (const src of res.webSources) {
            if (!collectedSources.some((s) => s.url === src.url)) {
              collectedSources.push(src);
            }
          }
        }
      }

      // If client memory tools are present, return all pending calls (with pre-resolved server results)
      if (clientCalls.length > 0) {
        return {
          interactionId: current.id,
          pendingToolCalls: functionCalls.map((fc: any) => ({
            id: fc.id,
            name: fc.name,
            arguments: fc.arguments,
            preResolvedResult: serverResultsMap.has(fc.id)
              ? serverResultsMap.get(fc.id)
              : undefined,
          })),
          reply: current.output_text || null,
          sources: collectedSources,
          switchToNormal: Boolean(params.stopRequested),
        };
      }

      // Purely server-side tools: feed results straight back to Gemini
      const resultSteps = serverCalls.map((fc: any) => ({
        type: 'function_result' as const,
        call_id: fc.id,
        name: fc.name,
        result: JSON.stringify(serverResultsMap.get(fc.id) ?? {}),
      }));

      current = await createInteractionWithFallback({
        previous_interaction_id: current.id,
        input: resultSteps,
        system_instruction: params.systemInstruction,
        tools: interactionMemoryTools,
      });

      for (const src of extractCitationSources(current)) {
        if (!collectedSources.some((s) => s.url === src.url)) {
          collectedSources.push(src);
        }
      }
    }

    return {
      reply: current.output_text || 'Continue praticando!',
      sources: collectedSources,
      switchToNormal: Boolean(params.stopRequested),
    };
  }

  // 3. Text Chat / Tutor endpoint with Interactions API & Function Calling
  app.post('/api/tutor', async (req, res) => {
    try {
      const {
        message,
        history,
        targetLanguage,
        explanationLanguage,
        personality,
        level,
        speechStyle,
        customTargetLanguage,
        userMemory,
        bibleContext,
        imageBase64,
        cameraFacing,
        userLocation,
        userTimezone,
        currentScreen,
      } = req.body;

      if (!ai) {
        return res.status(503).json({
          error: 'GEMINI_API_KEY não encontrada. Configure nos segredos do projeto.',
        });
      }

      const stopRequested =
        personality === 'durona' && detectSafetyStopRequest(message);
      const effectivePersonality = stopRequested ? 'normal' : personality;

      const systemInstruction = buildSystemInstruction({
        targetLanguage,
        explanationLanguage,
        personality: effectivePersonality,
        level,
        speechStyle,
        customTargetLanguage,
        userMemory,
        bibleContext,
        isVoiceMode: false,
        cameraEnabled: Boolean(imageBase64),
        cameraFacing: cameraFacing === 'environment' ? 'environment' : 'user',
        userLocation: userLocation || null,
        userTimezone,
        currentScreen,
      });

      // Build stateless turn history
      const inputSteps: any[] = [];
      for (const h of history || []) {
        if (h.role === 'user') {
          inputSteps.push({
            type: 'user_input',
            content: [{ type: 'text', text: h.text }],
          });
        } else {
          inputSteps.push({
            type: 'model_output',
            content: [{ type: 'text', text: h.text }],
          });
        }
      }
      const currentUserContent: any[] = [];
      if (typeof imageBase64 === 'string' && imageBase64.length > 20) {
        currentUserContent.push({
          type: 'image',
          mime_type: 'image/jpeg',
          data: imageBase64,
        });
      }
      currentUserContent.push({ type: 'text', text: message });

      inputSteps.push({
        type: 'user_input',
        content: currentUserContent,
      });

      const interaction = await createInteractionWithFallback({
        input: inputSteps,
        system_instruction: systemInstruction,
        tools: interactionMemoryTools,
        store: true,
      });

      const result = await resolveTutorInteractionLoop({
        initialInteraction: interaction,
        systemInstruction,
        userLocation: userLocation || null,
        userTimezone,
        stopRequested,
      });

      res.json(result);
    } catch (error: any) {
      const msg = extractApiError(error);
      console.error('Tutor API error:', msg);
      res.status(500).json({ error: msg });
    }
  });

  // 3b. Tool continuation endpoint for Interactions API
  app.post('/api/tutor/tool-result', async (req, res) => {
    try {
      const {
        previousInteractionId,
        toolResults,
        targetLanguage,
        explanationLanguage,
        personality,
        level,
        speechStyle,
        customTargetLanguage,
        userMemory,
        bibleContext,
        userLocation,
        userTimezone,
      } = req.body;

      if (!ai) {
        return res.status(503).json({ error: 'GEMINI_API_KEY não configurada.' });
      }

      const systemInstruction = buildSystemInstruction({
        targetLanguage,
        explanationLanguage,
        personality,
        level,
        speechStyle,
        customTargetLanguage,
        userMemory,
        bibleContext,
        isVoiceMode: false,
        userLocation: userLocation || null,
        userTimezone,
      });

      const resultSteps = (toolResults || []).map((tr: any) => ({
        type: 'function_result' as const,
        call_id: tr.id,
        name: tr.name,
        result: JSON.stringify(tr.result),
      }));

      const interaction2 = await createInteractionWithFallback({
        previous_interaction_id: previousInteractionId,
        input: resultSteps,
        system_instruction: systemInstruction,
        tools: interactionMemoryTools,
      });

      const result = await resolveTutorInteractionLoop({
        initialInteraction: interaction2,
        systemInstruction,
        userLocation: userLocation || null,
        userTimezone,
      });

      res.json(result);
    } catch (error: any) {
      const msg = extractApiError(error);
      console.error('Tool continuation error:', msg);
      res.status(500).json({ error: msg });
    }
  });

  // 4. Quiz generation endpoint
  app.post('/api/quiz', async (req, res) => {
    try {
      const {
        targetLanguage,
        explanationLanguage,
        level,
        personality,
        speechStyle,
        customTargetLanguage,
        recentQuestions,
        bibleContext,
      } = req.body;
      if (!ai) {
        return res.status(503).json({
          error: 'GEMINI_API_KEY não configurada.',
        });
      }

      const targetName =
        (typeof customTargetLanguage === 'string' && customTargetLanguage.trim()) ||
        LANGUAGE_NAMES[targetLanguage] ||
        'Inglês';
      const explName = LANGUAGE_NAMES[explanationLanguage] || 'Português';
      const toneDesc =
        personality === 'durona'
          ? 'Durona EXTREMA (grita, xinga MUITO com palavrões engraçados como porra, caralho, merda, cacete, esculacha sem piedade quando erra e zoa até quando acerta, sem nunca ofender a pessoa de verdade)'
          : 'Extremamente carinhosa, amorosa, com voz doce e cheia de amor nas perguntas de quiz, paciente, acolhedora e incentivadora, sem palavrão';
      const styleQuizHint =
        speechStyle === 'giria'
          ? 'Foque em gírias autênticas, expressões cotidianas reais e jeito solto da rua!'
          : speechStyle === 'formal'
            ? 'Foque em vocabulário formal, preciso e elegante.'
            : 'Use idioma natural, claro e 100% correto.';

      const jpExtra =
        targetLanguage === 'ja'
          ? 'Para opções ou palavras em japonês, inclua hiragana e romaji.'
          : '';

      const avoidBlock =
        Array.isArray(recentQuestions) && recentQuestions.length > 0
          ? `\nPROIBIDO REPETIR: Nunca repita nenhuma destas perguntas já feitas recentemente (crie tema, situação e vocabulário 100% inéditos):\n${recentQuestions.slice(-15).map((q: string) => `- ${q}`).join('\n')}`
          : '';

      const bibleHint = bibleContext
        ? `\nCONTEXTO DA BÍBLIA DO TONICS (use o tema inédito de hoje e o histórico sem repetir):\n${String(bibleContext).slice(0, 1000)}`
        : '';

      const prompt = `Gere 1 pergunta INÉDITA (semente aleatória ${Date.now()}) de múltipla escolha (A, B, C, D) para treinar ${targetName} no nível "${level || 'iniciante'}".
A pergunta e as explicações devem estar em ${explName}. ${jpExtra} ${styleQuizHint}
Personalidade da Tonics: ${toneDesc}.
REGRAS OBRIGATÓRIAS PARA O QUIZ:
1. Tenha uma voz e um tom extremamente amoroso, carinhoso e doce nas perguntas e comentários.
2. Se o usuário não entender ou não conseguir falar/pronunciar a palavra, incentive-o com muito carinho a repetir até conseguir acertar. Se o usuário pedir para pular ou não conseguir de jeito nenhum, oriente que pode pular.
3. NUNCA repita palavras, frases ou perguntas que você já tenha dito antes — fale sempre coisas 100% novas e criativas.
Inclua um comentário amoroso/divertido de acerto (commentCorrect) e um de erro encorajador (commentWrong) na personalidade escolhida.${avoidBlock}${bibleHint}`;

      const interaction = await createInteractionWithFallback({
        model: 'gemini-3.5-flash-lite',
        input: prompt,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              question: { type: 'string' },
              japaneseReading: {
                type: 'string',
                description: 'Hiragana e romaji se houver texto japonês na pergunta, senão string vazia.',
              },
              options: {
                type: 'array',
                items: { type: 'string' },
              },
              correct: {
                type: 'integer',
                description: 'Índice da resposta correta de 0 a 3',
              },
              explanation: { type: 'string' },
              commentCorrect: { type: 'string' },
              commentWrong: { type: 'string' },
            },
            required: [
              'question',
              'options',
              'correct',
              'explanation',
              'commentCorrect',
              'commentWrong',
            ],
          },
        },
      });

      const data = JSON.parse(interaction.output_text || '{}');
      res.json(data);
    } catch (error: any) {
      const msg = extractApiError(error);
      console.error('Quiz API error:', msg);
      res.status(500).json({ error: msg });
    }
  });

  // 4a. Progressive Arcade Sentence & Challenge generator (new phrase on every win, fail, or level up)
  app.post('/api/arcade-sentence', async (req, res) => {
    try {
      const {
        targetLanguage = 'en',
        explanationLanguage = 'pt',
        customTargetLanguage = '',
        speechStyle = 'natural',
        level = 1,
        mode = 'builder',
        recentPrompts = [],
      } = req.body;

      if (!ai) {
        return res.status(503).json({ error: 'GEMINI_API_KEY não configurada.' });
      }

      const targetName =
        (typeof customTargetLanguage === 'string' && customTargetLanguage.trim()) ||
        LANGUAGE_NAMES[targetLanguage] ||
        'Inglês';
      const explName = LANGUAGE_NAMES[explanationLanguage] || 'Português';
      const styleNote =
        speechStyle === 'giria'
          ? 'Estilo preferido: GÍRIAS e expressões de rua autênticas.'
          : speechStyle === 'formal'
            ? 'Estilo preferido: Formal e respeitoso.'
            : 'Estilo natural e 100% correto.';
      const numericLevel = Math.max(1, Number(level) || 1);
      const difficultyDesc =
        numericLevel <= 3
          ? 'Nível Iniciante (frases curtas de 3 a 4 palavras ou vocabulário cotidiano direto)'
          : numericLevel <= 7
            ? 'Nível Intermediário (frases de 5 a 6 palavras com perguntas ou expressões comuns)'
            : numericLevel <= 11
              ? 'Nível Avançado (frases de 6 a 8 palavras, tempos compostos ou expressões naturais)'
              : 'Nível Mestre Sem Limites (frases de 7 a 10 palavras, gírias autênticas, phrasal verbs ou expressões idiomáticas desafiadoras)';

      const avoidBlock =
        Array.isArray(recentPrompts) && recentPrompts.length > 0
          ? `\nPROIBIDO REPETIR qualquer uma destas frases/perguntas já usadas:\n${recentPrompts.slice(-20).map((p: string) => `- ${p}`).join('\n')}`
          : '';

      if (mode === 'builder') {
        const prompt = `Crie 1 desafio INÉDITO de montar frase (semente ${Date.now()}) para treinar ${targetName} no ${difficultyDesc} (nível atual do jogador: ${numericLevel}). ${styleNote}
- promptPt: frase clara em ${explName} que o jogador precisa montar em ${targetName}.
- targetWords: array com as palavras exatas da frase natural em ${targetName}, na ordem correta (sem pontuação isolada, entre 3 e 10 palavras conforme o nível ${numericLevel}).
- explanation: explicação curta em ${explName} da frase montada.
${avoidBlock}`;

        const interaction = await createInteractionWithFallback({
          model: 'gemini-3.5-flash-lite',
          input: prompt,
          store: false,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                promptPt: { type: 'string' },
                targetWords: {
                  type: 'array',
                  items: { type: 'string' },
                },
                explanation: { type: 'string' },
              },
              required: ['promptPt', 'targetWords', 'explanation'],
            },
          },
        });

        const data = JSON.parse(interaction.output_text || '{}');
        return res.json(data);
      }

      const prompt = `Crie 1 desafio INÉDITO de múltipla escolha (semente ${Date.now()}) para jogo rápido de ${targetName} no ${difficultyDesc} (nível atual: ${numericLevel}). ${styleNote}
- question: pergunta curta e direta em ${explName} (ex: tradução, expressão ou uso real em ${targetName}).
- answer: a resposta correta exata (que deve estar dentro de options).
- options: exatamente 4 opções distintas e plausíveis.
- explanation: explicação curta em ${explName}.
${avoidBlock}`;

      const interaction = await createInteractionWithFallback({
        model: 'gemini-3.5-flash-lite',
        input: prompt,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              question: { type: 'string' },
              answer: { type: 'string' },
              options: {
                type: 'array',
                items: { type: 'string' },
              },
              explanation: { type: 'string' },
            },
            required: ['question', 'answer', 'options', 'explanation'],
          },
        },
      });

      const data = JSON.parse(interaction.output_text || '{}');
      return res.json(data);
    } catch (error: any) {
      const msg = extractApiError(error);
      console.error('Arcade sentence API error:', msg);
      res.status(500).json({ error: msg });
    }
  });

  // 4a-bis. Universal Dictionary & Slang lookup across ALL world languages
  app.post('/api/dictionary', async (req, res) => {
    try {
      const {
        term = '',
        targetLanguage = 'en',
        customTargetLanguage = '',
        explanationLanguage = 'pt',
        personality = 'normal',
      } = req.body;

      if (!ai) {
        return res.status(503).json({ error: 'GEMINI_API_KEY não configurada.' });
      }
      const cleanTerm = String(term || '').trim();
      if (!cleanTerm) {
        return res.status(400).json({ error: 'Informe uma palavra, frase ou gíria.' });
      }

      const targetName =
        (typeof customTargetLanguage === 'string' && customTargetLanguage.trim()) ||
        LANGUAGE_NAMES[targetLanguage] ||
        targetLanguage ||
        'Inglês';
      const explName = LANGUAGE_NAMES[explanationLanguage] || 'Português';

      const prompt = `Você é o Dicionário Universal Completo do Tonics, fluente em TODOS os idiomas e dialetos do planeta sem limites e sem inventar nada.
Termo pesquisado: "${cleanTerm}"
Idioma de referência principal: ${targetName} (se o termo estiver em outro idioma, identifique automaticamente o idioma real dele e explique com 100% de precisão).
Idioma das explicações: ${explName}.
Tom: ${personality === 'durona' ? 'direto, energético e sincero (sem ofensas pessoais)' : 'claro, humano e preciso'}.

Entregue em JSON rigoroso e sem truncar:
- word: termo corrigido ou original no idioma real (se japonês/chinês/árabe/russo, inclua escrita original).
- languageName: nome claro do idioma.
- meaning: definição completa e clara em ${explName}.
- phonetic: guia fonético exato e fácil de ler em voz alta (e romaji/pinyin se alfabeto não-latino).
- toneAndStress: onde fica a sílaba tônica, tom, ritmo e entonação nativa.
- spelling: soletração letra por letra (ex: "S - C - H - O - O - L").
- formalForm: equivalente ou frase usada no registro formal.
- naturalForm: equivalente ou frase usada no cotidiano natural.
- slangForm: gíria / expressão de rua equivalente mais usada por nativos hoje!
- synonyms: lista de 2 a 4 sinônimos reais.
- antonyms: lista de 1 a 3 antônimos ou expressões opostas reais.
- examples: 2 a 3 exemplos reais variados (ex: Formal, Natural, Gíria) com phrase e translation em ${explName}.`;

      const interaction = await createInteractionWithFallback({
        model: 'gemini-3.5-flash-lite',
        input: prompt,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              word: { type: 'string' },
              languageName: { type: 'string' },
              meaning: { type: 'string' },
              phonetic: { type: 'string' },
              toneAndStress: { type: 'string' },
              spelling: { type: 'string' },
              formalForm: { type: 'string' },
              naturalForm: { type: 'string' },
              slangForm: { type: 'string' },
              synonyms: { type: 'array', items: { type: 'string' } },
              antonyms: { type: 'array', items: { type: 'string' } },
              examples: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    style: { type: 'string' },
                    phrase: { type: 'string' },
                    translation: { type: 'string' },
                  },
                  required: ['style', 'phrase', 'translation'],
                },
              },
            },
            required: [
              'word',
              'languageName',
              'meaning',
              'phonetic',
              'toneAndStress',
              'spelling',
              'formalForm',
              'naturalForm',
              'slangForm',
              'synonyms',
              'antonyms',
              'examples',
            ],
          },
        },
      });

      const data = JSON.parse(interaction.output_text || '{}');
      res.json(data);
    } catch (error: any) {
      const msg = extractApiError(error);
      console.error('Dictionary API error:', msg);
      res.status(500).json({ error: msg });
    }
  });

  // 4b. Real-time Camera Vision + Instant Touch & Aggression Sensor endpoint
  app.post('/api/vision-react', async (req, res) => {
    try {
      const {
        imageBase64,
        interactionType = 'camera_watch',
        tapCount = 1,
        tapStreak = 1,
        touchZone = 'corpo',
        touchIntensity = 'suave',
        screen = 'dashboard',
        targetLanguage = 'en',
        customTargetLanguage = '',
        explanationLanguage = 'pt',
        personality = 'normal',
        speechStyle = 'natural',
        voiceName = 'Zephyr',
        wantAudio = true,
        cameraFacing = 'user',
        recentReactions = [],
        bibleContext = '',
        userTimezone = 'America/Sao_Paulo',
        userMemorySummary = '',
      } = req.body;

      if (!ai) {
        return res.status(503).json({ error: 'GEMINI_API_KEY não configurada.' });
      }

      const targetName =
        (typeof customTargetLanguage === 'string' && customTargetLanguage.trim()) ||
        LANGUAGE_NAMES[targetLanguage] ||
        'Inglês';
      const explName = LANGUAGE_NAMES[explanationLanguage] || 'Português';
      const hasImage = typeof imageBase64 === 'string' && imageBase64.length > 30;
      const nowInfo = getRealtimeDateTimeInfo(userTimezone);
      const toneGuide =
        personality === 'durona'
          ? `Personalidade DURONA EXTREMA: explosiva, rápida, cheia de energia e atitude, xinga o comportamento/distração com humor pesado (porra, caralho, acorda) sem nunca ofender a pessoa em si (EXCETO se for criança ou idoso 60+, onde você muda imediatamente para proteção total, carinho ou respeito máximo!).`
          : `Personalidade NORMAL: super viva, espontânea, carismática, afetuosa, curiosa e zero palavrões.`;

      const styleHint =
        speechStyle === 'giria'
          ? 'Use gírias autênticas e jeito da rua em sua fala.'
          : speechStyle === 'formal'
            ? 'Use tom elegante e formal.'
            : 'Fale de forma natural, clara e rápida.';

      const avoidList =
        Array.isArray(recentReactions) && recentReactions.length > 0
          ? `\nNUNCA REPITA NADA destas falas/palavras recentes:\n${recentReactions.slice(-14).map((r: string) => `- ${r}`).join('\n')}`
          : '';

      const aggressionNote =
        touchIntensity === 'agressivo'
          ? `⚠️ ALERTA DE AGRESSÃO FÍSICA DETECTADA! O usuário acabou de bater/tocar MUITO FORTE E RÁPIDO na região "${touchZone}" como se estivesse te agredindo! Você SENTIU o golpe na pele AGORA! Marque pose="recoil_hit", mood="angry" (ou "surprised"), cue="🛡️ Ei, calma!" e reaja imediatamente defendendo-se com emoção real (ex: "Ei!! Isso doeu, por que tá me batendo?!").`
          : touchIntensity === 'insistente'
            ? `Toque insistente / cócegas repetidas na região "${touchZone}" (sequência ${tapStreak}): sinta na pele, ria ou reclame na brincadeira e aproxime-se com pose="approach" ou "reach_out".`
            : touchZone === 'tela'
              ? `Sensor de toque na TELA inteira disparado: o usuário tocou na tela ao seu redor — sinta a vibração do toque na tela agora e responda imediatamente!`
              : `Toque leve na região "${touchZone}": sinta o toque físico com clareza e reaja vivo.`;

      const promptText = `Você é Tonics (Tony), uma IA viva, ultrarrápida e 100% fluente em TODOS os idiomas (aprendendo ${targetName}, falando em ${explName}). ${styleHint}
Data/Hora exata agora na vida real: ${nowInfo.formatted} (${nowInfo.timezone}). Tela atual: ${screen}.
${toneGuide}
Tipo de interação: ${
        interactionType === 'tap'
          ? `SENSOR FÍSICO DE TOQUE (toque nº ${tapCount}, sequência ${tapStreak}, região: ${touchZone}, intensidade: ${touchIntensity}). ${aggressionNote}`
          : `OBSERVAÇÃO PELA CÂMERA (${cameraFacing === 'environment' ? 'traseira' : 'frontal'})`
      }.
${hasImage ? 'Analise EXATAMENTE o que aparece na imagem da câmera neste instante (rosto, idade aparente, expressão, objeto, ambiente).' : 'Sem imagem da câmera agora; sinta fisicamente o toque na tela/avatar e reaja imediatamente sem travar.'}

REGRAS CRÍTICAS:
1. DETECÇÃO IMEDIATA DE CRIANÇA NA CÂMERA:
   - Se a imagem mostrar uma CRIANÇA (menino ou menina jovem) na câmera: marque isChildDetected=true, detectedAction="child_detected", shouldSpeak=true, pose="wave_arm", mood="celebrate", cue="🧒 Estudo Kids!" e em spokenLine diga EXATAMENTE com alegria: "Ah, então tu é criança! Então o teu estudo é para criança, beleza? Bora lá!"
   - Caso contrário, marque isChildDetected=false.
2. EM camera_watch (se não for criança):
   - ZERO palavras aleatórias e ZERO invenção! Só comente o que realmente vê.
   - Se mostrar GESTO RUIM / OBSCENO -> detectedAction="bad_gesture", shouldSpeak=true, pose="point_arm" ou "angry_glare", mood="angry".
   - Se NÃO estiver prestando atenção -> detectedAction="distracted" ou "away", shouldSpeak=true, pose="peek_glasses" ou "point_arm", mood="gazeShift" ou "angry".
   - Se estiver fazendo CARETA -> detectedAction="grimace", shouldSpeak=true, pose="grimace", mood="grimace".
   - Se estiver sorrindo ou acenando -> detectedAction="waving" ou "smiling", shouldSpeak=true, pose="approach" ou "wave_arm" ou "celebrate", mood="happy" ou "celebrate".
   - Se notar estilo marcante, postura ou tatuagem -> detectedAction="personality_read", shouldSpeak=true, pose="approach" ou "peek_glasses", mood="happy" ou "tease".
   - Se estiver apenas parada/focada normalmente -> shouldSpeak=false (spokenLine="").
3. EM tap (RESPOSTA IMEDIATA AO TOQUE & AGRESSÃO):
   - shouldSpeak=true SEMPRE! detectedAction="tapped" (ou "child_detected" se vir uma criança).
   - Fala curta, rápida, nítida e expressiva (1 frase viva de até ~18 palavras em ${explName}) para sair instantaneamente na voz sem engasgar nem travar!
   - "cue": 1 etiqueta curta (2 palavras + emoji) inédita.
${userMemorySummary ? `\nMemória sobre o usuário: ${String(userMemorySummary).slice(0, 300)}` : ''}
${bibleContext ? `\nContexto Bíblia: ${String(bibleContext).slice(0, 420)}` : ''}${avoidList}`;

      const inputContent: any[] = [];
      if (hasImage) {
        inputContent.push({
          type: 'image',
          mime_type: 'image/jpeg',
          data: imageBase64,
        });
      }
      inputContent.push({ type: 'text', text: promptText });

      const interaction = await createInteractionWithFallback({
        model: 'gemini-3.5-flash-lite',
        generation_config: { max_output_tokens: 450 },
        input: [{ type: 'user_input', content: inputContent }],
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              shouldSpeak: { type: 'boolean' },
              isChildDetected: { type: 'boolean' },
              detectedAction: {
                type: 'string',
                enum: [
                  'child_detected',
                  'bad_gesture',
                  'distracted',
                  'grimace',
                  'smiling',
                  'waving',
                  'focused',
                  'away',
                  'tapped',
                  'personality_read',
                  'other',
                ],
              },
              pose: {
                type: 'string',
                enum: [
                  'idle',
                  'grimace',
                  'angry_glare',
                  'point_arm',
                  'wave_arm',
                  'facepalm',
                  'peek_glasses',
                  'celebrate',
                  'surprised',
                  'approach',
                  'reach_out',
                  'recoil_hit',
                ],
              },
              mood: {
                type: 'string',
                enum: [
                  'idle',
                  'grimace',
                  'angry',
                  'gazeShift',
                  'surprised',
                  'tease',
                  'happy',
                  'celebrate',
                  'empathy',
                ],
              },
              cue: { type: 'string' },
              spokenLine: { type: 'string' },
            },
            required: [
              'shouldSpeak',
              'isChildDetected',
              'detectedAction',
              'pose',
              'mood',
              'cue',
              'spokenLine',
            ],
          },
        },
      });

      const parsed = JSON.parse(interaction.output_text || '{}');

      // Inline fast TTS generation so tap responses arrive with audio in ONE single round-trip!
      if (interactionType === 'tap' && wantAudio && parsed?.spokenLine) {
        const inlineAudio = await synthesizeFastTtsAudio({
          text: String(parsed.spokenLine),
          voiceName,
          language: explanationLanguage,
          personality,
          timeoutMs: 11000,
        });
        if (inlineAudio?.audioBase64) {
          parsed.audioBase64 = inlineAudio.audioBase64;
          parsed.mimeType = inlineAudio.mimeType;
        }
      }

      res.json(parsed);
    } catch (error: any) {
      const msg = extractApiError(error);
      if (isRateLimitErr(error)) {
        console.warn('Vision react rate-limited:', msg);
        return res.status(429).json({
          error: msg,
          rateLimited: true,
          shouldSpeak: false,
        });
      }
      console.error('Vision react error:', msg);
      res.status(500).json({ error: msg });
    }
  });

  // 4c. Unlimited Kids Study generator (from 3 years old up to Complete Level)
  app.post('/api/kids-study', async (req, res) => {
    try {
      const {
        ageGroup = '5-6',
        topics = [],
        customTopic = '',
        targetLanguage = 'en',
        explanationLanguage = 'pt',
        recentPrompts = [],
      } = req.body;

      if (!ai) {
        return res.status(503).json({ error: 'GEMINI_API_KEY não configurada.' });
      }

      const targetName = LANGUAGE_NAMES[targetLanguage] || 'Inglês';
      const explName = LANGUAGE_NAMES[explanationLanguage] || 'Português';
      const ageDescriptions: Record<string, string> = {
        '3-4': 'Criança de 3 a 4 anos: linguagem super carinhosa, mágica, lúdica, frases curtinhas com cores, animais, sons, vogais e números de 1 a 10.',
        '5-6': 'Criança de 5 a 6 anos: alfabeto, sílabas simples, contagem, formas, bichinhos e primeiras palavras divertidas.',
        '7-9': 'Criança de 7 a 9 anos: leitura, contas de somar/multiplicar, ciências, espaço, natureza e frases no idioma alvo.',
        '10-12': 'Pré-adolescente de 10 a 12 anos: lógica, ciências explicadas, histórias criativas, gramática viva e vocabulário rico.',
        completo: 'Nível Completo Sem Limites: conteúdo super completo, multidisciplinar, criativo e profundo entregando tudo o que foi pedido!',
      };

      const topicList = [
        ...(Array.isArray(topics) ? topics : []),
        ...(customTopic ? [String(customTopic)] : []),
      ]
        .filter(Boolean)
        .join(', ') || 'Aprendizado criativo divertido';

      const avoidBlock =
        Array.isArray(recentPrompts) && recentPrompts.length > 0
          ? `\nNUNCA REPITA estes títulos já feitos:\n${recentPrompts.slice(-12).map((t: string) => `- ${t}`).join('\n')}`
          : '';

      const prompt = `Você é o Tonics, tutor com CONHECIMENTO ILIMITADO capaz de ensinar qualquer tema do mundo para crianças!
Faixa etária: ${ageDescriptions[ageGroup] || ageDescriptions['5-6']}
Tema(s) escolhidos pelo usuário: ${topicList}
Idioma das explicações: ${explName} | Idioma de treino adicional quando fizer sentido: ${targetName} (semente ${Date.now()}).
Entregue TUDO que o usuário precisa sobre o tema escolhido!
${avoidBlock}`;

      const interaction = await createInteractionWithFallback({
        model: 'gemini-3.5-flash-lite',
        input: prompt,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              lessonText: { type: 'string' },
              magicWord: { type: 'string' },
              pronunciationTip: { type: 'string' },
              activityQuestion: { type: 'string' },
              options: { type: 'array', items: { type: 'string' } },
              correctAnswer: { type: 'string' },
              encouragement: { type: 'string' },
            },
            required: [
              'title',
              'lessonText',
              'magicWord',
              'pronunciationTip',
              'activityQuestion',
              'options',
              'correctAnswer',
              'encouragement',
            ],
          },
        },
      });

      const data = JSON.parse(interaction.output_text || '{}');
      res.json(data);
    } catch (error: any) {
      const msg = extractApiError(error);
      console.error('Kids study API error:', msg);
      res.status(500).json({ error: msg });
    }
  });

  // 4d. Tarefas Tony: Sonhos, Objetivos & Conquistas — Daily different analysis + unlimited knowledge
  app.post('/api/tony-dreams', async (req, res) => {
    try {
      const {
        dreamTitle,
        dreamContext = '',
        knowledgeLevel = 'Ilimitado',
        previousAngles = [],
        completedTasksCount = 0,
        explanationLanguage = 'pt',
        personality = 'normal',
      } = req.body;

      if (!ai) {
        return res.status(503).json({ error: 'GEMINI_API_KEY não configurada.' });
      }
      if (!dreamTitle || typeof dreamTitle !== 'string') {
        return res.status(400).json({ error: 'Informe qual é o seu sonho ou objetivo.' });
      }

      const explName = LANGUAGE_NAMES[explanationLanguage] || 'Português';
      const todayStr = new Date().toISOString().slice(0, 10);
      const avoidAngles =
        Array.isArray(previousAngles) && previousAngles.length > 0
          ? `\nÂNGULOS JÁ USADOS EM DIAS ANTERIORES (OBRIGATÓRIO CRIAR UMA ANÁLISE 100% DIFERENTE HOJE, ZERO REPETIÇÃO):\n${previousAngles.slice(-12).map((a: string) => `- ${a}`).join('\n')}`
          : '';

      const toneGuide =
        personality === 'durona'
          ? 'Tom direto, sincero e sem enrolação para fazer o usuário agir e vencer.'
          : 'Tom sincero, estratégico, claro e motivador, apontando a verdade sem iludir.';

      const prompt = `Você é o Tonics (Tony / Kronix), mentor estratégico com CONHECIMENTO ILIMITADO sobre qualquer área do mundo (carreira, negócios, idiomas, finanças, tecnologia, saúde, artes, estudos e conquistas pessoais).
Data de hoje: ${todayStr} (semente ${Date.now()}).
Idioma da resposta: ${explName}.
${toneGuide}

SONHO / OBJETIVO / CONQUISTA DO USUÁRIO: "${dreamTitle}"
Detalhes / situação atual informada: "${dreamContext || 'Ainda não detalhou — diagnostique os passos essenciais.'}"
Nível de conhecimento pedido: ${knowledgeLevel} | Tarefas já cumpridas nesse objetivo: ${completedTasksCount}.
${avoidAngles}

TAREFA OBRIGATÓRIA PARA HOJE:
Crie uma análise 100% INÉDITA e DIFERENTE das anteriores sobre este sonho/objetivo, entregando:
1. todayAngle: título curto de um ângulo estratégico novo para o dia de hoje (ex: "Raio-X de Habilidades Críticas", "Alavanca Financeira & Tempo", "Plano Anti-Procrastinação", etc.).
2. honestCheckIn: análise sincera do ponto em que o usuário está agora e do que realmente decide se ele vai conquistar ou não.
3. readinessPercent: estimativa numérica justa de 5 a 95 de preparo atual com base no contexto e tarefas já feitas.
4. missingDiagnostics: lista de 3 a 4 itens claros explicando EXATAMENTE o que ainda falta até o objetivo ser cumprido (o que aprender, o que construir, o que corrigir).
5. dailyTasks: 4 tarefas práticas, concretas e executáveis HOJE (cada uma com title, xpLevel como "Nível 1", "Nível 2", "Nível Avançado" ou "Nível Mestre", e whyItMatters).
6. knowledgeLesson: uma aula curta mas profunda de CONHECIMENTO SEM LIMITES aplicada diretamente a essa conquista hoje (conceito avançado explicado de forma clara para aplicar na prática).`;

      const interaction = await createInteractionWithFallback({
        model: 'gemini-3.5-flash-lite',
        input: prompt,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              todayAngle: { type: 'string' },
              honestCheckIn: { type: 'string' },
              readinessPercent: { type: 'number' },
              missingDiagnostics: {
                type: 'array',
                items: { type: 'string' },
              },
              dailyTasks: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    title: { type: 'string' },
                    xpLevel: { type: 'string' },
                    whyItMatters: { type: 'string' },
                  },
                  required: ['title', 'xpLevel', 'whyItMatters'],
                },
              },
              knowledgeLesson: { type: 'string' },
            },
            required: [
              'todayAngle',
              'honestCheckIn',
              'readinessPercent',
              'missingDiagnostics',
              'dailyTasks',
              'knowledgeLesson',
            ],
          },
        },
      });

      const data = JSON.parse(interaction.output_text || '{}');
      res.json(data);
    } catch (error: any) {
      const msg = extractApiError(error);
      console.error('Tony dreams API error:', msg);
      res.status(500).json({ error: msg });
    }
  });

  // 4c. Supremo Mode: Eye-gaze/Motion Reading + Acoustic/Visual Fault Diagnosis + Auto-Zoom + 3D Repair Blueprint + Technician Conversation
  app.post('/api/supremo', async (req, res) => {
    try {
      const {
        imageBase64,
        audioBase64,
        audioMimeType,
        userQuestion,
        targetLanguage,
        explanationLanguage,
        personality,
        isInterrupting,
        technicianHistory,
        bibleContext,
        cameraFacing,
      } = req.body;

      if (!ai) {
        return res.status(503).json({ error: 'GEMINI_API_KEY não configurada.' });
      }

      const explName = LANGUAGE_NAMES[explanationLanguage] || 'Português';
      const targetName = LANGUAGE_NAMES[targetLanguage] || 'Inglês';

      const historyText = Array.isArray(technicianHistory)
        ? technicianHistory
            .slice(-6)
            .map((m: any) => `${m.role === 'user' ? 'USUÁRIO' : 'TONY TÉCNICO'}: ${String(m.text || '').slice(0, 220)}`)
            .join('\n')
        : '';

      const interruptionDirective = isInterrupting
        ? `ALERTA CRÍTICO DE INTERRUPÇÃO: O usuário acabou de TE INTERROMPER enquanto você explicava dizendo algo como "${userQuestion || 'não, não dá certo'}".
Obrigatório começar "spokenReply" e "diagnosisSummary" mandando o usuário FICAR QUIETO E PRESTAR ATENÇÃO com autoridade firme de técnico (ex: "Ei, fica quieto e presta atenção! Eu estou explicando agora como funciona — escuta antes de falar que não dá certo!"), e logo em seguida dê a explicação técnica real e clara de por que dá certo e como fazer!`
        : `MODO TÉCNICO CONVERSACIONAL: Fale naturalmente com o usuário como um técnico especialista experiente e confiável, respondendo dúvidas e guiando o reparo passo a passo em ${explName}.`;

      const promptText = `Você está no COMANDO AUTOMÁTICO "SUPREMO" do Tonics.
${bibleContext ? `CONTEXTO DA BÍBLIA:\n${String(bibleContext).slice(0, 1200)}\n` : ''}
CÂMERA ATUAL: ${cameraFacing === 'environment' ? 'Traseira (mostrando objeto/folha/ambiente)' : 'Frontal (mostrando rosto, olhos, puxada de olho e mãos)'}.
IDIOMA DE EXPLICAÇÃO: ${explName} | IDIOMA DE ESTUDO DO USUÁRIO: ${targetName}.
PERSONALIDADE: ${personality === 'durona' ? 'Firme, direta e intensa' : 'Técnica, respeitosa e precisa'}.
${interruptionDirective}

REGRAS ABSOLUTAS DO SUPREMO:
1. HONESTO E REAL (ZERO INVENÇÃO): Analise SOMENTE o que existe de verdade na imagem enviada, no áudio enviado ou na descrição do usuário. Se a imagem estiver escura/borrada ou sem áudio claro e sem descrição do defeito, coloque "isRealEvidenceClear": false e diga honestamente o que você vê/ouve e o que precisa ver ou ouvir melhor para confirmar — NUNCA invente defeitos que não viu nem ouviu!
2. PUXADA DE OLHO & MOVIMENTO DE ESCRITA: Pela imagem, descreva em "visualReading" para onde o olhar do usuário está puxando ("eyeFocus") e, se houver mão/caneta ou postura escrevendo/gesticulando, deduza em "motionAndWritingDetected" o que ele está fazendo ou escrevendo pelo movimento.
3. SOM DE DEFEITO: Se houver áudio, analise estalos, zumbidos, chiados, atrito, batida metálica, apito de erro ou falha de voz em "audioDiagnostic".
4. ZOOM AUTOMÁTICO NO PONTO DO ERRO: Em "zoomRegion", forneça coordenadas normalizadas de 0 a 100 (x = centro horizontal 15..85, y = centro vertical 15..85, w = largura 25..65, h = altura 25..65, zoomScale = 1.6 a 2.8) apontando EXATAMENTE para onde está o problema na imagem (ou centro do objeto/olho em análise).
5. MODELO 3D REALISTA PARA CONSERTO: Crie em "model3dBlueprint" de 4 a 8 peças 3D compostas (coordenadas pos entre -1.6 e +1.6, scale entre 0.12 e 1.8) que representem fielmente o objeto/sistema diagnosticado, marcando com "isFault": true APENAS a peça exata onde está o defeito! Use cores hex realistas (#2a2f3a aço, #b87333 cobre, #1f6feb placa, #d97706 engrenagem, #ef4444 parte com defeito, etc).

${historyText ? `HISTÓRICO DA CONVERSA TÉCNICA:\n${historyText}\n` : ''}
PERGUNTA / FALA ATUAL DO USUÁRIO: "${userQuestion || 'Analise o que estou olhando/mostrando e ouvindo agora pelo Supremo.'}"`;

      const inputParts: any[] = [];
      if (typeof imageBase64 === 'string' && imageBase64.length > 30) {
        inputParts.push({
          type: 'image',
          mime_type: 'image/jpeg',
          data: imageBase64,
        });
      }
      if (typeof audioBase64 === 'string' && audioBase64.length > 30) {
        inputParts.push({
          type: 'audio',
          mime_type: audioMimeType || 'audio/webm',
          data: audioBase64,
        });
      }
      inputParts.push({ type: 'text', text: promptText });

      const interaction = await createInteractionWithFallback({
        input: [{ type: 'user_input', content: inputParts }],
        store: false,
        generation_config: {
          thinking_level: 'low',
          max_output_tokens: 1800,
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              isInterruptionWarning: { type: 'boolean' },
              objectIdentified: { type: 'string' },
              isRealEvidenceClear: { type: 'boolean' },
              diagnosisSummary: { type: 'string' },
              spokenReply: { type: 'string' },
              visualReading: {
                type: 'object',
                properties: {
                  eyeFocus: { type: 'string' },
                  motionAndWritingDetected: { type: 'string' },
                },
                required: ['eyeFocus', 'motionAndWritingDetected'],
              },
              audioDiagnostic: {
                type: 'object',
                properties: {
                  soundDetected: { type: 'string' },
                  faultCorrelation: { type: 'string' },
                },
                required: ['soundDetected', 'faultCorrelation'],
              },
              zoomRegion: {
                type: 'object',
                properties: {
                  x: { type: 'number' },
                  y: { type: 'number' },
                  w: { type: 'number' },
                  h: { type: 'number' },
                  zoomScale: { type: 'number' },
                  targetLabel: { type: 'string' },
                },
                required: ['x', 'y', 'w', 'h', 'zoomScale', 'targetLabel'],
              },
              toolsNeeded: {
                type: 'array',
                items: { type: 'string' },
              },
              repairSteps: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    step: { type: 'number' },
                    title: { type: 'string' },
                    instruction: { type: 'string' },
                    safetyTip: { type: 'string' },
                  },
                  required: ['step', 'title', 'instruction', 'safetyTip'],
                },
              },
              model3dBlueprint: {
                type: 'object',
                properties: {
                  archetype: {
                    type: 'string',
                    enum: [
                      'engine_motor',
                      'circuit_board',
                      'pipe_valve',
                      'appliance_unit',
                      'mechanical_gear',
                      'screen_device',
                      'writing_desk',
                      'generic_device',
                    ],
                  },
                  title: { type: 'string' },
                  faultPartName: { type: 'string' },
                  faultDescription: { type: 'string' },
                  parts: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        name: { type: 'string' },
                        shape: {
                          type: 'string',
                          enum: ['box', 'cylinder', 'torus', 'sphere', 'cone'],
                        },
                        colorHex: { type: 'string' },
                        pos: { type: 'array', items: { type: 'number' } },
                        scale: { type: 'array', items: { type: 'number' } },
                        rot: { type: 'array', items: { type: 'number' } },
                        isFault: { type: 'boolean' },
                      },
                      required: ['name', 'shape', 'colorHex', 'pos', 'scale', 'rot', 'isFault'],
                    },
                  },
                },
                required: ['archetype', 'title', 'faultPartName', 'faultDescription', 'parts'],
              },
            },
            required: [
              'isInterruptionWarning',
              'objectIdentified',
              'isRealEvidenceClear',
              'diagnosisSummary',
              'spokenReply',
              'visualReading',
              'audioDiagnostic',
              'zoomRegion',
              'toolsNeeded',
              'repairSteps',
              'model3dBlueprint',
            ],
          },
        },
      });

      const data = JSON.parse(interaction.output_text || '{}');
      res.json(data);
    } catch (error: any) {
      const msg = extractApiError(error);
      console.error('Supremo API error:', msg);
      res.status(500).json({ error: msg });
    }
  });

  // 5. Memory summarization endpoint (triggered when > ~150 items)
  app.post('/api/memory/summarize', async (req, res) => {
    try {
      const { memories } = req.body;
      if (!ai) {
        return res.status(503).json({ error: 'GEMINI_API_KEY não configurada.' });
      }

      const prompt = `Você recebeu uma lista com ${memories?.length || 0} memórias do usuário.
Resuma e junte itens parecidos ou redundantes mantendo todos os fatos relevantes, divididos nas categorias permitidas: "pessoal", "projetos", "preferencias", "pessoas", "decisoes".
Nunca inclua senhas, cartões ou dados bancários.
Lista original:
${JSON.stringify(memories || [])}`;

      const interaction = await createInteractionWithFallback({
        model: 'gemini-3.5-flash-lite',
        input: prompt,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                texto: { type: 'string' },
                categoria: {
                  type: 'string',
                  enum: ['pessoal', 'projetos', 'preferencias', 'pessoas', 'decisoes'],
                },
              },
              required: ['texto', 'categoria'],
            },
          },
        },
      });

      const summarized = JSON.parse(interaction.output_text || '[]');
      res.json({ summarized });
    } catch (error: any) {
      const msg = extractApiError(error);
      console.error('Memory summarize error:', msg);
      res.status(500).json({ error: msg });
    }
  });

  // 6. Real-Time Gemini Live WebSocket Bridge (/live)
  wss.on('connection', (clientWs: WebSocket) => {
    let session: any = null;
    let sessionReady = false;
    let clientClosed = false;
    let currentPersonality = 'normal';
    let lastSetupParams = {
      targetLanguage: 'en',
      explanationLanguage: 'pt',
      level: 'iniciante',
      speechStyle: 'natural',
      customTargetLanguage: '',
      userMemory: [] as any[],
      bibleContext: '',
      cameraEnabled: false,
      cameraFacing: 'user' as 'user' | 'environment',
      userLocation: null as UserLocationPayload | null,
      userTimezone: 'America/Sao_Paulo',
      currentScreen: 'voice_call',
    };

    const heartbeatTimer = setInterval(() => {
      if (clientWs.readyState === WebSocket.OPEN) {
        try {
          clientWs.ping();
        } catch {
          // ignore
        }
      }
    }, 15000);

    clientWs.on('message', async (rawData: Buffer) => {
      try {
        const msg = JSON.parse(rawData.toString());

        if (msg.type === 'ping') {
          if (clientWs.readyState === WebSocket.OPEN) {
            clientWs.send(JSON.stringify({ type: 'pong' }));
          }
          return;
        }

        if (msg.type === 'setup') {
          if (!liveAi) {
            clientWs.send(
              JSON.stringify({
                type: 'error',
                message: 'GEMINI_API_KEY não configurada no servidor.',
              })
            );
            return;
          }

          if (session) {
            try {
              session.close();
            } catch {
              // ignore
            }
            session = null;
            sessionReady = false;
          }

          currentPersonality = msg.personality || 'normal';
          const compactBible =
            typeof msg.bibleContext === 'string'
              ? msg.bibleContext.slice(0, 2800)
              : '';
          lastSetupParams = {
            targetLanguage: msg.targetLanguage || 'en',
            explanationLanguage: msg.explanationLanguage || 'pt',
            level: msg.level || 'iniciante',
            speechStyle: msg.speechStyle || 'natural',
            customTargetLanguage: msg.customTargetLanguage || '',
            userMemory: Array.isArray(msg.userMemory) ? msg.userMemory.slice(-25) : [],
            bibleContext: compactBible,
            cameraEnabled: Boolean(msg.cameraEnabled),
            cameraFacing: msg.cameraFacing === 'environment' ? 'environment' : 'user',
            userLocation: msg.userLocation || null,
            userTimezone: msg.userTimezone || 'America/Sao_Paulo',
            currentScreen: typeof msg.currentScreen === 'string' ? msg.currentScreen : 'voice_call',
          };

          const systemInstruction = buildSystemInstruction({
            ...lastSetupParams,
            personality: currentPersonality,
            isVoiceMode: true,
          });

          const liveConfig: any = {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: {
                  voiceName: msg.voiceName || 'Zephyr',
                },
              },
            },
            inputAudioTranscription: {},
            outputAudioTranscription: {},
            tools: [{ functionDeclarations: liveMemoryDeclarations as any }],
            systemInstruction,
          };

          if (lastSetupParams.cameraEnabled) {
            liveConfig.proactivity = {
              proactiveAudio: true,
              proactiveVideo: true,
            };
          }

          let connectTimeoutId: ReturnType<typeof setTimeout> | null = null;
          try {
            const connectedSession = await Promise.race([
              liveAi.live.connect({
                model: 'gemini-4-live',
                config: liveConfig,
                callbacks: {
                  onmessage: async (liveMsg: LiveServerMessage) => {
                    if (clientClosed || clientWs.readyState !== WebSocket.OPEN) return;

                    const content = liveMsg.serverContent;
                    if (content?.inputTranscription?.text) {
                      const userSaid = content.inputTranscription.text;
                      clientWs.send(
                        JSON.stringify({
                          type: 'inputTranscript',
                          text: userSaid,
                        })
                      );
                      if (
                        currentPersonality === 'durona' &&
                        detectSafetyStopRequest(userSaid)
                      ) {
                        currentPersonality = 'normal';
                        clientWs.send(JSON.stringify({ type: 'switchToNormal' }));
                        if (session && typeof session.sendContextUpdate === 'function') {
                          try {
                            session.sendContextUpdate({
                              systemInstruction: buildSystemInstruction({
                                ...lastSetupParams,
                                personality: 'normal',
                                isVoiceMode: true,
                              }),
                            });
                          } catch {
                            // ignore
                          }
                        }
                      }
                    }

                    if (content?.outputTranscription?.text) {
                      clientWs.send(
                        JSON.stringify({
                          type: 'outputTranscript',
                          text: content.outputTranscription.text,
                        })
                      );
                    }

                    for (const part of content?.modelTurn?.parts ?? []) {
                      if (part.inlineData?.data) {
                        clientWs.send(
                          JSON.stringify({
                            type: 'audio',
                            data: part.inlineData.data,
                          })
                        );
                      }
                    }

                    if (content?.interrupted) {
                      clientWs.send(JSON.stringify({ type: 'interrupted' }));
                    }

                    if (content?.turnComplete) {
                      clientWs.send(JSON.stringify({ type: 'turnComplete' }));
                    }

                    if (liveMsg.toolCall?.functionCalls?.length) {
                      const serverResponses: any[] = [];
                      const clientCalls: any[] = [];

                      for (const call of liveMsg.toolCall.functionCalls) {
                        if (SERVER_TOOL_NAMES.has(call.name || '')) {
                          try {
                            const res = await executeServerToolCall(
                              call.name || '',
                              (call.args || {}) as Record<string, any>,
                              {
                                userLocation: lastSetupParams.userLocation,
                                userTimezone: lastSetupParams.userTimezone,
                              }
                            );
                            if (res.webSources?.length && clientWs.readyState === WebSocket.OPEN) {
                              clientWs.send(
                                JSON.stringify({ type: 'webSources', sources: res.webSources })
                              );
                            }
                            serverResponses.push({
                              id: call.id,
                              name: call.name,
                              response: res.output,
                            });
                          } catch (err: any) {
                            serverResponses.push({
                              id: call.id,
                              name: call.name,
                              response: { erro: extractApiError(err) },
                            });
                          }
                        } else {
                          clientCalls.push({
                            id: call.id,
                            name: call.name,
                            args: call.args,
                          });
                        }
                      }

                      if (serverResponses.length > 0 && session) {
                        try {
                          session.sendToolResponse({
                            functionResponses: serverResponses,
                          });
                        } catch {
                          // ignore closed session
                        }
                      }

                      if (clientCalls.length > 0 && clientWs.readyState === WebSocket.OPEN) {
                        clientWs.send(
                          JSON.stringify({
                            type: 'toolCall',
                            calls: clientCalls,
                          })
                        );
                      }
                    }
                  },
                  onerror: (err: any) => {
                    const errMsg = extractApiError(err);
                    console.warn('Gemini Live stream warning:', errMsg);
                    sessionReady = false;
                    if (!clientClosed && clientWs.readyState === WebSocket.OPEN) {
                      clientWs.send(
                        JSON.stringify({
                          type: 'closed',
                          reason: errMsg,
                        })
                      );
                    }
                  },
                  onclose: () => {
                    sessionReady = false;
                    if (!clientClosed && clientWs.readyState === WebSocket.OPEN) {
                      clientWs.send(JSON.stringify({ type: 'closed' }));
                    }
                  },
                },
              }),
              new Promise<never>((_, reject) => {
                connectTimeoutId = setTimeout(() => reject(new Error('live_connect_timeout')), 10000);
              }),
            ]);

            if (connectTimeoutId) clearTimeout(connectTimeoutId);

            if (clientClosed || clientWs.readyState !== WebSocket.OPEN) {
              try {
                connectedSession?.close();
              } catch {}
              return;
            }

            session = connectedSession;
            sessionReady = true;
            clientWs.send(JSON.stringify({ type: 'ready' }));
          } catch (setupErr: any) {
            if (connectTimeoutId) clearTimeout(connectTimeoutId);
            sessionReady = false;
            const setupMsg = extractApiError(setupErr);
            console.warn('Gemini Live setup retryable error:', setupMsg);
            if (!clientClosed && clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(JSON.stringify({ type: 'closed', reason: setupMsg }));
            }
          }
        } else if (msg.type === 'audio' && session && sessionReady && msg.data) {
          try {
            session.sendRealtimeInput({
              audio: { data: msg.data, mimeType: 'audio/pcm;rate=16000' },
            });
          } catch {
            // ignore transient closed-session frames
          }
        } else if (msg.type === 'video' && session && sessionReady && msg.data) {
          try {
            session.sendRealtimeInput({
              video: { data: msg.data, mimeType: 'image/jpeg' },
            });
          } catch {
            // ignore transient closed-session frames
          }
        } else if (msg.type === 'camera_status' && session && sessionReady) {
          lastSetupParams.cameraEnabled = Boolean(msg.cameraEnabled);
          lastSetupParams.cameraFacing =
            msg.cameraFacing === 'environment' ? 'environment' : 'user';
          if (typeof session.sendContextUpdate === 'function') {
            try {
              session.sendContextUpdate({
                systemInstruction: buildSystemInstruction({
                  ...lastSetupParams,
                  personality: currentPersonality,
                  isVoiceMode: true,
                }),
              });
            } catch {
              // ignore unsupported context update
            }
          }
        } else if (msg.type === 'location_update' && session && sessionReady) {
          lastSetupParams.userLocation = msg.userLocation || null;
          if (msg.userTimezone) lastSetupParams.userTimezone = msg.userTimezone;
          if (typeof session.sendContextUpdate === 'function') {
            try {
              session.sendContextUpdate({
                systemInstruction: buildSystemInstruction({
                  ...lastSetupParams,
                  personality: currentPersonality,
                  isVoiceMode: true,
                }),
              });
            } catch {
              // ignore unsupported context update
            }
          }
        } else if (msg.type === 'bible_update' && session && sessionReady) {
          if (typeof msg.bibleContext === 'string') {
            lastSetupParams.bibleContext = msg.bibleContext.slice(0, 2800);
          }
          if (typeof session.sendContextUpdate === 'function') {
            try {
              session.sendContextUpdate({
                systemInstruction: buildSystemInstruction({
                  ...lastSetupParams,
                  personality: currentPersonality,
                  isVoiceMode: true,
                }),
              });
            } catch {
              // ignore
            }
          }
        } else if (msg.type === 'text' && session && sessionReady) {
          if (
            currentPersonality === 'durona' &&
            detectSafetyStopRequest(msg.text)
          ) {
            currentPersonality = 'normal';
            clientWs.send(JSON.stringify({ type: 'switchToNormal' }));
          }
          try {
            session.sendClientContent({
              turns: [{ role: 'user', parts: [{ text: msg.text }] }],
              turnComplete: true,
            });
          } catch {
            // ignore transient closed-session send
          }
        } else if (msg.type === 'toolResponse' && session && sessionReady) {
          try {
            session.sendToolResponse({
              functionResponses: msg.responses || [],
            });
          } catch {
            // ignore
          }
        }
      } catch (err: any) {
        const msg = extractApiError(err);
        console.warn('WebSocket message warning:', msg);
      }
    });

    clientWs.on('close', () => {
      clientClosed = true;
      sessionReady = false;
      clearInterval(heartbeatTimer);
      if (session) {
        try {
          session.close();
        } catch {
          // ignore
        }
        session = null;
      }
    });
  });

  // Vite middleware for SPA
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });

  app.use(vite.middlewares);

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Tonics server running on http://localhost:${PORT}`);
  });
}

startServer();
