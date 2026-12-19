/* The existing calculator is independent of the commissioning sheet. */
window.bindAnalogCheck = (N) => {
  const by = (id) => document.getElementById(id);
  const tolerance = by('checkTolerance');
  const rows = [0, 25, 50, 75, 100].map((percent) => {
    const row = by('checkRows').insertRow();
    const cells = Array.from({length: 7}, () => row.insertCell());
    cells[0].textContent = percent + '%';
    const input = document.createElement('input');
    input.inputMode = 'decimal'; input.maxLength = 64;
    input.setAttribute('aria-label', percent + '% 실측 카운트');
    cells[4].append(input);
    return {percent, cells, input};
  });
  let signature, current = [], revision = 0;
  tolerance.maxLength = 64;
  const fmt = (value) => value.toString();
  const interpolate = (from, to, percent) => percent === 0 ? from : percent === 100 ? to : from.plus(to.minus(from).times(percent).div(100));
  const state = (input, nonnegative) => {
    const raw = input.value.trim(), value = raw ? N.parse(raw) : null;
    const invalid = Boolean(raw && (value === null || (nonnegative && value.lt(0))));
    input.setAttribute('aria-invalid', String(invalid));
    return {value, invalid};
  };
  const clearCopy = () => {
    ++revision;
    by('checkFallback').hidden = true;
    by('checkStatus').textContent = '';
  };
  function refresh() {
    const limit = state(tolerance, true);
    let invalid = limit.invalid;
    rows.forEach((r, i) => {
      const m = state(r.input, false);
      invalid ||= m.invalid;
      if (!current[i]) return;
      const delta = m.value === null ? null : m.value.minus(current[i].count);
      r.cells[5].textContent = delta === null ? '—' : fmt(delta);
      r.cells[6].textContent = m.invalid ? '입력 오류' : delta === null || limit.value === null || limit.invalid ? '—' : delta.abs().lte(limit.value) ? '허용 범위' : '허용 초과';
    });
    by('checkCopy').disabled = !current.length || invalid;
    by('checkHelp').textContent = !current.length ? '서로 다른 PLC 카운트 범위와 유효한 공학값을 입력하세요. D/A에서는 공학값 범위도 달라야 합니다.' : limit.invalid ? '허용 편차는 0 이상의 숫자로 입력하세요.' : invalid ? '실측 카운트 입력을 확인하세요.' : '';
    clearCopy();
  }
  for (const input of [tolerance, ...rows.map(r=>r.input)]) input.addEventListener('input', refresh);
  by('checkCopy').addEventListener('click', async () => {
    if (by('checkCopy').disabled) return;
    const safe = (value) => value.replace(/[\t\r\n]/g, ' ');
    const limit = tolerance.value.trim() ? fmt(N.parse(tolerance.value))+' 카운트' : '미설정';
    const summary = [
      ['허용 편차', limit],
      ['점', by('checkSignalHead').textContent, by('checkEuHead').textContent, '기대 카운트','실측 카운트','편차','판정'],
      ...rows.map(r=>r.cells.map((cell,i)=>i===4 ? (r.input.value.trim() ? fmt(N.parse(r.input.value)) : '') : cell.textContent==='—' ? '' : cell.textContent))
    ].map(row=>row.map(safe).join('\t')).join('\n');
    clearCopy(); const stamp = revision;
    try {
      await navigator.clipboard.writeText(summary);
      if (stamp === revision) by('checkStatus').textContent = '복사했습니다.';
    } catch {
      if (stamp !== revision) return;
      by('checkText').value = summary; by('checkFallback').hidden = false;
      by('checkText').focus(); by('checkText').select();
      by('checkStatus').textContent = '자동 복사가 차단됐습니다. 표를 직접 복사하세요.';
    }
  });
  by('checkSheet').hidden = false;
  return ({mode,cMin,cMax,eMin,eMax,eUnit,sMin,sMax,pack}) => {
    const next = JSON.stringify([mode,cMin,cMax,eMin,eMax,eUnit,sMin,sMax,pack]);
    if (signature === next) return;
    signature = next;
    rows.forEach(r=>r.input.value=''); tolerance.value='';
    const valid = [cMin,cMax,eMin,eMax].every(v=>v!==null) && !cMin.eq(cMax) && (mode!=='DA'||!eMin.eq(eMax));
    const signal = sMin!==null && sMax!==null && !sMin.eq(sMax);
    by('checkSignalHead').textContent = signal ? '신호 ('+pack[0]+')' : '신호';
    by('checkEuHead').textContent = eUnit ? '공학값 ('+eUnit+')' : '공학값';
    current = valid ? rows.map(({percent,cells})=>{
      const count = interpolate(cMin,cMax,percent);
      cells[1].textContent = signal ? fmt(interpolate(sMin,sMax,percent)) : '—';
      cells[2].textContent = fmt(interpolate(eMin,eMax,percent));
      cells[3].textContent = fmt(count);
      return {count};
    }) : [];
    by('checkBody').hidden = !valid;
    refresh();
  };
};
