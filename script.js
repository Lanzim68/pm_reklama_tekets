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
// ===== PDF =====
document.getElementById('downloadPdf').addEventListener('click', () => {
  try {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });

    // Параметры листа А4 в высоком разрешении (150 DPI для чёткой печати)
    const pageW = 1240;
    const pageH = 1754;
    const marginX = 70;
    const marginY = 80;
    const maxW = pageW - marginX * 2;

    const pages = [];
    function newPage() {
      const canvas = document.createElement('canvas');
      canvas.width = pageW;
      canvas.height = pageH;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, pageW, pageH);
      ctx.fillStyle = '#000000';
      ctx.textBaseline = 'top';
      pages.push(canvas);
      return ctx;
    }

    let ctx = newPage();
    let y = marginY;

    // Разбивка длинного текста на строки по ширине листа
    function wrapText(context, text, maxWidth) {
      const paragraphs = String(text || '—').split('\n');
      const result = [];

      paragraphs.forEach(p => {
        const words = p.split(' ');
        let line = '';

        words.forEach(word => {
          const testLine = line ? line + ' ' + word : word;
          if (context.measureText(testLine).width > maxWidth && line) {
            result.push(line);
            line = word;
          } else {
            line = testLine;
          }
        });
        result.push(line);
      });

      return result;
    }

    // Вывод текстового блока с автоматическим переносом на новую страницу
    function addText(text, { size = 22, bold = false, center = false, space = 12 } = {}) {
      const fontStr = `${bold ? 'bold ' : ''}${size}px Arial, sans-serif`;
      ctx.font = fontStr;
      const lineHeight = Math.round(size * 1.4);
      const lines = wrapText(ctx, text, maxW);

      lines.forEach(line => {
        if (y + lineHeight > pageH - marginY) {
          ctx = newPage();
          ctx.font = fontStr;
          y = marginY;
        }
        if (center) {
          ctx.textAlign = 'center';
          ctx.fillText(line, pageW / 2, y);
          ctx.textAlign = 'left';
        } else {
          ctx.fillText(line, marginX, y);
        }
        y += lineHeight;
      });

      y += space;
    }

    const date = new Date().toLocaleString('ru-RU');

    // Шапка протокола
    addText('Экзамен ПМ.01 — Протокол ответа', { size: 30, bold: true, center: true, space: 24 });

    addText(`Фамилия, имя: ${student.fio}`, { size: 23, space: 8 });
    addText(`Группа: ${student.group}`, { size: 23, space: 8 });
    addText(`Билет №: ${student.ticket}`, { size: 23, space: 8 });
    addText(`Дата: ${date}`, { size: 23, space: 22 });

    // Задание 1
    addText('Задание 1 (теория)', { size: 26, bold: true, space: 10 });
    addText(`Вопрос: ${ticket.theory}`, { size: 22, bold: true, space: 8 });
    addText(`Ответ: ${answer1 || 'нет ответа'}`, { size: 22, space: 10 });
    addText(`Оценка: ${grade1}`, { size: 22, bold: true, space: 24 });

    // Задание 2
    addText('Задание 2 (практика)', { size: 26, bold: true, space: 10 });
    addText(`Кейс: ${ticket.practice}`, { size: 22, bold: true, space: 12 });

    const rowInputs = [...document.querySelectorAll('#task2Rows textarea')];
    ticket.rows.forEach((rowTitle, index) => {
      const val = rowInputs[index] ? rowInputs[index].value.trim() : '';
      addText(`${index + 1}. ${rowTitle}: ${val || 'нет ответа'}`, { size: 21, space: 8 });
    });

    y += 6;
    addText(`Выводы: ${conclusions || 'нет ответа'}`, { size: 22, space: 10 });
    addText(`Оценка: ${grade2}`, { size: 22, bold: true, space: 24 });

    // Креатив и итог
    addText('Креатив (оценка преподавателя)', { size: 26, bold: true, space: 10 });
    addText(`Оценка за креатив: ${gradeCreative}`, { size: 22, space: 24 });

    const avg = ((grade1 + grade2 + gradeCreative) / 3).toFixed(2);
    addText(`ИТОГОВАЯ ОЦЕНКА (среднее арифметическое): ${avg}`, { size: 26, bold: true, space: 10 });

    // Собираем все страницы в PDF
    pages.forEach((canvas, idx) => {
      if (idx > 0) doc.addPage();
      const imgData = canvas.toDataURL('image/jpeg', 0.95);
      doc.addImage(imgData, 'JPEG', 0, 0, 210, 297);
    });

    doc.save(`Экзамен_${student.fio.replace(/\s+/g, '_')}_билет_${student.ticket}.pdf`);
  } catch (err) {
    alert('Ошибка при создании PDF: ' + err.message);
    console.error(err);
  }
});
