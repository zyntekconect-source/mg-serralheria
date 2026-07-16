document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. MENU MOBILE ---
    const burger = document.getElementById('burger');
    const nav = document.getElementById('nav');

    if (burger && nav) {
        burger.addEventListener('click', () => {
            const isOpen = nav.classList.toggle('open');
            burger.classList.toggle('active');
            burger.setAttribute('aria-expanded', String(isOpen));
        });

        // Fecha o menu ao clicar em qualquer um dos links internos
        const navLinks = nav.querySelectorAll('a');
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                nav.classList.remove('open');
                burger.classList.remove('active');
                burger.setAttribute('aria-expanded', 'false');
            });
        });
    }


    // --- 2. MODAL DINÂMICO DO PORTFÓLIO ---
    const projectCards = document.querySelectorAll('.project-card');
    const modal = document.getElementById('projectModal');
    const modalClose = document.getElementById('modalClose');
    const modalOverlay = document.getElementById('modalOverlay');
    const modalMediaContainer = document.getElementById('modalMediaContainer');
    const modalTitle = document.getElementById('modalTitle');
    const modalDescription = document.getElementById('modalDescription');

    if (modal && projectCards.length > 0) {
        let lastFocusedTrigger = null;

        projectCards.forEach(card => {
            card.setAttribute('tabindex', '0');
            card.setAttribute('role', 'button');

            const activateCard = () => {
                // Captura as propriedades customizadas passadas em cada card HTML
                const type = card.getAttribute('data-type'); // 'image', 'video' ou 'youtube'
                const src = card.getAttribute('data-src');
                const title = card.getAttribute('data-title');
                const desc = card.getAttribute('data-desc');

                // Cards do tipo 'youtube' abrem o canal oficial em uma nova aba
                if (type === 'youtube') {
                    window.open(src, '_blank', 'noopener');
                    return;
                }

                lastFocusedTrigger = card;

                // Limpa o contêiner de mídia antes de carregar o novo conteúdo
                modalMediaContainer.innerHTML = '';

                // Monta dinamicamente a tag correspondente ao tipo do conteúdo
                if (type === 'video') {
                    const videoElement = document.createElement('video');
                    videoElement.src = src;
                    videoElement.controls = true;
                    videoElement.autoplay = true;
                    videoElement.style.width = '100%';
                    videoElement.style.height = '100%';
                    modalMediaContainer.appendChild(videoElement);
                } else {
                    const imgElement = document.createElement('img');
                    imgElement.src = src;
                    imgElement.alt = title;
                    imgElement.loading = 'eager';
                    modalMediaContainer.appendChild(imgElement);
                }

                // Injeta o título e a descrição de texto corretos dentro do modal
                modalTitle.textContent = title;
                modalDescription.textContent = desc;

                // Altera a visibilidade do modal alterando o atributo para false
                modal.setAttribute('aria-hidden', 'false');
                document.body.style.overflow = 'hidden'; // Trava a rolagem da página ao fundo
                if (modalClose) modalClose.focus();
            };

            card.addEventListener('click', activateCard);
            card.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    activateCard();
                }
            });
        });

        // Função interna para fechamento do modal
        const closeModal = () => {
            modal.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = ''; // Restaura a rolagem nativa da página
            
            // Se houver algum elemento de vídeo ativo, força a pausa dele imediatamente
            const activeVideo = modalMediaContainer.querySelector('video');
            if (activeVideo) {
                activeVideo.pause();
            }
            if (lastFocusedTrigger) lastFocusedTrigger.focus();
        };

        // Escuta os cliques nos botões de fechar e na área de máscara escura do fundo
        if (modalClose) modalClose.addEventListener('click', closeModal);
        if (modalOverlay) modalOverlay.addEventListener('click', closeModal);

        // Atalho nativo usando a tecla ESC do teclado para facilitar a saída
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.getAttribute('aria-hidden') === 'false') {
                closeModal();
            }
        });
    }


    // Respeita quem prefere menos animação no sistema operacional
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;


    // --- 3. CABEÇALHO: ESTADO "COMPACTO" AO ROLAR A PÁGINA ---
    const header = document.getElementById('header');
    if (header) {
        const updateHeaderState = () => {
            header.classList.toggle('header--scrolled', window.scrollY > 24);
        };
        updateHeaderState();
        window.addEventListener('scroll', updateHeaderState, { passive: true });
    }


    // --- 4. BARRA DE PROGRESSO DE LEITURA ---
    const scrollProgress = document.getElementById('scrollProgress');
    if (scrollProgress) {
        const updateProgress = () => {
            const scrollTop = window.scrollY;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
            scrollProgress.style.width = progress + '%';
        };
        updateProgress();
        window.addEventListener('scroll', updateProgress, { passive: true });
    }


    // --- 5. BOTÃO VOLTAR AO TOPO ---
    const backToTop = document.getElementById('backToTop');
    if (backToTop) {
        window.addEventListener('scroll', () => {
            backToTop.classList.toggle('is-visible', window.scrollY > 600);
        }, { passive: true });

        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        });
    }


    // --- 6. REVELAÇÃO DE ELEMENTOS AO ROLAR (efeito "montagem estrutural") ---
    const revealSelectors = [
        '.section-header', '.service-card', '.project-card',
        '.about__text', '.about__media', '.contact__form-block',
        '.contact__map-block', '.download-content', '.download-card'
    ];
    const revealElements = document.querySelectorAll(revealSelectors.join(','));

    if (revealElements.length && !prefersReducedMotion && 'IntersectionObserver' in window) {
        revealElements.forEach((el, index) => {
            el.classList.add('reveal');
            // Pequeno atraso escalonado para cards dentro da mesma grade
            el.style.transitionDelay = (index % 4) * 70 + 'ms';
        });

        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    revealObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

        revealElements.forEach(el => revealObserver.observe(el));
    }


    // --- 7. CONTADOR ANIMADO NAS ESTATÍSTICAS DO HERO ---
    const statNumbers = document.querySelectorAll('.stat-item strong');
    if (statNumbers.length && !prefersReducedMotion && 'IntersectionObserver' in window) {
        const animateCount = (el) => {
            const rawText = el.textContent.trim();
            const numericMatch = rawText.match(/\d+/);
            if (!numericMatch) return; // Valores não numéricos (ex: "Paraná") ficam como estão

            const targetValue = parseInt(numericMatch[0], 10);
            const suffix = rawText.replace(numericMatch[0], '');
            const duration = 1200;
            const startTime = performance.now();

            const step = (now) => {
                const progress = Math.min((now - startTime) / duration, 1);
                const eased = 1 - Math.pow(1 - progress, 3); // ease-out cúbico
                el.textContent = Math.round(targetValue * eased) + suffix;
                if (progress < 1) requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
        };

        const statsObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateCount(entry.target);
                    statsObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.6 });

        statNumbers.forEach(el => statsObserver.observe(el));
    }


    // --- 8. FORMULÁRIO DE CONTATO → ENVIO DIRETO PARA O WHATSAPP ---
    const contactForm = document.getElementById('contactForm');
    const formFeedback = document.getElementById('formFeedback');
    const WHATSAPP_NUMBER = '5544900000000';

    if (contactForm && formFeedback) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const name = document.getElementById('name').value.trim();
            const phone = document.getElementById('phone').value.trim();
            const email = document.getElementById('email').value.trim();
            const serviceSelect = document.getElementById('service-type');
            const serviceLabel = serviceSelect.options[serviceSelect.selectedIndex].text;
            const message = document.getElementById('message').value.trim();

            // Validação simples e direta, sem depender de nenhum servidor externo
            if (!name || !phone || !message) {
                formFeedback.textContent = 'Preencha nome, telefone e a mensagem para continuar.';
                formFeedback.className = 'form-feedback form-feedback--error';
                return;
            }

            const lines = [
                'Olá! Vim pelo site e quero solicitar um orçamento técnico.',
                '',
                `Nome/Empresa: ${name}`,
                `Telefone: ${phone}`,
                email ? `E-mail: ${email}` : null,
                `Serviço: ${serviceLabel}`,
                `Mensagem: ${message}`
            ].filter(Boolean);

            const whatsappURL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;

            formFeedback.textContent = 'Tudo certo! Abrindo o WhatsApp com sua solicitação preenchida...';
            formFeedback.className = 'form-feedback form-feedback--success';

            window.open(whatsappURL, '_blank', 'noopener');
            contactForm.reset();
        });
    }
});