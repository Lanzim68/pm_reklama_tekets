// ===== Вспомогательные функции =====

// Коэффициент уникальности текста (упрощённая имитация)
function uniqueness(text) {
  const clean = text.replace(/[^a-zA-Zа-яА-Я0-9\s]/g, ' ').toLowerCase();
  const words = clean.split(/\s+/).filter(w => w.length > 3);
  if (words.length === 0) return 0;
  const uniq = new Set(words).size;
  return Math.round((uniq / words.length) * 100);
}

// Проверка ответа по ключевым словам + уникальности
function gradeAnswer(text, keywords) {
  const t = text.toLowerCase();
  const len = text.trim().length;
  if (len < 30) return { grade: 2, reason: 'Слишком короткий ответ (<30 символов)' };

  const hit = keywords.filter(k => t.includes(k)).length;
  const ratio = hit / keywords.length;
  const uniq = uniqueness(text);

  let grade = 2;
  if (ratio >= 0.6 && uniq >= 40) grade = 5;
  else if (ratio >= 0.4 && uniq >= 30) grade = 4;
  else if (ratio >= 0.2 && uniq >= 20) grade = 3;

  return { grade, reason: `Совпадение с ключевыми словами: ${Math.round(ratio*100)}%, уникальность: ${uniq}%` };
}

// Ключевые слова для теоретических вопросов (упрощённо)
const THEORY_KEYWORDS = {
  1: ["этап", "анализ", "сбор", "обработка", "вывод", "отчёт", "цель"],
  2: ["целевая аудитория", "сегмент", "портрет", "основн", "второстепен"],
  3: ["количеств", "качеств", "опрос", "интервью", "эксперимент", "наблюдение"],
  4: ["бриф", "заказчик", "цель", "задача", "аудитория", "бюджет", "срок"],
  5: ["вторичн", "источник", "статистика", "отчёт", "интернет", "открыт"],
  6: ["воронк", "этап", "знакомств", "интерес", "решение", "покупка"],
  7: ["предтест", "посттест", "эффективность", "оценка", "тестирование"],
  8: ["позиционирование", "бренд", "уникальн", "отличие", "конкурент"],
  9: ["конкурент", "анализ", "сравнен", "позиционирование", "доля", "рынок"],
  10: ["smart", "цель", "конкретн", "измерим", "достижим", "срок"],
  11: ["бюджет", "вид", "фактор", "затрат", "формирован"],
  12: ["медиаплан", "reach", "frequency", "grp", "канал", "охват"],
  13: ["kpi", "метрик", "эффективность", "показател", "ctr", "конверсия"],
  14: ["custdev", "интервью", "глубинн", "клиент", "потребност"],
  15: ["опрос", "вид", "анкета", "преимуществ", "недостат"],
  16: ["a/b", "тестирован", "вариант", "сравнен", "эксперимент"],
  17: ["этап", "креатив", "концепция", "идея", "разработка", "слоган"],
  18: ["утп", "уникальн", "торгов", "предложение", "выгода", "отличие"],
  19: ["наблюдение", "метод", "поведение", "фиксация", "пример"],
  20: ["сегмент", "критерий", "географ", "демограф", "психограф", "поведен"],
  21: ["носител", "вид", "критерий", "выбор", "канал", "размещен"],
  22: ["бренд", "платформа", "элемент", "миссия", "ценност", "позиционирован"],
  23: ["фокус", "группа", "этап", "модератор", "преимуществ", "ограничен"],
  24: ["вторичн", "первичн", "данн", "пример", "использован"],
  25: ["рекламн", "маркетинг", "исследован", "отличие", "цель", "задача"]
};

// ===== Инициализация =====
const student = JSON.parse(localStorage.getItem('exam_student') || 'null');
if (!student) { window.location.href = 'index.html'; }

const ticket = TICKETS[student.ticket - 1];

// Шапка
document.getElementById('ticketNum').textContent = student.ticket;
document.getElementById('studentFio').textContent = student.fio;
document.getElementById('studentGroup').textContent = student.group;

// Таймер
let seconds = 0;
const timerEl = document.getElementById('timer');
setInterval(() => {
  seconds++;
  const m = String(Math.floor(seconds / 60)).padStart(2, '0');
  const s = String(seconds % 60).padStart(2, '0');
  timerEl.textContent = `${m}:${s}`;
}, 1000);

// ===== Переменные состояния =====
let grade1 = null, grade2 = null, gradeCreative = null;
let answer1 = '', answer2 = '', conclusions = '';

// ===== Старт =====
document.getElementById('startBtn').addEventListener('click', () => {
  document.getElementById('startScreen').classList.add('d-none');
  document.getElementById('task1Screen').classList.remove('d-none');
  document.getElementById('task1Text').textContent = ticket.theory;
});

// ===== Задание 1 =====
document.getElementById('checkTask1').addEventListener('click', () => {
  answer1 = document.getElementById('task1Answer').value.trim();
  const res = gradeAnswer(answer1, THEORY_KEYWORDS[student.ticket] || []);
  grade1 = res.grade;
  document.getElementById('task1Result').innerHTML =
    `<div class="alert alert-info mb-0">
       <b>Оценка: ${res.grade}</b><br>
       <small>${res.reason}</small>
     </div>`;
  document.getElementById('nextToTask2').disabled = false;
});

