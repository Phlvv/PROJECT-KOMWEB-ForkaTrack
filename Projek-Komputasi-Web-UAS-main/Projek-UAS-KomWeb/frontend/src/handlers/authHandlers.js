// Event listener untuk form Login & form Tambah Akun Pengurus Baru

import { loginRequest, registerUserRequest } from "../api/endpoints.js";
import { state, saveSession, setNotice } from "../state/store.js";

export function bindAuthEvents(actions) {
  document
    .getElementById("login-form")
    ?.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        const identifier = document.getElementById("login-identifier").value;
        const password = document.getElementById("login-pass").value;
        const res = await loginRequest(identifier, password);

        saveSession(res.token, res.user);
        state.view = "dashboard";
        setNotice("info", `Selamat datang, ${res.user.nama_lengkap}!`);
        actions.loadInternalData();
      } catch (err) {
        setNotice("error", err.message);
        actions.render();
      }
    });

  const regRoleSelect = document.getElementById("reg-role");
  const regDeptSelect = document.getElementById("reg-dept");

  const syncRegisterDept = () => {
    if (!regRoleSelect || !regDeptSelect) return;
    if (regRoleSelect.value === "koordinator_mahasiswa") {
      regDeptSelect.value = "";
      regDeptSelect.disabled = true;
      regDeptSelect.required = false;
    } else if (regRoleSelect.value === "kepala_departemen") {
      regDeptSelect.disabled = false;
      regDeptSelect.required = true;
    } else {
      regDeptSelect.disabled = false;
      regDeptSelect.required = false;
    }
  };

  if (regRoleSelect) {
    syncRegisterDept();
    regRoleSelect.addEventListener("change", syncRegisterDept);
  }

  document
    .getElementById("form-register-user")
    ?.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        const role = document.getElementById("reg-role").value;
        const deptVal = document.getElementById("reg-dept").value;
        const res = await registerUserRequest({
          nim: document.getElementById("reg-nim").value,
          nama_lengkap: document.getElementById("reg-nama").value,
          email: document.getElementById("reg-email").value,
          password: document.getElementById("reg-pass").value,
          role,
          department_id:
            role === "koordinator_mahasiswa" || !deptVal
              ? null
              : Number(deptVal),
        });

        setNotice(
          "info",
          `Akun "${res.data?.email || ""}" berhasil dibuat dan siap digunakan login.`,
        );
        actions.loadInternalData();
      } catch (err) {
        if (actions.handleAuthError(err)) return;
        setNotice("error", err.message);
        actions.render();
      }
    });
}
