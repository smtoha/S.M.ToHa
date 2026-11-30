import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildGroqMessages,
  getGroqModelForMode,
  isGroqConfigured,
  mapToolCallToAgentAction,
  runGroqAssistantChat,
  toGroqTools,
} from './groq-assistant.js';
import {
  createInquiry,
  deleteInquiryById,
  getSiteConfig,
  isSupabaseConfigured,
  listInquiries,
  listStoredTestimonials,
  resetSiteConfig,
  saveSiteConfig,
  saveStoredTestimonial,
} from './supabase-store.js';

test('toGroqTools converts portfolio function declarations to OpenAI/Groq schema', () => {
  const tools = toGroqTools();
  assert.ok(tools.length >= 8);
  const navTool = tools.find((t) => t.function.name === 'navigate_portfolio');
  assert.ok(navTool);
  assert.equal(navTool.type, 'function');
  assert.equal(navTool.function.parameters.type, 'object');
  assert.equal(navTool.function.parameters.properties.page.type, 'string');
  assert.deepEqual(navTool.function.parameters.required, ['page']);
});

test('mapToolCallToAgentAction maps Groq/Gemini tool calls into UI actions', () => {
  const nav = mapToolCallToAgentAction('navigate_portfolio', { page: 'projects' }, 'en');
  assert.deepEqual(nav, {
    type: 'navigate',
    page: 'projects',
    label: 'Navigated to Projects Page',
  });

  const study = mapToolCallToAgentAction(
    'open_project_case_study',
    { projectId: 'OrderFlow AI' },
    'en'
  );
  assert.equal(study?.type, 'open_case_study');
  if (study?.type === 'open_case_study') {
    assert.equal(study.projectId, 'orderflow-ai');
  }

  const quote = mapToolCallToAgentAction(
    'prefill_project_quote',
    { packageId: 'buildiot-hardware' },
    'en'
  );
  assert.equal(quote?.type, 'prefill_gikpik_brief');
  if (quote?.type === 'prefill_gikpik_brief') {
    assert.equal(quote.packageId, 'buildiot-hardware');
  }
});

test('buildGroqMessages maps model role to assistant and respects mode defaults', () => {
  const messages = buildGroqMessages(
    'System prompt',
    [
      { role: 'user', text: 'Hello' },
      { role: 'model', text: 'Hi there!' },
    ],
    'Open projects'
  );
  assert.equal(messages[0].role, 'system');
  assert.equal(messages[1].role, 'user');
  assert.equal(messages[2].role, 'assistant');
  assert.equal(messages[3].content, 'Open projects');

  assert.equal(getGroqModelForMode('fast'), 'llama-3.1-8b-instant');
  assert.equal(getGroqModelForMode('general'), 'llama-3.3-70b-versatile');
});

test('runGroqAssistantChat executes tool-calling roundtrip and handles missing key', async () => {
  const prevKey = process.env.GROQ_API_KEY;
  delete process.env.GROQ_API_KEY;
  assert.equal(isGroqConfigured(), false);
  const missingResult = await runGroqAssistantChat({
    mode: 'general',
    language: 'en',
    systemInstruction: 'sys',
    history: [],
    message: 'hi',
  });
  assert.equal(missingResult, null);

  process.env.GROQ_API_KEY = 'gsk_test_mock_key';
  assert.equal(isGroqConfigured(), true);

  const originalFetch = globalThis.fetch;
  let fetchCount = 0;
  globalThis.fetch = (async () => {
    fetchCount += 1;
    if (fetchCount === 1) {
      return new Response(
        JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          choices: [
            {
              message: {
                role: 'assistant',
                content: null,
                tool_calls: [
                  {
                    id: 'call_1',
                    type: 'function',
                    function: {
                      name: 'navigate_portfolio',
                      arguments: JSON.stringify({ page: 'projects' }),
                    },
                  },
                ],
              },
            },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }
    return new Response(
      JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        choices: [
          {
            message: {
              role: 'assistant',
              content: 'Taking you to the Projects archive now.',
            },
          },
        ],
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }) as typeof fetch;

  try {
    const result = await runGroqAssistantChat({
      mode: 'general',
      language: 'en',
      systemInstruction: 'sys',
      history: [],
      message: 'Take me to projects',
    });
    assert.ok(result);
    assert.equal(result.modelUsed, 'llama-3.3-70b-versatile');
    assert.equal(result.replyText, 'Taking you to the Projects archive now.');
    assert.equal(result.toolActions.length, 1);
    assert.equal(result.toolActions[0].type, 'navigate');
    assert.equal(fetchCount, 2);
  } finally {
    globalThis.fetch = originalFetch;
    if (prevKey === undefined) {
      delete process.env.GROQ_API_KEY;
    } else {
      process.env.GROQ_API_KEY = prevKey;
    }
  }
});

test('supabase-store detects unconfigured placeholders and falls back cleanly for CRUD', async () => {
  const prevUrl = process.env.SUPABASE_URL;
  const prevKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  process.env.SUPABASE_URL = 'https://YOUR_PROJECT_REF.supabase.co';
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'MY_SUPABASE_SERVICE_ROLE_KEY';
  assert.equal(isSupabaseConfigured(), false);

  try {
    const testId = `inq_test_${Date.now().toString(36)}`;
    await createInquiry({
      id: testId,
      name: 'Test Client',
      email: 'client@example.com',
      subject: 'IoT Project',
      message: 'Testing local inquiry persistence fallback.',
      createdAt: new Date().toISOString(),
    });
    const listAfterCreate = await listInquiries();
    assert.ok(listAfterCreate.some((item) => item.id === testId));

    const delResult = await deleteInquiryById(testId);
    assert.equal(delResult.deleted, true);
    assert.ok(!delResult.inquiries.some((item) => item.id === testId));

    const savedCfg = await saveSiteConfig({ testFlag: true });
    assert.equal(savedCfg.testFlag, true);
    const loadedCfg = await getSiteConfig();
    assert.equal(loadedCfg?.testFlag, true);
    await resetSiteConfig();
    assert.equal(await getSiteConfig(), null);

    const proofId = `proof_test_${Date.now().toString(36)}`;
    await saveStoredTestimonial({
      id: proofId,
      clientName: 'Client A',
      role: 'CTO',
      organization: 'Acme',
      venture: 'GiKPiK.tech',
      category: 'AI',
      rating: 5,
      quote: 'Delivered ahead of schedule with clean engineering.',
      beforeMetric: 'Manual',
      afterMetric: 'Automated',
      roiDelta: '3x faster',
      projectTag: 'AI',
      verified: true,
      submittedAt: '2026-11-30',
    });
    const proofs = await listStoredTestimonials();
    assert.ok(proofs.some((p) => p.id === proofId));
  } finally {
    if (prevUrl === undefined) delete process.env.SUPABASE_URL;
    else process.env.SUPABASE_URL = prevUrl;
    if (prevKey === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    else process.env.SUPABASE_SERVICE_ROLE_KEY = prevKey;
  }
});
