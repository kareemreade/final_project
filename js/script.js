// Doctors filter
const filterButtons = document.querySelectorAll('.filters button');
const doctorCards = document.querySelectorAll('.doctor');

filterButtons.forEach(button => {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter;

    filterButtons.forEach(b => b.classList.remove('active'));
    button.classList.add('active');

    doctorCards.forEach(card => {
      card.hidden = filter !== 'all' && card.dataset.specialty !== filter;
    });
  });
});

// Booking form
const form = document.querySelector('#booking-form');

if (form) {
  const field = id => document.querySelector('#' + id);
  const message = field('message');

  // choose the doctor sent from the doctors page
  const chosen = new URLSearchParams(location.search).get('doctor');
  if (chosen) field('doctor').value = chosen;

  // block past dates
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  const today = now.toISOString().slice(0, 10);
  field('date').min = today;

  form.addEventListener('submit', event => {
    event.preventDefault();
    message.textContent = '';
    let valid = true;

    const check = (id, ok, text) => {
      field(id + '-error').textContent = ok ? '' : text;
      if (!ok) valid = false;
    };

    check('name', field('name').value.trim().length >= 3, 'اكتب اسمك (3 أحرف على الأقل)');
    check('phone', /^05\d{8}$/.test(field('phone').value), 'رقم الجوال 10 أرقام ويبدأ بـ 05');
    check('email', /^\S+@\S+\.\S+$/.test(field('email').value), 'اكتب بريد صحيح');
    check('doctor', field('doctor').value !== '', 'اختر الطبيب');
    check('date', field('date').value >= today, 'اختر تاريخ من اليوم وطالع');
    check('time', field('time').value !== '', 'اختر الوقت');

    if (!valid) return;

    const appointments = JSON.parse(localStorage.getItem('appointments') || '[]');
    const appointment = {
      id: Date.now(),
      name: field('name').value.trim(),
      phone: field('phone').value,
      doctor: field('doctor').value,
      date: field('date').value,
      time: field('time').value,
      email: field('email').value,
      notes: field('notes').value.trim(),
      visit: form.querySelector('[name="visit"]:checked').value
    };

    const taken = appointments.some(a =>
      a.doctor === appointment.doctor && a.date === appointment.date && a.time === appointment.time);

    if (taken) {
      message.textContent = 'هذا الموعد محجوز، اختر وقت ثاني';
      return;
    }

    appointments.push(appointment);
    localStorage.setItem('appointments', JSON.stringify(appointments));
    form.reset();
    message.textContent = 'تم حجز موعدك بنجاح ✅';
  });
}
// Appointments table
const table = document.querySelector('#appointments-table');

if (table) {
  const body = table.querySelector('tbody');

  const render = () => {
    const list = JSON.parse(localStorage.getItem('appointments') || '[]');
    body.innerHTML = '';
    table.hidden = list.length === 0;
    document.querySelector('#empty').hidden = list.length > 0;

    list.forEach(item => {
      const row = body.insertRow();
      [item.name, item.doctor, item.date, item.time, item.visit].forEach(value => {
        row.insertCell().textContent = value;
      });

      const button = document.createElement('button');
      button.textContent = 'إلغاء';
      button.addEventListener('click', () => {
        if (!confirm('متأكد بدك تلغي الموعد؟')) return;
        localStorage.setItem('appointments', JSON.stringify(list.filter(a => a.id !== item.id)));
        render();
      });
      row.insertCell().append(button);
    });
  };

  render();
}
