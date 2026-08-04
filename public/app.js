// BodySculpt Profile Manager
let profileState = {
  unitSystem: 'metric',
  sex: 'male',
  weight: 75,
  height: 175,
  heightFt: 5,
  heightIn: 9,
  age: 28,
  activity: '1.375',
  bodyShape: 'apple',
  pathway: 'A',
  targetChange: -10,
  timeframe: 10,
  physiqueGoal: 'slim',
  macroSliderVal: 30,
  theme: 'indigo',
  loggedMeals: []
};

const workoutDatabase = {
  apple: [
    { name: 'Weighted Ab Wheel', area: 'Core', sets: 4, reps: '8-12', rest: '90s' },
    { name: 'Cable Oblique Crunches', area: 'Obliques', sets: 3, reps: '12-15', rest: '60s' },
    { name: 'Incline Dumbbell Press', area: 'Chest', sets: 4, reps: '8-10', rest: '90s' },
    { name: 'Barbell Back Squats', area: 'Legs', sets: 4, reps: '6-8', rest: '120s' },
    { name: 'Rowing Machine', area: 'Cardio', sets: 1, reps: '15 mins', rest: 'N/A' }
  ],
  pear: [
    { name: 'Bulgarian Split Squats', area: 'Glutes/Quads', sets: 4, reps: '10-12', rest: '90s' },
    { name: 'Leg Press', area: 'Quads', sets: 4, reps: '8-10', rest: '90s' },
    { name: 'Romanian Deadlifts', area: 'Hamstrings', sets: 4, reps: '8-10', rest: '90s' },
    { name: 'Cable Kickbacks', area: 'Glutes', sets: 3, reps: '12-15', rest: '60s' },
    { name: 'Stairmaster', area: 'Cardio', sets: 1, reps: '20 mins', rest: 'N/A' }
  ],
  rectangle: [
    { name: 'Incline Dumbbell Press', area: 'Upper Chest', sets: 4, reps: '8-10', rest: '90s' },
    { name: 'Barbell Rows', area: 'Back', sets: 4, reps: '6-8', rest: '120s' },
    { name: 'Dumbbell Flyes', area: 'Chest', sets: 3, reps: '10-12', rest: '60s' },
    { name: 'Barbell Squats', area: 'Legs', sets: 4, reps: '8-10', rest: '90s' },
    { name: 'Cycling', area: 'Cardio', sets: 1, reps: '20 mins', rest: 'N/A' }
  ],
  inverted_triangle: [
    { name: 'Bulgarian Split Squats', area: 'Legs', sets: 4, reps: '10-12', rest: '90s' },
    { name: 'Leg Press', area: 'Quads', sets: 4, reps: '8-10', rest: '90s' },
    { name: 'Leg Curls', area: 'Hamstrings', sets: 3, reps: '10-12', rest: '60s' },
    { name: 'Calf Raises', area: 'Calves', sets: 3, reps: '15-20', rest: '45s' },
    { name: 'Treadmill Sprint', area: 'Cardio', sets: 1, reps: '15 mins', rest: 'N/A' }
  ],
  hourglass: [
    { name: 'Compound Lifts Day', area: 'Full Body', sets: 3, reps: 'Varied', rest: '90s' },
    { name: 'Barbell Squats', area: 'Legs', sets: 4, reps: '8-10', rest: '90s' },
    { name: 'Barbell Bench Press', area: 'Chest', sets: 4, reps: '8-10', rest: '90s' },
    { name: 'Barbell Rows', area: 'Back', sets: 4, reps: '8-10', rest: '90s' },
    { name: 'Elliptical', area: 'Cardio', sets: 1, reps: '20 mins', rest: 'N/A' }
  ],
  triangle: [
    { name: 'Dumbbell Shoulder Press', area: 'Shoulders', sets: 4, reps: '8-10', rest: '90s' },
    { name: 'Lateral Raises', area: 'Shoulders', sets: 3, reps: '12-15', rest: '60s' },
    { name: 'Incline Dumbbell Press', area: 'Upper Chest', sets: 4, reps: '8-10', rest: '90s' },
    { name: 'Barbell Rows', area: 'Back', sets: 4, reps: '8-10', rest: '90s' },
    { name: 'Light Cardio', area: 'Cardio', sets: 1, reps: '15 mins', rest: 'N/A' }
  ]
};

// Calculate BMR
function calculateBMR() {
  const weight = profileState.weight;
  const height = profileState.height;
  const age = profileState.age;
  const sex = profileState.sex;
  
  let bmr;
  if (sex === 'male') {
    bmr = 10 * weight + 6.25 * height - 5 * age + 5;
  } else {
    bmr = 10 * weight + 6.25 * height - 5 * age - 161;
  }
  return Math.round(bmr);
}

