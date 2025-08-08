(function(){
  function getOrders(){ return JSON.parse(localStorage.getItem('orders') || '[]'); }
  async function getSkills(){ return await window.App.getSkillsData(); }

  function byDateRange(items, start, end){
    const s = start ? new Date(start) : null;
    const e = end ? new Date(end) : null;
    return items.filter(o => {
      const d = new Date(o.date);
      if (s && d < s) return false;
      if (e && d > e) return false;
      return true;
    });
  }

  function toCSV(rows){
    const header = Object.keys(rows[0] || {date:'', user:'', total:0});
    const lines = [header.join(',')].concat(rows.map(r => header.map(h => JSON.stringify(r[h] ?? '')).join(',')));
    return lines.join('\n');
  }

  function downloadFile(filename, content, mime='text/csv'){
    const blob = new Blob([content], {type: mime});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  }

  function summarize(orders){
    const totalRevenue = orders.reduce((acc, o) => acc + o.total, 0);
    const totalOrders = orders.length;
    const avgOrder = totalOrders ? totalRevenue/totalOrders : 0;
    const byDay = {};
    orders.forEach(o => {
      const d = new Date(o.date).toISOString().slice(0,10);
      byDay[d] = (byDay[d] || 0) + o.total;
    });
    return { totalRevenue, totalOrders, avgOrder, byDay };
  }

  async function renderReport(){
    const start = document.querySelector('#report-start').value;
    const end = document.querySelector('#report-end').value;
    const orders = byDateRange(getOrders(), start, end);
    const { totalRevenue, totalOrders, avgOrder, byDay } = summarize(orders);

    document.querySelector('[data-metric="revenue"]').textContent = window.App.currency(totalRevenue);
    document.querySelector('[data-metric="orders"]').textContent = totalOrders;
    document.querySelector('[data-metric="avg"]').textContent = window.App.currency(avgOrder);

    const ctx = document.getElementById('report-chart').getContext('2d');
    const labels = Object.keys(byDay).sort();
    const data = labels.map(k => byDay[k]);

    if (window._reportChart) window._reportChart.destroy();
    window._reportChart = new Chart(ctx, {
      type: 'line',
      data: { labels, datasets: [{ label: 'Revenue', data, borderColor: '#6366f1', backgroundColor: 'rgba(99,102,241,0.2)', tension: .3 }] },
      options: { plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }
    });

    // CSV
    document.querySelector('#download-csv').onclick = () => {
      const rows = orders.map(o => ({ date: new Date(o.date).toISOString(), user: o.user || 'guest', total: o.total }));
      downloadFile('report.csv', toCSV(rows));
    };
  }

  function seedDemoOrders(){
    if (getOrders().length) return;
    const today = new Date();
    const orders = Array.from({length: 10}).map((_,i) => ({
      date: new Date(today.getTime() - i*86400000).toISOString(),
      user: 'user'+(i%3+1),
      total: Math.round((50 + Math.random()*200) * 100)/100
    }));
    localStorage.setItem('orders', JSON.stringify(orders));
  }

  window.Reports = { renderReport, seedDemoOrders };
})();