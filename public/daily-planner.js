const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const calendarGrid = document.getElementById('calendar-grid');
const selectedDayTitle = document.getElementById('selected-day-title');
const foodPlanInput = document.getElementById('food-plan-input');
const notesInput = document.getElementById('notes-input');
const exerciseList = document.getElementById('exercise-list');
const newExerciseInput = document.getElementById('new-exercise-input');
const addExerciseBtn = document.getElementById('add-exercise-btn');
const skipDayBtn = document.getElementById('skip-day-btn');
const completeDayBtn = document.getElementById('complete-day-btn');
const mealLogList = document.getElementById('meal-log-list');
const newMealInput = document.getElementById('new-meal-input');
const addMealBtn = document.getElementById('add-meal-btn');
const totalCaloriesDisplay = document.getElementById('total-calories');

let schedule = [];
let selectedDayIndex = 0;

function createEmptyDay(index) {
  return {
    day: days[index],
    status: 'pending',
    foodPlan: 'Protein + vegetables + healthy carbs',
    notes: 'Keep hydration high and rest well.',
    exercises: [
      'Morning walk',
      'Bodyweight circuit',
      'Stretching'
    ],
    loggedMeals: []
  };
}

function loadSchedule() {
  fetch('/api/state')
    .then((res) => res.json())
    .then((state) => {
      if (state && Array.isArray(state.dailySchedule)) {
        schedule = state.dailySchedule;
      } else {
        schedule = days.map((_, index) => createEmptyDay(index));
      }
      if (!schedule.length) {
        schedule = days.map((_, index) => createEmptyDay(index));
      }
      // Ensure all days have exercises and loggedMeals
      schedule = schedule.map((day, index) => ({
        ...day,
        exercises: day.exercises && day.exercises.length > 0 ? day.exercises : ['Morning walk', 'Bodyweight circuit', 'Stretching'],
        loggedMeals: day.loggedMeals || []
      }));
      renderCalendar();
      renderDayDetails();
    })
    .catch(() => {
      schedule = days.map((_, index) => createEmptyDay(index));
      renderCalendar();
      renderDayDetails();
    });
}

function saveSchedule() {
  fetch('/api/state')
    .then((res) => res.json())
    .then((state) => {
      const updatedState = { ...state, dailySchedule: schedule };
      return fetch('/api/state', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedState)
      });
    })
    .catch(() => {
      fetch('/api/state', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dailySchedule: schedule })
      });
    });
}

function renderCalendar() {
  calendarGrid.innerHTML = '';
  schedule.forEach((entry, index) => {
    const card = document.createElement('button');
    card.className = `calendar-day ${index === selectedDayIndex ? 'active' : ''}`;
    card.type = 'button';
    card.innerHTML = `
      <span class="day-name">${entry.day}</span>
      <span class="day-status ${entry.status}">${entry.status}</span>
    `;
    card.addEventListener('click', () => {
      selectedDayIndex = index;
      renderCalendar();
      renderDayDetails();
    });
    calendarGrid.appendChild(card);
  });
}

function renderDayDetails() {
  const entry = schedule[selectedDayIndex] || schedule[0];
  if (!entry) return;
  selectedDayTitle.textContent = entry.day;
  foodPlanInput.value = entry.foodPlan || '';
  notesInput.value = entry.notes || '';
  exerciseList.innerHTML = '';
  entry.exercises.forEach((exercise) => {
    const li = document.createElement('li');
    li.className = 'exercise-item';
    li.innerHTML = `
      <span>${exercise}</span>
      <button type="button" class="remove-exercise" data-exercise="${exercise}">✕</button>
    `;
    li.querySelector('.remove-exercise').addEventListener('click', () => {
      entry.exercises = entry.exercises.filter((item) => item !== exercise);
      saveSchedule();
      renderDayDetails();
    });
    exerciseList.appendChild(li);
  });
  renderMealLog();
}

function renderMealLog() {
  const entry = schedule[selectedDayIndex] || schedule[0];
  if (!entry) return;
  
  mealLogList.innerHTML = '';
  let totalCals = 0;
  
  if (!entry.loggedMeals) entry.loggedMeals = [];
  
  entry.loggedMeals.forEach((meal, index) => {
    const li = document.createElement('li');
    li.className = 'meal-item';
    const mealText = typeof meal === 'string' ? meal : `${meal.name} - ${meal.calories}cal`;
    li.innerHTML = `
      <span>${mealText}</span>
      <button type="button" class="remove-meal" data-index="${index}">✕</button>
    `;
    li.querySelector('.remove-meal').addEventListener('click', () => {
      entry.loggedMeals.splice(index, 1);
      saveSchedule();
      renderMealLog();
    });
    mealLogList.appendChild(li);
    
    // Extract calories
    const calorieMatch = typeof meal === 'string' ? meal.match(/(\d+)\s*cal/i) : null;
    const mealCals = calorieMatch ? parseInt(calorieMatch[1]) : (meal.calories || 0);
    totalCals += mealCals;
  });
  
  totalCaloriesDisplay.textContent = totalCals;
}

function updateSelectedDay() {
  const entry = schedule[selectedDayIndex] || schedule[0];
  if (!entry) return;
  entry.foodPlan = foodPlanInput.value;
  entry.notes = notesInput.value;
  saveSchedule();
}

function skipCurrentDay() {
  const entry = schedule[selectedDayIndex] || schedule[0];
  if (!entry) return;

  entry.status = 'skipped';
  const nextIndex = (selectedDayIndex + 1) % schedule.length;
  const nextEntry = schedule[nextIndex];

  if (nextEntry) {
    nextEntry.foodPlan = entry.foodPlan;
    nextEntry.notes = entry.notes;
    nextEntry.exercises = [...entry.exercises];
    nextEntry.loggedMeals = [];
    nextEntry.status = 'pending';
  }

  selectedDayIndex = nextIndex;
  saveSchedule();
  renderCalendar();
  renderDayDetails();
}

function completeCurrentDay() {
  const entry = schedule[selectedDayIndex] || schedule[0];
  if (!entry) return;
  entry.status = 'done';
  saveSchedule();
  renderCalendar();
}

foodPlanInput.addEventListener('input', updateSelectedDay);
notesInput.addEventListener('input', updateSelectedDay);
addExerciseBtn.addEventListener('click', () => {
  const value = newExerciseInput.value.trim();
  if (!value) return;
  const entry = schedule[selectedDayIndex] || schedule[0];
  entry.exercises.push(value);
  newExerciseInput.value = '';
  saveSchedule();
  renderDayDetails();
});
addMealBtn.addEventListener('click', () => {
  const value = newMealInput.value.trim();
  if (!value) return;
  const entry = schedule[selectedDayIndex] || schedule[0];
  if (!entry.loggedMeals) entry.loggedMeals = [];
  entry.loggedMeals.push(value);
  newMealInput.value = '';
  saveSchedule();
  renderMealLog();
});
skipDayBtn.addEventListener('click', skipCurrentDay);
completeDayBtn.addEventListener('click', completeCurrentDay);

loadSchedule();
