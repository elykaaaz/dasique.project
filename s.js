// script.js — карусель, модальное окно, прелоадер, плавные анимации и доступность
document.addEventListener('DOMContentLoaded', () => {

  /* ===  Навигация (бургер-меню для мобильных) === */
  // Открывает/закрывает меню на мобильных устройствах
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');

  navToggle?.addEventListener('click', () => {
    const shown = navLinks.classList.toggle('show');
    navToggle.setAttribute('aria-expanded', shown ? 'true' : 'false');
  });

  /* === Мега-меню (если есть подменю с большим контентом) === */
  document.querySelectorAll('.has-mega').forEach(item => {
    const btn = item.querySelector('.mega-toggle');
    const mega = item.querySelector('.mega');
    btn?.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
      mega?.setAttribute('aria-hidden', expanded ? 'true' : 'false');
    });
  });

  /* === Модальное окно (подписка на новости) === */
  const stickyTab = document.getElementById('stickyTab');
  const modal = document.getElementById('subscribeModal');
  const modalClose = document.getElementById('modalClose');
  const modalForm = document.getElementById('modalForm');

  function openModal() {
    if (!modal) return;
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden'; // запрещаем прокрутку фона
    modal.querySelector('input')?.focus(); // автофокус на поле email
  }

  function closeModal() {
    if (!modal) return;
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = ''; // возвращаем прокрутку
  }

  // Клик по кнопке — открыть
  stickyTab?.addEventListener('click', openModal);
  // Клик по "✕" — закрыть
  modalClose?.addEventListener('click', closeModal);
  // Клик вне карточки — закрыть
  modal?.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  // Отправка формы
  modalForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    closeModal();
    alert('Спасибо — вы подписались.');
  });

  // Показываем модалку один раз при первом заходе
  setTimeout(() => {
    if (!sessionStorage.getItem('modalShown')) {
      openModal();
      sessionStorage.setItem('modalShown', '1');
    }
  }, 1500);

  /* === Hero-карусель (главный слайдер в шапке) === */
  const hero = document.getElementById('heroCarousel');
  if (hero) {
    const slides = [...hero.querySelectorAll('.slide')];
    const dotsWrap = document.getElementById('heroDots');
    let idx = 0, timer;

    // Создаём точки под слайдером
    function buildDots() {
      if (!dotsWrap) return;
      slides.forEach((s, i) => {
        const b = document.createElement('button');
        b.setAttribute('aria-label', 'Слайд ' + (i + 1));
        b.addEventListener('click', () => goto(i));
        dotsWrap.appendChild(b);
      });
      dotsWrap.children[0]?.classList.add('active');
    }

    // Обновляем состояние слайдов
    function update() {
      slides.forEach((s, i) => {
        const active = i === idx;
        s.classList.toggle('active', active);
        s.setAttribute('aria-hidden', active ? 'false' : 'true');
        if (dotsWrap?.children[i]) dotsWrap.children[i].classList.toggle('active', active);
      });
    }

    function goto(i) {
      idx = (i + slides.length) % slides.length;
      update();
      resetTimer();
    }
    function next() { goto(idx + 1); }
    function prev() { goto(idx - 1); }

    // Кнопки «вперёд/назад»
    hero.querySelectorAll('[data-action]').forEach(btn => {
      btn.addEventListener('click', () => btn.dataset.action === 'next' ? next() : prev());
    });

    // Автопрокрутка
    function resetTimer() {
      clearInterval(timer);
      timer = setInterval(next, 6500);
    }

    buildDots();
    update();
    resetTimer();
  }

  /* ===  Карусель товаров === */
  const pcTrack = document.getElementById('pcTrack');
  if (pcTrack) {
    const pcPrev = document.querySelector('.product-carousel .prev');
    const pcNext = document.querySelector('.product-carousel .next');
    const cards = [...pcTrack.children];
    let pcIndex = 0;
    const gap = 16;

    // Подсчёт видимых карточек
    function visibleCount() {
      const wrap = pcTrack.parentElement.getBoundingClientRect().width;
      const cw = cards[0].getBoundingClientRect().width + gap;
      return Math.max(1, Math.floor(wrap / cw));
    }

    function show(i) {
      const vis = visibleCount();
      const max = Math.max(0, cards.length - vis);
      pcIndex = Math.max(0, Math.min(max, i));
      const shift = pcIndex * (cards[0].getBoundingClientRect().width + gap);
      pcTrack.style.transform = `translateX(${-shift}px)`;
    }

    pcPrev?.addEventListener('click', () => show(pcIndex - 1));
    pcNext?.addEventListener('click', () => show(pcIndex + 1));
    window.addEventListener('resize', () => show(pcIndex));
    setTimeout(() => show(0), 50);
  }

  /* === Карусель "Ready-To-Gift" === */
  (function initGiftCarousel() {
    const track = document.getElementById('giftCarouselTrack');
    const prevBtn = document.getElementById('giftPrev');
    const nextBtn = document.getElementById('giftNext');
    const viewport = document.querySelector('.gift-carousel-viewport');
    if (!track || !prevBtn || !nextBtn || !viewport) return;

    const cards = Array.from(track.querySelectorAll('.gift-card'));
    const total = cards.length;
    const visible = 3;
    const gap = 20;

    track.style.transition = 'transform 0.6s ease';
    let index = 0;

    function getCardWidth() { return cards[0].offsetWidth + gap; }
    function maxIndex() { return Math.max(0, total - visible); }

    function update() {
      index = Math.max(0, Math.min(maxIndex(), index));
      const shift = index * getCardWidth();
      track.style.transform = `translateX(-${shift}px)`;
    }

    nextBtn.addEventListener('click', () => { index++; update(); });
    prevBtn.addEventListener('click', () => { index--; update(); });

    // Автопрокрутка
    let auto = setInterval(() => { index = (index < maxIndex()) ? index + 1 : 0; update(); }, 4000);
    viewport.addEventListener('mouseenter', () => clearInterval(auto));
    viewport.addEventListener('mouseleave', () => {
      clearInterval(auto);
      auto = setInterval(() => { index = (index < maxIndex()) ? index + 1 : 0; update(); }, 4000);
    });

    window.addEventListener('resize', () => setTimeout(update, 60));
    update();
  })();

  /* === Карусель "Bestsellers" === */
  (function initBestsellerCarousel() {
    const track = document.getElementById('bestsellerCarouselTrack');
    const prevBtn = document.getElementById('bestsellerPrev');
    const nextBtn = document.getElementById('bestsellerNext');
    const viewport = document.querySelector('.bestseller-carousel-viewport');
    if (!track || !prevBtn || !nextBtn || !viewport) return;

    const cards = Array.from(track.querySelectorAll('.bestseller-card'));
    const total = cards.length;
    const visible = 3;
    const gap = 20;
    let index = 0;

    function getCardWidth() { return cards[0].offsetWidth + gap; }
    function maxIndex() { return Math.max(0, total - visible); }

    function update() {
      index = Math.max(0, Math.min(maxIndex(), index));
      const shift = index * getCardWidth();
      track.style.transform = `translateX(-${shift}px)`;
    }

    nextBtn.addEventListener('click', () => { index++; update(); });
    prevBtn.addEventListener('click', () => { index--; update(); });

    // Автопрокрутка
    let auto = setInterval(() => { index = (index < maxIndex()) ? index + 1 : 0; update(); }, 4000);
    viewport.addEventListener('mouseenter', () => clearInterval(auto));
    viewport.addEventListener('mouseleave', () => {
      clearInterval(auto);
      auto = setInterval(() => { index = (index < maxIndex()) ? index + 1 : 0; update(); }, 4000);
    });

    window.addEventListener('resize', () => setTimeout(update, 60));
    update();
  })();

  /* ===  Клик вне меню закрывает бургер === */
  document.addEventListener('click', (e) => {
    if (navLinks && navToggle && !navLinks.contains(e.target) && !navToggle.contains(e.target)) {
      navLinks.classList.remove('show');
      navToggle.setAttribute('aria-expanded', 'false');
    }
  });

});

