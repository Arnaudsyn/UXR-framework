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
  // The brief is shared by the project form and Planning. Keep each choice
  // separate so a combined assignment can draw on more than one approach.
  const workTypes={
    product:'A new product or service',journey:'A new journey in an existing product',
    feature:'A new feature',currentJourney:'An existing journey',currentFeature:'An existing feature',
    currentProduct:'An existing product or service',unknown:'I’m not sure yet'
  };
  const assignments={
    understand:['Understand a problem','explore'],design:['Design something new','explore'],
    improve:['Improve an experience','explore'],redesign:['Redesign an experience','explore'],
    evaluate:['Test a proposed solution or existing experience','evaluate'],
    measure:['Measure how well something works','measure'],align:['Agree on priorities','align'],
    investigate:['Investigate a reported issue','explore'],clarify:['Clarify what the project should address','align']
  };
  const materials={
    idea:'An idea or business request',problem:'A clear problem and objectives',
    solution:'A proposed solution',prototype:'Designs or a prototype',
    live:'A working product',evidence:'Previous research or feedback',data:'Usage data'
  };
  const legacyGoal={explore:'understand',evaluate:'evaluate',measure:'measure',align:'align'};
  const legacyMaterial={new:'idea',prototype:'prototype',existing:'live'};
  const scopeFor={product:'product',currentProduct:'product',journey:'journey',currentJourney:'journey',feature:'feature',currentFeature:'feature'};
  const choices=(values,options)=>[...new Set(Array.isArray(values)?values:[])].filter(x=>typeof x==='string'&&Object.hasOwn(options,x));
  function brief(p){
    const c=p.context||{};
    const tasks=choices(c.assignments,assignments),assets=choices(c.materials,materials);
    if(!tasks.length&&Object.hasOwn(legacyGoal,c.intent))tasks.push(legacyGoal[c.intent]);
    const old=p.methodSelection?.product;
    if(!assets.length&&Object.hasOwn(legacyMaterial,old))assets.push(legacyMaterial[old]);
    if(['some','strong'].includes(c.evidence)&&!assets.some(x=>['data','evidence'].includes(x)))assets.push('evidence');
    const workType=Object.hasOwn(workTypes,c.workType)?c.workType:'';
    const primary=tasks.includes(c.primary)?c.primary:tasks[0]||'';
    const goals=[...new Set([primary,...tasks].filter(Boolean).map(id=>assignments[id][1]))];
    const product=assets.includes('live')?'existing':assets.includes('prototype')?'prototype':
      assets.some(x=>['idea','problem','solution'].includes(x))?'new':'';
    return {workType,tasks,assets,primary,goals,product};
  }
  function briefText(p){
    const b=brief(p);
    return `- Project: ${workTypes[b.workType]||'To confirm'}\n- Main task: ${assignments[b.primary]?.[0]||'To confirm'}\n- Other tasks: ${b.tasks.filter(x=>x!==b.primary).map(x=>assignments[x][0]).join(', ')||'None selected'}\n- Available material: ${b.assets.map(x=>materials[x]).join(', ')||'To confirm'}`;
  }
  function sharedQuestions(p){
    return {decision:p.context?.decision||p.kickoff?.alignment?.decision||'',
      questions:p.context?.questions||p.researchPlanning?.questions||framing(p,'evidence',0).join('\n')};
  }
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
    focused:{label:'Focused',factor:0.75},
    standard:{label:'Standard',factor:1},
    extended:{label:'Extended',factor:1.5}
  };
  const enums = {criticality:['','low','medium','high'],size:['','small','medium','large'],scope:['','product','journey','feature'],evidence:['','none','some','strong']};
  const str = (v,n=4000)=>typeof v==='string'?v.slice(0,n):'';
  // Compact change detection, not a security or evidence-quality certificate.
  const fingerprint=value=>{let a=2166136261,b=5381;for(let i=0;i<value.length;i++){a=Math.imul(a^value.charCodeAt(i),16777619);b=Math.imul(b,33)^value.charCodeAt(i);}return (a>>>0).toString(16)+'-'+(b>>>0).toString(16);};
  const count=v=>v!==null&&v!==''&&v!==undefined&&Number.isSafeInteger(Number(v))&&Number(v)>=0&&Number(v)<=1e9?Number(v):null;
  const dayRate=(label,value=0)=>({label:label+' (person-days)',value,min:0,max:10000,step:'any'});
  const effortStandard = {
    meetings:{label:'Project meetings',value:2,min:0,max:1000,step:1},
    meetingDays:dayRate('Per meeting, per person',1/7.5),
    meetingPeople:{label:'Team members per meeting',value:1,min:0,max:100,step:1},
    readouts:{label:'Results presentations',value:1,min:0,max:1000,step:1},
    readoutDays:dayRate('Per presentation, per person',1/7.5),
    readoutPeople:{label:'Presenters per session',value:1,min:0,max:100,step:1},
    readoutPrep:dayRate('Team preparation per presentation',2/7.5)
  };
  // Preserve the original baseline and custom day lengths from older backups.
  const legacyRates = {'existing-evidence':[4,0],secondary:[6,0],interviews:[6,1.5],observation:[6,2],usability:[10,1.5],surveys:[12,0.08],analytics:[8,0],'expert-review':[8,0],workshops:[8,0],statistics:[6,0]};
  const effortRowFields = {
    fixed:dayRate('Preparation and analysis'),
    perUnit:dayRate('Per participant or response'),
    units:{label:'Participants or responses for this estimate',min:0,max:1000000000,step:1}
  };
  function convertRates(raw){
    if(!raw||raw.unit==='days')return raw;
    const old=raw.shared||{},scale=Number(old.dayHours);
    const divisor=scale>=1&&scale<=24?scale:7.5;
    const convert=(v,fallback)=>v!=null&&v!==''&&Number.isFinite(+v)&&+v>=0?+v/divisor:fallback/divisor;
    const shared={...old,meetingDays:convert(old.meetingHours,1),readoutDays:convert(old.readoutHours,1),readoutPrep:convert(old.readoutPrep,2)};
    const activities=Object.fromEntries(ids.filter(id=>divisor!==7.5||raw.activities?.[id]).map(id=>{
      const row=raw.activities?.[id]||{},[fixed,perUnit]=legacyRates[id];
      return [id,{fixed:convert(row.fixed,fixed),perUnit:convert(row.perUnit,perUnit),units:row.units}];
    }));
    return {unit:'days',shared,activities};
  }
  function roundLine(days){
    // Ignore floating point noise right on a quarter-day boundary.
    const quarters=days*4;
    return days>0?Math.max(1,Math.ceil(quarters-Number.EPSILON*quarters*4))/4:0;
  }
  function effortValues(raw,fields) {
    return Object.fromEntries(Object.entries(fields).flatMap(([key,{min,max,step}])=>{
      const value=raw?.[key];
      if((typeof value!=='number'&&typeof value!=='string')||String(value).trim()==='')return [];
      const number=Number(value);
      return Number.isFinite(number)&&number>=min&&number<=max&&(step!==1||Number.isInteger(number))?[[key,number]]:[];
    }));
  }
  function cleanEffort(raw) {
    raw=convertRates(raw);
    const shared=effortValues(raw?.shared,effortStandard);
    const activities=Object.fromEntries(ids.flatMap(id=>{
      const fields=effortValues(raw?.activities?.[id],effortRowFields);
      return Object.keys(fields).length?[[id,fields]]:[];
    }));
    return Object.keys(shared).length||Object.keys(activities).length?{unit:'days',shared,activities}:undefined;
  }
  function clean(raw) {
    const s=raw&&typeof raw==='object'?raw:{};
    return {selected:[...new Set(Array.isArray(s.selected)?s.selected:[])].filter(id=>ids.includes(id)),pack:['basic','recommended','best'].includes(s.pack)?s.pack:'',touched:s.touched===true,questions:str(s.questions,8000),notes:str(s.notes,8000),draft:str(s.draft,60000),draftSignature:str(s.draftSignature,100000),previousDraft:str(s.previousDraft,60000),status:['draft','review','validated'].includes(s.status)?s.status:'draft',client:str(s.client,300),date:/^\d{4}-\d{2}-\d{2}$/.test(s.date||'')&&!Number.isNaN(Date.parse(s.date))&&new Date(s.date+'T12:00:00Z').toISOString().slice(0,10)===s.date?s.date:'',approvalReference:str(s.approvalReference,2000),approvalSignature:str(s.approvalSignature,160000),depths:Object.fromEntries(ids.filter(id=>Object.hasOwn(depthOptions,s.depths?.[id])).map(id=>[id,s.depths[id]])),effort:cleanEffort(s.effort)};
  }
  function framing(p,section,lane) {return (p.kickoff?.board?.cards||[]).filter(c=>c.section===section&&(lane===undefined||c.lane===lane)&&c.text?.trim()).map(c=>`${c.text}${c.status==='confirm'?' [to confirm]':''}${c.source?' (source: '+c.source+')':''}`);}
  function facts(p) {
    const c=p.context||{},profiles=p.profiles||[],withReach=profiles.filter(x=>x.reachable!==null&&x.reachable!==undefined);
    const b=brief(p),{product}=b;
    const deadline=c.finishDate?Math.ceil((Date.parse(c.finishDate+'T23:59:59')-Date.now())/86400000):null;
    const blocked=['none','indirect'].includes(c.access)||(profiles.length>0&&withReach.length===profiles.length&&withReach.every(x=>x.reachable===0));
    const constrained=['partial','locked'].includes(c.constraint)||p.kickoff?.routeDecision==='limited';
    return {...b,intent:b.goals[0]||'',product,hasData:b.assets.includes('data'),blocked,constrained,short:deadline!==null&&deadline<=14,deadline,high:c.criticality==='high',large:c.size==='large'||profiles.some(x=>x.population>=200),heterogeneous:profiles.length>1,hasEvidence:b.assets.some(x=>x==='evidence'||x==='data')||c.evidence==='some'||c.evidence==='strong'||framing(p,'evidence',3).length>0,profiles,unknownAccess:!c.access||c.access==='unknown'};
  }
  function recommendations(p) {
    const f=facts(p),rank={optional:0,recommended:1,essential:2};
    const items=catalogue.map(a=>({...a,level:'optional',reasons:[],reason:methodNotes[a.id][2],depth:'standard',condition:''}));
    const promote=(id,level,reason)=>{
      const a=items.find(a=>a.id===id);
      if(rank[level]>rank[a.level]){a.level=level;a.reasons=[];}
      if(!a.reasons.includes(reason))a.reasons.push(reason);
      a.reason=a.reasons[0];
    };
    for(const a of items){
      const access=a.users&&(f.blocked||f.unknownAccess)
        ? f.blocked?'Arrange direct access to users before running this activity.':'Check that you can reach users before booking sessions.':'';
      a.prerequisite=a.material&&f.product==='new'?'Prepare something people can try, such as a prototype.':
        a.material&&!f.product?'Check that a prototype or product is ready to test.':
        a.live&&!f.hasData&&f.product!=='existing'?'Check whether you can get usage data.':'';
      a.condition=[access,a.prerequisite].filter(Boolean).join(' ');
    }
    for(const a of items){
      if(a.users||a.id==='workshops'){
        if(f.short||f.constrained)a.depth='focused';
        else if(f.high||f.heterogeneous||f.tasks.length>1)a.depth='extended';
      }else if(f.high&&['statistics','analytics'].includes(a.id))a.depth='extended';
      else if(f.short&&a.id==='secondary')a.depth='focused';
    }
    if(!f.intent)return {items,packs:{basic:[],recommended:[],best:[]},facts:f};
    if(f.hasEvidence)promote('existing-evidence','essential','You have existing material to assess before deciding what new evidence is needed.');
    else promote('existing-evidence','recommended','Check available studies, feedback and support records before collecting more data.');
    if(f.goals.includes('explore')) {
      promote('interviews','essential','Ask people about a recent example to understand what they need and where they struggle.');
      promote('observation','recommended','Observe how the workflow actually happens, including dependencies and workarounds.');
      promote('secondary','recommended','See how others have addressed similar problems.');
    }
    if(f.goals.includes('evaluate')) {
      if(f.product==='new'){promote('interviews','essential','There is no testable material yet; establish the need and question before evaluating task performance.');}
      else {promote('usability','essential','Watch people try the main tasks and see where they get stuck.');promote('interviews','recommended','Understand the context and reasons behind observed difficulties.');}
      promote('expert-review','recommended','Review likely usability risks before involving users.');
    }
    if(f.goals.includes('measure')) {
      promote(f.product==='existing'||f.hasData?'analytics':'surveys','essential',f.product==='existing'||f.hasData?'Use defined product measures to establish a baseline or outcome.':'Plan consistent reported measures with a defined audience and recruitment approach.');
      promote('interviews','recommended','Use focused conversations to understand what the measures mean.');
      promote('statistics','recommended','Review the precision, sampling and analysis needed for the intended measurement claim.');
    }
    if(f.goals.includes('align'))promote('workshops','essential','Bring the team together to agree on priorities and record what remains open.');
    if(f.tasks.some(x=>['improve','investigate','redesign'].includes(x))){
      promote('observation','recommended','Watch the current process to find what slows people down.');
      if(f.product==='existing'||f.hasData)promote('analytics','recommended','Check where people drop out or repeat steps.');
    }
    if(f.tasks.some(x=>['design','redesign','improve'].includes(x))&&f.assets.includes('prototype'))
      promote('usability','recommended','Test the proposed changes before committing to them.');
    if(f.tasks.includes('design')&&f.workType==='product')promote('secondary','recommended','Look at how people solve the same problem today.');
    if(f.hasData)promote('analytics','recommended','Use the data you have to check how often the issue occurs.');
    if(f.large||f.heterogeneous)promote('surveys','recommended','A survey can help compare what different groups say they need.');
    if(f.high){promote('statistics','essential','Ask the UXR Guild whether you need numbers to support this decision and how to collect them.');promote('secondary','recommended','Consequential decisions benefit from checking relevant external evidence and assumptions.');}
    if(f.product==='existing')promote('analytics','recommended','A live experience may provide behavioural evidence and a baseline; verify the data is available.');
    if(f.blocked)promote('expert-review','recommended','Limited direct access makes structured expert review a useful interim source, with user-evidence gaps retained.');
    if((scopeFor[f.workType]||p.context?.scope)==='journey')promote('observation','recommended','Journey scope benefits from observing handovers, interruptions and work across tools.');
    // Reuse problem-to-method signals already captured in project context.
    for(const problem of (window.RESEARCH_PROBLEMS||[]).filter(x=>p.problemTypes?.includes(x.id)))for(const id of problem.methods||[])if(ids.includes(id))promote(id,'recommended',`Relevant to the recorded problem: ${problem.label}.`);
    const feasible=a=>!(a.users&&f.blocked)&&!(a.material&&f.product==='new')&&!(a.live&&!f.hasData&&f.product!=='existing');
    const basic=items.filter(a=>a.level==='essential'&&feasible(a)).map(a=>a.id);
    if(!basic.length)basic.push('existing-evidence');
    if(f.blocked&&!basic.includes('expert-review'))basic.push('expert-review');
    const recommended=[...new Set([...basic,...items.filter(a=>a.level==='recommended'&&feasible(a)&&!(f.short&&['secondary','workshops','observation'].includes(a.id))).map(a=>a.id)])];
    const best=[...new Set([...recommended,...items.filter(a=>feasible(a)&&((['interviews','observation','expert-review'].includes(a.id)&&f.goals.some(goal=>goal!=='align'))||(a.id==='statistics'&&f.large))).map(a=>a.id)])];
    return {items,packs:{basic,recommended,best},facts:f};
  }
  function selection(p) {
    const s=clean(p.researchPlanning);
    return s.touched?s.selected:[...new Set((p.selectedMethods||[]).filter(id=>ids.includes(id)))];
  }
  function gaps(p) {
    const model=recommendations(p),selected=selection(p),chosen=model.items.filter(a=>selected.includes(a.id)),covers=new Set(chosen.filter(a=>!a.condition).flatMap(a=>a.covers));
    const result=[],seen=new Set();
    for(const a of model.items.filter(a=>a.level!=='optional'&&!selected.includes(a.id)).sort((a,b)=>Number(b.level==='essential')-Number(a.level==='essential'))) {
      // Only a substitute covering the primary need closes the gap. Interviews
      // must not hide a missing task-performance test just because both use users.
      if(covers.has(a.covers[0])||seen.has(a.covers[0]))continue;
      seen.add(a.covers[0]);
      result.push({level:a.level,title:a.title,message:`${a.reason}`,id:a.id});
    }
    return result;
  }
  function scopeGuidance(p){
    const paused=['hold','stop'].includes(p.readiness?.decision)||p.kickoff?.routeDecision==='stop';
    if(paused)return null;
    if(p.context.constraint==='partial')return {
      title:'Some decisions are fixed',
      message:'Ask the product owner what the team can still change. Write down one decision the research can help you make. For example, if the platform is fixed, can you remove a step from sign-up?',
      field:'rp-decision',action:'Review the decision'
    };
    if(p.context.constraint==='locked')return {
      title:'The solution is already decided',
      message:'Agree with the team on which problems would need a fix before launch. Turn one risk into a question, such as “Can people correct a mistake without starting over?”',
      field:'rp-questions',action:'Review research questions'
    };
    if(p.kickoff?.routeDecision==='limited')return {
      title:'The team agreed to limit the research',
      message:'List the tasks or groups you will leave out and what you still need to check. For example, if you only test with managers, record that you still need to check the workflow with new staff.',
      field:'rp-notes',action:'Review planning notes'
    };
    return null;
  }
  function coverage(p,{includeUserAccess=true}={}) {
    const f=facts(p),out=[];
    if(includeUserAccess&&f.blocked)out.push('Access is unavailable or proxy-only. Agree on a way to reach users and record what you cannot verify yet.');
    if(includeUserAccess&&f.unknownAccess&&!f.blocked)out.push('User access is not confirmed. Participant targets remain provisional.');
    let needsReview=f.blocked;
    if(includeUserAccess)for(const pr of f.profiles){
      const assessment=groupSummary(p,pr);
      if(assessment.issue&&assessment.risk&&(!f.blocked||pr.reachable===0||pr.population===0))out.push(`${pr.name}: ${assessment.issue}`);
      if(assessment.risk)needsReview=true;
      if(pr.target!=null&&pr.target>0&&pr.target<10&&pr.target!==pr.population)
        out.push(`${pr.name}: ${pr.target} planned in the earlier project. Check which tasks and roles this covers.`);
      if(pr.target!=null&&pr.reachable!=null&&pr.target>pr.reachable)
        out.push(`${pr.name}: the saved target exceeds the number available. Review recruitment or use the suggested estimate.`);
      if(pr.target!=null&&pr.population!=null&&pr.target>pr.population)
        out.push(`${pr.name}: the saved target exceeds the full population.`);
      if(pr.target===0)out.push(`${pr.name}: the previous plan included no participants from this group.`);
    }
    if(f.short)out.push(f.deadline<0?'The recorded finish date has passed. Revise timing or explicitly narrow this plan.':'The decision is within two weeks. Packs favour focused work; confirm recruitment and reserve time for analysis and restitution.');
    const scope=scopeGuidance(p);
    if(scope)out.push(scope.message);
    if(includeUserAccess&&f.high&&needsReview)out.push('Critical decision. Check with the UXR Guild which roles or situations could be missing before relying on the results.');
    const route=p.kickoff?.routeDecision==='stop'?'stop':p.readiness?.decision;
    if(['hold','stop'].includes(route))out.push('This intervention is recorded as paused or stopped. Planning remains available; editing this page does not reopen it.');
    return out;
  }
  // Conservative planning illustration for a single proportion under simple random sampling.
  function precisionTarget(population) {
    const unadjusted=1.96**2*0.25/0.1**2;
    return Math.ceil(population>0?unadjusted/(1+(unadjusted-1)/population):unadjusted);
  }
  const availability=pr=>count(pr.reachable)??(pr.availabilityUnknown?'Unknown':'Not entered');
  const percentExample='This example estimates one percentage with random sampling, 95% confidence and a margin of ±10 percentage points. Check who is missing. Comparing groups requires a separate calculation.';
  function participantEstimate(f,pr,quantitative){
    const population=count(pr.population),reachable=count(pr.reachable);
    const base=quantitative?precisionTarget(population):f.high?12:10;
    const target=population===null?base:Math.min(population,base);
    const saved=count(pr.target);
    const invalid=population!==null&&reachable!==null&&reachable>population;
    const blocked=f.blocked||reachable===0;
    const available=blocked?0:invalid?null:reachable;
    const feasible=available===null?target:Math.min(available,target);
    // Keep an earlier team's explicit plan until they switch to automatic estimates.
    const planned=saved??feasible;
    const guidance=population===0?'Check whether this group is in scope.':
      quantitative?'Illustrative target for one percentage.':
      target===population?'Invite the whole group if possible.':
      f.high?'Start with 12 to cover more situations for this important decision.':
      'Start with 10 to explore the main tasks and roles.';
    const caution=saved!==null&&saved<target?' The saved count is below this target.':
      planned>=3&&planned<=5&&planned<target&&!quantitative?' Treat these sessions as exploratory.':'';
    return {name:pr.name,planned,target,reachable,population,availabilityUnknown:pr.availabilityUnknown,available,saved,invalid,quantitative,guidance:guidance+caution};
  }
  function groupSummary(p,pr){
    const f=facts(p),selected=selection(p),types=new Set();
    for(const a of catalogue.filter(a=>a.users&&selected.includes(a.id)))
      types.add(a.id==='surveys'||(a.id==='usability'&&f.goals.includes('measure')));
    // Before an activity is selected the brief is only a provisional guide.
    if(!types.size&&!selected.length){
      if(f.goals.some(g=>g==='explore'||g==='evaluate'))types.add(false);
      if(f.goals.includes('measure'))types.add(true);
    }
    const estimates=[...types].map(q=>participantEstimate(f,pr,q));
    const {population,reachable,invalid}=participantEstimate(f,pr,false);
    const activityNames=selected.filter(id=>catalogue.some(a=>a.id===id&&a.users));
    const label=estimates.map(g=>{
      const metric=g.quantitative?(activityNames.length===1&&activityNames[0]==='surveys'?'completed survey responses':'completed responses or tasks'):'people per round';
      return g.quantitative?`${g.target} ${metric} to estimate a percentage`:
        `${g.target} ${g.target===1?'person per round':metric} of interviews, observation or testing`;
    }).join(' · ');
    const short=estimates.filter(g=>g.available!==null&&g.available<g.target);
    const limitedEarly=f.high&&!selected.length&&!types.size&&!f.goals.length&&reachable!=null&&reachable<12&&population!==reachable;
    let issue='';
    if(invalid)issue='More people are available than the full population. Check both numbers.';
    else if(population===0)issue='The full population is zero. Check whether this group is in scope.';
    else if(reachable===0)issue='No one is available for research. Find another way to reach this group.';
    else if(f.blocked)issue='Direct access is blocked. Confirm how to involve this group.';
    else if(reachable===null)issue=pr.availabilityUnknown?'Availability is unknown. Confirm access before recruiting.':'Availability has not been entered.';
    else if(limitedEarly)
      issue='Limited access. Check which roles are available before choosing an activity.';
    else if(short.length)issue=`Limited access. ${reachable} available, ${short.map(g=>`${g.target-reachable} short of the ${g.target} suggested for ${g.quantitative?'a percentage estimate':'sessions with users'}`).join(' and ')}.`;
    else if(estimates.length&&population===reachable&&population<=12)issue='The whole group is available. Check which roles and tasks are covered.';
    const risk=invalid||population===0||reachable===0||f.blocked||reachable===null||short.length>0||limitedEarly;
    return {label:label||(selected.length?'No participant sessions selected.':'Choose a task or activity to get a suggestion.'),
      quantitative:types.has(true),risk,issue,critical:f.high&&risk};
  }
  function sampling(p) {
    const f=facts(p),chosen=catalogue.filter(a=>a.users&&selection(p).includes(a.id));
    const rows=chosen.map(a=>{
      const quantitative=a.id==='surveys'||(a.id==='usability'&&f.goals.includes('measure'));
      const groups=f.profiles.map(pr=>participantEstimate(f,pr,quantitative));
      if(!groups.length)groups.push({name:'User group to confirm',planned:null,target:null,guidance:'Add a user group to calculate an estimate.'});
      return {id:a.id,title:a.title,groups,quantitative};
    });
    const notes=[];
    if(rows.length&&rows.some(r=>r.quantitative))notes.push(percentExample);
    if(rows.length&&f.high)notes.push('For an important decision, review the tasks, roles and recruitment approach with the UXR Guild.');
    return {rows,notes};
  }
  function effort(p,model=recommendations(p),sample=sampling(p)) {
    const s=clean(p.researchPlanning);
    const shared={...Object.fromEntries(Object.entries(effortStandard).map(([key,{value}])=>[key,value])),...s.effort?.shared};
    const rows=selection(p).map(id=>{
      const a=model.items.find(item=>item.id===id);
      const depth=s.depths[id]||a.depth;
      const [baseFixed,basePerUnit]=legacyRates[id].map(rate=>rate/7.5);
      const sampleRow=sample.rows.find(row=>row.id===id);
      const groups=sampleRow?.groups||[];
      const counts=groups.map(group=>group.planned);
      const hasCounts=counts.some(value=>value!==null);
      const importedUnits=hasCounts?counts.reduce((sum,value)=>sum+(value??0),0):null;
      const saved=s.effort?.activities[id];
      const fixed=saved?.fixed??baseFixed,perUnit=a.users?(saved?.perUnit??basePerUnit):0;
      const units=a.users?(saved?.units??importedUnits):0;
      const incomplete=a.users&&perUnit>0&&saved?.units===undefined&&counts.some(value=>value===null);
      const factor=depthOptions[depth].factor, days=Math.max(0.25,roundLine(fixed*factor+(units??0)*perUnit));
      return {id,title:a.title,depth,suggestedDepth:a.depth,factor,fixed,perUnit,units,incomplete,days,users:a.users,condition:a.condition};
    });
    const meetings=roundLine(shared.meetings*shared.meetingDays*shared.meetingPeople);
    const readouts=roundLine(shared.readouts*(shared.readoutPrep+shared.readoutDays*shared.readoutPeople));
    const days=rows.reduce((total,row)=>total+row.days,0)+meetings+readouts;
    return {shared,rows,meetings,readouts,days,partial:rows.some(row=>row.incomplete),conditional:rows.some(row=>row.condition)};
  }
  function signature(p) {const c=p.context||{},s=clean(p.researchPlanning);return fingerprint(JSON.stringify({context:c,profiles:p.profiles,problems:p.problemTypes,custom:p.customProblems,board:p.kickoff?.board?.cards,alignment:p.kickoff?.alignment,limited:p.kickoff?.limited,mandate:p.kickoff?.mandate?.draft,readiness:p.readiness,selected:selection(p),depths:s.depths,questions:s.questions,notes:s.notes,effort:s.effort}));}
  const approvalSignature=p=>fingerprint(signature(p)+'\n'+clean(p.researchPlanning).draft);
  function approved(p){const s=clean(p.researchPlanning);return s.status==='validated'&&!!s.client.trim()&&!!s.date&&!!s.draft.trim()&&s.approvalSignature===approvalSignature(p);}
  window.ResearchPlanning={groupSummary,availability,brief,choices,assignments,materials,workTypes,catalogue,clean,facts,recommendations,selection,gaps,coverage,sampling,effort,signature,approved,enums};
  window.createPlanningFeature=function(api) {
    const {$,esc,getProject:project,save,render,updateChrome,toast,download,stageNavigation}=api;
    const label={essential:'Essential need',recommended:'Recommended',optional:'Optional'};
    const settingOptions={
      size:[['','Unknown'],['small','Small'],['medium','Medium'],['large','Large / cross-team']],
      criticality:[['','Unknown'],['low','Low'],['medium','Medium'],['high','High']],
      access:[['unknown','Unknown'],['direct','Direct'],['indirect','Proxies / indirect only'],['none','No access']],
      constraint:[['','Not sure yet'],['open','The team can choose the solution'],['partial','Some decisions are fixed'],['locked','The solution is already decided']]
    };
    const settingNames={size:'Project size',criticality:'How important is the decision?',access:'Access to users',constraint:'What can the team still change?'};
    const sectionNames={today:'What we know so far',problem:'Problem & value',success:'Success & measurement',evidence:'Evidence & questions',reach:'Users & access',people:'Stakeholders',next:'Next actions'};
    const state=()=>project().researchPlanning??=clean();
    function mutate(fn,refresh=true){const p=project(),before=JSON.parse(JSON.stringify(p)),focus=document.activeElement?.id;fn(state(),p);if(state().touched)p.selectedMethods=state().selected.filter(id=>window.RESEARCH_GUIDES.some(g=>g.id===id&&g.kind==='method'));save();if(api.failed()){Object.assign(p,before);render();toast('This change could not be saved. Your previous work is unchanged.');return false;}if(refresh){render();if(focus)document.getElementById(focus)?.focus({preventScroll:true});}else updateChrome();return true;}
    const btn=(title,action,id='',classes='')=>`<button type="button" class="button ${classes}" data-action="rp-${action}" data-id="${esc(id)}">${title}</button>`;
    const options=(items,value)=>items.map(([id,text])=>`<option value="${id}" ${value===id?'selected':''}>${text}</option>`).join('');
    function primaryField(tasks,primary,modal){
      if(tasks.length<2)return '';
      return `<label>Main task<select id="${modal?'brief':'rp'}-primary" ${modal?'name="briefPrimary"':'data-rp-brief="primary"'}>${options(tasks.map(id=>[id,assignments[id][0]]),primary)}</select><small>This guides later stages. All selected tasks shape the plan.</small></label>`;
    }
    function briefForm(p,modal=false){
      const b=brief(p),prefix=modal?'brief':'rp';
      const attr=(key,id='')=>`id="${prefix}-${key}${id?'-'+id:''}" ${modal?`name="brief-${key}"`:`data-rp-brief="${key}"`}`;
      const checkboxes=(key,values,selected)=>`<div class="rp-choices">${Object.entries(values).map(([id,title])=>
        `<label><input type="checkbox" ${attr(key,id)} value="${id}" ${selected.includes(id)?'checked':''}><span>${Array.isArray(title)?title[0]:title}</span></label>`).join('')}</div>`;
      return `<div class="rp-brief">
        <label>What are you working on?<select ${attr('workType')}>${options([['','Choose a project area'],...Object.entries(workTypes)],b.workType)}</select></label>
        <fieldset><legend>What have you been asked to do?</legend><p>Choose all that apply. Pick at least one task to see suggested activities.</p>
        ${checkboxes('tasks',assignments,b.tasks)}
        <div id="${prefix}-primary-field">${primaryField(b.tasks,b.primary,modal)}</div></fieldset>
        <fieldset><legend>What do you already have?</legend><p>Choose all that apply. Leave this blank if you’re unsure.</p>
        ${checkboxes('assets',materials,b.assets)}</fieldset></div>`;
    }
    function updatePrimary(form){
      const data=new FormData(form),tasks=choices(data.getAll('brief-tasks'),assignments);
      $('#brief-primary-field').innerHTML=primaryField(tasks,data.get('briefPrimary'),true);
    }
    function applyBrief(p,b){
      const c=p.context,old=brief(p);
      const next=brief({context:{workType:b.workType,assignments:b.tasks,primary:b.primary,materials:b.assets}});
      const evidence=next.assets.some(x=>['evidence','data'].includes(x));
      api.syncContext(p,{intent:next.goals[0]||'',workType:next.workType,primary:next.primary,assignments:next.tasks,materials:next.assets});
      c.scope=scopeFor[next.workType]||(old.workType===next.workType?c.scope:'');
      c.evidence=evidence?(c.evidence==='strong'?'strong':'some'):(c.evidence==='none'?'none':'');
      p.methodSelection.product=next.product;
    }
    function readBrief(p,fd){
      if(fd.get('brief-workType')===null)return;
      applyBrief(p,{workType:fd.get('brief-workType'),tasks:fd.getAll('brief-tasks'),assets:fd.getAll('brief-assets'),primary:fd.get('briefPrimary')});
    }
    function inherited() {
      const p=project(),c=p.context,k=p.kickoff||{},has=p.hasContext||(k.board?.cards||[]).length||p.readiness?.touchedAt;
      return `<details class="rp-context" ${has?'':'open'}><summary>${has?'Context carried from Readiness & Framing':'Start with a general research catalogue'}</summary><div class="rp-context-body"><p>${has?'Your earlier information informs this plan. Confirm any assumptions before relying on them.':'You can select activities now. Add context whenever you want more specific recommendations.'}</p><dl><dt>Decision</dt><dd id="rp-shared-decision">${esc(sharedQuestions(p).decision||'Not captured yet')}</dd><dt>Research questions</dt><dd id="rp-shared-questions">${esc(sharedQuestions(p).questions||'Not captured yet')}</dd><dt>Problem</dt><dd>${esc([c.problem,...(p.customProblems||[]),...(window.RESEARCH_PROBLEMS||[]).filter(x=>p.problemTypes?.includes(x.id)).map(x=>x.label)].filter(Boolean).join(' · ')||'Not captured yet')}</dd><dt>Users / profiles</dt><dd>${esc([c.users,...p.profiles.map(x=>x.name)].filter(Boolean).join(' · ')||'Not captured yet')}</dd><dt>Access & constraints</dt><dd>${esc([c.access,settingOptions.constraint.find(([key])=>key===c.constraint)?.[1],c.timing,p.readiness?.constraintNote,k.limited?.risks,k.alignment?.limitations].filter(Boolean).join(' · ')||'Not captured yet')}</dd></dl>${Object.entries(sectionNames).map(([id,title])=>{const values=framing(p,id);return values.length?`<h3>${title}</h3><ul>${values.map(v=>`<li>${esc(v)}</li>`).join('')}</ul>`:'';}).join('')}${k.mandate?.draft?`<details><summary>Agreed / draft design mandate</summary><pre>${esc(k.mandate.draft)}</pre></details>`:''}<button type="button" class="button small quiet" data-action="context">Update project context</button></div></details>`;
    }
    function changeField(value,place){
      const id=place+'-constraint';
      return `<div class="rp-change"><label for="${id}">${settingNames.constraint}</label>
        <select id="${id}" ${place==='rp'?'data-rp-context="constraint"':'name="constraint"'} aria-describedby="${id}-examples">${options(settingOptions.constraint,value||'')}</select>
        <ul id="${id}-examples">
          <li><strong>The team can choose the solution.</strong> You can explore the problem and compare different approaches.</li>
          <li><strong>Some decisions are fixed.</strong> For example, the platform is agreed, but you can still redesign the steps.</li>
          <li><strong>The solution is already decided.</strong> You can flag risks or improve details such as labels and error messages.</li>
        </ul></div>`;
    }
    function settings(open) {
      const p=project();
      const fields=Object.entries(settingOptions).filter(([key])=>key!=='constraint').map(([key,items])=>`<label>${settingNames[key]}<select id="rp-context-${key}" data-rp-context="${key}">${options(items,p.context[key]||items[0][0])}</select></label>`).join('');
      return `<details id="rp-settings" class="rp-settings" ${open?'open':''}><summary>Project and tasks</summary><div class="rp-settings-body">${briefForm(p)}<h3>Project constraints</h3><div class="rp-fields">${changeField(p.context.constraint,'rp')}${fields}</div>${peopleEditor()}</div></details>`;
    }
    function countInputs(pr,i,modal){
      const prefix=modal?'profile':'rp-profile',unknown=!!pr.availabilityUnknown;
      const attr=(key,field)=>modal?`name="profile${field}" data-planning-input`:`data-rp-profile="${i}" data-rp-count="${key}"`;
      return `<div class="rp-counts">
        <label>Full population<input id="${prefix}-population-${i}" type="number" ${attr('population','Population')} min="0" max="1000000000" step="1" value="${esc(pr.population??'')}" placeholder="Not entered"><small>Everyone in this group, including people you can’t contact.</small></label>
        <div><label>Available for research<input id="${prefix}-reachable-${i}" type="number" ${attr('reachable','Reachable')} min="0" max="1000000000" step="1" value="${unknown?'':esc(pr.reachable??'')}" placeholder="${unknown?'Unknown':'Not entered'}" ${unknown?'readonly':''}><small>Enter 0 if no one is available.</small></label>
        <label class="rp-unknown"><input type="checkbox" id="${prefix}-unknown-${i}" ${modal?`name="profileUnknown" value="${i}" data-availability-index="${i}"`:attr('availabilityUnknown','Unknown')} ${unknown?'checked':''}>Availability unknown</label></div>
        ${modal?`<input type="hidden" name="profileTarget" value="${esc(pr.target??'')}">`:''}
      </div>`;
    }
    function assessment(p,pr){
      const result=groupSummary(p,pr);
      return `<div class="rp-assessment ${result.risk?'review':''}">
        <strong>Suggested per activity</strong><span>${esc(result.label)}</span>
        ${result.issue?`<span>${esc(result.issue)}</span>`:''}
        ${result.critical?'<strong>Important decision · Check who might be missing with the UXR Guild.</strong>':''}
        ${result.quantitative?`<small>${percentExample}</small>`:''}
        ${pr.target!=null?`<span>Earlier saved plan: ${pr.target}. This still applies until you switch to automatic estimates in Planning.</span>`:''}
      </div>`;
    }
    function peopleEditor(){
      const p=project();
      return `<h3 id="rp-people" tabindex="-1">Who can take part?</h3>
        <p class="rp-muted">Estimates update as you choose tasks and activities. Count each group separately.</p>
        <div class="rp-profile-list">${p.profiles.map((pr,i)=>`<fieldset class="rp-profile"><legend>${esc(pr.name)}</legend>
          ${countInputs(pr,i,false)}${assessment(p,pr)}
          ${pr.target!=null?btn('Use automatic estimates','auto-count',String(i),'small quiet'):''}</fieldset>`).join('')||'<p>Add a user group to see participant suggestions.</p>'}</div>
        <button type="button" class="button small quiet" data-action="context">Add or edit user groups</button>
        <label class="rp-field">Decision / research finish date<input type="date" min="1900-01-01" max="2100-12-31" data-rp-context="finishDate" value="${esc(p.context.finishDate||'')}"></label>`;
    }
    function packCriteria(model) {
      const p=project(),f=model.facts;
      const criteria=[`Selected tasks: ${f.tasks.map(id=>assignments[id][0]).join(', ')}.`];
      if(f.blocked)criteria.push('Limited user access keeps direct-user methods out of packs.');
      else if(f.unknownAccess)criteria.push('Confirm access to users before booking sessions.');
      else criteria.push('Direct user access allows fieldwork in the packs.');
      if(f.hasEvidence)criteria.push('Existing evidence makes a source review essential.');
      if(f.product==='new')criteria.push('No testable material yet, so usability testing stays out of the packs.');
      if(f.product==='existing')criteria.push('A live product adds analytics as a possible source.');
      if(f.large||f.heterogeneous)criteria.push('Several user groups or a large audience may call for a survey.');
      if(f.high)criteria.push('For a high-stakes decision, review the study with the UXR Guild.');
      if(f.short||f.constrained)criteria.push(f.short?'A deadline within two weeks narrows the recommended pack.':'The plan takes your project constraints into account.');
      if(p.context.scope==='journey')criteria.push('Watching a journey helps reveal where work changes hands.');
      const problems=(window.RESEARCH_PROBLEMS||[]).filter(problem=>p.problemTypes?.includes(problem.id)&&problem.methods?.some(id=>ids.includes(id)));
      if(problems.length)criteria.push(`Recorded problems favour related methods: ${problems.map(problem=>problem.label).join(', ')}.`);
      return `<details id="rp-pack-criteria" class="rp-pack-criteria"><summary>Why these packs?</summary><ul>${criteria.map(value=>`<li>${esc(value)}</li>`).join('')}</ul></details>`;
    }
    function packs(model,selected) {
      if(!model.facts.intent)return '';
      const descriptions={
        basic:'Focus on the essential activities you can plan for now.',
        recommended:'Add complementary evidence based on your tasks, access and project context.',
        best:'Add further ways to cross-check findings or strengthen coverage where feasible.'
      };
      const f=model.facts;
      const sprint=(project().context.constraint==='locked'||project().kickoff?.routeDecision==='limited'||f.short)&&
        (f.deadline===null||f.deadline>=0)&&(f.assets.includes('problem')||project().context.problem?.trim())&&
        f.tasks.some(x=>['design','redesign','improve','evaluate'].includes(x))&&
        !f.blocked&&!f.unknownAccess&&project().kickoff?.routeDecision!=='stop'&&project().readiness?.decision!=='hold';
      return `<section aria-labelledby="rp-pack-title"><div class="section-heading"><div><h2 id="rp-pack-title">Choose a starting pack</h2><p>Packs add to your selection. You can adjust the activities below.</p></div></div>${sprint?'<p class="rp-sprint"><strong>Short on time?</strong> Consider a Design Sprint if a decision maker and users are available. Agree on one problem, build a prototype and test it with users.</p>':''}${packCriteria(model)}<div class="rp-packs">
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
      return `<article class="rp-activity ${selected?'is-selected':''}"><div class="rp-card-top"><span class="rp-value ${a.level}">${contextual?label[a.level]:''}</span>
        <label class="rp-select"><input id="rp-add-${a.id}" type="checkbox" data-rp-activity="${a.id}" ${selected?'checked':''}><span>${selected?'Added':'Add'}<span class="sr-only"> ${a.title}</span></span></label></div>
        <h3>${a.title}</h3><p><strong>Why it helps</strong>  ${esc(a.reason)}</p><p class="rp-output"><strong>Expected output</strong> ${a.output}</p>${a.condition?`<p class="rp-condition">${esc(a.condition)}</p>`:''}
        <div class="rp-card-bottom">${btn('Method overview','method',a.id,'quiet small')}</div></article>`;
    }
    function coverageGroups(model,items,missing){
      const users=items.filter(a=>a.users),needsAccess=users.length||missing.some(g=>model.items.find(a=>a.id===g.id)?.users);
      const scope=scopeGuidance(project());
      const issues=coverage(project(),{includeUserAccess:!!needsAccess});
      if(users.length&&!model.facts.profiles.length)issues.push('Add a user group to estimate participant numbers.');
      const conditions=new Map();
      for(const a of items){
        if(a.prerequisite)conditions.set(a.prerequisite,[...(conditions.get(a.prerequisite)||[]),a.title]);
      }
      for(const [text,titles] of conditions)issues.push(titles.join(', ')+': '+text);
      const groups=[
        ['essential','Essential gaps','essential gap',missing.filter(x=>x.level==='essential')],
        ['limits','Limitations','limitation',[...new Set(issues)].map(message=>message===scope?.message?scope:{message})],
        ['suggestions','Recommendations','recommendation',missing.filter(x=>x.level!=='essential')]
      ];
      return groups.filter(([, , ,rows])=>rows.length);
    }
    function reviewText(){
      const p=project(),model=recommendations(p),items=selection(p).map(id=>model.items.find(a=>a.id===id));
      return coverageGroups(model,items,items.length?gaps(p):[]).flatMap(([,heading,,rows])=>rows.map(g=>`- ${heading} · ${g.title?g.title+': ':''}${g.message}`)).join('\n');
    }
    function jump(id,text){
      return `<a href="#${id}" data-scroll="${id}">${text} ↓</a>`;
    }
    function health(model,items,groups){
      if(!items.length)return '';
      const links=groups.map(([key,,label,rows])=>jump('rp-'+key,`${rows.length} ${label}${rows.length===1?'':'s'}`)).join('');
      return `<div class="rp-health" aria-live="polite">${jump('rp-coverage','Coverage guidance')}
        ${!model.facts.intent?'<span>Choose a project task to check for gaps.</span>':''}
        ${links||(model.facts.intent?'<span>No gaps flagged for these tasks.</span>':'')}</div>`;
    }
    function coverageReview(model,items,groups){
      const guidance=!items.length?'Choose activities to check what the plan covers and what you need before you start.'
        :model.facts.blocked?'Use existing evidence where possible. Record what you still need to learn from users.'
        :model.facts.goals.length===1&&model.facts.intent==='align'?'Invite the people who can make the decision and record any missing perspectives.'
        :'Check whether the plan covers the people and tasks that matter for your decision.';
      return `<section class="rp-review" id="rp-coverage" tabindex="-1"><h3>Coverage guidance</h3><p>${guidance}</p>
        ${items.length&&!model.facts.intent?'<p>Choose a project task to see what the plan may be missing.</p>':''}
        ${groups.length?`<p>Review these points before you start. You can keep your current selection.</p>
         ${groups.map(([key,title,,rows])=>`<section class="rp-issues" id="rp-${key}" tabindex="-1">
           <h4>${title} (${rows.length})</h4>
           ${rows.map(g=>`<div class="rp-warning ${key}">${g.title?`<strong>${esc(g.title)}</strong>`:''}<p>${esc(g.message)}</p>
           ${g.field?jump(g.field,g.action):g.id?btn('Add '+esc(g.title),'include',g.id,'quiet small'):''}</div>`).join('')}
           ${key==='limits'&&rows.some(row=>!row.field)?'<button type="button" class="button small quiet" data-action="context">Review project context</button>':''}</section>`).join('')}`:items.length&&model.facts.intent?'<p>No gaps flagged for these tasks.</p>':''}</section>`;
    }
    function cart(model,items,groups) {
      return `<aside class="rp-cart" aria-labelledby="rp-cart-title"><h2 id="rp-cart-title">Your selection <span class="rp-count">${items.length}</span></h2>
        ${health(model,items,groups)}
        ${items.length?`<ul class="rp-cart-list">${items.map(a=>`<li><strong>${a.title}</strong><button type="button" class="button quiet small" data-action="rp-remove" data-id="${a.id}" aria-label="Remove ${a.title}">Remove</button></li>`).join('')}</ul>
        <a class="button primary rp-review-link" href="#rp-plan-draft" data-scroll="rp-plan-draft">Review plan draft</a>`:'<p class="rp-muted">Your plan starts here. Choose activities to review coverage and estimate effort.</p>'}
        </aside>`;
    }
    function questionPanel(p){
      const shared=sharedQuestions(p);
      return `<section class="rp-review"><h3>Research questions</h3>
        <p>Define the questions, generate a starting draft and edit it before sharing. Detailed protocols are prepared in Data collection.</p>
        <label class="rp-field">What decision does the team need to make?<textarea rows="2" maxlength="2000" id="rp-decision" data-rp-field="decision" placeholder="No decision recorded yet. Add one here.">${esc(shared.decision)}</textarea></label>
        <label class="rp-field">What do we need to learn?<textarea rows="3" maxlength="8000" id="rp-questions" data-rp-field="questions" placeholder="No questions recorded yet. Add them here.">${esc(shared.questions)}</textarea></label>
        <p class="rp-muted">Changes are saved in project context. Questions from Framing stay on the board.</p></section>`;
    }
    const formatNumber=value=>Number(value.toFixed(2)).toLocaleString('en-GB');
    const targetLine=g=>g.target===null?g.guidance:
      `Suggested: ${g.target} · Available: ${availability(g)} · ${g.saved!==null?'Saved plan':'Estimate'}: ${g.planned}. ${g.guidance}`;
    const rate=value=>Number(value.toPrecision(4));
    const dayLabel=value=>`${formatNumber(value)} person-day${value===1?'':'s'}`;
    const effortRule='Calculate preparation and analysis × depth, then add participants or responses × time per person or response. Round each activity up to the next 0.25 person-day, with a minimum of 0.25. Round meetings and presentations separately before adding them. Rates are shown rounded, calculations use full precision.';
    function effortLines({rows,shared,meetings,readouts}){
      return [
        ...rows.map(row=>[row.title,`${rate(row.fixed)} × ${row.factor}${row.users?` + ${row.units??'?'} × ${rate(row.perUnit)}`:''} → ${dayLabel(row.days)}${row.incomplete?' so far':''}`]),
        ['Meetings',`${shared.meetings} × ${rate(shared.meetingDays)} × ${shared.meetingPeople} → ${dayLabel(meetings)}`],
        ['Presenting results',`${shared.readouts} × (${rate(shared.readoutPrep)} + ${rate(shared.readoutDays)} × ${shared.readoutPeople}) → ${dayLabel(readouts)}`]
      ];
    }
    function targetPreview(sample) {
      if(!sample.rows.length&&!sample.notes.length)return '';
      return `<section class="rp-review"><h3>Participant estimates</h3>${sample.rows.length?'<p>Compass estimates completed sessions or responses per group. It uses the smaller of the suggestion and the number available. If availability is missing, it uses the suggestion provisionally. Earlier saved counts take priority.</p>':''}
        ${sample.rows.map(row=>`<div class="rp-target"><strong>${row.title}</strong><ul>${row.groups.map(group=>`<li><strong>${esc(group.name)}</strong> · ${esc(targetLine(group))}</li>`).join('')}</ul></div>`).join('')}
        ${sample.notes.map(note=>`<p class="rp-muted">${esc(note)}</p>`).join('')}
        <details><summary>How does Compass estimate these numbers?</summary>
          <p>For interviews, observation and exploratory tests, the prototype’s starting point is 10 people per group or 12 for a high-stakes decision. For smaller groups, invite everyone. These are planning assumptions.</p>
          ${sample.rows.some(row=>row.quantitative)?'<p>For a percentage, start with n₀ = 1.96² × 0.5 × 0.5 ÷ 0.10². With a full population N, use n₀ ÷ (1 + (n₀ − 1) ÷ N). Round up once. Without N, the example gives 97. Use this only to plan a single percentage.</p>':''}
          <p>Availability limits the effort estimate. It does not lower the suggested target. Check for overlapping groups before recruiting.</p>
        </details>
        ${btn('Review group sizes and availability','people','','quiet small')}</section>`;
    }
    function effortPreview(estimate) {
      if(!estimate.rows.length)return '';
      return `<section class="rp-review rp-estimate"><div><h3>Research effort</h3><p><strong>${estimate.partial?'At least ':''}${dayLabel(estimate.days)}</strong></p>
        <p class="rp-muted">${estimate.partial?'Some participant counts are still missing.':estimate.conditional?'Some activities have prerequisites to resolve.':'Based on the selected activities and estimated participant numbers.'}</p></div>
        <button type="button" class="button" id="rp-effort-link" data-action="rp-effort">View breakdown and formulas</button></section>`;
    }
    function effortInput(name,spec,value,placeholder) {
      return `<label>${spec.label}<input name="${name}" type="number" min="${spec.min}" max="${spec.max}" step="${spec.step}" value="${value==null?'':spec.step===1?value:rate(value)}" placeholder="${typeof placeholder==='number'&&spec.step!==1?rate(placeholder):placeholder}"></label>`;
    }
    function renderEffortForm() {
      const p=project(),s=state(),estimate=effort(p),{shared,rows}=estimate,custom=s.effort||{};
      $('#rp-effort-form').innerHTML=`<p>All effort is in person-days. Leave a field blank to use its suggested value. Apply changes to update the estimate.</p>
        <details open><summary>Calculation and formulas</summary><ul class="rp-formulas">
          ${effortLines(estimate).map(([label,formula])=>`<li><strong>${label}</strong> · ${formula}</li>`).join('')}
          <li><strong>Total</strong> · ${[...rows.map(r=>r.days),estimate.meetings,estimate.readouts].map(formatNumber).join(' + ')} = ${estimate.partial?'at least ':''}${dayLabel(estimate.days)}</li></ul>
          <p>${effortRule}</p>
          <p>Depth changes preparation and analysis only. Focused × 0.75, Standard × 1, Extended × 1.5. Suggestions reflect your tasks, user groups, deadline and constraints.</p>
          ${estimate.partial?'<p>Missing participant counts are excluded from this subtotal.</p>':''}</details>
        <fieldset><legend>Project standards</legend><div class="rp-fields">${Object.entries(effortStandard).map(([key,spec])=>effortInput(key,spec,custom.shared?.[key],spec.value)).join('')}</div></fieldset>
        ${rows.map(row=>`<fieldset><legend>${row.title}</legend><div class="rp-fields">
          <label>Activity depth<select name="depth-${row.id}">${options([['',`Suggested · ${depthOptions[row.suggestedDepth].label}`],...Object.entries(depthOptions).map(([id,depth])=>[id,depth.label])],s.depths[row.id]||'')}</select></label>
          ${effortInput(`fixed-${row.id}`,effortRowFields.fixed,custom.activities?.[row.id]?.fixed,legacyRates[row.id][0]/7.5)}
          ${row.users?effortInput(`perUnit-${row.id}`,effortRowFields.perUnit,custom.activities?.[row.id]?.perUnit,legacyRates[row.id][1]/7.5)+effortInput(`units-${row.id}`,effortRowFields.units,custom.activities?.[row.id]?.units,row.units??'Add counts or enter a volume') :''}
          </div></fieldset>`).join('')}
        <p class="rp-muted">An edited count changes effort only. Leave it blank to follow the estimate for each group.</p>
        <div class="dialog-actions"><button type="button" class="button quiet" data-close="rp-effort-dialog">Close</button><button type="submit" class="button primary">Apply assumptions</button></div>`;
    }
    $('#rp-effort-form').addEventListener('submit',event=>{
      event.preventDefault();
      const values=new FormData(event.currentTarget);
      if(!mutate((s,p)=>{
        const readValue=(key,old)=>{
          const value=values.get(key);
          return old!=null&&!Number.isInteger(old)&&String(rate(old))===value?old:value;
        };
        const shared=Object.fromEntries(Object.keys(effortStandard).map(key=>[key,readValue(key,s.effort?.shared?.[key])]));
        const activities={...s.effort?.activities};
        for(const id of selection(p)){
          activities[id]=Object.fromEntries(Object.keys(effortRowFields).map(key=>[key,readValue(`${key}-${id}`,activities[id]?.[key])]));
          const depth=values.get(`depth-${id}`);
          if(Object.hasOwn(depthOptions,depth))s.depths[id]=depth;
          else delete s.depths[id];
        }
        s.effort=cleanEffort({unit:'days',shared,activities});
      }))return;
      $('#rp-effort-dialog').close();
      $('#rp-effort-link')?.focus({preventScroll:true});
      toast('Effort assumptions saved.');
    });
    function draftPanel(model,items,missing){const p=project(),s=state(),sample=sampling(p),stale=s.draft&&s.draftSignature!==signature(p),valid=approved(p);return `<section id="rp-plan-draft" class="rp-draft" tabindex="-1"><h2>Your research plan draft</h2>${coverageReview(model,items,missing)}${questionPanel(p)}${targetPreview(sample)}${effortPreview(effort(p,model,sample))}${items.length||s.draft||s.notes||scopeGuidance(p)?.field==='rp-notes'?`<label class="rp-field">Planning notes (optional)<textarea rows="2" maxlength="8000" id="rp-notes" data-rp-field="notes" placeholder="Recruitment route, proposed measures, ownership, timing or agreed limitations">${esc(s.notes)}</textarea></label>`:''}${!items.length&&!s.draft?'<p>Choose activities to build a draft.</p>':`<h3>Research plan</h3><div class="rp-draft-actions">${btn(s.draft?'Generate updated draft':'Generate plan draft','generate','','primary')}${s.previousDraft?btn('Restore previous draft','restore-draft','','quiet'):''}${s.draft?btn('Download plan (.md)','download'):''}</div>${s.draft?`<div id="rp-draft-notice">${stale?'<p class="rp-warning">Your selection or context changed. The editable draft is preserved; update it, then confirm that it reflects the current inputs.</p>'+btn('Draft reflects current inputs','confirm-draft'):''}</div><label class="rp-field">Editable plan<textarea class="rp-draft-text" rows="18" maxlength="60000" data-rp-field="draft">${esc(s.draft)}</textarea></label><section class="rp-approval"><h3>${valid?'Client validation recorded':s.status==='validated'?'Plan changed — approval needs review':s.status==='review'?'Awaiting client approval':'Prepare for client review'}</h3><p>Generating a plan or moving to the next stage does not record approval.</p><div class="rp-fields"><label>Client / decision maker<input maxlength="300" data-rp-field="client" value="${esc(s.client)}"></label><label>Approval date<input type="date" min="1900-01-01" max="2100-12-31" data-rp-field="date" value="${esc(s.date)}"></label></div><label class="rp-field">Approval reference (optional)<input maxlength="2000" data-rp-field="approvalReference" value="${esc(s.approvalReference)}" placeholder="Meeting note or approved record"></label><div class="rp-draft-actions">${btn('Ready for client review','review')}${btn('Record client validation','validate','','primary')}</div><p id="rp-approval-notice" role="status">${valid?'Recorded for the current plan. Later material changes require review.':''}</p></section>`:''}`}</section>`;}
    function page() {
      const p=project(),model=recommendations(p),selected=selection(p);
      const items=selected.map(id=>model.items.find(a=>a.id===id));
      const missing=coverageGroups(model,items,items.length?gaps(p):[]);
      const previous=new Map([...document.querySelectorAll('.rp-page details[id]')].map(el=>[el.id,el.open]));
      $('#main').innerHTML=`<article class="rp-page" style="--color:#3f7b65;--tint:#edf5ee">
        <a class="back-link" href="#overview">All stages</a>
        <header class="phase-header"><span class="phase-disc">03</span><div><p class="eyebrow">STAGE 03 / 07</p><h1>Research Planning</h1><p>Choose activities that help your team make a decision.</p></div></header>
        ${inherited()}${settings(!model.facts.intent)}${packs(model,selected)}
        <div class="rp-shop"><section aria-labelledby="rp-activities-title"><div class="section-heading"><div><h2 id="rp-activities-title">Choose your activities</h2><p>${model.facts.intent?'Choose the activities that can answer your research questions.':'Browse the catalogue or choose a task to get suggestions.'}</p></div></div>
        ${[...new Set(catalogue.map(a=>a.group))].map((group,index)=>{
          const activities=model.items.filter(a=>a.group===group);
          return `<details id="rp-group-${index}" class="rp-group" open><summary><h3>${group}</h3><span>${activities.length} activities</span></summary>
            <div class="rp-catalogue">${activities.map(a=>card(a,selected.includes(a.id),!!model.facts.intent)).join('')}</div></details>`;
        }).join('')}</section>${cart(model,items,missing)}</div>${draftPanel(model,items,missing)}${stageNavigation('plan')}</article>`;
      for(const [id,open] of previous){const details=document.getElementById(id);if(details)details.open=open;}
    }
    function markdown(){const p=project(),s=state(),model=recommendations(p),selected=selection(p),sample=sampling(p),estimate=effort(p,model,sample),c=p.context;return `# Research plan — ${c.name}\n\nStatus: ${approved(p)?'Client validated':s.status==='validated'?'Approval needs review':s.status==='review'?'Awaiting client approval':'Draft'}\n\n## Coverage guidance\n\n${reviewText()||'Check that the planned activities reach the right people and cover the tasks that matter for this decision.'}\n\n## Decision\n\n${sharedQuestions(p).decision||'[Confirm the decision.]'}\n\n## Research questions\n\n${sharedQuestions(p).questions||'[Add the questions to answer.]'}\n\n## Context and scope\n\n${briefText(p)}\n- Project size: ${c.size||'Unknown'}\n- Decision priority: ${c.criticality||'Unknown'}\n\nProblem: ${c.problem||'[See framing context below.]'}\n\n## Planned activities\n\n${selected.map(id=>{const a=model.items.find(a=>a.id===id);return `### ${a.title}\n\n- Value: ${label[a.level]}\n- Why: ${a.reason}\n- Expected output: ${a.output}\n${a.condition?'- Prerequisite: '+a.condition+'\n':''}`;}).join('\n')||'[No activities selected.]'}\n\n## Participants and recruitment\n\n${p.profiles.map(pr=>`- ${pr.name}: full population ${pr.population??'not entered'}, available for research ${availability(pr)}. ${groupSummary(p,pr).label}. ${pr.description||''}`).join('\n')||'[Identify relevant user groups, access and recruitment route.]'}\n\nCounts are per group. Review overlap before combining counts.\n\n${sample.rows.map(row=>`### ${row.title}\n\n${row.groups.map(group=>'- '+group.name+' · '+targetLine(group)).join('\n')}`).join('\n\n')}\n\n${sample.notes.join('\n\n')}\n\nRecruitment / screening owner and route: [Confirm].\n\n## Measurement and analysis approach\n\n${framing(p,'success').join('\n')||'[Define relevant measures, baseline and analysis approach.]'}\n\n${selected.includes('statistics')?'Review sampling, segments, effect size / precision, power where relevant and analysis assumptions with UXR. Statistical tests and p-values apply only when suitable for the question and data.':'Specify how the selected evidence will be analysed; do not infer population-level or causal claims from an unsuitable design.'}\n\n## Research effort\n\n${estimate.rows.length?`${estimate.partial?'At least ':''}${dayLabel(estimate.days)}.\n\n${effortLines(estimate).map(([title,line])=>'- '+title+': '+line).join('\n')}\n\n${effortRule} ${estimate.partial?'Some participant counts are still missing. ':''}${estimate.conditional?'Confirm prerequisites before committing this effort.':''}`:'[Choose activities to estimate effort.]'}\n\n## Timing, ownership and feasibility\n\nFinish / decision date: ${c.finishDate||'[Confirm]'}\n\n${[c.timing,c.organisation,c.cadence,p.kickoff?.limited?.effort,p.kickoff?.alignment?.deadline].filter(Boolean).join(' · ')}\n\nActivity owners, recruitment lead time, preparation, analysis and restitution time: [Confirm].\n\n## Planning notes\n\n${s.notes||'[Add any agreed scope, measures or limitations.]'}\n\n## Client review\n\nClient: ${s.client||'[Not recorded]'}\nApproval date: ${s.date||'[Not recorded]'}\nReference: ${s.approvalReference||'[Not recorded]'}\n\n## Context carried from earlier steps\n\n${Object.entries(sectionNames).map(([id,title])=>{const rows=framing(p,id);return rows.length?`### ${title}\n\n${rows.map(x=>'- '+x).join('\n')}\n`:'';}).join('\n')}\n${Object.values(p.readiness||{}).length?'Readiness constraints: '+[c.access,c.constraint,p.readiness?.constraintNote,p.readiness?.decisionNote].filter(Boolean).join(' · '):''}\n\n${p.kickoff?.mandate?.draft?'### Design mandate\n\n'+p.kickoff.mandate.draft:''}\n\nResearch Planning defines the work; selection does not mean an activity has been completed.\n`;}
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
          +`<p><strong>Expected output</strong> · ${activity.output}</p>`;
        $('#rp-method-dialog').showModal();
      }
      if(name==='rp-effort'&&selection(project()).length){
        renderEffortForm();
        $('#rp-effort-dialog').showModal();
      }
      if(name==='rp-auto-count'&&project().profiles[Number(id)])mutate((s,p)=>{p.profiles[Number(id)].target=null;});
      if(name==='rp-people'){
        $('#rp-settings').open=true;
        $('#rp-people').scrollIntoView({behavior:'smooth',block:'start'});
        $('#rp-people').focus({preventScroll:true});
      }
      if(name==='rp-include'&&ids.includes(id)){
        if(mutate((s,p)=>{s.selected=[...new Set([...selection(p),id])];s.touched=true;s.pack='';})){
          $('#rp-coverage')?.focus({preventScroll:true});
          toast('Activity added. Review the updated coverage.');
        }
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
      if(el.dataset.rpBrief){
        if(!committed)return true;
        const key=el.dataset.rpBrief;
        mutate((s,p)=>{
          const b=brief(p);
          if(['tasks','assets'].includes(key))b[key]=el.checked?[...b[key],el.value]:b[key].filter(x=>x!==el.value);
          else if(['workType','primary'].includes(key))b[key]=el.value;
          applyBrief(p,b);
        });
        return true;
      }
      if(el.matches('[data-rp-activity]')){if(!committed)return true;const id=el.dataset.rpActivity;if(!ids.includes(id))return true;mutate((s,p)=>{const selected=selection(p);s.selected=el.checked?[...new Set([...selected,id])]:selected.filter(x=>x!==id);s.touched=true;s.pack='';p.selectedMethods=s.selected.filter(id=>window.RESEARCH_GUIDES.some(g=>g.id===id&&g.kind==='method'));});return true;}
      if(el.matches('[data-rp-context]')){
        if(!committed)return true;
        const key=el.dataset.rpContext,value=el.value;
        if(key!=='finishDate'&&!settingOptions[key]?.some(([id])=>id===value))return true;
        mutate((s,p)=>{if(enums[key])p.context[key]=value;else api.syncContext(p,{[key]:value});});
        return true;
      }
      if(el.matches('[data-rp-profile]')){
        if(!committed)return true;
        const index=Number(el.dataset.rpProfile),key=el.dataset.rpCount;
        if(!project().profiles[index]||!['population','reachable','availabilityUnknown'].includes(key))return true;
        mutate((s,p)=>{
          const pr=p.profiles[index];
          if(key==='availabilityUnknown'){
            if(el.checked){pr.availabilityUnknown=true;pr.reachable=null;}
            else delete pr.availabilityUnknown;
          }else pr[key]=count(el.value);
        });
        return true;
      }
      if(el.matches('[data-rp-field]')){if(committed)return true;const key=el.dataset.rpField;if(!['decision','questions','notes','draft','client','date','approvalReference'].includes(key))return true;mutate((s,p)=>{
        if(key==='decision'||key==='questions'){
          api.syncContext(p,{[key]:el.value});
          if(key==='questions')s.questions='';
        }else s[key]=el.value;
        s.status=s.status==='validated'?'review':s.status;},false);if(key==='decision'||key==='questions'){
          const summary=$('#rp-shared-'+key);
          if(summary)summary.textContent=sharedQuestions(project())[key]||'Not captured yet';
        }
        const status=$('#rp-approval-notice');if(status)status.textContent='Changes saved. Review the current draft and approval details.';const notice=$('#rp-draft-notice');if(notice&&state().draft&&state().draftSignature!==signature(project()))notice.innerHTML='<p class="rp-warning">Plan inputs changed. Update the draft, then confirm it reflects current inputs.</p>'+btn('Draft reflects current inputs','confirm-draft');const heading=$('.rp-approval h3');if(heading&&!approved(project()))heading.textContent='Review draft and client approval';return true;}
      return false;
    }
    function exportMarkdown(){
      const p=project(),s=state(),status=approved(p)?'Client validated':s.status==='review'?'Awaiting client approval / review':'Draft / approval needs review';
      const draft=(s.draft||markdown()).replace(/^Status: .*$/m,'Status: '+status);
      const stale=s.draft&&s.draftSignature!==signature(p);
      const current=reviewText()||'Check that the planned activities reach the right people and cover the tasks that matter for this decision.';
      const footer=`\n\n---\nCurrent review status: ${status}.\n`;
      // Preserve the saved body verbatim. Attach current guidance only if the
      // draft predates this layout, has different guidance or needs review.
      if(!stale&&draft.includes(`## Coverage guidance\n\n${current}`))return draft+footer;
      return draft+footer+(stale?'WARNING: Plan inputs changed after this draft was generated.\n':'')+
        `Current evidence limitations:\n${current}\n`;
    }
    return {page,action,onInput,clean,changeField,countInputs,assessment,briefForm,readBrief,updatePrimary,sharedQuestions,briefText,markdown:exportMarkdown,approved:()=>approved(project())};
  };
})();
