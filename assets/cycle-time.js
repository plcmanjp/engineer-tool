(() => {
  'use strict';
  const get = (id) => document.getElementById(id);
  const list = get('phases'), measured = get('measured'), groups = [];
  const sample = [
    {name:'이송', actual:'1.25', moves:[['전진','1.2']]},
    {name:'클램프', actual:'0.95', moves:[['클램프 A','0.5'],['클램프 B','0.8']]},
    {name:'검사', actual:'1', moves:[['센서 확인','0.9']]},
    {name:'복귀', actual:'1.1', moves:[['후진','1.1']]}
  ];
  let dirty = false, delayTarget = null;
  const el = (tag,text) => {const n=document.createElement(tag);if(text)n.textContent=text;return n;};

  // Keep all arithmetic in integer milliseconds.
  function reading(raw) {
    const text=raw.trim();
    if (!text) return {value:null, bad:false};
    if (!/^(?:\d{1,5}(?:\.\d{1,3})?|\.\d{1,3})$/.test(text)) return {value:null,bad:true};
    const [whole, frac='']=text.split('.');
    const value=Number(whole)*1000+Number(frac.padEnd(3,'0'));
    return value<=86400000?{value,bad:false}:{value:null,bad:true};
  }
  const totalOf = (values) => values.includes(null) ? null : values.reduce((a,b)=>a+b,0);
  const gapOf = (actual,plan) => actual===null||plan===null?null:actual-plan;
  function showTime(node,value,sign=false) {
    node.replaceChildren();
    node.classList.toggle('up',sign&&value>0);
    node.classList.toggle('down',sign&&value!==null&&value<0);
    if(value===null){node.textContent='—';return;}
    node.append((sign&&value>0?'+':'')+String(value/1000),' ',Object.assign(el('span','초'),{className:'unit'}));
  }
  function updateInput(field) {
    const result=reading(field.value);
    field.setAttribute('aria-invalid',String(result.bad));
    return result;
  }
  function calculate() {
    let invalid = false;
    const stages = groups.map((g,i)=>{
      const moves=g.rows.map(r=>updateInput(r.duration));
      const measuredStage=updateInput(g.actual);
      invalid ||= measuredStage.bad || moves.some(r=>r.bad);
      const planned=moves.some(r=>r.value===null)?null:Math.max(...moves.map(r=>r.value));
      const actual=measuredStage.value;
      const difference=gapOf(actual,planned);
      showTime(g.plannedValue,planned);
      showTime(g.actualValue,actual);
      showTime(g.gapValue,difference,true);
      return {g,planned,actual,difference,name:g.name.value.trim()||'단계 '+(i+1)};
    });
    const estimate=totalOf(stages.map(s=>s.planned));
    const stageTotal=totalOf(stages.map(s=>s.actual));
    const manual=updateInput(measured);
    const count=stages.filter(s=>s.actual!==null).length;
    // An invalid override never silently falls back to a different measurement.
    const useManual=measured.value.trim()!=='';
    const observed=useManual?manual.value:stageTotal;
    showTime(get('estimate'),estimate);
    showTime(get('observed'),observed);
    showTime(get('difference'),gapOf(observed,estimate),true);
    let note='';
    if(manual.value!==null){
      note='직접 잰 사이클 시간';
      if(stageTotal!==null)note+=' · 단계 실측 합 '+stageTotal/1000+'초';
    } else if(!useManual && stageTotal!==null) {
      note='단계 실측 합계';
    } else if(!useManual && count) {
      note='단계 실측 '+count+'/'+stages.length+'개 · 합계는 모두 입력하면 표시';
    } else if(!useManual) {
      note='단계 실측은 선택입니다.';
    }
    if(estimate===null)note+=(note?' · ':'')+'예상 시간은 모든 동작을 입력하면 표시';
    get('actualSource').textContent=note;
    const top=Math.max(0,...stages.map(s=>s.difference??0));
    const ties=top>0?stages.filter(s=>s.difference===top):[];
    stages.forEach(s=>s.g.view.toggleAttribute('data-delayed',ties.includes(s)));
    const delay=get('delay');
    delay.hidden=ties.length===0;
    delayTarget=ties[0]?.g.view??null;
    get('delayText').textContent=ties.length?'비교한 단계 중 가장 큰 지연: '+ties[0].name+(ties.length>1?' 외 '+(ties.length-1)+'개':'')+' (+'+top/1000+'초)':'';
    const error=get('error');
    error.hidden=!invalid&&!manual.bad;
    error.textContent=error.hidden?'':'시간은 0~86400초, 소수 셋째 자리까지 입력하세요.';
  }
  function button(text,fn) {
    const b=el('button',text);b.type='button';b.addEventListener('click',fn);return b;
  }
  function field(label,value,numeric=false) {
    const wrapper=el('label',label),input=el('input');
    input.value=value;input.maxLength=numeric?12:60;
    if(numeric)input.inputMode='decimal';
    wrapper.append(input);return {wrapper,input};
  }
  function kpi(parent,label) {
    const box=el('div'),value=el('dd','—');box.append(el('dt',label),value);parent.append(box);return value;
  }
  function updateLabels() {
    groups.forEach((g,i)=>{
      const n='단계 '+(i+1);
      g.legend.textContent=n;
      g.name.setAttribute('aria-label',n+' 이름');
      g.actual.setAttribute('aria-label',n+' 실측 (초)');
      g.remove.setAttribute('aria-label',n+' 삭제');
      g.remove.disabled=groups.length===1;
      g.parallel.disabled=g.rows.length>=12;
      g.rows.forEach((r,j)=>{
        const prefix=n+' 동작 '+(j+1);
        r.remove.setAttribute('aria-label',prefix+' 삭제');
        r.name.setAttribute('aria-label',prefix+' 이름');
        r.duration.setAttribute('aria-label',prefix+' 예상 (초)');
        r.remove.disabled=g.rows.length===1;
      });
    });
    get('add').disabled=groups.length>=30;
  }
  function addMove(g,data=['',''],focus=false) {
    const view=el('div');view.className='row';
    const name=field('동작',data[0]),duration=field('예상 (초)',data[1],true);
    const r={view,name:name.input,duration:duration.input};
    r.remove=button('삭제',()=>{
      const i=g.rows.indexOf(r);dirty=true;g.rows.splice(i,1);view.remove();updateLabels();calculate();
      g.rows[Math.min(i,g.rows.length-1)].duration.focus();
    });
    r.remove.className='control-icon';
    view.append(name.wrapper,duration.wrapper,r.remove);g.content.append(view);g.rows.push(r);
    if(focus){dirty=true;updateLabels();calculate();name.input.focus();}
  }
  function addStage(data={name:'',actual:'',moves:[['','']]},focus=false) {
    const view=el('fieldset'),legend=el('legend'),settings=el('div'),values=el('dl'),content=el('div'),actions=el('div');
    view.className='phase';view.tabIndex=-1;settings.className='phase-settings';values.className='phase-kpis';content.className='rows';actions.className='actions stage-actions';
    const name=field('단계 이름',data.name),actual=field('단계 실측 (초)',data.actual,true);
    const g={view,legend,content,name:name.input,actual:actual.input,rows:[]};
    g.plannedValue=kpi(values,'단계 예상');g.actualValue=kpi(values,'단계 실측');g.gapValue=kpi(values,'차이');
    g.parallel=button('+ 동시 동작',()=>addMove(g,undefined,true));
    g.remove=button('단계 삭제',()=>{
      const i=groups.indexOf(g);
      if ((g.name.value.trim()||g.actual.value.trim()||g.rows.some(r=>r.name.value.trim()||r.duration.value.trim()))&&!window.confirm('이 단계와 입력값을 지울까요?'))return;
      dirty=true;groups.splice(i,1);view.remove();updateLabels();calculate();groups[Math.min(i,groups.length-1)].name.focus();
    });
    settings.append(name.wrapper,actual.wrapper,g.remove);actions.append(g.parallel);
    view.append(legend,settings,values,content,actions);groups.push(g);list.append(view);
    data.moves.forEach(move=>addMove(g,move));
    if(focus){dirty=true;updateLabels();calculate();g.name.focus();}
  }
  function load(data=[]) {
    list.replaceChildren();groups.length=0;measured.value='';
    if(data.length)data.forEach(stage=>addStage(stage));else addStage();
    dirty=false;updateLabels();calculate();
  }
  get('cycleApp').addEventListener('input',()=>{dirty=true;calculate();});
  get('jumpDelay').addEventListener('click',()=>{if(delayTarget){delayTarget.focus({preventScroll:true});delayTarget.scrollIntoView({block:'start'});}});
  get('add').addEventListener('click',()=>addStage(undefined,true));
  get('example').addEventListener('click',()=>{if(!dirty||window.confirm('현재 입력을 예제로 바꿀까요?'))load(sample);});
  get('reset').addEventListener('click',()=>{if(!dirty||window.confirm('입력한 시간을 모두 지울까요?'))load();});
  load();get('cycleApp').hidden=false;
})();