document.getElementById('nextToTask2').addEventListener('click', () => {
  document.getElementById('task1Screen').classList.add('d-none');
  document.getElementById('task2Screen').classList.remove('d-none');

  document.getElementById('task2Text').textContent = ticket.practice;
  const tbody = document.getElementById('task2Rows');
  tbody.innerHTML = '';
  ticket.rows.forEach((row, i) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="fw-semibold">${row}</td>
      <td><textarea class="form-control form-control-sm" rows="2"
           data-row="${i}" placeholder="Ответ..."></textarea></td>`;
    tbody.appendChild(tr);
  });
});

// ===== Задание 2 =====
document.getElementById('checkTask2').addEventListener('click', () => {
  conclusions = document.getElementById('task2Conclusions').value.trim();
  const rowTexts = [...document.querySelectorAll('#task2Rows textarea')]
    .map(t => t.value.trim()).join(' ');
  answer2 = rowTexts + ' ' + conclusions;

  // Ключевые слова для практики — общие
  const kw = ["аудитория", "конкурент", "метод", "цель", "канал", "kpi", "креатив"];
  const res = gradeAnswer(answer2, kw);
  grade2 = res.grade;

  document.getElementById('task2Result').innerHTML =
    `<div class="alert alert-info mb-0">
       <b>Оценка: ${res.grade}</b><br>
       <small>${res.reason}</small>
     </div>`;
  document.getElementById('nextToCreative').disabled = false;
});

document.getElementById('nextToCreative').addEventListener('click', () => {
  document.getElementById('task2Screen').classList.add('d-none');
  document.getElementById('creativeScreen').classList.remove('d-none');
});

// ===== Креатив (преподаватель) =====
document.getElementById('creativeGrade').addEventListener('change', e => {
  gradeCreative = e.target.value ? parseInt(e.target.value) : null;
  document.getElementById('finishBtn').disabled = !gradeCreative;
});

document.getElementById('finishBtn').addEventListener('click', () => {
  document.getElementById('creativeScreen').classList.add('d-none');
  const finalScreen = document.getElementById('finalScreen');
  finalScreen.classList.remove('d-none');

  const avg = ((grade1 + grade2 + gradeCreative) / 3).toFixed(2);
  document.getElementById('finalG1').textContent = grade1;
  document.getElementById('finalG2').textContent = grade2;
  document.getElementById('finalGC').textContent = gradeCreative;
  document.getElementById('finalAvg').textContent = avg;
});

// ===== PDF =====
document.getElementById('downloadPdf').addEventListener('click', () => {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });

  // Регистрируем PT Sans (кириллица)
  doc.addFileToVFS('PT_Sans-Web-Regular.ttf', PT_SANS_BASE64);
  doc.addFont('PT_Sans-Web-Regular.ttf', 'PTSans', 'normal');
  doc.setFont('PTSans', 'normal');

  const date = new Date().toLocaleString('ru-RU');
  let y = 15;

  doc.setFontSize(14);
  doc.text('Экзамен ПМ.01 — Протокол ответа', 105, y, { align: 'center' });
  y += 10;

  doc.setFontSize(11);
  doc.text(`Фамилия, имя: ${student.fio}`, 10, y); y += 6;
  doc.text(`Группа: ${student.group}`, 10, y); y += 6;
  doc.text(`Билет №: ${student.ticket}`, 10, y); y += 6;
  doc.text(`Дата: ${date}`, 10, y); y += 10;

  doc.setFontSize(12);
  doc.text('Задание 1 (теория)', 10, y); y += 6;
  doc.setFontSize(10);
  const q1 = doc.splitTextToSize(`Вопрос: ${ticket.theory}`, 190);
  doc.text(q1, 10, y); y += q1.length * 5 + 4;
  const a1 = doc.splitTextToSize(`Ответ: ${answer1}`, 190);
  doc.text(a1, 10, y); y += a1.length * 5 + 4;
  doc.text(`Оценка: ${grade1}`, 10, y); y += 10;

  doc.setFontSize(12);
  doc.text('Задание 2 (практика)', 10, y); y += 6;
  doc.setFontSize(10);
  const p2 = doc.splitTextToSize(`Кейс: ${ticket.practice}`, 190);
  doc.text(p2, 10, y); y += p2.length * 5 + 4;
  const a2 = doc.splitTextToSize(`Ответ (графы): ${answer2}`, 190);
  doc.text(a2, 10, y); y += a2.length * 5 + 4;
  const c2 = doc.splitTextToSize(`Выводы: ${conclusions}`, 190);
  doc.text(c2, 10, y); y += c2.length * 5 + 4;
  doc.text(`Оценка: ${grade2}`, 10, y); y += 10;

  doc.setFontSize(12);
  doc.text('Креатив (оценка преподавателя)', 10, y); y += 6;
  doc.setFontSize(10);
  doc.text(`Оценка за креатив: ${gradeCreative}`, 10, y); y += 10;

  const avg = ((grade1 + grade2 + gradeCreative) / 3).toFixed(2);
  doc.setFontSize(14);
  doc.text(`ИТОГОВАЯ ОЦЕНКА (среднее арифметическое): ${avg}`, 10, y);

  doc.save(`Экзамен_${student.fio.replace(/\s+/g,'_')}_билет_${student.ticket}.pdf`);
});
