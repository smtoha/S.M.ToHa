import type { FunctionDeclaration } from '@google/genai';
import {
  type AgentAction,
  type AssistantModelMode,
  type ChatTurn,
  type DynamicPortfolioRuntimeContext,
  type SuggestedPageId,
  GIKPIK_PROJECT_BRIEFS,
  PORTFOLIO_AGENT_TOOLS,
  resolveProjectFromText,
} from './assistant-guide.js';

export const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

export interface GroqToolDefinition {
  type: 'function';
  function: {
    name: string;
    description: string;
    parameters: {
      type: 'object';
      properties: Record<string, { type: string; description?: string }>;
      required?: string[];
    };
  };
}

export interface GroqChatMessage {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string | null;
  tool_calls?: Array<{
    id: string;
    type: 'function';
    function: {
      name: string;
      arguments: string;
    };
  }>;
  tool_call_id?: string;
}

interface GroqCompletionChoice {
  message?: {
    role?: string;
    content?: string | null;
    tool_calls?: Array<{
      id?: string;
      type?: string;
      function?: {
        name?: string;
        arguments?: string;
      };
    }>;
  };
}

interface GroqCompletionResponse {
  model?: string;
  choices?: GroqCompletionChoice[];
  error?: { message?: string; code?: string };
}

/** Resolve the Groq model ID for a given UI speed/depth mode. */
export function getGroqModelForMode(mode: AssistantModelMode): string {
  if (mode === 'fast') {
    return (process.env.GROQ_FAST_MODEL || '').trim() || 'llama-3.1-8b-instant';
  }
  if (mode === 'complex') {
    return (process.env.GROQ_COMPLEX_MODEL || '').trim() || 'llama-3.3-70b-versatile';
  }
  return (process.env.GROQ_MODEL || '').trim() || 'llama-3.3-70b-versatile';
}

/** Check whether a usable GROQ_API_KEY is present in the environment. */
export function isGroqConfigured(): boolean {
  const key = (process.env.GROQ_API_KEY || '').trim();
  return key.length > 0 && key !== 'MY_GROQ_API_KEY';
}

/** Normalize Gemini-style Type enums ('OBJECT', 'STRING', 'BOOLEAN') into JSON Schema types. */
function normalizeJsonSchemaType(rawType: unknown): string {
  const value = String(rawType || 'string').toLowerCase();
  if (value === 'object' || value === 'string' || value === 'boolean' || value === 'number') {
    return value;
  }
  return 'string';
}

/** Convert shared PORTFOLIO_AGENT_TOOLS declarations into OpenAI/Groq tool definitions. */
export function toGroqTools(declarations: FunctionDeclaration[] = PORTFOLIO_AGENT_TOOLS): GroqToolDefinition[] {
  return declarations.map((decl) => {
    const rawProps = (decl.parameters?.properties || {}) as Record<
      string,
      { type?: unknown; description?: string }
    >;
    const properties: Record<string, { type: string; description?: string }> = {};
    for (const [key, prop] of Object.entries(rawProps)) {
      properties[key] = {
        type: normalizeJsonSchemaType(prop?.type),
        ...(prop?.description ? { description: prop.description } : {}),
      };
    }

    return {
      type: 'function',
      function: {
        name: decl.name || '',
        description: decl.description || '',
        parameters: {
          type: 'object',
          properties,
          ...(Array.isArray(decl.parameters?.required) && decl.parameters.required.length > 0
            ? { required: decl.parameters.required }
            : {}),
        },
      },
    };
  });
}

