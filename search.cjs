const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
const engine = html.split('<script id="engine">')[1].split('</script>')[0];
const {locate, tree} = vm.runInNewContext(engine + '\n;({locate, tree})');

// The model can suggest a section. Only the local index supplies page numbers.
async function answer(question, revision, model, request = fetch) {
  const direct = locate(question, revision);
  if (!model || !direct.message?.startsWith('No match')) return direct;
  const sections = tree.flatMap(([, leaves]) => leaves.map(([title, terms]) => ({title, terms})));
  const prompt = 'Choose one heading matching the whole search, or 0 if uncertain, ambiguous or unrelated. Return JSON {"id": integer}.\n'
    + sections.map((s, i) => (i+1) + '. ' + s.title).join('\n') + '\nSearch: ' + question;
  const response = await request('http://127.0.0.1:11434/api/generate', {
    method:'POST', redirect:'error', signal:AbortSignal.timeout(60000),
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({model, prompt, stream:false, format:'json', options:{temperature:0}})
  });
  if (!response.ok) throw Error('Check Ollama and your installed model name.');
  const {id} = JSON.parse((await response.json()).response);
  if (!Number.isInteger(id) || !sections[id-1]) return direct;
  return {suggestion:true, ...locate(sections[id-1].terms, revision)};
}

async function test() {
  for (const [i,rev] of ['6.0','7.0'].entries()) {
    const expected = [[183,36,64,68,66,150,153,171],[194,44,72,75,74,157,160,178]][i];
    const queries = ['Where are abbreviations defined?', 'study export', 'report basics',
      'reporting controls','report preview','reporting settings','reports and fonts','measurement settings'];
    queries.forEach((q,j) => {
      const r = locate(q,rev);
      assert.equal(r.page,expected[j],q);
      assert.ok(r.url.endsWith('#page='+expected[j]));
    });
  }
  for (const q of ['battery warranty','preferences','6.0 report preview','reporting','']) {
    assert.ok(locate(q,'7.0').message);
  }
  assert.ok(locate('study export','').message);
  const mock = id => async () => ({ok:true,json:async()=>({response:JSON.stringify({id,page:999})})});
  assert.equal((await answer('terminology','6.0','mock',mock(1))).page,183);
  assert.ok((await answer('unrelated','7.0','mock',mock(99))).message);
  console.log('Passed: 16 page lookups, 6 abstentions and 2 simulated model responses.');
}

const [revision,...words] = process.argv.slice(2);
const run = revision === '--test' ? test() :
  answer(words.join(' '),revision,process.env.LOCAL_MODEL).then(console.log);
run.catch(e => {console.error(e.message); process.exitCode=1});