/* === Scroll animation — появление секций при скролле === */
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add('visible');
  });
}, { threshold: 0.2 });

document.querySelectorAll('section, .footer').forEach(el => observer.observe(el));

/* === Кнопка «вверх» === */
const scrollBtn = document.getElementById('scrollTopBtn');
window.addEventListener('scroll', () => {
  if (window.scrollY > 400) scrollBtn.classList.add('show');
  else scrollBtn.classList.remove('show');
});
scrollBtn?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

/* === Анимация логотипа при загрузке === */
window.addEventListener('load', () => {
  const brand = document.querySelector('.brand');
  if (brand) {
    brand.style.opacity = '0';
    brand.style.transform = 'translateY(-20px)';
    setTimeout(() => {
      brand.style.transition = 'all 0.8s ease';
      brand.style.opacity = '1';
      brand.style.transform = 'translateY(0)';
    }, 300);
  }
});

/* ===  Прелоадер === */
window.addEventListener('load', () => {
  const preloader = document.getElementById('preloader');
  if (preloader) {
    preloader.classList.add('hide');
    setTimeout(() => preloader.remove(), 800);
  }
});
// === CART FUNCTIONALITY ===
const cartIcon = document.querySelector('.icons [data-lucide="shopping-bag"]');
const cartModal = document.getElementById('cartModal');
const closeCart = document.getElementById('closeCart');
const cartItemsContainer = document.getElementById('cartItems');
const cartTotal = document.getElementById('cartTotal');

