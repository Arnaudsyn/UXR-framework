/* Research Planning: explainable recommendations and an editable activity selection. */
(() => {
  'use strict';
  const catalogue = [
    {id:'existing-evidence', title:'Review existing evidence', group:'Start from what is known', covers:['evidence'], output:'Reusable findings, source limits and unanswered questions.', guide:'existing-evidence'},
    {id:'secondary', title:'Secondary research & inspiration', group:'Start from what is known', covers:['external'], output:'Relevant references, transferable insights and assumptions.', guide:'existing-evidence'},
    {id:'interviews', title:'User interviews', group:'Learn from users', covers:['understanding','user-evidence'], users:true, output:'Needs, jobs, reported difficulties and reasons behind behaviour.', guide:'interviews'},
    {id:'observation', title:'Observe real workflows', group:'Learn from users', covers:['understanding','user-evidence','behaviour'], users:true, output:'Actual steps, handovers, interruptions and workarounds.', guide:'observation'},
    {id:'usability', title:'Usability testing', group:'Evaluate & measure', covers:['performance','user-evidence','behaviour'], users:true, material:true, output:'Task success, difficulties and observed blockers, with context.', guide:'usability'},
    {id:'surveys', title:'User survey', group:'Evaluate & measure', covers:['reported-measures'], users:true, output:'Consistent reported measures and differences across relevant groups.', guide:'surveys'},
    {id:'analytics', title:'Product analytics & baseline', group:'Evaluate & measure', covers:['measures','behaviour'], live:true, output:'Defined usage or performance measures, baseline and data-quality limits.', guide:'existing-evidence'},
    {id:'expert-review', title:'Expert / heuristic review', group:'Evaluate & measure', covers:['expert'], output:'Likely usability risks to investigate; expert judgement remains explicit.', guide:'expert-review'},
    {id:'workshops', title:'User / team workshop', group:'Explore together', covers:['alignment'], output:'Shared interpretations, priorities or concepts and assumptions to test.', guide:'workshops'},
    {id:'statistics', title:'Statistical design & quality review', group:'Strengthen the study', covers:['statistics'], output:'Reviewed sampling, segments, precision or power, comparison and analysis approach.', guide:'sampling'}
  ];
  const ids = catalogue.map(a=>a.id);
  const intents = [['','Choose a research intent'],['explore','Explore needs & problems'],['evaluate','Evaluate an experience'],['measure','Measure a baseline or outcome'],['align','Align around evidence']];
  const methodNotes = {
    'existing-evidence': ['Findings from work that already exists.', 'Start here when previous studies, feedback or support logs may answer part of your question. Record each source, its recency and who it covers.', 'Identify what you can reuse and what still needs fresh evidence.'],
    secondary:['Published research, comparable solutions and domain references.', 'Use when the domain is new or an assumption needs checking. Compare the contexts before borrowing a finding.', 'Surface patterns and hypotheses to test in your own context.'],
    interviews:['Guided conversations with intended users.', 'Use to learn why people act as they do. Ask them to walk through a recent real example.', 'Explain needs and motivations behind patterns you see elsewhere.'],
    observation:['Watching people do real work.', 'Use when actual steps or workarounds are unclear. Observe a routine task in its usual setting.', 'Reveal handovers, tools and interruptions that people may leave out of an interview.'],
    usability:['Users attempting realistic tasks on a prototype or live product.', 'Use once testable material and tasks exist. Observe attempts and record where people struggle.', 'Shows which parts of an experience help or block task completion.'],
    surveys:['A consistent questionnaire sent to a defined audience.', 'Use when you know what you need to measure. Pilot the questions and choose a recruitment approach that covers the intended groups.', 'Shows how reported experiences vary across respondents and can support wider estimates with a suitable design.'],
    analytics:['Behavioural measures from a live product or operational system.', 'Use when event definitions, time periods and coverage can be checked. Establish a baseline before comparing outcomes.', 'Shows the frequency or timing of observed behaviour at scale.'],
    'expert-review':['A structured inspection against usability principles.', 'Use to identify likely issues or prepare for testing. Record the principle and supporting example for each issue.', 'Surfaces likely risks quickly and gives user research concrete issues to check.'],
    workshops:['A facilitated session to bring perspectives together.', 'Use to align priorities or explore ideas. Invite the relevant roles and capture disagreements alongside decisions.', 'Exposes conflicting assumptions and makes the reasons for decisions visible.'],
    statistics:['Review of the sample design, measures and analysis needed for a claim.', 'Use before recruitment when a decision requires a precise estimate or comparison. Review segments, precision or power with the UXR Guild.', 'Shows what a planned study can support and where uncertainty will remain.']
  };
  const depthOptions = {
    focused:{label:'Focused',description:'One priority question or workflow, with a shorter protocol and lighter synthesis.',factor:0.75},
    standard:{label:'Standard',description:'The main questions and relevant groups, with preparation and cross-session synthesis.',factor:1},
    extended:{label:'Extended',description:'More groups, tasks or scenarios, with time to compare and cross-check findings.',factor:1.5}
  };
  const enums = {criticality:['','low','medium','high'],size:['','small','medium','large'],scope:['','product','journey','feature'],evidence:['','none','some','strong']};
  const str = (v,n=4000)=>typeof v==='string'?v.slice(0,n):'';
  // Compact change detection, not a security or evidence-quality certificate.
  const fingerprint=value=>{let a=2166136261,b=5381;for(let i=0;i<value.length;i++){a=Math.imul(a^value.charCodeAt(i),16777619);b=Math.imul(b,33)^value.charCodeAt(i);}return (a>>>0).toString(16)+'-'+(b>>>0).toString(16);};
  const count=v=>v!==null&&v!==''&&v!==undefined&&Number.isSafeInteger(Number(v))&&Number(v)>=0&&Number(v)<=1e9?Number(v):null;
  const effortStandard = {
    dayHours:{label:'Hours per person-day',value:7.5,min:1,max:24,step:0.25},
    meetings:{label:'Project meetings',value:2,min:0,max:1000,step:1},
    meetingHours:{label:'Hours per meeting',value:1,min:0,max:24,step:0.25},
    meetingPeople:{label:'Research team members per meeting',value:1,min:0,max:100,step:1},
    readouts:{label:'Readouts',value:1,min:0,max:1000,step:1},
    readoutHours:{label:'Delivery hours per readout',value:1,min:0,max:24,step:0.25},
    readoutPeople:{label:'Research team members per readout',value:1,min:0,max:100,step:1},
    readoutPrep:{label:'Team preparation hours per readout',value:2,min:0,max:1000,step:0.25}
  };
  // Fixed hours cover method setup and synthesis. Per-unit hours cover recruiting or handling and collection.
  const effortRates = {'existing-evidence':[4,0],secondary:[6,0],interviews:[6,1.5],observation:[6,2],usability:[10,1.5],surveys:[12,0.08],analytics:[8,0],'expert-review':[8,0],workshops:[8,0],statistics:[6,0]};
  const effortRowFields = {
    fixed:{label:'Fixed hours',min:0,max:10000,step:0.01},
    perUnit:{label:'Hours per completed participant / response',min:0,max:100,step:0.01},
    units:{label:'Participants / completed responses for effort',min:0,max:1e9,step:1}
  };
  function effortValues(raw,fields) {
    return Object.fromEntries(Object.entries(fields).flatMap(([key,{min,max,step}])=>{
      const value=raw?.[key];
      if((typeof value!=='number'&&typeof value!=='string')||String(value).trim()==='')return [];
      const number=Number(value);
      return Number.isFinite(number)&&number>=min&&number<=max&&(step!==1||Number.isInteger(number))?[[key,number]]:[];
    }));
  }
  function cleanEffort(raw) {
    const shared=effortValues(raw?.shared,effortStandard);
    const activities=Object.fromEntries(ids.flatMap(id=>{
      const fields=effortValues(raw?.activities?.[id],effortRowFields);
      return Object.keys(fields).length?[[id,fields]]:[];
    }));
    return Object.keys(shared).length||Object.keys(activities).length?{shared,activities}:undefined;
  }
  function clean(raw) {
    const s=raw&&typeof raw==='object'?raw:{};
    return {selected:[...new Set(Array.isArray(s.selected)?s.selected:[])].filter(id=>ids.includes(id)),pack:['basic','recommended','best'].includes(s.pack)?s.pack:'',touched:s.touched===true,questions:str(s.questions,8000),notes:str(s.notes,8000),draft:str(s.draft,60000),draftSignature:str(s.draftSignature,100000),previousDraft:str(s.previousDraft,60000),status:['draft','review','validated'].includes(s.status)?s.status:'draft',client:str(s.client,300),date:/^\d{4}-\d{2}-\d{2}$/.test(s.date||'')&&!Number.isNaN(Date.parse(s.date))&&new Date(s.date+'T12:00:00Z').toISOString().slice(0,10)===s.date?s.date:'',approvalReference:str(s.approvalReference,2000),approvalSignature:str(s.approvalSignature,160000),depths:Object.fromEntries(ids.filter(id=>Object.hasOwn(depthOptions,s.depths?.[id])).map(id=>[id,s.depths[id]])),effort:cleanEffort(s.effort)};
  }
  function framing(p,section,lane) {return (p.kickoff?.board?.cards||[]).filter(c=>c.section===section&&(lane===undefined||c.lane===lane)&&c.text?.trim()).map(c=>`${c.text}${c.status==='confirm'?' [to confirm]':''}${c.source?' (source: '+c.source+')':''}`);}
  function facts(p) {
    const c=p.context||{},profiles=p.profiles||[],withReach=profiles.filter(x=>x.reachable!==null&&x.reachable!==undefined);
    const product=p.methodSelection?.product||'';
    const deadline=c.finishDate?Math.ceil((Date.parse(c.finishDate+'T23:59:59')-Date.now())/86400000):null;
    const blocked=['none','indirect'].includes(c.access)||(profiles.length>0&&withReach.length===profiles.length&&withReach.every(x=>x.reachable===0));
    const constrained=['partial','locked'].includes(c.constraint)||p.kickoff?.routeDecision==='limited';
    return {intent:intents.some(([id])=>id===c.intent)?c.intent:'',product,blocked,constrained,short:deadline!==null&&deadline<=14,deadline,high:c.criticality==='high',large:c.size==='large'||profiles.some(x=>x.population>=200),heterogeneous:profiles.length>1,hasEvidence:c.evidence==='some'||c.evidence==='strong'||framing(p,'evidence',3).length>0,profiles,unknownAccess:!c.access||c.access==='unknown'};
  }
  function recommendations(p) {
    const f=facts(p),rank={optional:0,recommended:1,essential:2};
    const items=catalogue.map(a=>({...a,level:'optional',reasons:[],reason:methodNotes[a.id][2],depth:'standard',condition:''}));
    const promote=(id,level,reason)=>{
      const a=items.find(a=>a.id===id);
      if(rank[level]>rank[a.level])a.level=level;
      a.reasons.push(reason);
      a.reason=a.reasons.join(' ');
    };
    for(const a of items){
      const conditions=[];
      if(a.users&&f.blocked)conditions.push('Direct-user access is unavailable or proxy-only. Resolve access before running this activity.');
      else if(a.users&&f.unknownAccess)conditions.push('Confirm access to intended users before committing to fieldwork.');
      if(a.material&&f.product==='new')conditions.push('Needs a testable concept, prototype or product.');
      else if(a.material&&!f.product)conditions.push('Confirm testable material is available.');
      if(a.live&&f.product!=='existing')conditions.push('Confirm a suitable live-product analytics source exists.');
      a.condition=conditions.join(' ');
    }
    if(!f.intent)return {items,packs:{basic:[],recommended:[],best:[]},facts:f};
    if(f.hasEvidence)promote('existing-evidence','essential','You have existing material to assess before deciding what new evidence is needed.');
    else promote('existing-evidence','recommended','Check available studies, feedback and support records before collecting more data.');
    if(f.intent==='explore') {
      promote('interviews','essential','Your current intent is to understand needs and problems; direct user understanding is a priority.');
      promote('observation','recommended','Observe how the workflow actually happens, including dependencies and workarounds.');
      promote('secondary','recommended','Use relevant domain knowledge to challenge assumptions and inform discovery.');
    }
    if(f.intent==='evaluate') {
      if(f.product==='new'){promote('interviews','essential','There is no testable material yet; establish the need and question before evaluating task performance.');}
      else {promote('usability','essential','Your intent is to evaluate an experience; observe whether users can complete its important tasks.');promote('interviews','recommended','Understand the context and reasons behind observed difficulties.');}
      promote('expert-review','recommended','Review likely usability risks before involving users.');
    }
    if(f.intent==='measure') {
      promote(f.product==='existing'?'analytics':'surveys','essential',f.product==='existing'?'Use defined product measures to establish a baseline or outcome.':'Plan consistent reported measures with a defined audience and recruitment approach.');
      promote('interviews','recommended','Use focused conversations to understand what the measures mean.');
      promote('statistics','recommended','Review the precision, sampling and analysis needed for the intended measurement claim.');
    }
    if(f.intent==='align')promote('workshops','essential','Your intent is shared understanding and priorities; capture disagreement and decision rationale.');
    if(f.large||f.heterogeneous)promote('surveys','recommended','A large or varied audience warrants broader measurement and explicit segment coverage when the question calls for self-report.');
    if(f.high){promote('statistics','essential','The decision is critical: involve the UXR Guild to assess whether statistical inference is needed and what design it requires.');promote('secondary','recommended','Consequential decisions benefit from checking relevant external evidence and assumptions.');}
    if(f.product==='existing')promote('analytics','recommended','A live experience may provide behavioural evidence and a baseline; verify the data is available.');
    if(f.blocked)promote('expert-review','recommended','Limited direct access makes structured expert review a useful interim source, with user-evidence gaps retained.');
    if(p.context?.scope==='journey')promote('observation','recommended','Journey scope benefits from observing handovers, interruptions and work across tools.');
    // Reuse problem-to-method signals already captured in project context.
    for(const problem of (window.RESEARCH_PROBLEMS||[]).filter(x=>p.problemTypes?.includes(x.id)))for(const id of problem.methods||[])if(ids.includes(id))promote(id,'recommended',`Relevant to the recorded problem: ${problem.label}.`);
    for(const a of items) {
      if(f.short||f.constrained)a.depth='focused';
      else if(f.high||f.heterogeneous)a.depth='extended';
    }
    const feasible=a=>!(a.users&&f.blocked)&&!(a.material&&f.product==='new')&&!(a.live&&f.product!=='existing');
    const basic=items.filter(a=>a.level==='essential'&&feasible(a)).map(a=>a.id);
    if(!basic.length)basic.push('existing-evidence');
    if(f.blocked&&!basic.includes('expert-review'))basic.push('expert-review');
    const recommended=[...new Set([...basic,...items.filter(a=>a.level==='recommended'&&feasible(a)&&!(f.short&&['secondary','workshops','observation'].includes(a.id))).map(a=>a.id)])];
    const best=[...new Set([...recommended,...items.filter(a=>feasible(a)&&((['interviews','observation','expert-review'].includes(a.id)&&f.intent!=='align')||(a.id==='statistics'&&f.large))).map(a=>a.id)])];
    return {items,packs:{basic,recommended,best},facts:f};
  }
  function selection(p) {
    const s=clean(p.researchPlanning);
    return s.touched?s.selected:[...new Set((p.selectedMethods||[]).filter(id=>ids.includes(id)))];
  }
  function gaps(p) {
    const model=recommendations(p),selected=selection(p),chosen=model.items.filter(a=>selected.includes(a.id)),covers=new Set(chosen.filter(a=>!a.condition).flatMap(a=>a.covers));
    const result=[];
    for(const a of model.items.filter(a=>a.level!=='optional'&&!selected.includes(a.id))) {
      // Only a substitute covering the primary need closes the gap. Interviews
      // must not hide a missing task-performance test just because both use users.
      if(covers.has(a.covers[0]))continue;
      result.push({level:a.level,title:a.title,message:`${a.reason} This need is not covered by the current selection.${a.condition?' '+a.condition:''}`,id:a.id});
    }
    return result;
  }
  function coverage(p,{includeUserAccess=true}={}) {
    const f=facts(p),out=[];
    if(includeUserAccess&&f.blocked)out.push('Direct user evidence is unavailable or proxy-only. Expert judgement and existing material cannot establish current users’ experience. Record an access action and retain this limitation.');
    if(includeUserAccess&&f.unknownAccess)out.push('User access is not confirmed. Participant targets remain provisional.');
    for(const pr of includeUserAccess?f.profiles:[]) {
      const reachable=count(pr.reachable),planned=count(pr.target),population=count(pr.population);
      if(reachable!==null&&population!==null&&reachable>population)out.push(`${pr.name}: accessible users exceed the recorded population; check the counts.`);
      if(planned!==null&&reachable!==null&&planned>reachable)out.push(`${pr.name}: the planned count (${planned}) exceeds current access (${reachable}). Confirm recruitment or adapt the scope.`);
      if(planned!==null&&population!==null&&planned>population)out.push(`${pr.name}: planned participants exceed the recorded population.`);
      if(reachable===0)out.push(`${pr.name}: no accessible users. This segment remains uncovered unless access changes.`);
      else if((planned!==null&&planned>0&&planned<10)||(planned===null&&reachable!==null&&reachable>0&&reachable<10))out.push(`${pr.name}: limited user evidence (${planned??reachable} ${planned!==null?'planned':'accessible'}${population!==null?' of '+population:''}). Focus on critical tasks; findings do not establish prevalence or performance across the wider audience.${population!==null&&(planned??reachable)>=population?' Even full population coverage leaves task and scenario coverage to review.':''}`);
      if(planned===0)out.push(`${pr.name}: zero participants are planned; this group has no planned direct-user coverage.`);
    }
    if(f.short)out.push(f.deadline<0?'The recorded finish date has passed. Revise timing or explicitly narrow this plan.':'The decision is within two weeks. Packs favour focused work; confirm recruitment and reserve time for analysis and restitution.');
    if(f.constrained)out.push('A constrained approach is recorded. Prioritise the decision still open and retain the agreed evidence limitations.');
    if(includeUserAccess&&f.high&&(f.blocked||out.some(x=>x.includes('limited user evidence'))))out.push('Critical decision with limited user evidence: strongly recommend Lead / UXR review of the remaining risk before relying on this plan.');
    const route=p.kickoff?.routeDecision==='stop'?'stop':p.readiness?.decision;
    if(['hold','stop'].includes(route))out.push('This intervention is recorded as paused or stopped. Planning remains available; editing this page does not reopen it.');
    return out;
  }
  // Conservative planning illustration for a single proportion under simple random sampling.
  function precisionTarget(population) {
    const unadjusted=1.96**2*0.25/0.1**2;
    return Math.ceil(population>0?unadjusted/(1+(unadjusted-1)/population):unadjusted);
  }
  function sampling(p) {
    const f=facts(p),chosen=catalogue.filter(a=>selection(p).includes(a.id));
    const quantitative=chosen.some(a=>['surveys','analytics','statistics'].includes(a.id))||(f.intent==='measure'&&chosen.some(a=>a.id==='usability'));
    const precision=quantitative&&(f.high||f.large);
    const profiles=f.profiles.length?f.profiles:[{name:'Audience to confirm',population:null,reachable:null,target:null}];
    const rows=chosen.filter(a=>a.users).map(a=>{
      const quantitativeActivity=a.id==='surveys'||(a.id==='usability'&&f.intent==='measure');
      const groups=profiles.map(pr=>{
        const population=count(pr.population),reachable=count(pr.reachable),planned=count(pr.target);
        const smallGroup=population!==null&&population<=10;
        const target=smallGroup?population:quantitativeActivity?(precision?precisionTarget(population):null):10;
        const guidance=smallGroup
          ? population===0?'Recheck the recorded zero population.':'Aim to invite the whole group.'
          : quantitativeActivity?target===null?'Define the measure and sampling design before setting a target.':`Illustrative precision target: ${target} completed ${a.id==='surveys'?'responses':'sessions'}.`
          : 'Start with 10–12 across the priority tasks for this group.';
        const limit=target!==null&&reachable!==null&&reachable<target?` Current access: ${reachable}.`:'';
        const caution=quantitativeActivity&&planned!==null&&target!==null&&planned<target?' The planned count is below this target.'
          :!quantitativeActivity&&planned>=3&&planned<=5&&(!smallGroup||planned<population)?' Treat 3–5 sessions as exploratory.':'';
        return {name:pr.name,planned,target,reachable,population,guidance:guidance+limit+caution};
      });
      return {id:a.id,title:a.title,groups};
    });
    const notes=[];
    if(precision)notes.push('Ask UXR to review the research claim, who the sample should represent, how to cover key segments, and precision for an estimate or power for a comparison.');
    if(quantitative&&f.large&&profiles.some(pr=>pr.population==null||pr.reachable==null||pr.reachable<pr.population||pr.target<pr.population))notes.push('For large projects where you cannot reach everyone, use 30+ completed responses as an initial planning benchmark. Use the study design to set the actual target.');
    if(precision)notes.push('Precision example for one proportion: n₀ = 1.96² × 0.5 × (1 − 0.5) ÷ 0.10². For a known population N, n = round up(n₀ ÷ (1 + (n₀ − 1) ÷ N)); with unknown N, round up n₀. Assumes simple random sampling, 95% confidence and ±10 percentage points. Check recruitment and coverage separately.');
    if(quantitative&&!precision)notes.push('For a population estimate or comparison, agree recruitment, segment coverage and the required precision or power.');
    return {rows,notes};
  }
  function effort(p,model=recommendations(p),sample=sampling(p)) {
    const s=clean(p.researchPlanning);
    const shared={...Object.fromEntries(Object.entries(effortStandard).map(([key,{value}])=>[key,value])),...s.effort?.shared};
    const rows=selection(p).map(id=>{
      const a=model.items.find(item=>item.id===id);
      const depth=s.depths[id]||a.depth;
      const [baseFixed,basePerUnit]=effortRates[id];
      const sampleRow=sample.rows.find(row=>row.id===id);
      const groups=sampleRow?.groups||[];
      const counts=groups.map(group=>group.planned);
      const hasCounts=counts.some(value=>value!==null);
      const importedUnits=hasCounts?counts.reduce((sum,value)=>sum+(value??0),0):null;
      const saved=s.effort?.activities[id];
      const fixed=saved?.fixed??baseFixed,perUnit=a.users?(saved?.perUnit??basePerUnit):0;
      const units=a.users?(saved?.units??importedUnits):0;
      const incomplete=a.users&&perUnit>0&&saved?.units===undefined&&counts.some(value=>value===null);
      const factor=depthOptions[depth].factor, hours=fixed*factor+(units??0)*perUnit;
      return {id,title:a.title,depth,suggestedDepth:a.depth,factor,fixed,perUnit,units,incomplete,hours,users:a.users,condition:a.condition};
    });
    const meetings=shared.meetings*shared.meetingHours*shared.meetingPeople;
    const readouts=shared.readouts*(shared.readoutPrep+shared.readoutHours*shared.readoutPeople);
    const hours=rows.reduce((total,row)=>total+row.hours,0)+meetings+readouts;
    return {shared,rows,meetings,readouts,hours,days:hours/shared.dayHours,partial:rows.some(row=>row.incomplete),conditional:rows.some(row=>row.condition)};
  }
  function signature(p) {const c=p.context||{},s=clean(p.researchPlanning);return fingerprint(JSON.stringify({context:c,profiles:p.profiles,problems:p.problemTypes,custom:p.customProblems,board:p.kickoff?.board?.cards,alignment:p.kickoff?.alignment,limited:p.kickoff?.limited,mandate:p.kickoff?.mandate?.draft,readiness:p.readiness,selected:selection(p),depths:s.depths,questions:s.questions,notes:s.notes,effort:s.effort}));}
  const approvalSignature=p=>fingerprint(signature(p)+'\n'+clean(p.researchPlanning).draft);
  function approved(p){const s=clean(p.researchPlanning);return s.status==='validated'&&!!s.client.trim()&&!!s.date&&!!s.draft.trim()&&s.approvalSignature===approvalSignature(p);}
  window.ResearchPlanning={catalogue,clean,facts,recommendations,selection,gaps,coverage,sampling,effort,signature,approved,enums};
  window.createPlanningFeature=function(api) {
    const {$,esc,getProject:project,save,render,updateChrome,toast,download,stageNavigation}=api;
    const label={essential:'Essential for this decision',recommended:'Recommended',optional:'Optional'};
    const settingOptions={
      intent:intents,size:[['','Unknown'],['small','Small'],['medium','Medium'],['large','Large / cross-team']],
      criticality:[['','Unknown'],['low','Low'],['medium','Medium'],['high','High / consequential']],
      scope:[['','Unknown'],['product','Whole product'],['journey','Journey'],['feature','Feature']],
      product:[['','Unknown'],['new','New idea / no testable material'],['prototype','Concept / prototype'],['existing','Live product']],
      evidence:[['','Unknown'],['none','Little / none'],['some','Some relevant evidence'],['strong','Substantial evidence to review']],
      access:[['unknown','Unknown'],['direct','Direct'],['indirect','Proxies / indirect only'],['none','No access']],
      constraint:[['','Unknown'],['open','Open'],['partial','Partly constrained'],['locked','Strongly constrained']]
    };
    const settingNames={intent:'Research intent',size:'Project size',criticality:'Decision criticality',scope:'Scope',product:'Available material',evidence:'Existing evidence',access:'Access to users',constraint:'Room to change'};
    const sectionNames={today:'What we know so far',problem:'Problem & value',success:'Success & measurement',evidence:'Evidence & questions',reach:'Users & access',people:'Stakeholders',next:'Next actions'};
    const state=()=>project().researchPlanning??=clean();
    function mutate(fn,refresh=true){const p=project(),before=JSON.parse(JSON.stringify(p)),focus=document.activeElement?.id;fn(state(),p);if(state().touched)p.selectedMethods=state().selected.filter(id=>window.RESEARCH_GUIDES.some(g=>g.id===id&&g.kind==='method'));save();if(api.failed()){Object.assign(p,before);render();toast('This change could not be saved. Your previous work is unchanged.');return false;}if(refresh){render();if(focus)document.getElementById(focus)?.focus({preventScroll:true});}else updateChrome();return true;}
    const btn=(title,action,id='',classes='')=>`<button type="button" class="button ${classes}" data-action="rp-${action}" data-id="${esc(id)}">${title}</button>`;
    const options=(items,value)=>items.map(([id,text])=>`<option value="${id}" ${value===id?'selected':''}>${text}</option>`).join('');
    function settingValue(p,key){return key==='product'?p.methodSelection?.product:p.context[key];}
    function inherited() {
      const p=project(),c=p.context,k=p.kickoff||{},has=p.hasContext||(k.board?.cards||[]).length||p.readiness?.touchedAt;
      return `<details class="rp-context" ${has?'':'open'}><summary>${has?'Context carried from Readiness & Framing':'Start with a general research catalogue'}</summary><div class="rp-context-body"><p>${has?'Your earlier information informs this plan. Confirm any assumptions before relying on them.':'You can select activities now. Add context whenever you want more specific recommendations.'}</p><dl><dt>Decision</dt><dd>${esc(c.decision||k.alignment?.decision||'Not captured yet')}</dd><dt>Problem</dt><dd>${esc([c.problem,...(p.customProblems||[]),...(window.RESEARCH_PROBLEMS||[]).filter(x=>p.problemTypes?.includes(x.id)).map(x=>x.label)].filter(Boolean).join(' · ')||'Not captured yet')}</dd><dt>Users / profiles</dt><dd>${esc([c.users,...p.profiles.map(x=>x.name)].filter(Boolean).join(' · ')||'Not captured yet')}</dd><dt>Access & constraints</dt><dd>${esc([c.access,c.constraint,c.timing,p.readiness?.constraintNote,k.limited?.risks,k.alignment?.limitations].filter(Boolean).join(' · ')||'Not captured yet')}</dd></dl>${Object.entries(sectionNames).map(([id,title])=>{const values=framing(p,id);return values.length?`<h3>${title}</h3><ul>${values.map(v=>`<li>${esc(v)}</li>`).join('')}</ul>`:'';}).join('')}${k.mandate?.draft?`<details><summary>Agreed / draft design mandate</summary><pre>${esc(k.mandate.draft)}</pre></details>`:''}<button type="button" class="button small quiet" data-action="context">Update project context</button></div></details>`;
    }
    function settings(open) {
      const p=project();
      const fields=Object.entries(settingOptions).map(([key,items])=>`<label>${settingNames[key]}<select id="rp-context-${key}" data-rp-context="${key}">${options(items,settingValue(p,key)||items[0][0])}</select></label>`).join('');
      return `<details id="rp-settings" class="rp-settings" ${open?'open':''}><summary>Refine recommendations</summary><div class="rp-settings-body"><p>Choose your research intent to get starting packs. Add the project facts you know to refine them.</p><div class="rp-fields">${fields}</div>${peopleEditor()}</div></details>`;
    }
    function peopleEditor(){const p=project();return `<h3 id="rp-people" tabindex="-1">Users accessible for this study</h3><p class="rp-muted">Counts are per group; groups may overlap. Blank means unknown. Detailed recruitment comes later.</p><div class="rp-profile-list">${p.profiles.map((pr,i)=>`<fieldset class="rp-profile"><legend>${esc(pr.name)}</legend>${[['population','Population'],['reachable','Accessible'],['target','Planned']].map(([key,title])=>`<label>${title}<input type="number" min="0" max="1000000000" step="1" placeholder="Unknown" value="${pr[key]??''}" data-rp-profile="${i}" data-rp-count="${key}"></label>`).join('')}</fieldset>`).join('')||'<p>No structured user groups yet.</p>'}</div><button type="button" class="button small quiet" data-action="context">Add or edit user groups</button><label class="rp-field">Decision / research finish date<input type="date" min="1900-01-01" max="2100-12-31" data-rp-context="finishDate" value="${esc(p.context.finishDate||'')}"></label>`;}
    function packCriteria(model) {
      const p=project(),f=model.facts;
      const criteria=[`Research intent · ${intents.find(([id])=>id===f.intent)[1]} sets the core activities.`];
      if(f.blocked)criteria.push('Limited user access keeps direct-user methods out of packs.');
      else if(f.unknownAccess)criteria.push('Unconfirmed user access makes fieldwork provisional.');
      else criteria.push('Direct user access allows fieldwork in the packs.');
      if(f.hasEvidence)criteria.push('Existing evidence makes a source review essential.');
      if(f.product==='new')criteria.push('No testable material yet, so usability testing stays out of the packs.');
      if(f.product==='existing')criteria.push('A live product adds analytics as a possible source.');
      if(f.large||f.heterogeneous)criteria.push('A large or varied audience prompts broader measurement and segment coverage.');
      if(f.high)criteria.push('High criticality adds a statistical design review and a check of external evidence.');
      if(f.short||f.constrained)criteria.push(f.short?'A deadline within two weeks favours focused work and trims the recommended pack.':'The recorded constraint suggests a focused depth.');
      if(p.context.scope==='journey')criteria.push('Journey scope favours observation of steps and handovers.');
      const problems=(window.RESEARCH_PROBLEMS||[]).filter(problem=>p.problemTypes?.includes(problem.id)&&problem.methods?.some(id=>ids.includes(id)));
      if(problems.length)criteria.push(`Recorded problems favour related methods: ${problems.map(problem=>problem.label).join(', ')}.`);
      return `<details id="rp-pack-criteria" class="rp-pack-criteria"><summary>Why these packs?</summary><ul>${criteria.map(value=>`<li>${esc(value)}</li>`).join('')}</ul></details>`;
    }
    function packs(model,selected) {
      if(!model.facts.intent)return '';
      const descriptions={
        basic:'Focus on the essential activities you can plan for now.',
        recommended:'Add complementary evidence based on your intent, access and project context.',
        best:'Add further ways to cross-check findings or strengthen coverage where feasible.'
      };
      return `<section aria-labelledby="rp-pack-title"><div class="section-heading"><div><h2 id="rp-pack-title">Choose a starting pack</h2><p>Packs add to your selection. You can adjust the activities below.</p></div></div>${packCriteria(model)}<div class="rp-packs">
        ${Object.entries(descriptions).map(([key,description],index)=>{
          const pack=model.packs[key],added=pack.filter(id=>!selected.includes(id)).length,previous=Object.values(model.packs)[index-1];
          const addedScope=previous?pack.filter(id=>!previous.includes(id)):[];
          return `<article class="rp-pack ${key==='recommended'?'rp-featured':''}"><h3>${key[0].toUpperCase()+key.slice(1)}</h3><p>${description}</p>
            ${previous?`<p class="rp-muted">${addedScope.length?`Adds ${addedScope.map(id=>model.items.find(a=>a.id===id).title).join(', ')}.`:'Same scope as the preceding pack for this context.'}</p>`:''}
            <p class="rp-muted">${pack.length} activities · ${added} to add</p><button type="button" class="button ${key==='recommended'?'primary':''}" data-action="rp-pack" data-id="${key}" ${added?'':'disabled'}>${added?`Add ${key} pack`:'All included'}</button>
          </article>`;
        }).join('')}</div></section>`;
    }
    function card(a,selected,contextual) {
      const depth=depthOptions[state().depths[a.id]||a.depth];
      return `<article class="rp-activity ${selected?'is-selected':''}"><div class="rp-card-top"><span class="rp-value ${a.level}">${contextual?label[a.level]:''}</span>
        <label class="rp-select"><input id="rp-add-${a.id}" type="checkbox" data-rp-activity="${a.id}" ${selected?'checked':''}><span>${selected?'Added':'Add'}<span class="sr-only"> ${a.title}</span></span></label></div>
        <h3>${a.title}</h3><p><strong>Why it helps</strong> ${esc(a.reason)}</p><p class="rp-output"><strong>Expected output</strong> ${a.output}</p>${a.condition?`<p class="rp-condition">${esc(a.condition)}</p>`:''}
        <div class="rp-card-bottom"><span class="rp-depth">${contextual||selected?`<strong>${depth.label} depth</strong><small>${depth.description}</small>`:''}</span>${btn('Method overview','method',a.id,'quiet small')}</div></article>`;
    }
    function researchHealth(model,items,missing) {
      if(!items.length)return ['empty','Start a plan','Add context and choose activities to see what the plan covers.'];
      if(!model.facts.intent)return ['review','Add context','Choose a research intent to assess this selection.'];
      const required=missing.filter(gap=>gap.level==='essential').length;
      const prerequisites=items.filter(a=>a.condition).length;
      if(required)return ['review','Essential gaps',`${required} essential ${required===1?'need is':'needs are'} uncovered.`];
      const needsUsers=items.some(a=>a.users);
      if(prerequisites||(needsUsers&&model.facts.blocked))return ['review','Check feasibility','Review access and activity prerequisites below.'];
      if(needsUsers&&(!model.facts.profiles.length||model.facts.profiles.some(pr=>pr.target==null||pr.target===0||(pr.reachable!=null&&pr.target>pr.reachable))))return ['review','Check participant coverage','Confirm planned counts and access for your groups.'];
      if(missing.length)return ['review','Core activities covered','Review the remaining recommended evidence.'];
      return ['covered','Core activities covered','Review recruitment and limitations before sharing.'];
    }
    function coverageReview(model,items,missing) {
      if(!items.length)return '';
      const p=project(),limitations=coverage(p,{includeUserAccess:items.some(a=>a.users)||missing.some(g=>model.items.find(a=>a.id===g.id)?.users)});
      const conditions=items.filter(a=>a.condition).map(a=>`${a.title}. ${a.condition}`);
      const guidance=model.facts.blocked?'Use existing evidence or expert review where possible. Record what you still need to learn from users.'
        :model.facts.intent==='align'?'Invite the roles needed to inform the decision and record any missing perspectives.'
        :'Check that the planned activities reach the right groups and cover the tasks that matter for the decision.';
      return `<section class="rp-review"><h3>Coverage guidance</h3><p>${guidance}</p>
        ${!model.facts.intent?'<p>Choose a research intent to see context-specific evidence gaps.</p>':''}
        ${limitations.length||conditions.length||missing.length?`<details id="rp-gaps"><summary>Evidence gaps &amp; limitations (${limitations.length+conditions.length+missing.length})</summary>
          ${[...limitations,...conditions].map(x=>`<p class="rp-warning">${esc(x)}</p>`).join('')}
          ${missing.map(g=>`<p class="rp-warning ${g.level}"><strong>${g.level==='essential'?'Essential gap':'Recommended coverage'} · ${g.title}</strong><br>${esc(g.message)}</p>`).join('')}</details>`:''}</section>`;
    }
    function cart(model,items,missing) {
      const [status,title,description]=researchHealth(model,items,missing);
      return `<aside class="rp-cart" aria-labelledby="rp-cart-title"><h2 id="rp-cart-title">Your selection <span class="rp-count">${items.length}</span></h2>
        <p class="rp-health ${status}" aria-live="polite"><small>Research health</small><strong>${title}</strong><span>${description}</span></p>
        ${items.length?`<ul class="rp-cart-list">${items.map(a=>`<li><strong>${a.title}</strong><button type="button" class="button quiet small" data-action="rp-remove" data-id="${a.id}" aria-label="Remove ${a.title}">Remove</button></li>`).join('')}</ul>
        <a class="button primary rp-review-link" href="#rp-plan-draft" data-scroll="rp-plan-draft">Review plan draft</a>`:'<p class="rp-muted">Your plan starts here. Choose activities to review coverage and estimate effort.</p>'}
        </aside>`;
    }
    function defaultQuestions(){const p=project();return [p.context.decision,...framing(p,'evidence',0)].filter(Boolean).join('\n');}
    const formatNumber=value=>Number(value.toFixed(2)).toLocaleString('en-GB');
    const targetLine=group=>`Planned: ${group.planned??'not set'} · ${group.guidance}`;
    const activityFormula=row=>`${formatNumber(row.fixed)} h × ${row.factor}${row.users?` + ${row.units??0} × ${formatNumber(row.perUnit)} h`:''}`;
    const meetingFormula=shared=>`${shared.meetings} × ${shared.meetingHours} h × ${shared.meetingPeople}`;
    const readoutFormula=shared=>`${shared.readouts} × (${shared.readoutPrep} h + ${shared.readoutHours} h × ${shared.readoutPeople})`;
    function targetPreview(sample) {
      if(!sample.rows.length&&!sample.notes.length)return '';
      return `<section class="rp-review"><h3>Participant targets</h3>${sample.rows.length?'<p>Review the target for each activity. A profile’s planned count is carried into each applicable activity as a starting point.</p>':''}
        ${sample.rows.map(row=>`<div class="rp-target"><strong>${row.title}</strong><ul>${row.groups.map(group=>`<li><strong>${esc(group.name)}</strong> · ${esc(targetLine(group))}</li>`).join('')}</ul></div>`).join('')}
        ${sample.notes.map(note=>`<p class="rp-muted">${esc(note)}</p>`).join('')}
        ${btn('Update profiles and planned counts','people','','quiet small')}</section>`;
    }
    function effortPreview(estimate) {
      if(!estimate.rows.length)return '';
      return `<section class="rp-review rp-estimate"><div><h3>Research effort</h3><p><strong>${estimate.partial?'At least ':''}${formatNumber(estimate.days)} person-days</strong> · ${formatNumber(estimate.hours)} hours</p>
        <p class="rp-muted">${estimate.partial?'Some participant counts are still missing.':estimate.conditional?'Some activities have prerequisites to resolve.':'Based on the selected activities, planned participants and project standards.'}</p></div>
        <button type="button" class="button" id="rp-effort-link" data-action="rp-effort">View breakdown, inputs &amp; formulas</button></section>`;
    }
    function effortInput(name,spec,value,placeholder) {
      return `<label>${spec.label}<input name="${name}" type="number" min="${spec.min}" max="${spec.max}" step="${spec.step}" value="${value??''}" placeholder="${placeholder}"></label>`;
    }
    function renderEffortForm() {
      const p=project(),s=state(),estimate=effort(p),{shared,rows}=estimate,custom=s.effort||{};
      $('#rp-effort-form').innerHTML=`<p>Starter assumptions are editable. Leave an input blank to use the value shown as a placeholder. One person-day uses ${shared.dayHours} hours in this estimate.</p>
        <details open><summary>Calculation and formulas</summary><ul class="rp-formulas">
          ${rows.map(row=>`<li><strong>${row.title}</strong> · ${activityFormula(row)} = ${formatNumber(row.hours)} h${row.incomplete?' included so far':''}</li>`).join('')}
          <li><strong>Meetings</strong> · count × hours × team members = ${meetingFormula(shared)} = ${formatNumber(estimate.meetings)} h</li>
          <li><strong>Readouts</strong> · count × (team preparation hours + delivery hours × team members) = ${readoutFormula(shared)} = ${formatNumber(estimate.readouts)} h</li>
          <li><strong>Person-days</strong> · (activity hours + meeting hours + readout hours) ÷ hours per person-day = ${formatNumber(estimate.hours)} ÷ ${shared.dayHours} ≈ ${formatNumber(estimate.days)} person-days</li></ul>
          <p>For each activity, fixed preparation and synthesis hours × depth multiplier, plus completed participants or responses × handling hours per unit. Focused × 0.75, Standard × 1, Extended × 1.5.</p>
          ${estimate.partial?'<p>Missing participant volumes contribute zero variable hours to the current subtotal.</p>':''}</details>
        <fieldset><legend>Project standards</legend><div class="rp-fields">${Object.entries(effortStandard).map(([key,spec])=>effortInput(key,spec,custom.shared?.[key],spec.value)).join('')}</div></fieldset>
        ${rows.map(row=>`<fieldset><legend>${row.title}</legend><div class="rp-fields">
          <label>Activity depth<select name="depth-${row.id}">${options([['',`Suggested · ${depthOptions[row.suggestedDepth].label}`],...Object.entries(depthOptions).map(([id,depth])=>[id,depth.label])],s.depths[row.id]||'')}</select></label>
          ${effortInput(`fixed-${row.id}`,effortRowFields.fixed,custom.activities?.[row.id]?.fixed,effortRates[row.id][0])}
          ${row.users?effortInput(`perUnit-${row.id}`,effortRowFields.perUnit,custom.activities?.[row.id]?.perUnit,effortRates[row.id][1])+effortInput(`units-${row.id}`,effortRowFields.units,custom.activities?.[row.id]?.units,row.units??'Add counts or enter a volume') :''}
          </div></fieldset>`).join('')}
        <p class="rp-muted">Volumes edited here apply to the effort calculation. Record the agreed recruitment targets in the plan.</p>
        <div class="dialog-actions"><button type="button" class="button quiet" data-close="rp-effort-dialog">Close</button><button type="submit" class="button primary">Apply assumptions</button></div>`;
    }
    $('#rp-effort-form').addEventListener('submit',event=>{
      event.preventDefault();
      const values=new FormData(event.currentTarget);
      if(!mutate((s,p)=>{
        const shared=Object.fromEntries(Object.keys(effortStandard).map(key=>[key,values.get(key)]));
        const activities={...s.effort?.activities};
        for(const id of selection(p)){
          activities[id]=Object.fromEntries(Object.keys(effortRowFields).map(key=>[key,values.get(`${key}-${id}`)]));
          const depth=values.get(`depth-${id}`);
          if(Object.hasOwn(depthOptions,depth))s.depths[id]=depth;
          else delete s.depths[id];
        }
        s.effort=cleanEffort({shared,activities});
      }))return;
      $('#rp-effort-dialog').close();
      $('#rp-effort-link')?.focus({preventScroll:true});
      toast('Effort assumptions saved.');
    });
    function draftPanel(model,items,missing){const p=project(),s=state(),sample=sampling(p),stale=s.draft&&s.draftSignature!==signature(p),valid=approved(p);return `<section id="rp-plan-draft" class="rp-draft" tabindex="-1"><h2>Your research plan draft</h2>${coverageReview(model,items,missing)}${targetPreview(sample)}${effortPreview(effort(p,model,sample))}${!items.length&&!s.draft?'<p>Choose activities to build a draft.</p>':`<p>Define the questions, generate a starting draft and edit it before sharing. Detailed protocols are prepared in Data collection.</p><label class="rp-field">Research questions / decision to support<textarea rows="3" maxlength="8000" data-rp-field="questions" placeholder="${esc(defaultQuestions()||'What must this research help the team learn or decide?')}">${esc(s.questions)}</textarea></label><p class="rp-muted">${s.questions?'Your wording is retained.':'If left blank, the draft reuses the decision and evidence questions captured in Framing.'}</p><label class="rp-field">Planning notes (optional)<textarea rows="2" maxlength="8000" data-rp-field="notes" placeholder="Recruitment route, proposed measures, ownership, timing or agreed limitations">${esc(s.notes)}</textarea></label><div class="rp-draft-actions">${btn(s.draft?'Generate updated draft':'Generate plan draft','generate','','primary')}${s.previousDraft?btn('Restore previous draft','restore-draft','','quiet'):''}${s.draft?btn('Download plan (.md)','download'):''}</div>${s.draft?`<div id="rp-draft-notice">${stale?'<p class="rp-warning">Your selection or context changed. The editable draft is preserved; update it, then confirm that it reflects the current inputs.</p>'+btn('Draft reflects current inputs','confirm-draft'):''}</div><label class="rp-field">Editable plan<textarea class="rp-draft-text" rows="18" maxlength="60000" data-rp-field="draft">${esc(s.draft)}</textarea></label><section class="rp-approval"><h3>${valid?'Client validation recorded':s.status==='validated'?'Plan changed — approval needs review':s.status==='review'?'Awaiting client approval':'Prepare for client review'}</h3><p>Generating a plan or moving to the next stage does not record approval.</p><div class="rp-fields"><label>Client / decision maker<input maxlength="300" data-rp-field="client" value="${esc(s.client)}"></label><label>Approval date<input type="date" min="1900-01-01" max="2100-12-31" data-rp-field="date" value="${esc(s.date)}"></label></div><label class="rp-field">Approval reference (optional)<input maxlength="2000" data-rp-field="approvalReference" value="${esc(s.approvalReference)}" placeholder="Meeting note or approved record"></label><div class="rp-draft-actions">${btn('Ready for client review','review')}${btn('Record client validation','validate','','primary')}</div><p id="rp-approval-notice" role="status">${valid?'Recorded for the current plan. Later material changes require review.':''}</p></section>`:''}`}</section>`;}
    function page() {
      const p=project(),model=recommendations(p),selected=selection(p);
      const items=selected.map(id=>model.items.find(a=>a.id===id));
      const missing=items.length?gaps(p):[];
      const previous=new Map([...document.querySelectorAll('.rp-page details[id]')].map(el=>[el.id,el.open]));
      $('#main').innerHTML=`<article class="rp-page" style="--color:#3f7b65;--tint:#edf5ee">
        <a class="back-link" href="#overview">All stages</a>
        <header class="phase-header"><span class="phase-disc">03</span><div><p class="eyebrow">STAGE 03 / 07</p><h1>Research Planning</h1><p>Choose the activities and depth needed to answer your questions.</p></div></header>
        ${inherited()}${settings(!model.facts.intent)}${packs(model,selected)}
        <div class="rp-shop"><section aria-labelledby="rp-activities-title"><div class="section-heading"><div><h2 id="rp-activities-title">Build your evidence mix</h2><p>${model.facts.intent?'Choose the activities that can answer your research questions.':'Browse the catalogue or choose a research intent above for recommendations.'}</p></div></div>
        ${[...new Set(catalogue.map(a=>a.group))].map((group,index)=>{
          const activities=model.items.filter(a=>a.group===group);
          return `<details id="rp-group-${index}" class="rp-group" open><summary><h3>${group}</h3><span>${activities.length} activities</span></summary>
            <div class="rp-catalogue">${activities.map(a=>card(a,selected.includes(a.id),!!model.facts.intent)).join('')}</div></details>`;
        }).join('')}</section>${cart(model,items,missing)}</div>${draftPanel(model,items,missing)}${stageNavigation('plan')}</article>`;
      for(const [id,open] of previous){const details=document.getElementById(id);if(details)details.open=open;}
    }
    function markdown(){const p=project(),s=state(),model=recommendations(p),selected=selection(p),sample=sampling(p),estimate=effort(p,model,sample),c=p.context;return `# Research plan — ${c.name}\n\nStatus: ${approved(p)?'Client validated':s.status==='validated'?'Approval needs review':s.status==='review'?'Awaiting client approval':'Draft'}\n\n## Decision and research questions\n\n${s.questions||defaultQuestions()||'[Define the decision and questions.]'}\n\n## Context and scope\n\nIntent: ${c.intent||'Unknown'}; scope: ${c.scope||'Unknown'}; material: ${p.methodSelection?.product||'Unknown'}; size: ${c.size||'Unknown'}; criticality: ${c.criticality||'Unknown'}.\n\nProblem: ${c.problem||'[See framing context below.]'}\n\n## Planned activities\n\n${selected.map(id=>{const a=model.items.find(a=>a.id===id);return `### ${a.title}\n\n- Value: ${label[a.level]}\n- Why: ${a.reason}\n- Depth: ${s.depths[id]||a.depth}\n- Expected output: ${a.output}\n${a.condition?'- Prerequisite: '+a.condition+'\n':''}`;}).join('\n')||'[No activities selected.]'}\n\n## Participants and recruitment\n\n${p.profiles.map(pr=>`- ${pr.name}: population ${pr.population??'unknown'}; accessible ${pr.reachable??'unknown'}; planned ${pr.target??'not set'}. ${pr.description||''}`).join('\n')||'[Identify relevant user groups, access and recruitment route.]'}\n\nCounts are per group. Review overlap before combining counts.\n\n${sample.rows.map(row=>`### ${row.title}\n\n${row.groups.map(group=>'- '+group.name+' · '+targetLine(group)).join('\n')}`).join('\n\n')}\n\n${sample.notes.join('\n\n')}\n\nRecruitment / screening owner and route: [Confirm].\n\n## Measurement and analysis approach\n\n${framing(p,'success').join('\n')||'[Define relevant measures, baseline and analysis approach.]'}\n\n${selected.includes('statistics')?'Review sampling, segments, effect size / precision, power where relevant and analysis assumptions with UXR. Statistical tests and p-values apply only when suitable for the question and data.':'Specify how the selected evidence will be analysed; do not infer population-level or causal claims from an unsuitable design.'}\n\n## Research effort\n\n${estimate.rows.length?`${estimate.partial?'At least ':''}${formatNumber(estimate.days)} person-days · ${formatNumber(estimate.hours)} hours.\n\n${estimate.rows.map(row=>`- ${row.title}: ${activityFormula(row)} = ${formatNumber(row.hours)} h${row.incomplete?' included so far':''}.`).join('\n')}\n- Meetings: ${meetingFormula(estimate.shared)} = ${formatNumber(estimate.meetings)} h.\n- Readouts: ${readoutFormula(estimate.shared)} = ${formatNumber(estimate.readouts)} h.\n- Person-days: (activity hours + meeting hours + readout hours) ÷ ${estimate.shared.dayHours} hours per person-day.\n\nActivity hours = fixed preparation and synthesis × depth multiplier + completed participants or responses × handling hours per unit. ${estimate.partial?'Some participant counts are still missing. ':''}${estimate.conditional?'Confirm prerequisites before committing this effort.':''}`:'[Choose activities to estimate effort.]'}\n\n## Timing, ownership and feasibility\n\nFinish / decision date: ${c.finishDate||'[Confirm]'}\n\n${[c.timing,c.organisation,c.cadence,p.kickoff?.limited?.effort,p.kickoff?.alignment?.deadline].filter(Boolean).join(' · ')}\n\nActivity owners, recruitment lead time, preparation, analysis and restitution time: [Confirm].\n\n## Evidence gaps and limitations\n\n${[...coverage(p),...model.items.filter(a=>selected.includes(a.id)&&a.condition).map(a=>a.title+': '+a.condition),...gaps(p).map(g=>`${label[g.level]} — ${g.title}: ${g.message}`)].map(x=>'- '+x).join('\n')||'Review segment coverage, recruitment bias and the claims this design can support.'}\n\n## Planning notes\n\n${s.notes||'[Add any agreed scope, measures or limitations.]'}\n\n## Client review\n\nClient: ${s.client||'[Not recorded]'}\nApproval date: ${s.date||'[Not recorded]'}\nReference: ${s.approvalReference||'[Not recorded]'}\n\n## Context carried from earlier steps\n\n${Object.entries(sectionNames).map(([id,title])=>{const rows=framing(p,id);return rows.length?`### ${title}\n\n${rows.map(x=>'- '+x).join('\n')}\n`:'';}).join('\n')}\n${Object.values(p.readiness||{}).length?'Readiness constraints: '+[c.access,c.constraint,p.readiness?.constraintNote,p.readiness?.decisionNote].filter(Boolean).join(' · '):''}\n\n${p.kickoff?.mandate?.draft?'### Design mandate\n\n'+p.kickoff.mandate.draft:''}\n\nResearch Planning defines the work; selection does not mean an activity has been completed.\n`;}
    function action(name,id){if(!name.startsWith('rp-'))return false;
      if(name==='rp-pack'){
        const pack=recommendations(project()).packs[id];
        if(!Array.isArray(pack)||!pack.length)return true;
        if(mutate((s,p)=>{s.selected=[...new Set([...selection(p),...pack])];s.touched=true;s.pack=id;}))toast('Pack added. Your existing selections are kept.');
      }
      if(name==='rp-method'&&ids.includes(id)){
        const activity=catalogue.find(a=>a.id===id);
        const headings=['What it is','When and how to use it','What it brings'];
        $('#rp-method-title').textContent=activity.title;
        $('#rp-method-body').innerHTML=methodNotes[id].map((note,index)=>`<h3>${headings[index]}</h3><p>${note}</p>`).join('')
          +`<p><strong>Expected output</strong> · ${activity.output}</p><details><summary>What the depth levels mean</summary><dl>${Object.values(depthOptions).map(depth=>`<dt>${depth.label}</dt><dd>${depth.description}</dd>`).join('')}</dl></details>`;
        $('#rp-method-dialog').showModal();
      }
      if(name==='rp-effort'&&selection(project()).length){
        renderEffortForm();
        $('#rp-effort-dialog').showModal();
      }
      if(name==='rp-people'){
        $('#rp-settings').open=true;
        $('#rp-people').scrollIntoView({behavior:'smooth',block:'start'});
        $('#rp-people').focus({preventScroll:true});
      }
      if(name==='rp-remove')mutate((s,p)=>{s.selected=selection(p).filter(x=>x!==id);s.touched=true;s.pack='';});
      if(name==='rp-generate'){if(!selection(project()).length){toast('Choose at least one activity before generating a plan.');return true;}mutate((s,p)=>{s.previousDraft=s.draft;s.draft=markdown();s.draftSignature=signature(p);s.status='draft';});toast('Draft generated. Any previous draft is available to restore.');}
      if(name==='rp-restore-draft')mutate(s=>{[s.draft,s.previousDraft]=[s.previousDraft,s.draft];s.draftSignature='';s.status='draft';});
      if(name==='rp-download')download('research-plan.md',exportMarkdown(),'text/markdown;charset=utf-8');
      if(name==='rp-confirm-draft')mutate((s,p)=>{s.draftSignature=signature(p);s.status='draft';});
      if(name==='rp-review')mutate(s=>{s.status='review';});
      if(name==='rp-validate'){const s=clean(state()),p=project();if(!s.client.trim()||!s.date||!s.draft.trim()){toast('Record the client, a valid approval date and a plan draft first.');return true;}if(s.draftSignature!==signature(p)){toast('The plan inputs changed. Update the draft and confirm it reflects current inputs before recording validation.');return true;}mutate((s,p)=>{s.status='validated';s.approvalSignature=approvalSignature(p);});}
      return true;
    }
    function onInput(el,committed){
      if(el.matches('[data-rp-activity]')){if(!committed)return true;const id=el.dataset.rpActivity;if(!ids.includes(id))return true;mutate((s,p)=>{const selected=selection(p);s.selected=el.checked?[...new Set([...selected,id])]:selected.filter(x=>x!==id);s.touched=true;s.pack='';p.selectedMethods=s.selected.filter(id=>window.RESEARCH_GUIDES.some(g=>g.id===id&&g.kind==='method'));});return true;}
      if(el.matches('[data-rp-context]')){if(!committed)return true;const key=el.dataset.rpContext,value=el.value;const allowed=settingOptions[key];if(allowed&&!allowed.some(([id])=>id===value))return true;mutate((s,p)=>{if(key==='product')p.methodSelection.product=value;else if(enums[key])p.context[key]=value;else api.syncContext(p,{[key]:value});});return true;}
      if(el.matches('[data-rp-profile]')){if(!committed)return true;const index=Number(el.dataset.rpProfile),key=el.dataset.rpCount;if(!project().profiles[index]||!['population','reachable','target'].includes(key))return true;mutate((s,p)=>{p.profiles[index][key]=count(el.value);});return true;}
      if(el.matches('[data-rp-field]')){if(committed)return true;const key=el.dataset.rpField;if(!['questions','notes','draft','client','date','approvalReference'].includes(key))return true;mutate(s=>{s[key]=el.value;s.status=s.status==='validated'?'review':s.status;},false);const status=$('#rp-approval-notice');if(status)status.textContent='Changes saved. Review the current draft and approval details.';const notice=$('#rp-draft-notice');if(notice&&state().draft&&state().draftSignature!==signature(project()))notice.innerHTML='<p class="rp-warning">Plan inputs changed. Update the draft, then confirm it reflects current inputs.</p>'+btn('Draft reflects current inputs','confirm-draft');const heading=$('.rp-approval h3');if(heading&&!approved(project()))heading.textContent='Review draft and client approval';return true;}
      return false;
    }
    function exportMarkdown(){const p=project(),s=state(),status=approved(p)?'Client validated':s.status==='review'?'Awaiting client approval / review':'Draft / approval needs review';return (s.draft||markdown()).replace(/^Status: .*$/m,'Status: '+status)+`\n\n---\nCurrent review status: ${approved(p)?'Client validated':s.status==='review'?'Awaiting client approval / review':'Draft / approval needs review'}.\n${s.draft&&s.draftSignature!==signature(p)?'WARNING: Plan inputs changed after this draft was generated.\n':''}Current evidence limitations:\n${[...coverage(p),...gaps(p).map(g=>g.title+': '+g.message)].map(x=>'- '+x).join('\n')||'Review coverage and intended claims.'}\n`;}
    return {page,action,onInput,clean,markdown:exportMarkdown,approved:()=>approved(project())};
  };
})();