// Calculate TDEE
function calculateTDEE() {
  const bmr = calculateBMR();
  const activityMultiplier = parseFloat(profileState.activity);
  return Math.round(bmr * activityMultiplier);
}

// Calculate target calories
function calculateTargetCalories() {
  const tdee = calculateTDEE();
  const bmr = calculateBMR();
  
  if (profileState.pathway === 'A') {
    const dailyDeficit = Math.round((profileState.targetChange * 3500) / (profileState.timeframe * 7));
    return Math.max(bmr + 200, tdee + dailyDeficit);
  } else {
    if (profileState.physiqueGoal === 'slim') return Math.round(tdee - 350);
    if (profileState.physiqueGoal === 'fit') return Math.round(tdee - 250);
    return Math.round(tdee - 150);
  }
}

// Calculate macros
function calculateMacros() {
  const targetCals = calculateTargetCalories();
  const weight = profileState.weight;
  const macroSlider = profileState.macroSliderVal;
  
  const proteinG = Math.round(weight * 2.0);
  const proteinCals = proteinG * 4;
  
  const remainingCals = targetCals - proteinCals;
  const fatPercent = macroSlider / 100;
  const carbPercent = 1 - fatPercent;
  
  const fatCals = Math.round(remainingCals * fatPercent);
  const carbCals = remainingCals - fatCals;
  
  const fatG = Math.round(fatCals / 9);
  const carbG = Math.round(carbCals / 4);
  
  return {
    protein: { g: proteinG, kcal: proteinCals },
    carbs: { g: carbG, kcal: carbCals },
    fat: { g: fatG, kcal: fatCals },
    total: targetCals
  };
}

