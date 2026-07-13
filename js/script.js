const form = document.getElementById('applyForm');
const success = document.getElementById('applySuccess');

if (form) {
  const classRadios = document.querySelectorAll('input[name="classType"]');
  const calendar = document.getElementById('calendar');
  const calendarMonthEl = document.getElementById('calendarMonth');
  const calendarGrid = document.getElementById('calendarGrid');
  const prevMonthBtn = document.getElementById('prevMonth');
  const nextMonthBtn = document.getElementById('nextMonth');
  const dateInput = document.getElementById('date');
  const timeButtons = document.querySelectorAll('.time-btn');
  const timeInput = document.getElementById('time');
  const submitBtn = form.querySelector('.btn-submit');

  const WEEKDAY_BY_CLASS = { '홈베이킹': 6, '커피 브루잉': 0 }; // 토=6, 일=0

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let viewYear = today.getFullYear();
  let viewMonth = today.getMonth();

  function getSelectedClass() {
    const checked = document.querySelector('input[name="classType"]:checked');
    return checked ? checked.value : null;
  }

  function formatISO(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function renderCalendar() {
    const classType = getSelectedClass();
    calendar.classList.toggle('has-class', Boolean(classType));
    if (!classType) return;

    const allowedWeekday = WEEKDAY_BY_CLASS[classType];

    calendarMonthEl.textContent = `${viewYear}년 ${viewMonth + 1}월`;
    prevMonthBtn.disabled = viewYear === today.getFullYear() && viewMonth === today.getMonth();

    calendarGrid.innerHTML = '';

    const firstDay = new Date(viewYear, viewMonth, 1);
    const startWeekday = firstDay.getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    for (let i = 0; i < startWeekday; i++) {
      const empty = document.createElement('span');
      empty.className = 'calendar__cell calendar__cell--empty';
      calendarGrid.appendChild(empty);
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const cellDate = new Date(viewYear, viewMonth, d);
      const weekday = cellDate.getDay();
      const iso = formatISO(cellDate);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'calendar__cell';
      btn.textContent = d;

      const isPast = cellDate < today;
      const isAllowed = weekday === allowedWeekday && !isPast;

      if (!isAllowed) {
        btn.disabled = true;
        btn.classList.add('is-disabled');
      } else {
        btn.addEventListener('click', () => selectDate(iso, btn));
      }

      if (dateInput.value === iso) {
        btn.classList.add('is-selected');
      }

      calendarGrid.appendChild(btn);
    }
  }

  function selectDate(iso, btn) {
    dateInput.value = iso;
    calendarGrid.querySelectorAll('.calendar__cell').forEach((c) => c.classList.remove('is-selected'));
    btn.classList.add('is-selected');
    enableTimeButtons();
    updateSubmitState();
  }

  function enableTimeButtons() {
    timeButtons.forEach((b) => { b.disabled = false; });
  }

  function resetTimeButtons() {
    timeButtons.forEach((b) => {
      b.disabled = true;
      b.classList.remove('is-selected');
    });
    timeInput.value = '';
  }

  timeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      timeButtons.forEach((b) => b.classList.remove('is-selected'));
      btn.classList.add('is-selected');
      timeInput.value = btn.dataset.time;
      updateSubmitState();
    });
  });

  function updateSubmitState() {
    const classType = getSelectedClass();
    const ready = Boolean(classType) && Boolean(dateInput.value) && Boolean(timeInput.value);
    submitBtn.disabled = !ready;
  }

  classRadios.forEach((radio) => {
    radio.addEventListener('change', () => {
      dateInput.value = '';
      resetTimeButtons();
      viewYear = today.getFullYear();
      viewMonth = today.getMonth();
      renderCalendar();
      updateSubmitState();
    });
  });

  prevMonthBtn.addEventListener('click', () => {
    viewMonth -= 1;
    if (viewMonth < 0) {
      viewMonth = 11;
      viewYear -= 1;
    }
    renderCalendar();
  });

  nextMonthBtn.addEventListener('click', () => {
    viewMonth += 1;
    if (viewMonth > 11) {
      viewMonth = 0;
      viewYear += 1;
    }
    renderCalendar();
  });

  renderCalendar();
  resetTimeButtons();
  updateSubmitState();

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    form.classList.add('is-hidden');
    success.classList.add('is-visible');
  });
}