let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Открыть/закрыть корзину
cartIcon.addEventListener('click', () => {
  cartModal.classList.add('active');
  renderCart();
});
closeCart.addEventListener('click', () => {
  cartModal.classList.remove('active');
});

// Добавление товаров
document.querySelectorAll('.gift-card, .bestseller-card').forEach(card => {
  const btn = card.querySelector('.search-icon');
  if (!btn) return;

  btn.addEventListener('click', () => {
    const name = card.querySelector('h3').textContent.trim();
    const priceText = card.querySelector('.price .new')?.textContent.replace('$', '') || '0';
    const price = parseFloat(priceText);
    const img = card.querySelector('img').src;

    const existing = cart.find(item => item.name === name);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ name, price, img, qty: 1 });
    }

    saveCart();
    renderCart();
    cartModal.classList.add('active');
  });
});

// Рендер корзины
function renderCart() {
  cartItemsContainer.innerHTML = '';
  let total = 0;

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = '<p>Your cart is empty 🛍️</p>';
  }

  cart.forEach((item, index) => {
    total += item.price * item.qty;
    const div = document.createElement('div');
    div.classList.add('cart-item');
    div.innerHTML = `
      <img src="${item.img}" alt="">
      <div class="cart-item-info">
        <h4>${item.name}</h4>
        <p>$${item.price.toFixed(2)}</p>
        <div class="qty-controls">
          <button class="decrease">−</button>
          <span>${item.qty}</span>
          <button class="increase">+</button>
        </div>
      </div>
      <button class="remove">✕</button>
    `;

    // Кнопки
    div.querySelector('.increase').addEventListener('click', () => {
      item.qty++;
      saveCart();
      renderCart();
    });

    div.querySelector('.decrease').addEventListener('click', () => {
      if (item.qty > 1) item.qty--;
      else cart.splice(index, 1);
      saveCart();
      renderCart();
    });

    div.querySelector('.remove').addEventListener('click', () => {
      cart.splice(index, 1);
      saveCart();
      renderCart();
    });

    cartItemsContainer.appendChild(div);
  });

  cartTotal.textContent = `$${total.toFixed(2)}`;
}

// Сохранение корзины
function saveCart() {
  localStorage.setItem('cart', JSON.stringify(cart));
}