// Render dashboard
function renderDashboard() {
  const bmr = calculateBMR();
  const tdee = calculateTDEE();
  const targetCals = calculateTargetCalories();
  const macros = calculateMacros();
  
  document.getElementById('target-calories').textContent = targetCals.toLocaleString();
  document.getElementById('bmr-value').textContent = bmr.toLocaleString() + ' kcal';
  document.getElementById('tdee-value').textContent = tdee.toLocaleString() + ' kcal';
  
  const adjustment = targetCals - tdee;
  document.getElementById('adjustment-value').textContent = (adjustment < 0 ? '' : '+') + adjustment + ' kcal';
  document.getElementById('goal-badge').textContent = adjustment < 0 ? 'Weight Loss' : 'Weight Gain';
  
  const circumference = 2 * Math.PI * 50;
  const progress = Math.max(0, Math.min(100, (targetCals / tdee) * 100));
  const strokeDashoffset = circumference - (progress / 100) * circumference;
  const ring = document.getElementById('calorie-progress');
  if (ring) ring.style.strokeDashoffset = strokeDashoffset;
  
  document.getElementById('protein-g').textContent = macros.protein.g + 'g';
  document.getElementById('protein-kcal').textContent = macros.protein.kcal + ' kcal';
  document.getElementById('carbs-g').textContent = macros.carbs.g + 'g';
  document.getElementById('carbs-kcal').textContent = macros.carbs.kcal + ' kcal';
  document.getElementById('fat-g').textContent = macros.fat.g + 'g';
  document.getElementById('fat-kcal').textContent = macros.fat.kcal + ' kcal';
  
  updateRemaining();
  
  const stepRangeMin = Math.round(tdee / 25);
  const stepRangeMax = Math.round(tdee / 20);
  document.getElementById('step-range-val').textContent = stepRangeMin.toLocaleString() + ' - ' + stepRangeMax.toLocaleString();
  
  const workouts = workoutDatabase[profileState.bodyShape] || workoutDatabase.apple;
  const exerciseBody = document.getElementById('exercise-list-body');
  exerciseBody.innerHTML = '';
  workouts.forEach(ex => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td><strong>${ex.name}</strong></td><td>${ex.area}</td><td>${ex.sets}</td><td>${ex.reps}</td><td>${ex.rest}</td>`;
    exerciseBody.appendChild(tr);
  });
  
  document.getElementById('cheat-cap-val').textContent = bmr;
  
  if (typeof lucide !== 'undefined') lucide.createIcons();
}

function updateRemaining() {
  const macros = calculateMacros();
  const logged = profileState.loggedMeals.reduce((acc, meal) => ({
    kcal: acc.kcal + meal.kcal,
    p: acc.p + meal.p,
    c: acc.c + meal.c,
    f: acc.f + meal.f
  }), { kcal: 0, p: 0, c: 0, f: 0 });
  
  const remaining = {
    kcal: Math.max(0, macros.total - logged.kcal),
    p: Math.max(0, macros.protein.g - logged.p),
    c: Math.max(0, macros.carbs.g - logged.c),
    f: Math.max(0, macros.fat.g - logged.f)
  };
  
  document.getElementById('rem-kcal').textContent = remaining.kcal + ' kcal';
  document.getElementById('rem-p').textContent = remaining.p + 'g';
  document.getElementById('rem-c').textContent = remaining.c + 'g';
  document.getElementById('rem-f').textContent = remaining.f + 'g';
}

function addMealToLog() {
  const mealName = document.getElementById('meal-name').value;
  const p = parseInt(document.getElementById('meal-p').value) || 0;
  const c = parseInt(document.getElementById('meal-c').value) || 0;
  const f = parseInt(document.getElementById('meal-f').value) || 0;
  
  if (!mealName || (p === 0 && c === 0 && f === 0)) {
    alert('Please enter meal name and at least one macro value');
    return;
  }
  
  const kcal = p * 4 + c * 4 + f * 9;
  profileState.loggedMeals.push({ mealName, p, c, f, kcal });
  
  fetch('/api/state', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(profileState)
  });
  
  document.getElementById('meal-name').value = '';
  document.getElementById('meal-p').value = '';
  document.getElementById('meal-c').value = '';
  document.getElementById('meal-f').value = '';
  
  updateMealLog();
}

function updateMealLog() {
  const logList = document.getElementById('meal-log-list');
  logList.innerHTML = '';
  
  if (profileState.loggedMeals.length === 0) {
    logList.innerHTML = '<li class="empty-log-msg">No meals logged yet. Use the form on the left.</li>';
  } else {
    profileState.loggedMeals.forEach((meal, idx) => {
      const li = document.createElement('li');
      li.className = 'meal-log-item';
      li.innerHTML = `<div class="meal-log-info"><div class="meal-log-name">${meal.mealName}</div><div class="meal-log-macros">P: ${meal.p}g | C: ${meal.c}g | F: ${meal.f}g</div></div><div class="meal-log-kcal">${meal.kcal} kcal</div><button class="meal-log-remove" onclick="removeMeal(${idx})">✕</button>`;
      logList.appendChild(li);
    });
  }
  updateRemaining();
}

function removeMeal(idx) {
  profileState.loggedMeals.splice(idx, 1);
  fetch('/api/state', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(profileState)
  });
  updateMealLog();
}

function loadProfile() {
  fetch('/api/state')
    .then(res => res.json())
    .then(state => {
      Object.assign(profileState, state);
      renderDashboard();
    })
    .catch(() => renderDashboard());
}

// Event listeners
document.querySelectorAll('input[name="unit-system"], input[name="sex"], input[name="body-shape"], input[name="pathway"], input[name="physique-goal"]').forEach(el => {
  el.addEventListener('change', () => {
    syncState();
    renderDashboard();
  });
});

['weight', 'height', 'height-ft', 'height-in', 'age', 'activity', 'target-change', 'timeframe'].forEach(id => {
  const el = document.getElementById(id);
  if (el) el.addEventListener('change', () => {
    syncState();
    renderDashboard();
  });
});

const macroSlider = document.getElementById('macro-split-slider');
if (macroSlider) {
  macroSlider.addEventListener('input', (e) => {
    profileState.macroSliderVal = parseInt(e.target.value);
    renderDashboard();
    fetch('/api/state', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profileState)
    });
  });
}

document.getElementById('add-meal-btn')?.addEventListener('click', addMealToLog);
document.getElementById('reset-meals-btn')?.addEventListener('click', () => {
  profileState.loggedMeals = [];
  fetch('/api/state', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(profileState)
  });
  updateMealLog();
});

function syncState() {
  profileState.unitSystem = document.querySelector('input[name="unit-system"]:checked').value;
  profileState.sex = document.querySelector('input[name="sex"]:checked').value;
  profileState.weight = parseFloat(document.getElementById('weight').value) || 75;
  profileState.height = parseFloat(document.getElementById('height').value) || 175;
  profileState.heightFt = parseInt(document.getElementById('height-ft').value) || 5;
  profileState.heightIn = parseInt(document.getElementById('height-in').value) || 9;
  profileState.age = parseInt(document.getElementById('age').value) || 28;
  profileState.activity = document.getElementById('activity').value;
  profileState.bodyShape = document.querySelector('input[name="body-shape"]:checked').value;
  profileState.pathway = document.querySelector('input[name="pathway"]:checked').value;
  profileState.targetChange = parseInt(document.getElementById('target-change').value) || -10;
  profileState.timeframe = parseInt(document.getElementById('timeframe').value) || 10;
  profileState.physiqueGoal = document.querySelector('input[name="physique-goal"]:checked').value;
  
  fetch('/api/state', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(profileState)
  });
}

document.addEventListener('DOMContentLoaded', loadProfile);
