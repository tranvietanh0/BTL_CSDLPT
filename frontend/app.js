async function loadOverview() {
  const metricsContainer = document.getElementById('hero-metrics');
  const siteGrid = document.getElementById('site-grid');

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

  try {
    const response = await fetch('/api/health');
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    const currentPhase = typeof data.phase === 'string'
      ? data.phase.replaceAll('-', ' ')
      : 'phase 01 foundation';
    const replicatedTables = Array.isArray(data.replicatedTables) ? data.replicatedTables : [];
    const safeSites = Array.isArray(data.sites) ? data.sites : [];

    metricsContainer.replaceChildren(
      createCard('metric-card', 'Site count', String(data.siteCount)),
      createCard('metric-card', 'Replication', replicatedTables.join(', ') || 'Chua co'),
      createCard('metric-card', 'Current phase', currentPhase)
    );

    siteGrid.replaceChildren(...safeSites.map(createSiteCard));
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
