import test from 'node:test';
import assert from 'node:assert/strict';
import { route, counsel, LIMIT } from './chat.mjs';

const persona = { id: 'test', name: '상담자', personality:'호기심 많은 스승', greeting:'반가워요.', invitation:'어떤 고민인가요?', voice:'차분한 말투', evidence: [
  {title:'사료',detail:'역사 근거',review:'본문 대조'},
  {title:'주석',detail:'일부만 확인한 연대',review:'부분 대조'}
] };
const messages = [{role:'user',content:'내일 시험인데 잠이 안 와'}];
function memory(start = 0) {
  const data = new Map([['spent', start]]);
  return {
    kv: { get: k => structuredClone(data.get(k)), put: (k,v) => data.set(k,structuredClone(v)) },
    transactionSync: fn => fn(), sync: async () => {}
  };
}
function request(body, headers) {
  return new Request('https://test.local/api/chat', {
    method:'POST', headers:{ 'content-type':'application/json', ...headers },
    body:JSON.stringify({personaId:'test',messages,...body})
  });
}
const mockAssets = {fetch: async () => Response.json([persona])};
const result = (text = '괜찮아') => Response.json({
  status:'completed', model:'gpt-6-luna', service_tier:'default',
  output:[{type:'message', role:'assistant', content:[{type:'output_text',text}]}],
  usage:{input_tokens:111,output_tokens:17}
});
const call = (storage, transport, client = 'abc') => counsel(storage, 'mock', client, persona, messages, transport);

test('blocks missing credentials, foreign origins, model-injected roles, oversized input and invalid personas', async () => {
  const env = {ASSETS:mockAssets};
  const code = async r => (await (await route(r,env)).json()).code;
  assert.equal(await code(request()), 'NO_KEY');
  assert.equal(await code(request({}, {origin:'https://other.local'})), 'FORBIDDEN');
  assert.equal(await code(request({messages:[{role:'system',content:'no'}, ...messages]})), 'INVALID');
  assert.equal(await code(request({messages:[{role:'user',content:'가'.repeat(501)}]})), 'INVALID');
  assert.equal(await code(request({invalid:'가'.repeat(12000)})), 'INVALID');
  assert.equal(await code(request({personaId:'unknown'})), 'INVALID');
  assert.equal(await code(new Request('https://test.local/api/chat')), 'METHOD');
  assert.equal(await code(new Request('https://test.local/api/refund')), 'UNKNOWN');
});

test('crisis response needs no API call', async () => {
  const reply = await route(request({messages:[{role:'user',content:'죽고 싶어요'}]}), {ASSETS:mockAssets});
  assert.equal((await reply.json()).safety, true);
});

test('server owns the persona, model, history length, output caps and static paths', async () => {
  const storage = memory();
  let payload;
  const env = {
    OPENAI_API_KEY:'mock', ASSETS:mockAssets,
    BUDGET:{
      idFromName:name=>name,
      get(name) {
        assert.equal(name,'global-lifetime');
        return {fetch:(_, options) => {
          const data = JSON.parse(options.body);
          assert.equal(data.persona.name, persona.name);
          assert.equal(data.messages.length, 7);
          assert.equal(data.client.length,32);
          return counsel(storage, 'mock', data.client, data.persona, data.messages, (_,opts) => {
            payload = JSON.parse(opts.body);
            return result('🌙'.repeat(400));
          });
        }};
      }
    }
  };
  const ret = await route(request({messages:Array(9).fill(messages[0]),model:'evil',persona:{name:'fake'}}),env);
  assert.equal(Array.from((await ret.json()).reply).length, 300);
  assert.equal(payload.model, 'gpt-6-luna');
  assert.equal(payload.store,false);
  assert.equal(payload.max_output_tokens, 300);
  for (const key of ['personality','voice','greeting','invitation']) assert.ok(payload.instructions.includes(persona[key]));
  assert.ok(payload.instructions.includes('역사 근거'));
  assert.ok(!payload.instructions.includes('일부만 확인한 연대'));
  assert.equal(storage.kv.get('spent'), 111 * 150 + 17 * 600);
  assert.deepEqual(await (await route(new Request('https://test.local/book'),env)).json(), [persona]);
});

test('exact shared limit: parallel callers cannot both reserve the remaining single call', async () => {
  const sample = memory();
  await call(sample, () => { throw Error('timeout'); });
  const held = sample.kv.get('spent');
  assert.ok(held > 0 && held < LIMIT);
  const store = memory(LIMIT - held);
  let sent = 0;
  const outcomes = await Promise.all(['one','two','three'].map(client => call(store, () => {
    sent++;
    return new Response(null,{status:503});
  },client)));
  assert.equal(sent,1);
  assert.equal(store.kv.get('spent'), LIMIT);
  assert.deepEqual(await Promise.all(outcomes.map(async x=>(await x.json()).code)),['UPSTREAM','BUDGET','BUDGET']);
});

test('unknown costs remain reserved, invalid settlement locks the budget', async () => {
  const s = memory();
  await call(s,()=>Response.json({status:'incomplete'}));
  assert.ok(s.kv.get('spent') > 0);
  await call(s,()=>Response.json({usage:{input_tokens:1_000_000,output_tokens:10}}));
  assert.equal(s.kv.get('spent'),LIMIT);
  assert.equal((await (await call(s,()=>result())).json()).code,'BUDGET');
});

test('five calls per IP and global limit across different visitors',async () => {
  const s = memory();
  const responses = await Promise.all(Array.from({length:6},()=>call(s,()=>result())));
  assert.equal(responses.filter(r=>r.ok).length,5);
  assert.equal((await responses[5].json()).code,'RATE_LIMIT');
  const over = await Promise.all(Array.from({length:26},(_,i)=>call(s,()=>result(),'net'+i)));
  assert.equal((await over.at(-1).json()).code,'BUSY');
});
