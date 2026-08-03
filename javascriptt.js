const ROLES = {
      admin: {
        label: 'Administrador',
        color: '#b5925a',
        welcome: (n) => `Hola, <span>${n}</span>`,
        para: `Tienes acceso completo al sistema. Desde aquí puedes supervisar las ventas en tiempo real, gestionar el inventario de bodega, administrar los usuarios y sus permisos, y consultar los reportes de rendimiento de la tienda. Recuerda revisar los indicadores diarios y validar el cierre de caja al final de la jornada.`,
        tag: 'Acceso total',
        nav: [
          { id: 'inicio', icon: '◈', label: 'Inicio', badge: null },
          { id: 'ventas', icon: '◉', label: 'Ventas', badge: '5 hoy' },
          { id: 'stock', icon: '◧', label: 'Stock', badge: null },
          { id: 'usuarios', icon: '◎', label: 'Usuarios', badge: null },
          { id: 'reportes', icon: '◫', label: 'Reportes', badge: null },
        ],
        stats: [
          { icon: '💰', value: '$892K', label: 'Ventas hoy', delta: '▲ +8%', neg: false },
          { icon: '🧾', value: '24', label: 'Transacciones', delta: '▲ +3', neg: false },
          { icon: '📦', value: '50', label: 'SKUs activos', delta: '▼ 2 agotados', neg: true },
          { icon: '👤', value: '4', label: 'Usuarios', delta: '● 3 en línea', neg: false },
        ]
      },
      cajero: {
        label: 'Cajero',
        color: '#5a7eb5',
        welcome: (n) => `¡Listo para atender, <span>${n}</span>!`,
        para: `Bienvenido a tu turno. Desde este panel puedes registrar y consultar las ventas del día, aplicar descuentos autorizados y revisar el estado de cada transacción. Si detectas alguna inconsistencia en caja, repórtala al administrador antes del cierre. ¡Que sea un excelente día de atención!`,
        tag: 'Módulo de ventas',
        nav: [
          { id: 'inicio', icon: '◈', label: 'Inicio', badge: null },
          { id: 'ventas', icon: '◉', label: 'Ventas', badge: '5 hoy' },
        ],
        stats: [
          { icon: '💰', value: '$892K', label: 'Ventas hoy', delta: '▲ +8%', neg: false },
          { icon: '🧾', value: '24', label: 'Transacciones', delta: '▲ +3', neg: false },
          { icon: '✅', value: '21', label: 'Pagadas', delta: '', neg: false },
          { icon: '⏳', value: '3', label: 'Pendientes', delta: '● Revisar', neg: true },
        ]
      },
      bodega: {
        label: 'Bodega',
        color: '#6aaa7a',
        welcome: (n) => `Hola, <span>${n}</span> — Gestión de stock`,
        para: `Bienvenido al módulo de inventario. Aquí puedes revisar el estado actual de cada referencia, actualizar cantidades disponibles por talla y generar alertas de reposición cuando un artículo se encuentre en nivel crítico. Verifica los ingresos de mercancía del día y cruza con las órdenes pendientes de recepción.`,
        tag: 'Módulo de inventario',
        nav: [
          { id: 'inicio', icon: '◈', label: 'Inicio', badge: null },
          { id: 'stock', icon: '◧', label: 'Stock', badge: '2 alertas' },
        ],
        stats: [
          { icon: '📦', value: '50', label: 'SKUs totales', delta: '', neg: false },
          { icon: '✅', value: '42', label: 'En stock', delta: '● Normal', neg: false },
          { icon: '⚠️', value: '5', label: 'Stock bajo', delta: '▼ Reponer pronto', neg: true },
          { icon: '❌', value: '3', label: 'Agotados', delta: '▼ Crítico', neg: true },
        ]
      }
    };

    let currentUser = null;
    let currentPanel = 'inicio';

    /* ── LOGIN ──────────────────────────────────────────── */
    function doLogin() {
      const user = document.getElementById('inp-user').value.trim();
      const pass = document.getElementById('inp-pass').value.trim();
      const rol = document.getElementById('inp-rol').value;
      const err = document.getElementById('login-error');

      if (!user || !pass || !rol) {
        err.textContent = 'Por favor completa todos los campos.';
        return;
      }
      if (pass.length < 4) {
        err.textContent = 'Contraseña incorrecta.';
        return;
      }

      err.textContent = '';
      currentUser = { name: user, rol };
      buildDashboard();
      document.getElementById('login-overlay').classList.add('hidden');
      setTimeout(() => document.getElementById('dashboard').classList.add('visible'), 100);
    }

    document.getElementById('inp-pass').addEventListener('keydown', e => {
      if (e.key === 'Enter') doLogin();
    });

    /* ── BUILD DASHBOARD ────────────────────────────────── */
    function buildDashboard() {
      const { name, rol } = currentUser;
      const cfg = ROLES[rol];

      // accent color
      document.documentElement.style.setProperty('--accent-current', cfg.color);

      // topbar user pill
      document.getElementById('user-avatar').textContent = name[0].toUpperCase();
      document.getElementById('user-name-display').textContent = name;
      document.getElementById('user-role-display').textContent = cfg.label;

      // welcome card
      document.getElementById('welcome-heading').innerHTML = cfg.welcome(name);
      document.getElementById('welcome-para').textContent = cfg.para;
      document.getElementById('role-tag').textContent = cfg.tag;

      // nav
      const nav = document.getElementById('sidebar-nav');
      nav.innerHTML = `<div class="nav-label">Navegación</div>`;
      cfg.nav.forEach(item => {
        const el = document.createElement('div');
        el.className = 'nav-item' + (item.id === 'inicio' ? ' active' : '');
        el.dataset.panel = item.id;
        el.innerHTML = `
        <span class="nav-icon">${item.icon}</span>
        <span>${item.label}</span>
        ${item.badge ? `<span class="nav-badge">${item.badge}</span>` : ''}
      `;
        el.addEventListener('click', () => switchPanel(item.id, cfg));
        nav.appendChild(el);
      });

      // stats
      const grid = document.getElementById('stats-grid');
      grid.innerHTML = '';
      cfg.stats.forEach(s => {
        const card = document.createElement('div');
        card.className = 'stat-card';
        card.innerHTML = `
        <div class="stat-icon">${s.icon}</div>
        <div class="stat-value">${s.value}</div>
        <div class="stat-label">${s.label}</div>
        ${s.delta ? `<div class="stat-delta ${s.neg ? 'neg' : ''}">${s.delta}</div>` : ''}
      `;
        grid.appendChild(card);
      });

      showPanel('inicio');
    }

    /* ── PANEL SWITCHING ────────────────────────────────── */
    function switchPanel(id, cfg) {
      // check permission
      const allowed = cfg.nav.map(n => n.id);
      const target = allowed.includes(id) ? id : 'denied';

      // update nav
      document.querySelectorAll('.nav-item').forEach(el => {
        el.classList.toggle('active', el.dataset.panel === id);
      });

      showPanel(target);
      currentPanel = id;
    }

    function showPanel(id) {
      document.querySelectorAll('.content-panel').forEach(p => p.classList.remove('active'));
      const el = document.getElementById('panel-' + id);
      if (el) el.classList.add('active');
    }

    /* ── LOGOUT ─────────────────────────────────────────── */
    function doLogout() {
      document.getElementById('dashboard').classList.remove('visible');
      document.getElementById('login-overlay').classList.remove('hidden');
      document.getElementById('inp-user').value = '';
      document.getElementById('inp-pass').value = '';
      document.getElementById('inp-rol').value = '';
      document.getElementById('login-error').textContent = '';
      currentUser = null;
      document.documentElement.style.setProperty('--accent-current', '#b5925a');
    }   