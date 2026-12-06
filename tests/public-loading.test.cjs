const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const source=fs.readFileSync(require('node:path').join(__dirname,'../js/site.js'),'utf8');
function setup(page,fetch){
 const context=vm.createContext({window:{LEAGUE_CONFIG:{season:'2026'},MALFA_CMS:{supabaseUrl:'https://example.com',supabasePublishableKey:'public'}},document:{body:{dataset:{page}},addEventListener(){}},location:{search:''},URL,URLSearchParams,AbortController,setTimeout,clearTimeout,fetch});
 vm.runInContext(source,context);return code=>vm.runInContext(code,context);
}
test('static pages make no database requests',async()=>{
 const run=setup('about',()=>{throw Error('unexpected request')});await run('loadRemoteData()');
});
test('fixtures request only relevant tables and current season',async()=>{
 const calls=[];const run=setup('fixtures',async url=>{calls.push(url);return {ok:true,json:async()=>[]}});
 await run('loadRemoteData()');assert.equal(calls.length,3);
 assert.equal(calls.find(u=>u.pathname.endsWith('/fixtures')).searchParams.get('season'),'eq.2026');
 assert(!calls.some(u=>u.pathname.endsWith('/news_posts')));
 assert(!calls.some(u=>u.searchParams.get('select')==='*'));
});
test('home fetches only upcoming fixtures and a short news list',async()=>{
 const calls=[];const run=setup('home',async url=>{calls.push(url);return {ok:true,json:async()=>[]}});
 await run('loadRemoteData()');
 const fixtures=calls.find(u=>u.pathname.endsWith('/fixtures'));
 const news=calls.find(u=>u.pathname.endsWith('/news_posts'));
 assert.equal(fixtures.searchParams.get('status'),'eq.scheduled');
 assert.equal(fixtures.searchParams.get('order'),'kickoff_at.asc');
 assert.equal(news.searchParams.get('limit'),'3');
 assert(!news.searchParams.get('select').includes('body'));
 assert(!calls.some(u=>u.pathname.endsWith('/standings')));
});
test('request failures are surfaced without publishing partial state',async()=>{
 const run=setup('fixtures',async url=>({ok:!url.pathname.endsWith('/fixtures'),json:async()=>[{id:'x'}]}));
 await assert.rejects(run('loadRemoteData()'),/request failed/);
 assert.equal(run('state.competitions.length'),0);
});
test('page chrome renders before a pending database request',async()=>{
 const run=setup('home',()=>{});
 run('globalThis.calls=[];renderHeader=()=>calls.push("header");renderFooter=()=>calls.push("footer");observe=()=>calls.push("visible");dataMessage=()=>{};loadRemoteData=()=>new Promise(()=>{});init()');
 assert.equal(run('calls.join(",")'),'header,footer,visible');
});
test('match search finds either team, ground or competition without changing records',()=>{
 const run=setup('fixtures',()=>{});
 run('state.clubs=[{id:"home",name:"Mamelodi Stars"},{id:"away",name:"East United"}];state.competitions=[{id:"mpl",short_name:"MPL"}]');
 const fixtures='[{home_club_id:"home",away_club_id:"away",venue:"Central Grounds",competition_id:"mpl"}]';
 for(const term of ['stars','UNITED','central','mpl'])assert.equal(run(`searchMatches(${fixtures},{value:${JSON.stringify(term)}}).length`),1);
 assert.equal(run(`searchMatches(${fixtures},{value:"unknown"}).length`),0);
});
test('match times display in South African time and missing scores are not shown as zero',()=>{
 const run=setup('fixtures',()=>{});
 assert.match(run('fmtTime("2026-12-06T12:30:00Z")'),/14:30/);
 run('state.clubs=[{id:"a",name:"A"},{id:"b",name:"B"}];state.competitions=[{id:"mpl",short_name:"MPL"}]');
 assert.doesNotMatch(run('matchCard({home_club_id:"a",away_club_id:"b",competition_id:"mpl",status:"live",home_score:null,away_score:null})'),/team-score">0</);
});
