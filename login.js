/* ==========================================================================
   ROXAS COMMUNITY HOSPITAL - LOGIN SYSTEM ENGINE (script1.js)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const passwordInput = document.getElementById("password");
  const eyeBtn = document.querySelector(".show-password");
  const loginForm = document.querySelector("form");
  const emergencyBtn = document.querySelector(".emergency-btn");
  const roleSelect = document.getElementById("role-select");
  const usernameInput = document.querySelector("input[type=text]");

  // 1. Password Visibility Toggle (Show / Hide)
  if (passwordInput && eyeBtn) {
    eyeBtn.addEventListener("click", () => {
      if (passwordInput.type === "password") {
        passwordInput.type = "text";
        eyeBtn.innerHTML = '<i class="fa-regular fa-eye-slash"></i>';
      } else {
        passwordInput.type = "password";
        eyeBtn.innerHTML = '<i class="fa-regular fa-eye"></i>';
      }
    });
  }

  // 2. Form Submission & Authentication Handling
  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault(); // Prevent page refresh

      const username = usernameInput ? usernameInput.value.trim() : "";
      const pass = passwordInput ? passwordInput.value : "";
      const role = roleSelect ? roleSelect.value : "";

      // System Credentials Configuration
      const adminUser = "admin";
      const adminPass = "madsbayot";

      // Validation Checks
      if (!role) {
        alert("Please select a system role before signing in.");
        return;
      }

      if (username === adminUser && pass === adminPass) {
        alert(`Login Successful as ${role.toUpperCase()}!`);
        
        // Save session data if needed
        localStorage.setItem("hospital_user_role", role);
        localStorage.setItem("hospital_username", username);

        // Redirect to main hospital dashboard
        window.location.href = "dashb.html";
      } else {
        alert("Invalid Username or Password. Please try again.");
      }
    });
  }

  // 3. Emergency Access Quick Bypass Handler
  if (emergencyBtn) {
    emergencyBtn.addEventListener("click", () => {
      const pin = prompt("EMERGENCY OVERRIDE:\nEnter Emergency Bypass PIN:");
      if (pin !== null && pin.trim() !== "") {
        alert("Emergency Access Granted. Redirecting to Triage Station...");
        localStorage.setItem("hospital_user_role", "emergency_medic");
        window.location.href = "index.html?mode=emergency";
      }
    });
  }
});