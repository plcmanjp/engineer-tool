// Copy only the summary prepared by the current calculator, on explicit click.
window.bindEngineerResultCopy = (getSummary) => {
  const button = document.getElementById('copyResult');
  const status = document.getElementById('copyStatus');
  const fallback = document.getElementById('copyFallback');
  const text = document.getElementById('copyText');
  button.addEventListener('click', async () => {
    const summary = getSummary();
    if (!summary) return;
    status.textContent = '';
    fallback.hidden = true;
    try {
      await navigator.clipboard.writeText(summary);
      if (summary === getSummary()) status.textContent = '복사했습니다.';
    } catch (_) {
      if (summary !== getSummary()) return;
      text.value = summary;
      fallback.hidden = false;
      text.focus();
      text.select();
      status.textContent = '자동 복사가 차단됐습니다. 아래 요약을 직접 복사하세요.';
    }
  });
};
