const PAGE_IDS = ['home', 'collections', 'search', 'profiles', 'implementation', 'about'];

function showPage(id, btn) {
  document.querySelectorAll('.page').forEach((p) => p.classList.remove('active'));
  const target = document.getElementById(id);
  if (target) target.classList.add('active');

  document.querySelectorAll('nav button').forEach((b) => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function navTo(id) {
  const idx = PAGE_IDS.indexOf(id);
  const btn = idx >= 0 ? document.querySelectorAll('nav button')[idx] : null;
  showPage(id, btn);
}

function renderStats() {
  const pdf = archiveItems.filter((i) => i.format === 'PDF').length;
  const img = archiveItems.filter((i) => i.format === 'Image').length;
  const av = archiveItems.filter((i) => i.format === 'Audiovisual').length;

  document.getElementById('stats-row').innerHTML = `
    <div class="stat-card"><div class="num">${archiveItems.length}</div><div class="label">Total Archived Records</div></div>
    <div class="stat-card"><div class="num">${pdf}</div><div class="label">Documents (PDF)</div></div>
    <div class="stat-card"><div class="num">${img}</div><div class="label">Images &amp; Maps</div></div>
    <div class="stat-card"><div class="num">${av}</div><div class="label">Audiovisual (MP4/MP3)</div></div>
    <div class="stat-card"><div class="num">${fortProfiles.length}</div><div class="label">Historical Fort Sites</div></div>
  `;
}

function cardHTML(item) {
  return `
    <div class="card">
      <div>
        <div>
          <span class="badge">${item.format}</span>
          <span class="badge">${item.state}</span>
          <span class="badge badge-status">${item.status}</span>
        </div>
        <h3>${item.title}</h3>
        <p>${item.desc}</p>
        <p class="muted-text"><strong>Fort:</strong> ${item.fort} &bull; <strong>WARC:</strong> <code>${item.warc}</code></p>
      </div>
      <div class="card-footer">
        <small class="muted-text">ID: ${item.id} &bull; ${item.size}</small>
        <button class="btn" onclick="openMetadata('${item.id}')">View Metadata</button>
      </div>
    </div>
  `;
}

function renderFeatured() {
  document.getElementById('featured-grid').innerHTML = archiveItems.slice(0, 3).map(cardHTML).join('');
}

function filterCollection(format) {
  const list = format === 'All' ? archiveItems : archiveItems.filter((i) => i.format === format);
  document.getElementById('collections-grid').innerHTML = list.map(cardHTML).join('');
}

function renderProfiles() {
  document.getElementById('profiles-grid').innerHTML = fortProfiles
    .map((f) => {
      const count = archiveItems.filter((i) => i.fort === f.name).length;
      return `
        <div class="card">
          <div>
            <span class="badge">${f.state}</span>
            <span class="badge">${f.period}</span>
            <h3>${f.name}</h3>
            <p>${f.desc}</p>
            <p class="muted-text"><strong>Location:</strong> ${f.location}</p>
            <p class="muted-text"><strong>Type:</strong> ${f.defenseType}</p>
            <p class="muted-text"><strong>Key Features:</strong> ${f.highlights}</p>
          </div>
          <div class="card-footer">
            <small class="muted-text">${count} linked record(s)</small>
            <button class="btn btn-primary" onclick="filterByFort('${f.name}')">View Records</button>
          </div>
        </div>
      `;
    })
    .join('');
}

function renderImplementationNotes() {
  const el = document.getElementById('implementation-notes');
  if (!el || typeof implementationNotes === 'undefined') return;
  el.innerHTML = `
    <div class="grid">
      <div class="card">
        <h3>Repository Model</h3>
        <p>${implementationNotes.portalModel}</p>
      </div>
      <div class="card">
        <h3>Metadata Standard</h3>
        <p>${implementationNotes.metadataStandards}</p>
      </div>
      <div class="card">
        <h3>Limitations</h3>
        <p>${implementationNotes.limitations}</p>
      </div>
      <div class="card">
        <h3>Future Enhancements</h3>
        <p>${implementationNotes.futureWork}</p>
      </div>
    </div>
  `;
}

function renderAboutMeta() {
  const el = document.getElementById('about-meta');
  if (!el || typeof aboutInfo === 'undefined') return;
  el.innerHTML = `
    <div class="card">
      <h3>Course &amp; Submission Context</h3>
      <p><strong>Course:</strong> ${aboutInfo.course}</p>
      <p><strong>Institution:</strong> ${aboutInfo.institution}</p>
      <p><strong>Group:</strong> ${aboutInfo.group} &bull; <strong>Lecturer:</strong> ${aboutInfo.lecturer}</p>
      <p><strong>Submission Date:</strong> ${aboutInfo.submissionDate}</p>
      <p>${aboutInfo.significance}</p>
    </div>
  `;
}

function filterByFort(fortName) {
  document.getElementById('searchInput').value = fortName;
  document.getElementById('stateFilter').value = 'All';
  document.getElementById('formatFilter').value = 'All';
  navTo('search');
  renderDirectory();
}

function renderDirectory() {
  const q = document.getElementById('searchInput').value.toLowerCase().trim();
  const st = document.getElementById('stateFilter').value;
  const fmt = document.getElementById('formatFilter').value;

  const filtered = archiveItems.filter(
    (i) =>
      (st === 'All' || i.state === st) &&
      (fmt === 'All' || i.format === fmt) &&
      (
        i.id.toLowerCase().includes(q) ||
        i.title.toLowerCase().includes(q) ||
        i.fort.toLowerCase().includes(q) ||
        i.state.toLowerCase().includes(q) ||
        i.keywords.toLowerCase().includes(q) ||
        i.org.toLowerCase().includes(q) ||
        i.desc.toLowerCase().includes(q)
      )
  );

  document.getElementById('resultCount').textContent = `Showing ${filtered.length} of ${archiveItems.length} archived records`;
  document.getElementById('directory-body').innerHTML =
    filtered
      .map(
        (i) => `
          <tr>
            <td><code>${i.id}</code></td>
            <td><strong>${i.title}</strong></td>
            <td>${i.fort}</td>
            <td>${i.state}</td>
            <td>${i.format}</td>
            <td><code>${i.warc}</code></td>
            <td>${i.dateCaptured}</td>
            <td><button class="btn btn-sm" onclick="openMetadata('${i.id}')">Metadata</button></td>
          </tr>
        `
      )
      .join('') || `<tr><td colspan="8" class="empty-row">No matching archival records found.</td></tr>`;
}

function openMetadata(id) {
  const i = archiveItems.find((x) => x.id === id);
  if (!i) return;

  document.getElementById('modalTitle').textContent = i.title;
  document.getElementById('modalSubtitle').textContent = `${i.id} • ${i.fort} (${i.state})`;
  document.getElementById('modalBody').innerHTML = `
    <table>
      <tr><th colspan="2">Descriptive Metadata</th></tr>
      <tr><td class="meta-label-col"><strong>Title of Content</strong></td><td>${i.title}</td></tr>
      <tr><td><strong>Fort / Site &amp; State</strong></td><td>${i.fort}, ${i.state}</td></tr>
      <tr><td><strong>Organization / Author</strong></td><td>${i.org} / ${i.author}</td></tr>
      <tr><td><strong>Keywords</strong></td><td>${i.keywords}</td></tr>
      <tr><td><strong>Description</strong></td><td>${i.desc}</td></tr>
      <tr><th colspan="2">Technical Metadata</th></tr>
      <tr><td><strong>Original Website Link</strong></td><td><code>${i.sourceUrl}</code></td></tr>
      <tr><td><strong>Format &amp; Size / Duration</strong></td><td>${i.format} — ${i.size}</td></tr>
      <tr><td><strong>Capture Speed</strong></td><td>${i.duration}</td></tr>
      <tr><td><strong>WARC Package</strong></td><td><code>${i.warc}</code></td></tr>
      <tr><th colspan="2">Preservation Metadata</th></tr>
      <tr><td><strong>Date Captured</strong></td><td>${i.dateCaptured}</td></tr>
      <tr><td><strong>No. of Files Archived</strong></td><td>${i.files}</td></tr>
      <tr><td><strong>Preservation Status</strong></td><td><span class="badge badge-status">${i.status}</span></td></tr>
      <tr><td><strong>Integrity Checksum</strong></td><td><code>${i.checksum}</code></td></tr>
    </table>
  `;
  document.getElementById('modalBackdrop').classList.add('open');
}

function closeModal(e) {
  if (e.target.id === 'modalBackdrop') closeModalBtn();
}

function closeModalBtn() {
  document.getElementById('modalBackdrop').classList.remove('open');
}

renderStats();
renderFeatured();
filterCollection('All');
renderProfiles();
renderImplementationNotes();
renderAboutMeta();
renderDirectory();
