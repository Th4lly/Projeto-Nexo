
// ELEMENTOS DOS MODAIS

const modal = document.querySelector('#appointmentModal');
const calendarModal = document.querySelector('#calendarModal');
const successModal = document.querySelector('#successModal');
const cancelModal = document.querySelector('#cancelModal');

const modalProfessional = document.querySelector('#modalProfessional');
const modalSpecialty = document.querySelector('#modalSpecialty');
const modalSchedule = document.querySelector('#modalSchedule');

const cards = document.querySelectorAll('.professional-card');

const calendarDays = document.querySelector('#calendarDays');
const calendarTimes = document.querySelector('#calendarTimes');
const calendarMonth = document.querySelector('#calendarMonth');

let currentCard = null;
let currentSchedule = null;
let selectedDate = null;
let selectedTime = null;
let rescheduling = false;

let month = new Date().getMonth();
let year = new Date().getFullYear();


// DISPONIBILIDADE DOS PROFISSIONAIS

const availability = {
  helena: {
    1: ['13:00', '14:00', '15:00'],
    3: ['09:00', '10:00', '11:00'],
    5: ['14:00', '15:00', '16:00']
  },

  lucas: {
    2: ['09:00', '10:00', '11:00'],
    4: ['13:00', '14:00', '15:00'],
    5: ['10:00', '11:00', '12:00']
  },

  carlos: {
    1: ['08:00', '09:00', '10:00'],
    3: ['14:00', '15:00', '16:00'],
    4: ['15:00', '16:00', '17:00']
  }
};

const weekdays = [
  'Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'
];


// FORMATAÇÃO DAS DATAS

function formatDate(date) {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');

  return date.getFullYear() + '-' + month + '-' + day;
}

