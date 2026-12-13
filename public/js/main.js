// Xác nhận trước khi xóa
document.querySelectorAll('[data-confirm]').forEach((f) => f.addEventListener('submit', (e) => {
  if (!confirm(f.dataset.confirm)) e.preventDefault();
}));

// Thêm / bỏ bài tập trong form lịch
const addRow = document.getElementById('add-row');
if (addRow) {
  addRow.addEventListener('click', () => document.getElementById('rows').append(document.getElementById('row').content.cloneNode(true)));
  document.getElementById('rows').addEventListener('click', (e) => {
    if (e.target.classList.contains('remove-row')) e.target.closest('.row').remove();
  });
}

// Đồng hồ nghỉ giữa hiệp
const clock = document.getElementById('clock');
if (clock) {
  let timer;
  const run = (seconds) => {
    clearInterval(timer);
    const end = Date.now() + seconds * 1000;
    const tick = () => {
      const left = Math.max(0, Math.round((end - Date.now()) / 1000));
      clock.textContent = `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`;
      if (!left) {
        clearInterval(timer);
        if (seconds) { clock.textContent = 'Tập tiếp!'; if (navigator.vibrate) navigator.vibrate(300); }
      }
    };
    tick();
    timer = setInterval(tick, 250);
  };
  document.querySelectorAll('[data-rest]').forEach((b) => b.addEventListener('click', () => run(Number(b.dataset.rest))));
  const rest = Number(new URLSearchParams(location.search).get('rest'));
  if (rest) run(rest);
}

// Biểu đồ
if (window.Chart) {
  Chart.defaults.color = '#8d97ab';
  Chart.defaults.borderColor = '#262e3f';
  document.querySelectorAll('canvas[data-chart]').forEach((c) => new Chart(c, {
    type: c.dataset.chart,
    data: {
      labels: JSON.parse(c.dataset.x),
      datasets: [{ label: c.dataset.label, data: JSON.parse(c.dataset.y), backgroundColor: '#c6f432', borderColor: '#c6f432', tension: 0.3 }],
    },
    options: { plugins: { legend: { display: false } }, scales: { y: { beginAtZero: c.dataset.chart === 'bar', ticks: { precision: 0 } } } },
  }));
}

// Nhắc lịch trên trình duyệt (khi đang mở trang)
const allow = document.getElementById('allow-notify');
if (allow) allow.addEventListener('click', async () => {
  if (!window.Notification) return alert('Trình duyệt không hỗ trợ thông báo.');
  const result = await Notification.requestPermission();
  allow.textContent = result === 'granted' ? 'Đã bật nhắc nhở' : 'Trình duyệt đã chặn thông báo';
});
const todays = JSON.parse(document.getElementById('today').textContent);
function remind() {
  if (!window.Notification || Notification.permission !== 'granted') return;
  const now = new Date().toTimeString().slice(0, 5);
  todays.forEach((s) => {
    const key = `nhac-${s.id}-${new Date().toDateString()}`;
    let shown = false;
    try { shown = localStorage.getItem(key); } catch (e) { /* bỏ qua */ }
    if (s.time && s.time.slice(0, 5) === now && !shown) {
      new Notification('Đến giờ tập!', { body: s.title });
      try { localStorage.setItem(key, '1'); } catch (e) { /* bỏ qua */ }
    }
  });
}
setInterval(remind, 20000);
remind();
