async function loadOverview() {
  const metricsContainer = document.getElementById('hero-metrics');
  const siteGrid = document.getElementById('site-grid');
  const dashboardGrid = document.getElementById('dashboard-grid');
  const reportActions = document.getElementById('report-actions');
  const reportHead = document.getElementById('report-head');
  const reportBody = document.getElementById('report-body');
  const reportEmpty = document.getElementById('report-empty');
  const accountList = document.getElementById('account-list');
  const siteSwitcher = document.getElementById('site-switcher');
  const logGrid = document.getElementById('log-grid');
  const transferForm = document.getElementById('transfer-form');
  const transferFeedback = document.getElementById('transfer-feedback');
  const sourceSiteSelect = document.getElementById('source-site');
  const destinationSiteSelect = document.getElementById('destination-site');

  const reportConfig = [
    { id: 'q1', label: 'Q1 Tong so du' },
    { id: 'q2', label: 'Q2 Khach hang lien site' },
    { id: 'q3', label: 'Q3 Top giao dich' },
    { id: 'q4', label: 'Q4 Vuot nguong' },
    { id: 'q5', label: 'Q5 Doi soat' }
  ];

  function createCard(className, label, value) {
    const card = document.createElement('div');
    card.className = className;

    const cardLabel = document.createElement('span');
    cardLabel.className = 'metric-label';
    cardLabel.textContent = label;

    const cardValue = document.createElement('strong');
    cardValue.textContent = value;

    card.append(cardLabel, cardValue);
    return card;
  }

  function createSiteCard(site) {
    const article = document.createElement('article');
    article.className = 'site-card';

    const header = document.createElement('div');
    const code = document.createElement('p');
    code.className = 'site-code';
    code.textContent = site.branchCode;
    const title = document.createElement('h3');
    title.textContent = site.name;
    header.append(code, title);

    const list = document.createElement('dl');
    [
      ['Region', site.region],
      ['DB', site.dbName],
      ['Port', String(site.port)]
    ].forEach(([term, description]) => {
      const row = document.createElement('div');
      const dt = document.createElement('dt');
      dt.textContent = term;
      const dd = document.createElement('dd');
      dd.textContent = description;
      row.append(dt, dd);
      list.appendChild(row);
    });

    const role = document.createElement('p');
    role.className = 'site-role';
    role.textContent = site.role;

    article.append(header, list, role);
    return article;
  }

  function createDashboardCard(label, value, detail) {
    const card = document.createElement('article');
    card.className = 'metric-card dashboard-card';

    const labelNode = document.createElement('span');
    labelNode.className = 'metric-label';
    labelNode.textContent = label;

    const valueNode = document.createElement('strong');
    valueNode.className = 'dashboard-value';
    valueNode.textContent = value;

    const detailNode = document.createElement('p');
    detailNode.className = 'dashboard-detail';
    detailNode.textContent = detail;

    card.append(labelNode, valueNode, detailNode);
    return card;
  }

  function renderTable(rows) {
    reportHead.replaceChildren();
    reportBody.replaceChildren();

    if (!rows.length) {
      reportEmpty.style.display = 'block';
      return;
    }

    reportEmpty.style.display = 'none';

    const keys = Object.keys(rows[0]);
    const headerRow = document.createElement('tr');

    keys.forEach((key) => {
      const th = document.createElement('th');
      th.textContent = key;
      headerRow.appendChild(th);
    });

    reportHead.appendChild(headerRow);

    rows.forEach((row) => {
      const tr = document.createElement('tr');
      keys.forEach((key) => {
        const td = document.createElement('td');
        td.textContent = row[key];
        tr.appendChild(td);
      });
      reportBody.appendChild(tr);
    });
  }

  function createAccountCard(account) {
    const card = document.createElement('article');
    card.className = 'account-card';

    const header = document.createElement('div');
    header.className = 'account-header';

    const left = document.createElement('div');
    const branch = document.createElement('span');
    branch.className = 'metric-label';
    branch.textContent = account.ma_chi_nhanh_mo;
    const title = document.createElement('h3');
    title.textContent = account.so_tai_khoan;
    left.append(branch, title);

    const balance = document.createElement('strong');
    balance.textContent = `${Number(account.so_du).toLocaleString('vi-VN')} VND`;
    header.append(left, balance);

    const description = document.createElement('p');
    description.textContent = `${account.ho_ten} · ${account.loai_tai_khoan}`;

    card.append(header, description);
    return card;
  }

  function createLogCard(log) {
    const card = document.createElement('article');
    card.className = 'log-card';

    const badge = document.createElement('span');
    badge.className = `log-badge status-${String(log.trang_thai_toan_cuc).toLowerCase()}`;
    badge.textContent = log.trang_thai_toan_cuc;

    const title = document.createElement('h3');
    title.textContent = log.global_txn_id;

    const meta = document.createElement('p');
    meta.textContent = `${log.site_nguon} -> ${log.site_dich} · ${log.buoc_hien_tai}`;

    card.append(badge, title, meta);
    return card;
  }

  async function fetchJson(url, options) {
    const response = await fetch(url, options);
    const payload = await response.json();

    if (!response.ok) {
      throw new Error(payload.error || `HTTP ${response.status}`);
    }

    return payload;
  }

  async function loadReport(queryId) {
    const payload = await fetchJson(`/api/reports/${queryId}`);
    renderTable(payload.data);
  }

  async function loadAccounts(siteKey) {
    const payload = await fetchJson(`/api/accounts?site=${siteKey}`);
    accountList.replaceChildren(...payload.data.map(createAccountCard));
  }

  async function loadLogs() {
    const payload = await fetchJson('/api/logs');
    logGrid.replaceChildren(...payload.data.slice(0, 8).map(createLogCard));
    return payload.data;
  }

  try {
    const data = await fetchJson('/api/health');
    const currentPhase = typeof data.phase === 'string'
      ? data.phase.replaceAll('-', ' ')
      : 'phase 01 foundation';
    const replicatedTables = Array.isArray(data.replicatedTables) ? data.replicatedTables : [];
    const safeSites = Array.isArray(data.sites) ? data.sites : [];
    const healthyCount = Array.isArray(data.siteHealth)
      ? data.siteHealth.filter((site) => site.ok).length
      : 0;

    metricsContainer.replaceChildren(
      createCard('metric-card', 'Site count', String(data.siteCount)),
      createCard('metric-card', 'Replication', replicatedTables.join(', ') || 'Chua co'),
      createCard('metric-card', 'Current phase', currentPhase)
    );

    siteGrid.replaceChildren(...safeSites.map(createSiteCard));
    dashboardGrid.replaceChildren(
      createDashboardCard('Site healthy', `${healthyCount}/${safeSites.length}`, 'Kiem tra tu /api/health va ket noi PostgreSQL'),
      createDashboardCard('Distributed reports', '5', 'FDW query tu HN sang DN va HCM'),
      createDashboardCard('Transfer mode', 'App-level', 'INIT -> PREPARED -> COMMITTED/ABORTED'),
      createDashboardCard('Replicated table', replicatedTables.join(', '), 'chi_nhanh co mat tai ca 3 site')
    );

    reportActions.replaceChildren(...reportConfig.map((report) => {
      const button = document.createElement('button');
      button.className = 'report-button';
      button.type = 'button';
      button.textContent = report.label;
      button.addEventListener('click', () => {
        loadReport(report.id).catch((error) => {
          reportEmpty.style.display = 'block';
          reportEmpty.textContent = error.message;
        });
      });
      return button;
    }));

    siteSwitcher.replaceChildren(...safeSites.map((site) => {
      const button = document.createElement('button');
      button.className = 'report-button site-button';
      button.type = 'button';
      button.textContent = site.key.toUpperCase();
      button.addEventListener('click', () => {
        loadAccounts(site.key).catch((error) => {
          accountList.textContent = error.message;
        });
      });
      return button;
    }));

    sourceSiteSelect.replaceChildren(...safeSites.map((site) => {
      const option = document.createElement('option');
      option.value = site.key;
      option.textContent = `${site.key.toUpperCase()} - ${site.name}`;
      return option;
    }));

    destinationSiteSelect.replaceChildren(...safeSites.map((site) => {
      const option = document.createElement('option');
      option.value = site.key;
      option.textContent = `${site.key.toUpperCase()} - ${site.name}`;
      return option;
    }));

    transferForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const formData = new FormData(transferForm);
      const payload = Object.fromEntries(formData.entries());

      try {
        const result = await fetchJson('/api/transfers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        transferFeedback.textContent = `Thanh cong ${result.status}: ${result.globalTxnId}`;
        await Promise.all([
          loadLogs(),
          loadAccounts(payload.sourceSite),
          loadReport('q5')
        ]);
      } catch (error) {
        transferFeedback.textContent = error.message;
      }
    });

    await Promise.all([
      loadReport('q1'),
      loadAccounts('hn'),
      loadLogs()
    ]);
  } catch (error) {
    const errorMetric = createCard('metric-card metric-card-error', 'Loi ket noi', 'Khong tai duoc /api/health');
    errorMetric.setAttribute('role', 'alert');
    metricsContainer.replaceChildren(errorMetric);

    const siteError = document.createElement('article');
    siteError.className = 'site-card site-card-error';
    siteError.setAttribute('role', 'alert');

    const title = document.createElement('h3');
    title.textContent = 'API chua san sang';
    const message = document.createElement('p');
    message.textContent = error.message;
    siteError.append(title, message);

    siteGrid.replaceChildren(siteError);
  }
}

loadOverview();
