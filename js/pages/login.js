const loginForm = document.getElementById('loginForm');
const loginInputs = loginForm.querySelectorAll('input');
const errorMessage = document.getElementById('errorMessage');

loginForm.addEventListener('input', () => {
  loginInputs.forEach(input => {
    input.classList.add('login-input-border');
    input.classList.remove('passwordWrong');
  });
  errorMessage.style.display = 'none';
});

loginForm.addEventListener('submit', event => {
  event.preventDefault();
  const name = document.getElementById('userName').value.trim();
  const password = document.getElementById('staffPassword').value;

  if (name === 'Abhiram' && password === 'MyPassword') {
    sessionStorage.setItem('currentUser', JSON.stringify({ name }));
    window.location.href = 'dashboard.html';
    return;
  }

  loginInputs.forEach(input => {
    input.classList.add('passwordWrong');
    input.classList.remove('login-input-border');
  });
  errorMessage.style.display = 'block';
});