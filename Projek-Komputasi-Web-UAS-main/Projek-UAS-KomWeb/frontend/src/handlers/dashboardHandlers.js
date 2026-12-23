// Event listener untuk form Proker, Kegiatan, RAB, Upload Dokumen, Approval, & Riwayat

import {
  createProker,
  createKegiatan,
  createAnggaran,
  uploadDokumentasi,
  submitApproval,
  reviewApproval,
  fetchApprovalHistory,
} from "../api/endpoints.js";
import { state, setNotice } from "../state/store.js";

export function bindDashboardEvents(actions) {
  document
    .getElementById("form-proker")
    ?.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        const deptVal = document.getElementById("proker-dept")?.value;
        const payload = {
          nama_proker: document.getElementById("proker-nama").value,
          deskripsi: document.getElementById("proker-desc").value,
          tujuan: document.getElementById("proker-tujuan").value,
          periode_tahun: "2026/2027",
        };
        if (deptVal) payload.department_id = Number(deptVal);

        await createProker(payload);
        setNotice("info", "Program kerja baru berhasil ditambahkan.");
        actions.loadInternalData();
      } catch (err) {
        if (actions.handleAuthError(err)) return;
        setNotice("error", err.message);
        actions.render();
      }
    });

  document
    .getElementById("form-kegiatan")
    ?.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        const prokerSelect = document.getElementById("keg-proker-id");
        const selectedOption = prokerSelect.options[prokerSelect.selectedIndex];
        const deptId = selectedOption?.dataset?.deptId
          ? Number(selectedOption.dataset.deptId)
          : undefined;

        const payload = {
          program_kerja_id: Number(prokerSelect.value),
          nama_kegiatan: document.getElementById("keg-nama").value,
          deskripsi: document.getElementById("keg-desc").value,
          tujuan: document.getElementById("keg-tujuan").value,
          tanggal_mulai: document.getElementById("keg-mulai").value,
          tanggal_selesai: document.getElementById("keg-selesai").value,
          lokasi: document.getElementById("keg-lokasi").value,
          status_pelaksanaan: "direncanakan",
        };
        if (deptId) payload.department_id = deptId;

        await createKegiatan(payload);
        setNotice(
          "info",
          "Kegiatan baru berhasil ditambahkan dengan status DRAFT.",
        );
        actions.loadInternalData();
      } catch (err) {
        if (actions.handleAuthError(err)) return;
        setNotice("error", err.message);
        actions.render();
      }
    });

  document
    .getElementById("form-anggaran")
    ?.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        await createAnggaran(document.getElementById("ang-keg-id").value, {
          kategori_anggaran: document.getElementById("ang-kategori").value,
          nama_item: document.getElementById("ang-item").value,
          jumlah_rab: Number(document.getElementById("ang-rab").value),
          jumlah_realisasi: Number(document.getElementById("ang-real").value),
          keterangan: document.getElementById("ang-ket").value,
        });
        setNotice("info", "Item anggaran RAB & Realisasi berhasil disimpan.");
        actions.loadInternalData();
      } catch (err) {
        if (actions.handleAuthError(err)) return;
        setNotice("error", err.message);
        actions.render();
      }
    });

  document.getElementById("form-dok")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      const file = document.getElementById("dok-file").files[0];
      if (!file) {
        setNotice("error", "Silakan pilih file bukti terlebih dahulu.");
        actions.render();
        return;
      }

      const formData = new FormData();
      formData.append(
        "jenis_dokumen",
        document.getElementById("dok-jenis").value,
      );
      formData.append(
        "judul_dokumen",
        document.getElementById("dok-judul").value,
      );
      formData.append("berkas", file);

      await uploadDokumentasi(
        document.getElementById("dok-keg-id").value,
        formData,
      );
      setNotice("info", "Dokumen bukti nota/LPJ berhasil diunggah.");
      actions.loadInternalData();
    } catch (err) {
      if (actions.handleAuthError(err)) return;
      setNotice("error", err.message);
      actions.render();
    }
  });

  document.querySelectorAll(".btn-submit-approval").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        await submitApproval(btn.dataset.id);
        setNotice("info", "Kegiatan berhasil diajukan untuk persetujuan.");
        actions.loadInternalData();
      } catch (err) {
        if (actions.handleAuthError(err)) return;
        setNotice("error", err.message);
        actions.render();
      }
    });
  });

  document.querySelectorAll(".btn-approve").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        await reviewApproval(btn.dataset.id, { keputusan: "disetujui" });
        setNotice("info", "Kegiatan disetujui dan resmi dipublikasikan!");
        actions.loadInternalData();
      } catch (err) {
        if (actions.handleAuthError(err)) return;
        setNotice("error", err.message);
        actions.render();
      }
    });
  });

  document.querySelectorAll(".btn-revise").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const catatan_revisi = prompt(
        "Masukkan catatan revisi untuk Kepala Departemen:",
      );
      if (!catatan_revisi || !catatan_revisi.trim()) return;
      try {
        await reviewApproval(btn.dataset.id, {
          keputusan: "revisi",
          catatan_revisi: catatan_revisi.trim(),
        });
        setNotice("info", "Kegiatan dikembalikan dengan status REVISI.");
        actions.loadInternalData();
      } catch (err) {
        if (actions.handleAuthError(err)) return;
        setNotice("error", err.message);
        actions.render();
      }
    });
  });

  document.querySelectorAll(".btn-history").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        const res = await fetchApprovalHistory(btn.dataset.id);
        state.history = res.data || [];
        state.historyTitle = btn.dataset.title || "";
        actions.render();
        const box = document.querySelector(".history-box");
        if (box) box.scrollIntoView({ behavior: "smooth", block: "center" });
        else alert("Riwayat kosong untuk kegiatan ini.");
      } catch (err) {
        if (actions.handleAuthError(err)) return;
        setNotice("error", err.message);
        actions.render();
      }
    });
  });
}