/** Map a function/tool call from either Groq or Gemini into a typed portfolio AgentAction. */
export function mapToolCallToAgentAction(
  name: string,
  args: Record<string, unknown>,
  language: 'en' | 'bn',
  liveProjects?: DynamicPortfolioRuntimeContext['liveProjects']
): AgentAction | null {
  if (name === 'navigate_portfolio' && typeof args.page === 'string') {
    const page = args.page.toLowerCase() as SuggestedPageId;
    return {
      type: 'navigate',
      page,
      label: `Navigated to ${page.charAt(0).toUpperCase() + page.slice(1)} Page`,
    };
  }
  if (name === 'filter_projects') {
    const category = typeof args.category === 'string' ? args.category : 'All';
    const tag = typeof args.tag === 'string' ? args.tag : null;
    const searchQuery = typeof args.searchQuery === 'string' ? args.searchQuery : '';
    return {
      type: 'filter_projects',
      category,
      tag,
      searchQuery,
      label: tag
        ? `Filtered Projects by Tag "${tag}"`
        : searchQuery
          ? `Searched Projects for "${searchQuery}"`
          : `Filtered Projects (${category})`,
    };
  }
  if (name === 'open_project_case_study' && typeof args.projectId === 'string') {
    const matched = resolveProjectFromText(args.projectId, liveProjects);
    const projId = matched?.id || args.projectId.toLowerCase();
    const projName = matched?.name || args.projectId;
    return {
      type: 'open_case_study',
      projectId: projId,
      projectName: projName,
      label: `Opened "${projName}" Case Study & Architecture`,
    };
  }
  if (name === 'set_theme_mode' && typeof args.theme === 'string') {
    const themeVal = args.theme === 'dark' || args.theme === 'light' ? args.theme : 'toggle';
    return {
      type: 'set_theme',
      theme: themeVal,
      label: `Switched Theme (${themeVal})`,
    };
  }
  if (name === 'set_language_mode' && typeof args.language === 'string') {
    const langVal = args.language === 'bn' ? 'bn' : 'en';
    return {
      type: 'set_language',
      language: langVal,
      label:
        langVal === 'bn'
          ? 'Switched Language to Bangla (বাংলা)'
          : 'Switched Language to English',
    };
  }
  if (name === 'open_contact_modal') {
    return {
      type: 'open_contact',
      label: 'Opened Direct Contact Modal',
    };
  }
  if (name === 'prefill_project_quote' && typeof args.packageId === 'string') {
    const pkgId = GIKPIK_PROJECT_BRIEFS[args.packageId] ? args.packageId : 'web-app';
    const brief = GIKPIK_PROJECT_BRIEFS[pkgId];
    return {
      type: 'prefill_gikpik_brief',
      packageId: pkgId,
      subject: brief.subject[language],
      message: brief.message[language],
      label: `Pre-filled ${brief.label[language]}`,
    };
  }
  if (name === 'start_interactive_tour') {
    return {
      type: 'start_tour',
      label: 'Started 6-Step Interactive Portfolio Tour',
    };
  }
  return null;
}

/** Format portfolio chat history for Groq's OpenAI-compatible messages array. */
export function buildGroqMessages(
  systemInstruction: string,
  history: ChatTurn[],
  userMessage: string
): GroqChatMessage[] {
  const formattedHistory: GroqChatMessage[] = history
    .filter(
      (turn) =>
        turn &&
        (turn.role === 'user' || turn.role === 'model') &&
        typeof turn.text === 'string' &&
        turn.text.trim().length > 0
    )
    .slice(-16)
    .map((turn) => ({
      role: turn.role === 'model' ? 'assistant' : 'user',
      content: turn.text.trim(),
    }));

  return [
    { role: 'system', content: systemInstruction },
    ...formattedHistory,
    { role: 'user', content: userMessage },
  ];
}

async function postGroqCompletion(
  apiKey: string,
  body: Record<string, unknown>,
  timeoutMs = 7500
): Promise<{ status: number; data: GroqCompletionResponse }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    const data = (await response.json().catch(() => ({}))) as GroqCompletionResponse;
    return { status: response.status, data };
  } finally {
    clearTimeout(timer);
  }
}

export interface GroqAssistantResult {
  replyText: string;
  modelUsed: string;
  toolActions: AgentAction[];
}

