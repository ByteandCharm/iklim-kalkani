// ===== Çizgi grafiği verileri =====
const monthlyTemps = [5, 7, 9, 11, 13, 15, 16, 17, 16, 14, 12, 11]; // Ocak..Aralık (m °C)

function buildLinePoints(points) {
  const W = 280, H = 140, pad = 20;
  const max = Math.max(...points);
  const min = Math.min(...points);
  const x = i => pad + (i * (W - 2 * pad)) / (points.length - 1);
  const y = v => H - pad - ((v - min) / (max - min || 1)) * (H - 2 * pad);
  return points.map((v, i) => `${x(i)},${y(v)}`).join(' ');
}

// ===== Puan hesabı =====
let score = 0;
const taskBtn = document.getElementById('taskBtn');
const scoreValue = document.getElementById('scoreValue');
const scoreList = document.createElement('ul');
const scoreCard = document.querySelector('.score-card');
scoreCard.appendChild(scoreList);

taskBtn.addEventListener('click', () => {
  score += 10;
  scoreValue.textContent = score;
  const li = document.createElement('li');
  li.textContent = `Görev tamamlandı (+10 puan)`;
  scoreList.appendChild(li);
  const total = document.createElement('li');
  total.textContent = `Toplam puan: ${score}`;
  total.className = 'score-updated';
  scoreList.appendChild(total);
});

// ===== Simülatör, uyarılar ve yapay zekâ önerileri =====
const pollutionInput = document.getElementById('pollution');
const pollutionOut = document.getElementById('pollutionOut');
const simOutput = document.getElementById('simOutput');
const warningsList = document.getElementById('warningsList');
const aiList = document.getElementById('aiList');

function renderSim(p) {
  const temp = 18.5 + (p - 50) * 0.1;
  const aqi = p;
  const co2 = Math.round(p * 0.8);

  simOutput.innerHTML = `
    <li>Sıcaklık: ${temp.toFixed(1)} °C</li>
    <li>Hava kirliliği indeksi: ${aqi} (0-100)</li>
    <li>CO₂ emisyon tahmini: ${co2} kg</li>
  `;

  const warns = [];
  if (temp > 20) warns.push(`Uyarı: Sıcaklık ${temp.toFixed(1)} °C, dışarıda çok sıcak!`);
  if (temp < 10) warns.push('Uyarı: Soğuk hava, katılaşma riski var.');
  if (aqi > 80) warns.push('Uyarı: Hava kirliliği çok yüksek (AQI > 80).');
  if (aqi > 50 && aqi <= 80) warns.push('Uyarı: Hava kirliliği orta-yüksektir.');
  warningsList.innerHTML = warns.length
    ? warns.map(w => `<li>${w}</li>`).join('')
    : '<li>Uyarı yok.</li>';

  const ai = [];
  if (p < 30) ai.push('Hava kaliteli görünüyor; bisiklet veya yürüyüş önerilir.');
  else if (p < 70) ai.push('Hava orta seviyede; toplu taşıma önerilir.');
  else ai.push('Hava çok kirlidir; toplu taşıma zorunlu, araçsız yaşam önerilir.');
  if (temp > 20) ai.push('Sıcaklık yüksektir; su içimini artırın.');
  aiList.innerHTML = ai.map(t => `<li>${t}</li>`).join('');
}

pollutionInput.addEventListener('input', () => {
  const p = +pollutionInput.value;
  pollutionOut.textContent = p;
  renderSim(p);
});
renderSim(+pollutionInput.value);

// ===== Grafiği çiz (çizgi grafiği) =====
const linePolyline = document.querySelector('.line-chart polyline');
if (linePolyline) {
  linePolyline.setAttribute('points', buildLinePoints(monthlyTemps));
}
