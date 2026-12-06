/* login.js - Behaviour of the login / register page (index.html) */

// Already logged in? Skip straight to the dashboard.
if (currentUser()) location.replace('dashboard.html');

const $ = id => document.getElementById(id);
const alertBox = $('authAlert');

/** Show a Bootstrap alert above the forms. type: 'danger' | 'success' */
function showAlert(type, msg) {
  alertBox.className = 'alert alert-' + type;
  alertBox.textContent = msg;
}
function clearErrors() {
  alertBox.className = 'alert d-none';
  ['loginUser', 'loginPass'].forEach(id => $(id).classList.remove('is-invalid'));
}

// Show / hide password
$('togglePass').addEventListener('click', () => {
  const input = $('loginPass');
  const show = input.type === 'password';
  input.type = show ? 'text' : 'password';
  $('togglePass').innerHTML = `<i class="bi ${show ? 'bi-eye-slash' : 'bi-eye'}"></i>`;
});

// LOGIN submit
$('loginForm').addEventListener('submit', async e => {
  e.preventDefault();
  clearErrors();
  const username = $('loginUser').value, password = $('loginPass').value;

  // Empty-field validation
  let bad = false;
  if (!username.trim()) { $('loginUserErr').textContent = 'Please enter your username.'; $('loginUser').classList.add('is-invalid'); bad = true; }
  if (!password) { $('loginPassErr').textContent = 'Please enter your password.'; $('loginPass').classList.add('is-invalid'); bad = true; }
  if (bad) return;

  // Credential check
  try {
    const result = await login(username, password);
    if (result.ok) { location.href = 'dashboard.html'; return; }
    showAlert('danger', 'Invalid username or password.');
    const field = result.field === 'username' ? 'loginUser' : 'loginPass';
    $(field + 'Err').textContent = result.error;
    $(field).classList.add('is-invalid');
  } catch (err) {
    showFatalError(err);
  }
});

// REGISTER submit
$('registerForm').addEventListener('submit', async e => {
  e.preventDefault();
  clearErrors();
  try {
    const result = await register({
      name: $('regName').value, username: $('regUser').value,
      password: $('regPass').value, confirm: $('regConfirm').value
    });
    if (!result.ok) { showAlert('danger', result.error); return; }
    // Success: jump to the login tab with the username pre-filled
    $('loginUser').value = $('regUser').value;
    $('loginPass').value = '';
    $('registerForm').reset();
    bootstrap.Tab.getOrCreateInstance($('tab-login')).show();
    showAlert('success', 'Account created! Please log in.');
  } catch (err) {
    showFatalError(err);
  }
});