/**
 * Execute a chat completion against Groq, supporting tool calls and automatic
 * fallback to non-tool completion if tool-call JSON validation fails.
 */
export async function runGroqAssistantChat(params: {
  mode: AssistantModelMode;
  language: 'en' | 'bn';
  systemInstruction: string;
  history: ChatTurn[];
  message: string;
  liveProjects?: DynamicPortfolioRuntimeContext['liveProjects'];
}): Promise<GroqAssistantResult | null> {
  const apiKey = (process.env.GROQ_API_KEY || '').trim();
  if (!apiKey || apiKey === 'MY_GROQ_API_KEY') {
    return null;
  }

  const primaryModel = getGroqModelForMode(params.mode);
  const candidateModels = Array.from(
    new Set([primaryModel, 'llama-3.3-70b-versatile', 'llama-3.1-8b-instant'])
  );
  const tools = toGroqTools();

  for (const model of candidateModels) {
    try {
      const messages = buildGroqMessages(params.systemInstruction, params.history, params.message);
      let { status, data } = await postGroqCompletion(apiKey, {
        model,
        messages,
        tools,
        tool_choice: 'auto',
        temperature: 0.4,
        max_tokens: 900,
      });

      // Retry without tools if the model rejects tool formatting on an edge-case prompt.
      if (status === 400) {
        ({ status, data } = await postGroqCompletion(apiKey, {
          model,
          messages,
          temperature: 0.4,
          max_tokens: 900,
        }));
      }

      if (status < 200 || status >= 300) {
        console.warn(`Groq model ${model} returned HTTP ${status}:`, data?.error?.message || 'Unknown error');
        continue;
      }

      const assistantMsg = data?.choices?.[0]?.message;
      const rawToolCalls = Array.isArray(assistantMsg?.tool_calls) ? assistantMsg.tool_calls : [];
      const toolActions: AgentAction[] = [];

      for (const tc of rawToolCalls) {
        const fnName = tc?.function?.name || '';
        let parsedArgs: Record<string, unknown> = {};
        try {
          parsedArgs = JSON.parse(tc?.function?.arguments || '{}') as Record<string, unknown>;
        } catch {
          parsedArgs = {};
        }
        const action = mapToolCallToAgentAction(
          fnName,
          parsedArgs,
          params.language,
          params.liveProjects
        );
        if (action) {
          toolActions.push(action);
        }
      }

      let replyText = typeof assistantMsg?.content === 'string' ? assistantMsg.content.trim() : '';

      // OpenAI/Groq tool responses commonly omit prose content; run one fast follow-up turn.
      if (!replyText && rawToolCalls.length > 0) {
        const followUpMessages: GroqChatMessage[] = [
          ...messages,
          {
            role: 'assistant',
            content: assistantMsg?.content ?? null,
            tool_calls: rawToolCalls.map((tc, index) => ({
              id: tc.id || `call_${index}`,
              type: 'function',
              function: {
                name: tc.function?.name || '',
                arguments: tc.function?.arguments || '{}',
              },
            })),
          },
          ...rawToolCalls.map((tc, index) => ({
            role: 'tool' as const,
            tool_call_id: tc.id || `call_${index}`,
            content: JSON.stringify({ ok: true, executed: tc.function?.name || 'action' }),
          })),
        ];

        const followUp = await postGroqCompletion(
          apiKey,
          {
            model,
            messages: followUpMessages,
            temperature: 0.4,
            max_tokens: 700,
          },
          6000
        );
        const followUpText = followUp.data?.choices?.[0]?.message?.content;
        if (typeof followUpText === 'string' && followUpText.trim()) {
          replyText = followUpText.trim();
        }
      }

      return {
        replyText,
        modelUsed: data?.model || model,
        toolActions,
      };
    } catch (err) {
      console.warn(`Groq model ${model} call warning:`, err);
    }
  }

  return null;
}