function displayDate(date) {
  return new Date(date + 'T00:00:00').toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

function isFuture(date, time) {
  return new Date(date + 'T' + time + ':00') > new Date();
}


// DADOS DO PROFISSIONAL

function getProfessional(card) {
  return {
    id: card.dataset.professional,

    name: card.querySelector('h2').textContent.trim(),

    specialty: card.querySelector('.professional-info p')
      .textContent.split('·')[0].trim(),

    photo: card.querySelector('.professional-avatar img').src
  };
}


// CONSULTAS DO USUÁRIO

function getAppointments() {
  const user = Nexo.usuario();

  if (!user || !Array.isArray(user.consultas)) {
    return [];
  }

  return user.consultas;
}

function getAppointment(card) {
  return getAppointments().find(function (appointment) {
    return appointment.profissionalId === card.dataset.professional
      && isFuture(appointment.data, appointment.horario);
  });
}

function saveAppointments(appointments) {
  Nexo.atualizar({
    consultas: appointments
  });
}


// VERIFICAR LOGIN

function requireLogin(card) {
  if (Nexo.usuario()) {
    return true;
  }

  const feedback = card.querySelector('.appointment-feedback');

  feedback.classList.remove('success');
  feedback.textContent = 'Faça login para agendar uma consulta.';

  const link = document.createElement('a');

  link.href = 'login.html';
  link.textContent = ' Entrar na minha conta';
  link.style.textDecoration = 'underline';

  feedback.appendChild(link);

  return false;
}


// HORÁRIOS DISPONÍVEIS

function getAvailableTimes(card, date) {
  const professional = getProfessional(card);
  const day = new Date(date + 'T00:00:00').getDay();

  const times = availability[professional.id][day] || [];

  return times.filter(function (time) {
    return isFuture(date, time);
  });
}


// LIMPAR SELEÇÃO DO CARD

function clearSelection(card) {
  const schedules = card.querySelectorAll('.schedule-button');

  schedules.forEach(function (button) {
    button.classList.remove('active');
    button.setAttribute('aria-pressed', 'false');
  });

  const summary = card.querySelector('.selected-schedule');

  summary.hidden = true;
  summary.textContent = '';

  delete card.dataset.selectedDate;
  delete card.dataset.selectedTime;
}


// SELECIONAR DATA E HORÁRIO

function selectSchedule(card, date, time) {
  clearSelection(card);

  card.dataset.selectedDate = date;
  card.dataset.selectedTime = time;

  const summary = card.querySelector('.selected-schedule');

  summary.textContent = displayDate(date) + ' às ' + time;
  summary.hidden = false;

  card.querySelector('.appointment-feedback').textContent = '';
}


// GERAR OS PRÓXIMOS HORÁRIOS

function generateSchedules(card) {
  const schedules = card.querySelectorAll('.schedule-button');
  const nextSchedules = [];

  // Buscar os próximos três dias de atendimento

  for (let i = 0; i < 14; i++) {
    const date = new Date();

    date.setDate(date.getDate() + i);

    const formattedDate = formatDate(date);
    const times = getAvailableTimes(card, formattedDate);

    if (times.length > 0) {
      nextSchedules.push({
        date: formattedDate,
        time: times[0],
        day: weekdays[date.getDay()]
      });
    }

    if (nextSchedules.length === 3) {
      break;
    }
  }

  schedules.forEach(function (button, index) {
    const schedule = nextSchedules[index];

    if (!schedule) {
      button.hidden = true;
      return;
    }

    button.hidden = false;
    button.dataset.date = schedule.date;
    button.dataset.time = schedule.time;

    button.textContent = schedule.day + ' '
      + schedule.time.replace(':00', 'h');

    button.setAttribute(
      'aria-label',
      displayDate(schedule.date) + ' às ' + schedule.time
    );
  });
}


// ATUALIZAR OS CARDS

function updateCards() {
  cards.forEach(function (card) {
    const appointment = getAppointment(card);

    const bookingOptions = card.querySelector('.booking-options');
    const booked = card.querySelector('.appointment-booked');

    bookingOptions.hidden = Boolean(appointment);
    booked.hidden = !appointment;

    clearSelection(card);
    generateSchedules(card);

    card.querySelector('.appointment-feedback').textContent = '';

    if (appointment) {
      card.querySelector('.booked-date').textContent =
        displayDate(appointment.data);

      card.querySelector('.booked-time').textContent =
        'Horário: ' + appointment.horario;
    }
  });
}


// ABRIR CALENDÁRIO

function openCalendar(card, isRescheduling) {
  if (!requireLogin(card)) return;

  currentCard = card;
  rescheduling = isRescheduling;

  selectedDate = null;
  selectedTime = null;

  const today = new Date();

  month = today.getMonth();
  year = today.getFullYear();

  const professional = getProfessional(card);

  document.querySelector('#calendarTitle').textContent =
    rescheduling ? 'Reagendar consulta' : 'Escolher data e horário';

  document.querySelector('#calendarProfessional').textContent =
    professional.name;

  document.querySelector('#calendarSpecialty').textContent =
    professional.specialty;

  document.querySelector('#calendarPhoto').src =
    professional.photo;

  document.querySelector('#calendarFeedback').textContent = '';

  renderCalendar();
  renderTimes();

  calendarModal.showModal();
}


// GERAR CALENDÁRIO

function renderCalendar() {
  calendarDays.innerHTML = '';

  const firstDay = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();

  const today = new Date();

  calendarMonth.textContent =
    new Date(year, month, 1).toLocaleDateString('pt-BR', {
      month: 'long',
      year: 'numeric'
    });

  document.querySelector('#previousMonth').disabled =
    year === today.getFullYear()
    && month === today.getMonth();

  // Espaços antes do primeiro dia do mês

  for (let i = 0; i < firstDay; i++) {
    const empty = document.createElement('span');

    empty.className = 'calendar-empty';

    calendarDays.appendChild(empty);
  }

  // Dias do mês

  for (let day = 1; day <= totalDays; day++) {
    const date = formatDate(new Date(year, month, day));

    const button = document.createElement('button');

    button.type = 'button';
    button.className = 'calendar-day';
    button.textContent = day;

    button.disabled =
      getAvailableTimes(currentCard, date).length === 0;

    button.setAttribute('aria-label', displayDate(date));
    button.setAttribute('aria-pressed', 'false');

    if (date === formatDate(today)) {
      button.classList.add('today');
    }

    if (date === selectedDate) {
      button.classList.add('active');
      button.setAttribute('aria-pressed', 'true');
    }

    button.addEventListener('click', function () {
      selectedDate = date;
      selectedTime = null;

      calendarDays.querySelectorAll('button').forEach(function (item) {
        item.classList.remove('active');
        item.setAttribute('aria-pressed', 'false');
      });

      button.classList.add('active');
      button.setAttribute('aria-pressed', 'true');

      renderTimes();
    });

    calendarDays.appendChild(button);
  }
}


// HORÁRIOS DO CALENDÁRIO

function renderTimes() {
  calendarTimes.innerHTML = '';

  const label = document.querySelector('#calendarDateLabel');

  if (!selectedDate) {
    label.textContent = 'Selecione uma data no calendário.';

    updateCalendarSummary();
    return;
  }

  label.textContent = displayDate(selectedDate);

  const times = getAvailableTimes(currentCard, selectedDate);

  times.forEach(function (time) {
    const button = document.createElement('button');

    button.type = 'button';
    button.className = 'calendar-time';
    button.textContent = time;

    button.setAttribute('aria-pressed', 'false');

    if (time === selectedTime) {
      button.classList.add('active');
      button.setAttribute('aria-pressed', 'true');
    }

    button.addEventListener('click', function () {
      selectedTime = time;

      calendarTimes.querySelectorAll('button').forEach(function (item) {
        item.classList.remove('active');
        item.setAttribute('aria-pressed', 'false');
      });

      button.classList.add('active');
      button.setAttribute('aria-pressed', 'true');

      updateCalendarSummary();
    });

    calendarTimes.appendChild(button);
  });

  updateCalendarSummary();
}


// RESUMO DO CALENDÁRIO

function updateCalendarSummary() {
  const summary = document.querySelector('#calendarSummary');
  const selectButton = document.querySelector('#selectCalendar');

  const selected = Boolean(selectedDate && selectedTime);

  summary.hidden = !selected;
  selectButton.disabled = !selected;

  if (selected) {
    document.querySelector('#calendarSelected').textContent =
      displayDate(selectedDate) + ' às ' + selectedTime;
  }
}


// NAVEGAÇÃO ENTRE OS MESES

function changeMonth(value) {
  const date = new Date(year, month + value, 1);
  const today = new Date();

  const currentMonth = new Date(
    today.getFullYear(),
    today.getMonth(),
    1
  );

  if (date < currentMonth) return;

  month = date.getMonth();
  year = date.getFullYear();

  selectedDate = null;
  selectedTime = null;

  renderCalendar();
  renderTimes();
}

document.querySelector('#previousMonth')
  .addEventListener('click', function () {
    changeMonth(-1);
  });

document.querySelector('#nextMonth')
  .addEventListener('click', function () {
    changeMonth(1);
  });


// CONFIRMAR SELEÇÃO DO CALENDÁRIO

document.querySelector('#selectCalendar')
  .addEventListener('click', function () {
    if (!selectedDate || !selectedTime) return;

    if (!isFuture(selectedDate, selectedTime)) {
      document.querySelector('#calendarFeedback').textContent =
        'Este horário não está mais disponível.';

      return;
    }

    calendarModal.close();

    if (rescheduling) {
      currentSchedule = {
        date: selectedDate,
        time: selectedTime
      };

      openConfirmation();
    } else {
      selectSchedule(currentCard, selectedDate, selectedTime);
    }
  });

document.querySelector('#closeCalendar')
  .addEventListener('click', function () {
    calendarModal.close();
  });

document.querySelector('#cancelCalendar')
  .addEventListener('click', function () {
    calendarModal.close();
  });


// ABRIR MODAL DE CONFIRMAÇÃO

function openConfirmation() {
  const professional = getProfessional(currentCard);

  modalProfessional.textContent = professional.name;
  modalSpecialty.textContent = professional.specialty;
  modalSchedule.textContent = currentSchedule.time;

  document.querySelector('#modalPhoto').src =
    professional.photo;

  document.querySelector('#modalDate').textContent =
    displayDate(currentSchedule.date);

  document.querySelector('#modalTitle').textContent =
    rescheduling ? 'Confirmar reagendamento' : 'Confirmar agendamento';

  document.querySelector('#confirmAppointment').textContent =
    rescheduling ? 'Confirmar alteração' : 'Confirmar consulta';

  document.querySelector('#modalFeedback').textContent = '';

  modal.showModal();
}


// SELEÇÃO DE HORÁRIOS E AGENDAMENTO

cards.forEach(function (card) {
  const schedules = card.querySelectorAll('.schedule-button');
  const appointment = card.querySelector('.appointment-button');
  const feedback = card.querySelector('.appointment-feedback');

  schedules.forEach(function (schedule) {
    schedule.addEventListener('click', function () {
      selectSchedule(
        card,
        schedule.dataset.date,
        schedule.dataset.time
      );

      schedule.classList.add('active');
      schedule.setAttribute('aria-pressed', 'true');
    });
  });

  appointment.addEventListener('click', function () {
    if (!requireLogin(card)) return;

    const date = card.dataset.selectedDate;
    const time = card.dataset.selectedTime;

    if (!date || !time) {
      feedback.classList.remove('success');
      feedback.textContent = 'Selecione um horário para continuar.';
      return;
    }

    if (!isFuture(date, time)) {
      clearSelection(card);
      generateSchedules(card);

      feedback.textContent = 'Selecione um novo horário disponível.';
      return;
    }

    currentCard = card;

    currentSchedule = {
      date: date,
      time: time
    };

    rescheduling = false;

    openConfirmation();
  });

  card.querySelector('.calendar-button')
    .addEventListener('click', function () {
      openCalendar(card, false);
    });

  card.querySelector('.reschedule-button')
    .addEventListener('click', function () {
      openCalendar(card, true);
    });

  card.querySelector('.cancel-booking-button')
    .addEventListener('click', function () {
      openCancellation(card);
    });
});


// VOLTAR OU FECHAR CONFIRMAÇÃO

document.querySelector('#cancelAppointment')
  .addEventListener('click', function () {
    modal.close();

    if (rescheduling) {
      openCalendar(currentCard, true);
    }
  });

document.querySelector('#closeAppointment')
  .addEventListener('click', function () {
    modal.close();
  });


// CONFIRMAR AGENDAMENTO OU REAGENDAMENTO

document.querySelector('#confirmAppointment')
  .addEventListener('click', function () {
    if (!currentCard || !currentSchedule) return;

    const feedback = document.querySelector('#modalFeedback');

    if (!Nexo.usuario()) {
      feedback.textContent = 'Faça login novamente para continuar.';
      return;
    }

    if (!getAvailableTimes(currentCard, currentSchedule.date)
      .includes(currentSchedule.time)) {

      feedback.textContent = 'Este horário não está mais disponível.';
      return;
    }

    const professional = getProfessional(currentCard);
    const existing = getAppointment(currentCard);

    if (existing && !rescheduling) {
      feedback.textContent = 'Você já possui uma consulta com este profissional.';
      return;
    }

    if (rescheduling && !existing) {
      feedback.textContent = 'A consulta original não está mais disponível.';
      return;
    }

    const appointments = getAppointments();

    // Evitar consultas simultâneas

    const conflict = appointments.some(function (appointment) {
      return appointment.profissionalId !== professional.id
        && appointment.data === currentSchedule.date
        && appointment.horario === currentSchedule.time;
    });

    if (conflict) {
      feedback.textContent = 'Você já possui outra consulta neste horário.';
      return;
    }

    const newAppointment = {
      id: existing ? existing.id : crypto.randomUUID(),
      profissionalId: professional.id,
      profissional: professional.name,
      especialidade: professional.specialty,
      data: currentSchedule.date,
      horario: currentSchedule.time
    };

    // Manter apenas uma consulta ativa por profissional

    const updatedAppointments = appointments.filter(function (appointment) {
      return appointment.profissionalId !== professional.id
        || !isFuture(appointment.data, appointment.horario);
    });

    updatedAppointments.push(newAppointment);

    try {
      saveAppointments(updatedAppointments);
    } catch (error) {
      feedback.textContent = 'Não foi possível salvar a consulta. Tente novamente.';
      return;
    }

    modal.close();

    updateCards();
    showSuccess(newAppointment, professional.photo);
  });


// TELA DE SUCESSO

function showSuccess(appointment, photo) {
  document.querySelector('#successTitle').textContent =
    rescheduling ? 'Consulta reagendada!' : 'Consulta agendada!';

  document.querySelector('#successMessage').textContent =
    rescheduling
      ? 'Sua consulta foi alterada com sucesso.'
      : 'Seu agendamento foi realizado com sucesso. Mais um passo no cuidado com você.';

  document.querySelector('#successProfessional').textContent =
    appointment.profissional;

  document.querySelector('#successSpecialty').textContent =
    appointment.especialidade;

  document.querySelector('#successPhoto').src = photo;

  document.querySelector('#successDate').textContent =
    displayDate(appointment.data);

  document.querySelector('#successSchedule').textContent =
    appointment.horario;

  successModal.showModal();
}

document.querySelector('#closeSuccess')
  .addEventListener('click', function () {
    successModal.close();
  });


// ABRIR MODAL DE CANCELAMENTO

function openCancellation(card) {
  if (!requireLogin(card)) return;

  const appointment = getAppointment(card);

  if (!appointment) {
    updateCards();
    return;
  }

  currentCard = card;

  document.querySelector('#cancelProfessional').textContent =
    appointment.profissional;

  document.querySelector('#cancelDate').textContent =
    appointment.data;

  document.querySelector('#cancelDate').textContent =
    displayDate(appointment.data);

  document.querySelector('#cancelSchedule').textContent =
    appointment.horario;

  document.querySelector('#cancelFeedback').textContent = '';

  cancelModal.showModal();
}


// CONFIRMAR CANCELAMENTO

document.querySelector('#confirmCancellation')
  .addEventListener('click', function () {
    if (!currentCard) return;

    const feedback = document.querySelector('#cancelFeedback');

    if (!Nexo.usuario()) {
      feedback.textContent = 'Faça login novamente para continuar.';
      return;
    }

    const appointment = getAppointment(currentCard);

    if (!appointment) {
      cancelModal.close();
      updateCards();
      return;
    }

    const appointments = getAppointments().filter(function (item) {
      return item.id !== appointment.id;
    });

    try {
      saveAppointments(appointments);
    } catch (error) {
      feedback.textContent = 'Não foi possível cancelar a consulta.';
      return;
    }

    cancelModal.close();

    updateCards();

    const cardFeedback = currentCard.querySelector('.appointment-feedback');

    cardFeedback.textContent = 'Consulta cancelada com sucesso.';
    cardFeedback.classList.add('success');
  });

document.querySelector('#keepAppointment')
  .addEventListener('click', function () {
    cancelModal.close();
  });

document.querySelector('#closeCancel')
  .addEventListener('click', function () {
    cancelModal.close();
  });


// LIMPAR DADOS TEMPORÁRIOS

function resetTemporaryData() {
  currentCard = null;
  currentSchedule = null;
  selectedDate = null;
  selectedTime = null;
  rescheduling = false;
}

successModal.addEventListener('close', function () {
  resetTemporaryData();
});


// INICIALIZAÇÃO DA PÁGINA

updateCards();

window.addEventListener('pageshow', function () {
  updateCards();
});


// MENU PERSONALIZADO DA CONTA

(function () {

  const header = document.querySelector('.desktop-header');

  if (!header) return;

  const avatarOriginal = header.querySelector('.profile-avatar');

  if (!avatarOriginal) return;

  const usuario = Nexo.usuario();


  // Atualizar a sessão ao retornar para a página

  window.addEventListener('pageshow', function () {

    const usuarioAtual = Nexo.usuario();

    if (usuarioAtual?.id !== usuario?.id) {
      window.location.reload();
    }

  });


  // Preservar o comportamento original para visitantes

  if (!usuario) return;


  // Criar o menu da conta

  const menuConta = document.createElement('div');

  menuConta.className = 'account-menu';

  menuConta.innerHTML = `

    <button
      type="button"
      class="account-toggle"
      aria-label="Minha conta"
      aria-expanded="false"
      aria-controls="accountDropdown"
    >

      <span
        class="account-avatar"
        aria-hidden="true"
      ></span>

      <span class="account-info">
        <span class="account-name"></span>
        <span class="account-label">Minha conta</span>
      </span>

      <svg
        class="account-chevron"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="m6 9 6 6 6-6"/>
      </svg>

    </button>

    <div
      class="account-dropdown"
      id="accountDropdown"
      hidden
    >

      <a href="perfil.html">

        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="8" r="4"/>
          <path d="M4 21v-2a8 8 0 0 1 16 0v2"/>
        </svg>

        Meu perfil

      </a>

      <a href="../index.html#nexo-agenda">

        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <rect x="3" y="5" width="18" height="16" rx="2"/>
          <path d="M16 3v4M8 3v4M3 10h18"/>
        </svg>

        Minha agenda

      </a>

      <div class="account-divider"></div>

      <button
        type="button"
        class="account-logout"
      >

        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M10 17l5-5-5-5"/>
          <path d="M15 12H3"/>
          <path d="M14 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5"/>
        </svg>

        Sair da conta

      </button>

    </div>

  `;

  avatarOriginal.replaceWith(menuConta);


  // Elementos do menu

  const toggle = menuConta.querySelector('.account-toggle');
  const dropdown = menuConta.querySelector('.account-dropdown');
  const avatar = menuConta.querySelector('.account-avatar');
  const nome = menuConta.querySelector('.account-name');
  const sair = menuConta.querySelector('.account-logout');


  // Atualizar nome e avatar

  function atualizarMenuConta(conta) {

    const primeiroNome = conta.nome.trim().split(/\s+/)[0];

    nome.textContent = 'Olá, ' + primeiroNome + '!';

    toggle.setAttribute(
      'aria-label',
      'Minha conta de ' + primeiroNome
    );

    desenharAvatar(avatar, conta);

  }

  atualizarMenuConta(usuario);


  // Abrir ou fechar o menu

  function definirMenuConta(aberto) {

    dropdown.hidden = !aberto;

    toggle.setAttribute(
      'aria-expanded',
      String(aberto)
    );

  }

  toggle.addEventListener('click', function () {

    const aberto =
      toggle.getAttribute('aria-expanded') === 'true';

    definirMenuConta(!aberto);

  });


  // Fechar ao clicar fora

  document.addEventListener('click', function (event) {

    if (!menuConta.contains(event.target)) {
      definirMenuConta(false);
    }

  });


  // Fechar com a tecla Escape

  document.addEventListener('keydown', function (event) {

    if (
      event.key === 'Escape' &&
      toggle.getAttribute('aria-expanded') === 'true'
    ) {

      definirMenuConta(false);

      toggle.focus();

    }

  });


  // Fechar ao selecionar um link

  dropdown.querySelectorAll('a').forEach(function (link) {

    link.addEventListener('click', function () {

      definirMenuConta(false);

    });

  });


  // Encerrar sessão

  sair.addEventListener('click', function () {

    Nexo.sair();

    window.location.replace('../index.html');

  });


  // Atualizar informações ao retornar para a página

  window.addEventListener('pageshow', function () {

    const usuarioAtual = Nexo.usuario();

    if (!usuarioAtual || usuarioAtual.id !== usuario.id) {
      return;
    }

    aplicarConta();

    atualizarMenuConta(usuarioAtual);

    definirMenuConta(false);

  });

})();
