/* ==========================================================================
   Interações JS
   - Menu hambúrguer (mobile)
   - Rolagem suave
   - Animações on-scroll (IntersectionObserver)
   - Validação simples de formulário (nome, email, mensagem)
   - Mock de dados para próximos jogos e resultados (substituir por API real)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  /* ============ Menu mobile ============ */
  const navToggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.site-nav');
  if (navToggle && nav) {
    navToggle.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(open));
    });

    // Fecha o menu ao clicar em um link (em telas pequenas)
    nav.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        if (nav.classList.contains('open')) {
          nav.classList.remove('open');
          navToggle.setAttribute('aria-expanded', 'false');
        }
      });
    });
  }

  /* ============ Rolagem suave (fallback extra) ============ */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* ============ Animações ao rolar ============ */
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add('in');
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

  /* ============ Dados (exemplo local) ============
     -> Substitua por uma chamada de API real e preencha as listas.
     Estrutura sugerida para integração futura:
     fetch('URL_DA_API').then(r=>r.json()).then(atualizarListas)
  */
  const proximosJogos = [
    // Exemplo: datas futuras (substituir por reais)
    { dataISO: '2025-08-20T19:30:00', adversario: 'Time A', competencia: 'Brasileirão', local: 'Allianz Parque' },
    { dataISO: '2025-08-27T21:00:00', adversario: 'Time B', competencia: 'Copa do Brasil', local: 'Estádio Rival' },
    { dataISO: '2025-09-02T20:00:00', adversario: 'Time C', competencia: 'Libertadores', local: 'Allianz Parque' },
  ];

  const resultadosRecentes = [
    // Exemplo: datas passadas (substituir por reais)
    { dataISO: '2025-08-10T18:00:00', adversario: 'Time X', competencia: 'Brasileirão', local: 'Allianz Parque', placar: '2–1' },
    { dataISO: '2025-08-03T16:00:00', adversario: 'Time Y', competencia: 'Brasileirão', local: 'Fora', placar: '0–0' },
    { dataISO: '2025-07-28T21:30:00', adversario: 'Time Z', competencia: 'Copa do Brasil', local: 'Allianz Parque', placar: '3–0' },
  ];

  preencherLista('#lista-proximos', proximosJogos, false);
  preencherLista('#lista-resultados', resultadosRecentes, true);

  /* Atualiza ano no rodapé */
  const anoSpan = document.getElementById('ano');
  if (anoSpan) anoSpan.textContent = String(new Date().getFullYear());

  /* ============ Validação de formulário ============ */
  const form = document.getElementById('form-contato');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const nome = form.nome.value.trim();
      const email = form.email.value.trim();
      const mensagem = form.mensagem.value.trim();

      // Limpa erros anteriores
      setError('err-nome', '');
      setError('err-email', '');
      setError('err-mensagem', '');

      let ok = true;

      if (nome.length < 2) {
        setError('err-nome', 'Informe um nome válido.');
        ok = false;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setError('err-email', 'Informe um email válido.');
        ok = false;
      }

      if (mensagem.length < 10) {
        setError('err-mensagem', 'Escreva uma mensagem com pelo menos 10 caracteres.');
        ok = false;
      }

      if (ok) {
        // Aqui entraria o envio real (fetch para backend/serviço)
        form.reset();
        const sucesso = document.getElementById('form-sucesso');
        if (sucesso) {
          sucesso.hidden = false;
          setTimeout(() => (sucesso.hidden = true), 4000);
        }
      }
    });
  }
});

/* ====================== Helpers ====================== */
function setError(id, msg) {
  const el = document.getElementById(id);
  if (el) el.textContent = msg;
}

function formatarDataPtBr(iso) {
  const d = new Date(iso);
  const data = d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' });
  const hora = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  return { data, hora };
}

function preencherLista(selector, itens, temPlacar) {
  const ul = document.querySelector(selector);
  if (!ul) return;
  ul.innerHTML = ''; // limpa

  itens.forEach(item => {
    const { data, hora } = formatarDataPtBr(item.dataISO);
    const li = document.createElement('li');

    const bloco = document.createElement('div');
    bloco.innerHTML = `
      <strong>Palmeiras</strong> x <strong>${item.adversario}</strong>
      <div class="muted">${item.local} &middot; ${hora} (${data})</div>
    `;

    const badge = document.createElement('span');
    badge.className = 'badge';
    badge.textContent = temPlacar ? (item.placar || '—') : item.competencia;

    li.appendChild(bloco);
    li.appendChild(badge);
    ul.appendChild(li);
  });

  if (itens.length === 0) {
    const vazio = document.createElement('li');
    vazio.textContent = 'Nenhum item disponível no momento.';
    ul.appendChild(vazio);
  }
}
