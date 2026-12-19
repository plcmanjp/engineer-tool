(() => {
  'use strict';
  const get = (id) => document.getElementById(id);
  const list = get('phases'), measured = get('measured');
  const groups = [];
  const sample = [[['이송','1.2']],[['클램프 A','0.5'],['클램프 B','0.8']],[['검사','0.9']],[['복귀','1.1']]];
  const el = (type, value) => { const node = document.createElement(type); if (value) node.textContent = value; return node; };
  function ms(input) {
    const s = input.trim();
    if (!/^(?:\d{1,5}(?:\.\d{1,3})?|\.\d{1,3})$/.test(s)) return null;
    const [whole, frac=''] = s.split('.');
    const n = Number(whole)*1000 + Number(frac.padEnd(3,'0'));
    return n <= 86400000 ? n : null;
  }
  const seconds = (time) => time === null ? '—' : String(time / 1000)+' 초';
  function calculate() {
    let sum=0, invalid=false;
    groups.forEach(group=>{
      const times=group.rows.map(({duration})=>{
        const val=ms(duration.value);
        duration.setAttribute('aria-invalid',String(val===null && duration.value.trim()!==''));
        return val;
      });
      const stage=times.includes(null)?null:Math.max(...times);
      group.sub.textContent='단계 시간: '+seconds(stage);
      if(stage===null) invalid=true; else sum+=stage;
    });
    const actual=ms(measured.value);
    const badMeasured=measured.value.trim()!=='' && actual===null;
    measured.setAttribute('aria-invalid',String(badMeasured));
    get('estimate').textContent=seconds(invalid?null:sum);
    get('observed').textContent=seconds(actual);
    get('difference').textContent=!invalid&&actual!==null?(actual>sum?'+':'')+seconds(actual-sum):'—';
    get('error').textContent=invalid||badMeasured?'시간을 확인하세요. 각 입력은 0~86400초이며 빈 동작 시간이 있으면 예상 합계를 표시하지 않습니다.':'';
  }
  function button(label, fn) {
    const b=el('button',label); b.type='button';b.addEventListener('click',fn);return b;
  }
  function updateControls() {
    groups.forEach((group,i)=>{
      group.legend.textContent='단계 '+(i+1)+' · 순차';
      group.remove.disabled=groups.length===1;
      group.parallel.disabled=group.rows.length>=12;
      group.rows.forEach((r,j)=>{
        r.remove.disabled=group.rows.length===1;
        r.remove.setAttribute('aria-label','단계 '+(i+1)+' 동작 '+(j+1)+' 삭제');
        r.name.setAttribute('aria-label','단계 '+(i+1)+' 동작 '+(j+1)+' 이름');
        r.duration.setAttribute('aria-label','단계 '+(i+1)+' 동작 '+(j+1)+' 시간 (초)');
      });
    });
    get('add').disabled=groups.length>=30;
  }
  function addRow(group, data=['',''], focus=false) {
    const view=el('div');view.className='row';
    const name=el('input'), duration=el('input');
    name.value=data[0];name.maxLength=60;duration.value=data[1];duration.inputMode='decimal';duration.maxLength=12;
    const labelName=el('label','동작 이름'), labelTime=el('label','시간 (초)');
    labelName.append(name);labelTime.append(duration);
    const r={view,name,duration};
    r.remove=button('삭제',()=>{
      const idx=group.rows.indexOf(r);group.rows.splice(idx,1);r.view.remove();updateControls();calculate();group.rows[Math.min(idx,group.rows.length-1)].duration.focus();
    });
    duration.addEventListener('input',calculate);
    view.append(labelName,labelTime,r.remove);group.content.append(view);group.rows.push(r);
    updateControls();calculate();if(focus)name.focus();
  }
  function addGroup(data=[['','']], focus=false) {
    const view=el('fieldset');view.className='phase';
    const legend=el('legend'),content=el('div'),actions=el('div'),sub=el('span');actions.className='actions';sub.className='subtotal';
    const group={view,legend,content,sub,rows:[]};
    group.parallel=button('동시 동작 추가',()=>addRow(group,undefined,true));
    group.remove=button('단계 삭제',()=>{
      const idx=groups.indexOf(group);groups.splice(idx,1);view.remove();updateControls();calculate();groups[Math.min(idx,groups.length-1)].rows[0].name.focus();
    });
    actions.append(group.parallel,group.remove,sub);view.append(legend,content,actions);groups.push(group);list.append(view);data.forEach(item=>addRow(group,item));if(focus)group.rows[0].name.focus();
  }
  function load(data, actual='') {
    list.replaceChildren();groups.length=0;measured.value=actual;data.forEach(step=>addGroup(step));calculate();
  }
  get('add').addEventListener('click',()=>addGroup(undefined,true));
  get('example').addEventListener('click',()=>load(sample,'4.3'));
  get('reset').addEventListener('click',()=>load([[['','']]]));
  measured.addEventListener('input',calculate);
  load([[['','']]]);
  get('cycleApp').hidden=false;
})();
