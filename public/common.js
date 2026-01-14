// Common helpers for all pages - Modern Dark Theme
const navLinks = [
	{ label: 'Home', href: 'index.html', key: 'home' },
	{ label: 'Join', href: 'join.html', key: 'join' },
	{ label: 'Training', href: 'training.html', key: 'training' },
	{ label: 'Coaching', href: 'coaches.html', key: 'coaches' },
	{ label: 'Merchandise', href: 'merchandise.html', key: 'merch' },
	{ label: 'Gallery', href: 'gallery.html', key: 'gallery' },
	{ label: 'Sponsors', href: 'sponsors.html', key: 'sponsors' },
	{ label: 'About', href: 'about.html', key: 'about' },
	{ label: 'Quick Links', href: 'index.html#news', key: 'quick-links' },
];

function hasOverrides() {
	return !!(window.siteContent && window.siteContent.__hasOverrides);
}

function escapeHtml(str = '') {
	return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
}

function formatMultiline(text = '') {
	return escapeHtml(text).replace(/\n/g, '<br>');
}

function ensureNavStyles() {
	if (document.getElementById('nav-runtime-styles')) return;
	const style = document.createElement('style');
	style.id = 'nav-runtime-styles';
	style.textContent = `
    .site-nav-links { display: none; }
    .site-nav-toggle { display: inline-flex; }
    .site-mobile-menu { display: none; }
    .site-mobile-menu.is-open { display: block; }
    .site-nav-item { position: relative; }
    .site-nav-dropdown { display: none; }
    .site-nav-item:hover .site-nav-dropdown,
    .site-nav-item:focus-within .site-nav-dropdown { display: block; }
    @media (min-width: 1024px) {
      .site-nav-links { display: flex; }
      .site-nav-toggle { display: none; }
      .site-mobile-menu,
      .site-mobile-menu.is-open { display: none; }
    }
  `;
	document.head.appendChild(style);
}

function renderNav(activeKey) {
	ensureNavStyles();
	const container = document.getElementById('site-nav');
	if (!container) return;
	const siteContent = window.siteContent || {};
	const club = siteContent.club || {};
	const images = siteContent.images || {};
	const navConfig = siteContent.navigation || {};
	const rawLinks = navConfig?.links ?? navLinks;
	let links = [];
	const seenKeys = new Set();
	rawLinks.forEach((link) => {
		const key = (link?.key || `${link?.label ?? ''}|${link?.href ?? ''}`).toLowerCase();
		if (!key || seenKeys.has(key)) return;
		seenKeys.add(key);
		links.push(link);
	});
	if (!links.length) links = rawLinks;
	const adminLabel = navConfig?.adminLabel ?? 'Admin';
	const logoSrc = images?.logo || 'images/logo.png';
	const taglineText = club?.tagline ?? '';
	const taglineDisplay = taglineText.length > 40 ? `${taglineText.substring(0, 40)}...` : taglineText;
	const quickLinks = siteContent.quickLinks ?? [];
	const baseLinkClass = 'px-4 py-2 rounded-full text-sm font-medium transition-all';
	const mobileLinkClass = 'px-4 py-3 rounded-xl text-sm font-medium transition-all';
	const inactiveClass = 'text-white/70 hover:text-white hover:bg-white/5';
	const activeClass = 'bg-primary/20 text-primary';
	const resolveNavItems = (link) => {
		if (Array.isArray(link.items) && link.items.length) return link.items;
		if (link.key === 'quick-links') return quickLinks;
		return [];
	};
	const hasItems = (link) => resolveNavItems(link).length > 0;
	const renderDesktopLink = (link) => {
		const active = link.key === activeKey;
		const nowrapClass = link.key === 'quick-links' ? 'whitespace-nowrap' : '';
		if (hasItems(link)) {
			const items = resolveNavItems(link);
			return `
        <div class="site-nav-item">
          <button type="button" class="${baseLinkClass} ${inactiveClass} ${nowrapClass} inline-flex items-center gap-2" aria-haspopup="true">
            ${link.label}
            <svg class="w-4 h-4 text-white/60" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
            </svg>
          </button>
          <div class="site-nav-dropdown absolute right-0 mt-2 w-64 rounded-2xl border border-white/10 bg-dark/95 backdrop-blur-xl p-2 shadow-xl">
            ${items
							.map(
								(item) => `
                  <a href="${item.href}" class="block px-4 py-2 rounded-xl text-sm text-white/70 hover:text-white hover:bg-white/5">
                    ${item.label}
                  </a>`
							)
							.join('')}
          </div>
        </div>`;
		}
		return `<a href="${link.href}" class="${baseLinkClass} ${active ? activeClass : inactiveClass} ${nowrapClass}">${link.label}</a>`;
	};
	const renderMobileLink = (link) => {
		const active = link.key === activeKey;
		const nowrapClass = link.key === 'quick-links' ? 'whitespace-nowrap' : '';
		if (hasItems(link)) {
			const items = resolveNavItems(link);
			return `
        <div class="space-y-2" data-mobile-dropdown>
          <button type="button" class="w-full text-left flex items-center justify-between ${mobileLinkClass} ${inactiveClass} ${nowrapClass}" data-mobile-dropdown-trigger aria-expanded="false">
            <span>${link.label}</span>
            <svg class="w-4 h-4 text-white/60" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
            </svg>
          </button>
          <div class="ml-4 space-y-1 hidden" data-mobile-dropdown-panel>
            ${items
							.map(
								(item) => `
                  <a href="${item.href}" class="block px-4 py-2 rounded-xl text-sm text-white/70 hover:text-white hover:bg-white/5">
                    ${item.label}
                  </a>`
							)
							.join('')}
          </div>
        </div>`;
		}
		return `<a href="${link.href}" class="block ${mobileLinkClass} ${active ? activeClass : inactiveClass} ${nowrapClass}">${
			link.label
		}</a>`;
	};
	container.innerHTML = `
    <div class="max-w-6xl mx-auto flex items-center justify-between py-4 px-2">
      <a href="index.html" class="flex items-center gap-3 group">
        <div class="relative">
          <div class="absolute inset-0 bg-primary/30 rounded-full blur-lg group-hover:bg-primary/50 transition-all"></div>
          <img src="${logoSrc}" alt="Club logo" class="relative h-12 w-auto max-w-[140px] rounded-lg border-2 border-primary/30 bg-dark object-contain" />
        </div>
        <div class="hidden sm:block">
          <p class="text-base font-bold text-white group-hover:text-primary transition-colors">${club?.shortName ?? 'West Basketball'}</p>
          <p class="text-xs text-white/50">${taglineDisplay}</p>
        </div>
      </a>
      <nav class="site-nav-links items-center whitespace-nowrap">
        ${links.map(renderDesktopLink).join('')}
      </nav>
      <div class="flex items-center gap-3">
        <button id="mobile-menu-btn" type="button" class="site-nav-toggle items-center gap-2 px-3 py-2 rounded-full bg-white/5 text-white/80 hover:text-white hover:bg-white/10 transition" aria-label="Toggle navigation" aria-controls="mobile-menu" aria-expanded="false">
          <span class="text-sm font-medium">Menu</span>
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path></svg>
        </button>
      </div>
    </div>
    <div id="mobile-menu" class="site-mobile-menu border-t border-white/5 bg-dark/95 backdrop-blur-xl">
      <div class="px-6 py-4 space-y-2">
        ${links.map(renderMobileLink).join('')}
      </div>
    </div>
  `;

	const mobileBtn = document.getElementById('mobile-menu-btn');
	const mobileMenu = document.getElementById('mobile-menu');
	if (mobileBtn && mobileMenu) {
		mobileBtn.addEventListener('click', () => {
			const isOpen = mobileMenu.classList.toggle('is-open');
			mobileBtn.setAttribute('aria-expanded', isOpen.toString());
		});
		mobileMenu.querySelectorAll('a').forEach((link) => {
			link.addEventListener('click', () => {
				mobileMenu.classList.remove('is-open');
				mobileBtn.setAttribute('aria-expanded', 'false');
			});
		});
		mobileMenu.querySelectorAll('[data-mobile-dropdown]').forEach((dropdown) => {
			const trigger = dropdown.querySelector('[data-mobile-dropdown-trigger]');
			const panel = dropdown.querySelector('[data-mobile-dropdown-panel]');
			if (!trigger || !panel) return;
			trigger.addEventListener('click', () => {
				const isHidden = panel.classList.toggle('hidden');
				trigger.setAttribute('aria-expanded', (!isHidden).toString());
			});
		});
	}
}

function renderFooter() {
	const el = document.getElementById('site-footer');
	if (!el) return;
	const { club, images } = window.siteContent;
	const footerData = window.siteContent.footer ?? {};
	const logoSrc = images?.logo || 'images/logo.png';
	const socialLinks = Array.isArray(footerData.socialLinks) ? footerData.socialLinks : [];
	const socialTitle = footerData.socialTitle ?? 'Social';
	const gridClass = socialLinks.length ? 'md:grid-cols-5' : 'md:grid-cols-4';
	const resolveSocialIcon = (platform = '') => {
		const key = platform.toString().trim().toLowerCase();
		if (key.includes('facebook')) {
			return `
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M22 12.07C22 6.486 17.523 2 12 2S2 6.486 2 12.07c0 5.02 3.657 9.186 8.438 10.01v-7.08H7.898v-2.93h2.54V9.41c0-2.522 1.49-3.917 3.777-3.917 1.094 0 2.238.196 2.238.196v2.47h-1.26c-1.243 0-1.63.776-1.63 1.57v1.884h2.773l-.443 2.93h-2.33v7.08C18.343 21.256 22 17.09 22 12.07z"></path>
        </svg>`;
		}
		if (key.includes('instagram')) {
			return `
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" ry="5"></rect>
          <circle cx="12" cy="12" r="4"></circle>
          <circle cx="17.5" cy="6.5" r="1"></circle>
        </svg>`;
		}
		if (key.includes('youtube')) {
			return `
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <rect x="3" y="6" width="18" height="12" rx="3"></rect>
          <path d="M10 9l5 3-5 3z" fill="currentColor" stroke="none"></path>
        </svg>`;
		}
		if (key.includes('tiktok')) {
			return `
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M14 3v8.6a4.5 4.5 0 11-3-4.24V5h4.1A5.9 5.9 0 0114 3z"></path>
          <path d="M14 3c.42 2.45 2.3 4.33 4.75 4.75V11c-1.77-.1-3.4-.73-4.75-1.8V14a6 6 0 11-4-5.66V3h4z"></path>
        </svg>`;
		}
		if (key === 'x' || key === 'twitter' || key.includes('twitter')) {
			return `
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M18.36 2H21l-6.7 7.66L22.5 22h-6.72l-5.1-6.58L4.8 22H2.1l7.3-8.4L1.5 2h6.8l4.6 6.1L18.36 2z"></path>
        </svg>`;
		}
		if (key.includes('linkedin')) {
			return `
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M4.98 3.5a2.5 2.5 0 110 5 2.5 2.5 0 010-5zM3 8.9h4v11.6H3V8.9zm7 0h3.8v1.6h.05c.53-1 1.84-2 3.78-2 4.04 0 4.78 2.66 4.78 6.12v5.88h-4v-5.22c0-1.25-.03-2.85-1.74-2.85-1.74 0-2.01 1.36-2.01 2.76v5.31h-4V8.9z"></path>
        </svg>`;
		}
		return `
      <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
        <circle cx="12" cy="12" r="10"></circle>
        <path d="M2 12h20"></path>
        <path d="M12 2a15 15 0 010 20"></path>
        <path d="M12 2a15 15 0 000 20"></path>
      </svg>`;
	};
	const renderSocialLink = (link) => {
		const platform = (link?.platform ?? link?.label ?? '').toString().trim();
		const href = (link?.href ?? '#').toString().trim();
		const label = platform || 'Social link';
		return `
        <a href="${href}" class="group inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/70 transition hover:text-white hover:border-primary/40 hover:bg-primary/10" aria-label="${escapeHtml(label)}">
          ${resolveSocialIcon(label)}
        </a>
      `;
	};
	const socialMarkup = socialLinks.length
		? `
        <div class="space-y-3">
          <p class="text-white font-semibold">${socialTitle}</p>
          <div class="flex flex-wrap items-center gap-3">
            ${socialLinks.map(renderSocialLink).join('\n')}
          </div>
        </div>
      `
		: '';
	el.innerHTML = `
    <div class="max-w-6xl mx-auto py-12 px-6">
      <div class="grid ${gridClass} gap-8 mb-8">
        <div class="md:col-span-2 space-y-4">
          <div class="flex items-center gap-3">
            <img src="${logoSrc}" alt="Club logo" class="h-12 w-auto max-w-[160px] rounded-lg border border-white/10 bg-dark object-contain" />
            <div>
              <p class="text-lg font-bold text-white">${club?.name ?? 'West Basketball Club'}</p>
              <p class="text-sm text-white/50">${footerData.tagline ?? 'Youth basketball in Newcastle'}</p>
            </div>
          </div>
         
        </div>
        <div class="space-y-3">
          <p class="text-white font-semibold">${footerData.quickLinksTitle ?? 'Quick Links'}</p>
          <div class="space-y-2">
            ${(footerData.quickLinks || [])
							.map(
								(link) =>
									`<a href="${link.href}" class="block text-sm text-white/50 hover:text-primary transition-colors">${link.label}</a>`
							)
							.join('\n')}
          </div>
        </div>
        <div class="space-y-3">
          <p class="text-white font-semibold">${footerData.connectTitle ?? 'Connect'}</p>
          <div class="space-y-2">
            ${(footerData.connectLinks || [])
							.map(
								(link) =>
									`<a href="${link.href}" class="block text-sm text-white/50 hover:text-primary transition-colors">${link.label}</a>`
							)
							.join('\n')}
          </div>
        </div>
        ${socialMarkup}
      </div>
      <div class="border-t border-white/10 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-white/40">
        <p>&copy; ${new Date().getFullYear()} ${club?.name ?? 'West Basketball Club'}. All rights reserved.</p>
        <p>${footerData.note ?? 'Built for families, players, and the community.'}</p>
      </div>
    </div>
  `;
}

function renderQuickLinks(targetId) {
	if (!hasOverrides()) return;
	const el = document.getElementById(targetId);
	if (!el) return;
	const links = window.siteContent.quickLinks ?? [];
	el.innerHTML = links
		.map(
			(link) => `
      <a href="${link.href}" class="group glass rounded-xl px-5 py-4 flex items-center justify-between hover:border-primary/30 transition-all card-hover">
        <span class="text-white font-medium">${link.label}</span>
        <svg class="w-5 h-5 text-primary opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>
      </a>`
		)
		.join('\n');
}

function renderNews(targetId) {
	if (!hasOverrides()) return;
	const el = document.getElementById(targetId);
	if (!el) return;
	const news = Array.isArray(window.siteContent.news) ? window.siteContent.news : [];
	const items = news.filter((item) => item && (item.title || item.summary || item.date || item.url));
	const formatDate = (value) => {
		const raw = (value ?? '').toString().trim();
		if (!raw) return '';
		const parsed = new Date(raw);
		if (Number.isNaN(parsed.getTime())) return raw;
		return parsed.toLocaleDateString('en-AU', {
			day: 'numeric',
			month: 'short',
			year: 'numeric',
		});
	};
	if (!items.length) {
		el.innerHTML = `
      <article class="news-card glass rounded-2xl p-6 space-y-3">
        <div class="flex items-center justify-between">
          <span class="text-xs text-white/40">No updates</span>
          <span class="inline-flex items-center gap-1.5 text-xs text-primary">
            <span class="w-1.5 h-1.5 rounded-full bg-primary"></span>
            Coming soon
          </span>
        </div>
        <h3 class="text-lg font-bold text-white">More news is on the way</h3>
        <p class="text-sm text-white/60 leading-relaxed">Check back soon for the latest updates from West Basketball.</p>
      </article>
    `;
		return;
	}
	el.innerHTML = items
		.map((item) => {
			const image = (item.image || item.imageSrc || item.photo || '').toString().trim();
			const imageAlt = (item.imageAlt || item.title || 'Announcement image').toString().trim();
			const date = formatDate(item.date ?? '');
			const url = (item.url ?? '').toString().trim();
			const hasImage = Boolean(image);
			const metaText = date || 'Announcement';
			const readMore = url
				? `
            <a class="inline-flex items-center gap-2 text-sm text-primary font-medium group" href="${escapeHtml(url)}">
              Read more
              <svg class="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>
            </a>
          `
				: '';
			const mediaMarkup = hasImage
				? `
            <div class="news-card__media relative aspect-[4/3] overflow-hidden bg-black/40 md:w-64 md:flex-shrink-0">
              <img src="${escapeHtml(image)}" alt="${escapeHtml(
						imageAlt
				  )}" class="w-full h-full object-cover" loading="lazy" decoding="async" />
            </div>
          `
				: '';
			return `
          <article class="news-card glass rounded-2xl overflow-hidden group">
            <div class="md:flex md:items-stretch">
              <div class="flex-1 p-6 space-y-3">
                <div class="news-card__meta">
                  <span class="news-card__dot"></span>
                  <span>${escapeHtml(metaText)}</span>
                </div>
                <h3 class="text-lg font-bold text-white">${escapeHtml(item.title ?? 'Update')}</h3>
                <p class="text-sm text-white/60 leading-relaxed">${formatMultiline(item.summary ?? '')}</p>
                ${readMore}
              </div>
              ${
								mediaMarkup ? `<div class="border-t border-white/10 md:border-t-0 md:border-l md:border-white/10">${mediaMarkup}</div>` : ''
							}
            </div>
          </article>
        `;
		})
		.join('\n');
}

function renderSponsors(targetId) {
	if (!hasOverrides()) return;
	const el = document.getElementById(targetId);
	if (!el) return;
	const sponsors = window.siteContent.sponsors ?? [];
	el.innerHTML = sponsors
		.map(
			(sponsor) => `
        <a href="${
					sponsor.url ?? '#'
				}" class="flex items-center justify-center p-4 min-h-24 transition-transform hover:scale-110" aria-label="${sponsor.name}">
          <img src="${sponsor.logo}" alt="${
				sponsor.name
			}" class="max-h-24 md:max-h-28 object-contain drop-shadow-xl brightness-110 hover:brightness-125 transition-all" loading="lazy" decoding="async" />
        </a>`
		)
		.join('\n');
}

function renderAboutDetails() {
	const data = window.siteContent.about ?? {};
	const aboutPage = window.siteContent.pages?.about ?? {};
	const homePage = window.siteContent.pages?.home ?? {};
	const intro = document.getElementById('about-intro');
	const history = document.getElementById('about-history');
	const values = document.getElementById('about-values');
	const valuesLink = document.getElementById('about-values-link');
	const valuesLinkLabel = document.getElementById('about-values-link-label');
	const lifeMembers = document.getElementById('about-life-members');
	const photos = document.getElementById('about-photos');
	const heroTag = document.getElementById('about-hero-tag');
	const heroTitle = document.getElementById('about-hero-title');
	const heroHighlight = document.getElementById('about-hero-highlight');
	const historyTitle = document.getElementById('about-history-title');
	const valuesTitle = document.getElementById('about-values-title');
	const lifeTitle = document.getElementById('about-life-title');
	const lifeDesc = document.getElementById('about-life-description');
	const contactTag = document.getElementById('about-contact-tag');
	const contactTitle = document.getElementById('about-contact-title');
	const contactHighlight = document.getElementById('about-contact-highlight');
	const contactDesc = document.getElementById('about-contact-desc');
	const contactCta = document.getElementById('about-contact-cta');
	const snapshotTitle = document.getElementById('about-snapshot-title');
	const snapshotSubtitle = document.getElementById('about-snapshot-subtitle');
	const snapshotStats = document.getElementById('about-snapshot-stats');
	const extraText = document.getElementById('about-extra-text');
	const extraTag = document.getElementById('about-extra-tag');
	const extraTitle = document.getElementById('about-extra-title');
	const featureImage = document.getElementById('about-feature-image');
	const spotlightList = document.getElementById('about-spotlight-list');
	const pillarsTitle = document.getElementById('about-pillars-title');
	const pillarsSubtitle = document.getElementById('about-pillars-subtitle');
	const pillars = document.getElementById('about-pillars');
	const initiativesTitle = document.getElementById('about-initiatives-title');
	const initiativesSubtitle = document.getElementById('about-initiatives-subtitle');
	const initiatives = document.getElementById('about-initiatives');
	const awardsTag = document.getElementById('about-awards-tag');
	const awardsTitle = document.getElementById('about-awards-title');
	const awardsSubtitle = document.getElementById('about-awards-subtitle');
	const awardsContainer = document.getElementById('about-awards-blocks');
	const faqSection = document.getElementById('about-faqs');
	const faqTag = document.getElementById('about-faq-tag');
	const faqTitle = document.getElementById('about-faq-title');
	const faqSubtitle = document.getElementById('about-faq-subtitle');
	const faqList = document.getElementById('about-faq-list');
	if (heroTag) heroTag.textContent = aboutPage.heroTag ?? 'Our Story';
	if (heroTitle) heroTitle.textContent = aboutPage.heroTitle ?? 'About';
	if (heroHighlight) heroHighlight.textContent = aboutPage.heroHighlight ?? 'West Basketball';
	if (intro) intro.innerHTML = formatMultiline(data.intro ?? '');
	if (history) {
		if (history.dataset.layout === 'branch-timeline') {
			const rawHistory = (data.history ?? '').toString().trim();
			const timeline = Array.isArray(data.historyTimeline) ? data.historyTimeline : [];
			const splitHistory = (value) =>
				value
					.split(/\n+/)
					.map((line) => line.trim())
					.filter(Boolean);
			const sentenceSplit = (value) =>
				value
					.split(/(?<=[.!?])\s+/)
					.map((sentence) => sentence.trim())
					.filter(Boolean);
			const formatTimelineLabel = (value) => {
				const raw = (value ?? '').toString().trim();
				const decadeMatch = raw.match(/^(\d{4})(?:['’]?s)$/i);
				if (decadeMatch) {
					return {
						text: `${decadeMatch[1]}'s`,
						className: 'history-branch__year history-branch__year--decade',
					};
				}
				return { text: raw, className: 'history-branch__year' };
			};
			let historyItems = timeline.length ? timeline : splitHistory(rawHistory);
			if (!timeline.length) {
				if (historyItems.length === 1) {
					const sentences = sentenceSplit(historyItems[0]);
					if (sentences.length > 1) {
						const chunkSize = Math.ceil(sentences.length / 4);
						historyItems = Array.from({ length: 4 }, (_, idx) => sentences.slice(idx * chunkSize, (idx + 1) * chunkSize).join(' ')).filter(
							Boolean
						);
					}
				}
				if (historyItems.length > 4) {
					historyItems = [...historyItems.slice(0, 3), historyItems.slice(3).join(' ')];
				}
			}
			const photosList = Array.isArray(data.photos) ? data.photos.filter(Boolean) : [];
			const normalizedItems = historyItems
				.map((item, index) => {
					if (typeof item === 'string') {
						return { text: item, index };
					}
					if (!item || typeof item !== 'object') return null;
					return {
						label: item.label ?? item.year ?? item.era ?? '',
						title: item.title ?? '',
						text: item.text ?? item.body ?? item.summary ?? item.description ?? '',
						photo: item.photo ?? item.image ?? '',
						photoAlt: item.photoAlt ?? item.imageAlt ?? '',
						index,
					};
				})
				.filter((item) => item && (item.text || item.title));
			if (normalizedItems.length) {
				const mediaSizes = ['size-wide', 'size-square', 'size-tall', 'size-wide'];
				const textSizes = ['size-compact', 'size-roomy', 'size-compact', 'size-roomy'];
				history.innerHTML = `
          <div class="history-branch__rail" data-timeline-parallax="true" data-speed="0.08"></div>
          ${normalizedItems
						.map((item, idx) => {
							const rawLabel = (item.label ?? '').toString().trim();
							const resolvedLabel = rawLabel || `Era ${idx + 1}`;
							const { text: labelText, className: labelClass } = formatTimelineLabel(resolvedLabel);
							const title = (item.title ?? '').toString().trim() || 'Club milestone';
							const text = (item.text ?? '').toString().trim();
							const rawPhoto = (item.photo ?? '').toString().trim();
							const photo = rawPhoto || photosList[idx % (photosList.length || 1)] || 'images/logo.png';
							const altText = (item.photoAlt || title || 'Club history').toString().trim();
							const itemClass =
								idx % 2 === 1 ? 'history-branch__item history-branch__item--right' : 'history-branch__item history-branch__item--left';
							const imageSideClass = idx % 2 === 1 ? 'history-branch__card--right' : 'history-branch__card--left';
							const textSideClass = idx % 2 === 1 ? 'history-branch__card--left' : 'history-branch__card--right';
							const mediaSize = mediaSizes[idx % mediaSizes.length];
							const textSize = textSizes[idx % textSizes.length];
							return `
              <article class="${itemClass}">
                <span class="history-branch__dot"></span>
                <div class="history-branch__media-card ${imageSideClass} ${mediaSize}">
                  <div class="history-branch__media">
                    <img src="${escapeHtml(photo)}" alt="${escapeHtml(altText)}" loading="lazy" />
                  </div>
                </div>
                <div class="history-branch__text-card ${textSideClass} ${textSize}">
                  <div class="history-branch__body">
                    <p class="${labelClass}">${escapeHtml(labelText)}</p>
                    <h3 class="history-branch__title">${escapeHtml(title)}</h3>
                    ${text ? `<p class="history-branch__text">${formatMultiline(text)}</p>` : ''}
                  </div>
                </div>
              </article>
            `;
						})
						.join('\n')}
        `;
			} else {
				history.innerHTML = '';
			}
		} else if (history.dataset.layout === 'era-browser') {
			// Handled by about.html scoped script for the era browser layout.
		} else {
			history.innerHTML = formatMultiline(data.history ?? '');
		}
	}
	if (historyTitle) historyTitle.textContent = aboutPage.historyTitle ?? 'Our History';
	if (valuesTitle) valuesTitle.textContent = aboutPage.valuesTitle ?? 'Our Values';
	if (lifeTitle) lifeTitle.textContent = aboutPage.lifeMembersTitle ?? 'Life Members';
	if (lifeDesc) lifeDesc.innerHTML = formatMultiline(aboutPage.lifeDescription ?? '');
	if (contactTag) contactTag.textContent = aboutPage.contactTag ?? '';
	if (contactTitle) contactTitle.textContent = aboutPage.contactTitle ?? '';
	if (contactHighlight) contactHighlight.textContent = aboutPage.contactHighlight ?? '';
	if (contactDesc) contactDesc.innerHTML = formatMultiline(aboutPage.contactDescription ?? '');
	if (contactCta) {
		contactCta.innerHTML = `${
			aboutPage.contactCtaLabel ?? 'Send us an email'
		} <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>`;
		contactCta.setAttribute('data-contact-trigger', 'true');
		contactCta.classList.add('contact-modal-trigger');
	}
	const awardsData = {
		tag: aboutPage.awardsTag ?? homePage.storyTag ?? '2025 Season',
		title: aboutPage.awardsTitle ?? homePage.storyTitle ?? 'Awards & Results',
		subtitle: aboutPage.awardsSubtitle ?? homePage.storySubtitle ?? '',
		blocks: Array.isArray(aboutPage.awardsBlocks) ? aboutPage.awardsBlocks : homePage.storyBlocks ?? [],
	};
	if (awardsTag) awardsTag.textContent = awardsData.tag ?? '';
	if (awardsTitle) awardsTitle.textContent = awardsData.title ?? '';
	if (awardsSubtitle) awardsSubtitle.innerHTML = formatMultiline(awardsData.subtitle ?? '');
	if (awardsContainer) {
		const storyBlocks = awardsData.blocks ?? [];
		const renderCard = (block) => `
        <article class="glass card-hover rounded-3xl p-6 space-y-4 h-full text-left">
          <span class="inline-flex items-center text-xs uppercase tracking-[0.2em] text-primary bg-primary/10 border border-primary/30 rounded-full px-3 py-1">${escapeHtml(
						block.tag || 'Story'
					)}</span>
          <h3 class="text-2xl font-bold text-white">${escapeHtml(block.title || '')}</h3>
          <p class="text-white/60 leading-relaxed">${formatMultiline(block.summary || '')}</p>
          ${
						block.bullets && block.bullets.length
							? `<ul class="space-y-2 text-sm text-white/70 list-disc list-inside">` +
							  block.bullets.map((line) => `<li>${escapeHtml(line)}</li>`).join('') +
							  `</ul>`
							: ''
					}
        </article>
      `;
		const renderDefault = () => storyBlocks.map((block) => renderCard(block)).join('\n');
		const layout = awardsContainer.dataset.layout;
		if (layout === 'awards') {
			const normalize = (value) => (value || '').toString().toLowerCase();
			const findBlock = (predicate) => storyBlocks.find((block) => block && predicate(block));
			const awardsBlock = findBlock((block) => /award/.test(normalize(block.tag)) || /award/.test(normalize(block.title)));
			const winnersBlock = findBlock((block) => /winner/.test(normalize(block.title)) || /champion/.test(normalize(block.tag)));
			const runnersBlock = findBlock((block) => /runner/.test(normalize(block.title)) || /finalist/.test(normalize(block.tag)));
			const usedBlocks = new Set([awardsBlock, winnersBlock, runnersBlock]);
			const remaining = storyBlocks.filter((block) => !usedBlocks.has(block));
			const wrapBlock = remaining[0];
			const extraBlocks = remaining.slice(1);
			const canRenderAwardsLayout = awardsBlock && winnersBlock && runnersBlock && wrapBlock;
			const splitAwardLine = (line) => {
				const parts = line.split(':');
				if (parts.length < 2) return { label: line.trim(), value: '' };
				const label = parts.shift().trim();
				const value = parts.join(':').trim();
				return { label, value };
			};
			const splitPlacementLine = (line) => {
				const match = line.match(/^(U\d+\s+Div\d+)\s+(.+)$/i);
				if (!match) return { division: '', team: line.trim() };
				return { division: match[1].trim(), team: match[2].trim() };
			};
			const renderBadge = (text) =>
				text
					? `<span class="inline-flex items-center text-xs uppercase tracking-[0.2em] text-primary bg-primary/10 border border-primary/30 rounded-full px-3 py-1">${escapeHtml(
							text
					  )}</span>`
					: '';
			const renderAwardsRows = (lines) =>
				lines
					.map((line) => {
						const { label, value } = splitAwardLine(line);
						const valueHtml = value ? `<span class="text-primary font-semibold whitespace-nowrap">${escapeHtml(value)}</span>` : '';
						return `
              <div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white/5 border border-white/10 px-4 py-3">
                <span class="text-white/70">${escapeHtml(label)}</span>
                ${valueHtml}
              </div>
            `;
					})
					.join('');
			const renderPlacementList = (lines) => {
				if (!lines.length) return '';
				return `
          <div class="grid sm:grid-cols-2 gap-2 text-sm">
            ${lines
							.map((line) => {
								const { division, team } = splitPlacementLine(line);
								if (!division) {
									return `
                    <div class="rounded-full bg-white/5 border border-white/10 px-4 py-2">
                      <span class="text-white/80">${escapeHtml(team)}</span>
                    </div>
                  `;
								}
								return `
                  <div class="flex items-center justify-between gap-3 rounded-full bg-white/5 border border-white/10 px-4 py-2">
                    <span class="text-xs uppercase tracking-wide text-white/50">${escapeHtml(division)}</span>
                    <span class="text-white font-semibold">${escapeHtml(team)}</span>
                  </div>
                `;
							})
							.join('')}
          </div>
        `;
			};
			const renderSummaryCard = (block, useAwardsRows) => {
				const bullets = Array.isArray(block.bullets) ? block.bullets : [];
				const listMarkup = useAwardsRows
					? `<div class="space-y-3 text-sm">${renderAwardsRows(bullets)}</div>`
					: bullets.length
					? `<ul class="space-y-2 text-sm text-white/70 list-disc list-inside">` +
					  bullets.map((line) => `<li>${escapeHtml(line)}</li>`).join('') +
					  `</ul>`
					: '';
				return `
          <article class="glass card-hover rounded-3xl p-6 space-y-4 h-full text-left">
            ${renderBadge(block.tag || 'Story')}
            <h3 class="text-2xl font-bold text-white">${escapeHtml(block.title || '')}</h3>
            <p class="text-white/60 leading-relaxed">${formatMultiline(block.summary || '')}</p>
            ${listMarkup}
          </article>
        `;
			};
			const renderPlacementColumn = (block, extraClass) => `
        <div class="space-y-4 ${extraClass || ''}">
          <div class="flex items-center gap-3">
            ${renderBadge(block.tag || '')}
            <h3 class="text-2xl font-bold text-white">${escapeHtml(block.title || '')}</h3>
          </div>
          <p class="text-white/60 leading-relaxed">${formatMultiline(block.summary || '')}</p>
          ${renderPlacementList(Array.isArray(block.bullets) ? block.bullets : [])}
        </div>
      `;
			if (canRenderAwardsLayout) {
				const extrasMarkup = extraBlocks.length
					? `
            <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              ${extraBlocks.map((block) => renderCard(block)).join('\n')}
            </div>
          `
					: '';
				awardsContainer.innerHTML = `
          <div class="grid md:grid-cols-2 gap-6">
            ${renderSummaryCard(awardsBlock, true)}
            ${renderSummaryCard(wrapBlock, false)}
          </div>
          <div class="glass rounded-3xl p-6 md:p-8">
            <div class="grid lg:grid-cols-2 gap-8">
              ${renderPlacementColumn(winnersBlock, '')}
              ${renderPlacementColumn(runnersBlock, 'lg:border-l lg:border-white/10 lg:pl-8')}
            </div>
          </div>
          ${extrasMarkup}
        `;
			} else {
				awardsContainer.innerHTML = renderDefault();
			}
		} else {
			awardsContainer.innerHTML = renderDefault();
		}
	}
	if (values) {
		values.innerHTML = (data.values ?? []).map((val) => `<li class="px-4 py-3 rounded-xl glass text-white">${val}</li>`).join('\n');
	}
	if (valuesLink) {
		const docUrl = (aboutPage.valuesDocUrl ?? '').toString().trim();
		const docLabel = (aboutPage.valuesDocLabel ?? 'Full document').toString().trim();
		if (valuesLinkLabel) valuesLinkLabel.textContent = docLabel || 'Full document';
		valuesLink.classList.toggle('hidden', !docUrl);
		if (docUrl) valuesLink.href = docUrl;
	}
	if (extraText) {
		const textContent = aboutPage.extraText ?? data.extraText ?? data.history ?? data.intro ?? '';
		extraText.innerHTML = formatMultiline(textContent);
	}
	if (extraTag) extraTag.textContent = aboutPage.extraTag ?? 'Club Story';
	if (extraTitle) extraTitle.textContent = aboutPage.extraTitle ?? 'Why We Play';
	const highlightFallback =
		data.highlightPhoto || data.highlightPoster || (Array.isArray(data.photos) && data.photos[0]) || 'images/logo.png';
	if (spotlightList) {
		const spotlights = Array.isArray(data.spotlights) ? data.spotlights : [];
		const fallbackSpotlight = {
			name: aboutPage.extraTitle ?? 'Spotlight',
			role: aboutPage.extraTag ?? '',
			blurb: aboutPage.extraText ?? '',
			photo: highlightFallback,
			video: data.highlightVideo ?? '',
			poster: data.highlightPoster ?? '',
		};
		const spotlightEntries = spotlights.length ? spotlights : [fallbackSpotlight];
		spotlightList.innerHTML = spotlightEntries
			.map((entry) => {
				const name = (entry.name ?? entry.title ?? '').toString().trim();
				const role = (entry.role ?? entry.label ?? '').toString().trim();
				const blurb = (entry.blurb ?? entry.text ?? entry.description ?? '').toString().trim();
				const photo = (entry.photo ?? entry.image ?? '').toString().trim() || 'images/logo.png';
				const video = (entry.video ?? '').toString().trim();
				const poster = (entry.poster ?? photo).toString().trim() || photo;
				const mediaMarkup = video
					? `<video class="w-full h-full object-cover" controls playsinline preload="metadata" poster="${escapeHtml(poster)}">
              <source src="${escapeHtml(video)}" type="video/mp4">
            </video>`
					: `<img src="${escapeHtml(photo)}" alt="${escapeHtml(name || 'Spotlight highlight')}" loading="lazy" />`;
				return `
          <article class="spotlight-card">
            <div class="spotlight-media">
              ${mediaMarkup}
            </div>
            <div class="spotlight-body">
              ${role ? `<span class="spotlight-role">${escapeHtml(role)}</span>` : ''}
              ${name ? `<h3 class="text-xl font-semibold text-white mt-2">${escapeHtml(name)}</h3>` : ''}
              ${blurb ? `<p class="text-white/60 mt-3">${formatMultiline(blurb)}</p>` : ''}
            </div>
          </article>
        `;
			})
			.join('\n');
	}
	if (featureImage) {
		const highlightPhoto = highlightFallback;
		const highlightVideo = (data.highlightVideo ?? '').toString().trim();
		const highlightPoster = (data.highlightPoster ?? highlightPhoto).toString().trim() || highlightPhoto;
		const highlightAlt = (data.highlightAlt ?? aboutPage.extraTitle ?? 'Club spotlight').toString().trim();
		if (highlightVideo) {
			featureImage.innerHTML = `
        <video class="w-full h-auto max-h-[480px] object-cover bg-black/40" controls playsinline preload="metadata" poster="${escapeHtml(
					highlightPoster
				)}">
          <source src="${escapeHtml(highlightVideo)}" type="video/mp4">
        </video>
      `;
		} else {
			featureImage.innerHTML = `
        <img src="${escapeHtml(highlightPhoto)}" alt="${escapeHtml(
				highlightAlt
			)}" class="w-full h-auto max-h-[480px] object-cover bg-black/40" loading="lazy" />
      `;
		}
	}
	if (lifeMembers) {
		const members = data.lifeMembers ?? [];
		lifeMembers.innerHTML = members
			.map((member) => {
				if (typeof member === 'string') {
					return `<div class="glass rounded-2xl p-4 text-white/80">${escapeHtml(member)}</div>`;
				}
				const name = (member?.name ?? '').toString().trim();
				const bio = (member?.bio ?? '').toString().trim();
				const photo = (member?.photo ?? 'images/logo.png').toString().trim() || 'images/logo.png';
				return `
          <article class="group glass rounded-2xl overflow-hidden border border-white/10">
            <div class="aspect-[4/5] overflow-hidden bg-black/40">
              <img src="${escapeHtml(photo)}" alt="${escapeHtml(
					name
				)}" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
            </div>
            <div class="p-4">
              <h3 class="text-lg font-semibold text-white">${escapeHtml(name)}</h3>
              ${bio ? `<p class="text-sm text-white/60 mt-2">${formatMultiline(bio)}</p>` : ''}
            </div>
          </article>
        `;
			})
			.join('\n');
	}
	const faqs = (data.faqs ?? []).filter((item) => item.question || item.answer);
	if (faqTag) faqTag.textContent = aboutPage.faqTag ?? 'FAQs';
	if (faqTitle) faqTitle.textContent = aboutPage.faqTitle ?? 'Frequently Asked Questions';
	if (faqSubtitle) faqSubtitle.innerHTML = formatMultiline(aboutPage.faqSubtitle ?? '');
	if (faqList) {
		faqList.innerHTML = faqs
			.map(
				(item) => `
        <article class="glass rounded-3xl p-6 space-y-3">
          <h3 class="text-xl font-semibold text-white">${escapeHtml(item.question ?? '')}</h3>
          <p class="text-white/60 leading-relaxed">${formatMultiline(item.answer ?? '')}</p>
        </article>
      `
			)
			.join('\n');
	}
	if (faqSection) faqSection.classList.toggle('hidden', !faqs.length);
	if (photos) {
		photos.innerHTML = (data.photos ?? [])
			.map(
				(src) =>
					`<div class="image-card card-hover"><img src="${src}" alt="Club moment" class="rounded-2xl object-contain w-full h-auto max-h-64 bg-black/40" loading="lazy" /></div>`
			)
			.join('\n');
	}
	if (snapshotTitle) snapshotTitle.textContent = data.snapshotTitle ?? 'Club at a glance';
	if (snapshotSubtitle) snapshotSubtitle.innerHTML = formatMultiline(data.snapshotSubtitle ?? '');
	if (snapshotStats) {
		snapshotStats.innerHTML = (data.snapshotStats ?? [])
			.map(
				(stat) => `
        <div class="glass card-hover rounded-2xl p-5 space-y-2 h-full">
          <p class="text-xs uppercase tracking-[0.2em] text-primary">${escapeHtml(stat.label ?? '')}</p>
          <p class="text-3xl font-bold text-white">${escapeHtml(stat.value ?? '')}</p>
          ${stat.detail ? `<p class="text-sm text-white/60 leading-relaxed">${formatMultiline(stat.detail)}</p>` : ''}
        </div>`
			)
			.join('\n');
	}
	if (pillarsTitle) pillarsTitle.textContent = data.pillarsTitle ?? 'How we coach and care';
	if (pillarsSubtitle) pillarsSubtitle.innerHTML = formatMultiline(data.pillarsSubtitle ?? '');
	if (pillars) {
		pillars.innerHTML = (data.pillars ?? [])
			.map(
				(item) => `
        <div class="glass card-hover rounded-3xl p-6 h-full space-y-3">
          <div class="w-12 h-12 rounded-xl bg-primary/15 flex items-center justify-center">
            <svg class="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          </div>
          <h3 class="text-xl font-semibold text-white">${escapeHtml(item.title ?? 'Pillar')}</h3>
          <p class="text-white/60 leading-relaxed">${formatMultiline(item.description ?? '')}</p>
        </div>`
			)
			.join('\n');
	}
	if (initiativesTitle) initiativesTitle.textContent = data.initiativesTitle ?? 'Programs & pathways';
	if (initiativesSubtitle) initiativesSubtitle.innerHTML = formatMultiline(data.initiativesSubtitle ?? '');
	if (initiatives) {
		initiatives.innerHTML = (data.initiatives ?? [])
			.map(
				(item) => `
        <div class="glass card-hover rounded-3xl p-6 relative overflow-hidden h-full">
          <div class="absolute top-0 right-0 w-20 h-20 ${item.tag ? 'bg-primary/10' : 'bg-accent/10'} rounded-full blur-2xl"></div>
          <div class="relative space-y-3">
            ${
							item.tag
								? `<span class="inline-flex items-center text-xs text-primary rounded-full border border-primary/40 bg-primary/10 px-3 py-1">${escapeHtml(
										item.tag
								  )}</span>`
								: ''
						}
            <h3 class="text-xl font-semibold text-white">${escapeHtml(item.title ?? 'Program')}</h3>
            <p class="text-white/60 leading-relaxed">${formatMultiline(item.description ?? '')}</p>
          </div>
        </div>`
			)
			.join('\n');
	}
}

function renderMerchContent() {
	if (!hasOverrides()) return;
	const merch = window.siteContent.merch ?? {};
	const merchPage = window.siteContent.pages?.merch ?? {};
	const setText = (id, value) => {
		const el = document.getElementById(id);
		if (el && value !== undefined) el.innerHTML = formatMultiline(value ?? '');
	};
	const setPlainText = (id, value) => {
		if (value === undefined) return;
		const el = document.getElementById(id);
		if (el) el.textContent = value ?? '';
	};
	const parseMerchBlurb = (text = '') => {
		const lines = text
			.split(/\n+/)
			.map((line) => line.trim())
			.filter(Boolean);
		const importantIndex = lines.findIndex((line) => line.toLowerCase() === 'important');
		const intro = lines[0] ?? '';
		const requirements = lines[1] ?? '';
		const details = importantIndex >= 0 ? lines.slice(importantIndex + 1) : lines.slice(2);
		const essentials = requirements
			? requirements
					.split('. ')
					.map((sentence) => sentence.trim())
					.filter(Boolean)
					.map((sentence) => (sentence.endsWith('.') ? sentence : `${sentence}.`))
			: [];
		return {
			intro,
			essentials,
			importantText: details.join(' '),
		};
	};
	setText('merch-hero-tag', merchPage.heroTag);
	setText('merch-hero-title', merchPage.heroTitle);
	setText('merch-hero-highlight', merchPage.heroHighlight);
	setText('merch-store-tag', merchPage.storeTag);
	setText('merch-store-title', merchPage.storeTitle);
	setText('merch-store-highlight', merchPage.storeHighlight);
	const store = document.getElementById('merch-store-link');
	const blurbText = typeof merch.blurb === 'string' ? merch.blurb.trim() : '';
	const parsed = parseMerchBlurb(blurbText);
	const useParsed = blurbText.length > 0;
	const intro = useParsed ? parsed.intro : merch.intro ?? parsed.intro;
	const essentials = useParsed
		? parsed.essentials
		: Array.isArray(merch.essentials) && merch.essentials.length
		? merch.essentials
		: parsed.essentials;
	const importantText = useParsed ? parsed.importantText : merch.importantText ?? parsed.importantText;
	if (store && merch?.storeUrl) store.href = merch.storeUrl;
	setText('merch-store-description', merchPage.storeDescription);
	const pillars = document.getElementById('merch-pillars');
	if (pillars) {
		pillars.innerHTML = (merchPage.pillars || [])
			.map(
				(pillar) => `
        <div class="text-center">
          <div class="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center mx-auto mb-2">
            <svg class="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          </div>
          <p class="text-sm text-white/60">${pillar}</p>
        </div>
      `
			)
			.join('\n');
	}
	if (store) {
		store.innerHTML = `${
			merchPage.ctaLabel || 'Go to merch store'
		} <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>`;
	}
	const supplier = merch.supplier ?? {};
	const supplierName = supplier.name ?? merchPage.supplierName;
	setPlainText('merch-supplier-tag', merchPage.supplierTag);
	setPlainText('merch-supplier-name', supplierName);
	setPlainText('merch-supplier-note', merch.supplierNote ?? merchPage.supplierNote);
	const supplierLogo = document.getElementById('merch-supplier-logo');
	const supplierMark = document.getElementById('merch-supplier-mark');
	const supplierLogoSrc = supplier.logo ?? merchPage.supplierLogo ?? '';
	const hasSupplierLogoOverride =
		Object.prototype.hasOwnProperty.call(supplier, 'logo') || Object.prototype.hasOwnProperty.call(merchPage, 'supplierLogo');
	if (supplierLogo) {
		if (supplierLogoSrc) {
			supplierLogo.src = supplierLogoSrc;
			supplierLogo.alt = supplierName ? `${supplierName} logo` : 'Merchandise supplier logo';
			supplierLogo.classList.remove('hidden');
		} else if (hasSupplierLogoOverride) {
			supplierLogo.classList.add('hidden');
		}
	}
	if (supplierMark) {
		if (!supplierLogoSrc && supplierName && hasSupplierLogoOverride) {
			supplierMark.textContent = supplierName;
			supplierMark.classList.remove('hidden');
		} else if (supplierLogoSrc) {
			supplierMark.classList.add('hidden');
		}
	}
	const supplierLink = document.getElementById('merch-supplier-link');
	if (supplierLink) {
		const supplierUrl = supplier.url ?? merch.storeUrl;
		if (supplierUrl) supplierLink.href = supplierUrl;
		const supplierCta = merchPage.supplierCtaLabel;
		if (supplierCta !== undefined) {
			supplierLink.innerHTML = `${supplierCta} <svg class="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>`;
		}
	}
	const introEl = document.getElementById('merch-intro');
	if (introEl && intro) introEl.innerHTML = formatMultiline(intro);
	setPlainText('merch-essentials-tag', merchPage.essentialsTag);
	setPlainText('merch-essentials-title', merchPage.essentialsTitle);
	const essentialsList = document.getElementById('merch-essentials-list');
	if (essentialsList && essentials.length) {
		essentialsList.innerHTML = essentials.map((item) => `<li>${escapeHtml(item)}</li>`).join('');
	}
	setPlainText('merch-important-tag', merchPage.importantTag);
	setPlainText('merch-important-title', merchPage.importantTitle ?? merch.importantTitle);
	const importantTextEl = document.getElementById('merch-important-text');
	if (importantTextEl && importantText) importantTextEl.innerHTML = formatMultiline(importantText);
}

function renderCoachesContent() {
	if (!hasOverrides()) return;
	const coaches = window.siteContent.coaches;
	const coachesPage = window.siteContent.pages?.coaches ?? {};
	const blurb = document.getElementById('coaches-blurb');
	if (blurb) blurb.innerHTML = formatMultiline(coaches?.blurb ?? '');
	const resourcesContainer = document.getElementById('coaches-resources');
	if (resourcesContainer) {
		const resources = coachesPage.resources || [];
		resourcesContainer.innerHTML = resources
			.map((item) => {
				const fileHref = (item.file ?? '').toString().trim();
				const linkHref = (item.href ?? '').toString().trim();
				const href = fileHref || linkHref || '#';
				const fileName = (item.fileName ?? '').toString().trim();
				const downloadName = fileName || item.title || 'coaching-resource';
				const downloadAttr = fileHref ? ` download="${escapeHtml(downloadName)}"` : '';
				return `
          <div class="glass card-hover rounded-3xl p-8 relative overflow-hidden">
            <div class="absolute top-0 right-0 w-24 h-24 ${
							item.title === 'Templates' ? 'bg-accent/10' : 'bg-primary/10'
						} rounded-full blur-2xl"></div>
              <div class="relative">
                <div class="w-14 h-14 rounded-2xl bg-primary/20 flex items-center justify-center mb-4">
                  <svg class="w-7 h-7 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>
                </div>
                <h2 class="text-2xl font-bold text-white mb-3">${item.title || 'Resource'}</h2>
                <p class="text-white/60 mb-6">${formatMultiline(item.description || '')}</p>
                <a href="${escapeHtml(href)}"${downloadAttr} class="inline-flex items-center gap-2 text-primary font-medium group">
                  ${item.ctaLabel || 'Open'} 
                  <svg class="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>
              </a>
            </div>
          </div>
        `;
			})
			.join('\n');
	}
	const ctaTag = document.getElementById('coaches-cta-tag');
	const ctaTitle = document.getElementById('coaches-cta-title');
	const ctaHighlight = document.getElementById('coaches-cta-highlight');
	const ctaDesc = document.getElementById('coaches-cta-desc');
	const ctaBtn = document.getElementById('coaches-cta-button');
	if (ctaTag) ctaTag.textContent = coachesPage.ctaTag ?? 'Get Involved';
	if (ctaTitle) ctaTitle.textContent = coachesPage.ctaTitle ?? 'Want to';
	if (ctaHighlight) ctaHighlight.textContent = coachesPage.ctaHighlight ?? 'Coach?';
	if (ctaDesc) ctaDesc.innerHTML = formatMultiline(coachesPage.ctaDescription ?? '');
	if (ctaBtn) {
		ctaBtn.innerHTML = `${
			coachesPage.ctaLabel ?? 'Contact us'
		} <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>`;
		ctaBtn.href = coachesPage.ctaHref ?? 'mailto:coaching@westbasketball.com.au';
	}
}

function renderHero() {
	if (!hasOverrides()) return;
	const hero = window.siteContent.hero ?? {};
	const home = window.siteContent.pages?.home ?? {};
	const heading = document.getElementById('hero-title');
	const highlight = document.getElementById('hero-highlight');
	const kicker = document.getElementById('home-hero-kicker');
	const kickerWrap = document.getElementById('home-hero-kicker-wrap');
	const sub = document.getElementById('hero-sub');
	const primary = document.getElementById('hero-primary');
	const secondary = document.getElementById('hero-secondary');
	const kickerText = (home.heroKicker ?? '').trim();
	if (kicker) kicker.textContent = kickerText;
	if (kickerWrap) kickerWrap.classList.toggle('hidden', !kickerText);
	if (heading) heading.textContent = home.heroTitle ?? hero.headline ?? '';
	if (highlight) highlight.textContent = home.heroHighlight ?? '';
	if (sub) sub.innerHTML = formatMultiline(hero.subhead ?? '');
	if (primary && hero.primaryCta) {
		primary.innerHTML = `${hero.primaryCta.label} <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>`;
		primary.href = hero.primaryCta.href;
	}
	if (secondary) {
		const secondaryLabel = hero.secondaryCta?.label?.trim();
		const secondaryHref = hero.secondaryCta?.href?.trim();
		if (secondaryLabel && secondaryHref) {
			secondary.textContent = secondaryLabel;
			secondary.href = secondaryHref;
			secondary.classList.remove('hidden');
			secondary.removeAttribute('aria-hidden');
		} else {
			secondary.classList.add('hidden');
			secondary.setAttribute('aria-hidden', 'true');
			secondary.removeAttribute('href');
		}
	}
}

function renderGallery(targetId) {
	if (!hasOverrides()) return;
	const el = document.getElementById(targetId);
	if (!el) return;
	const gallery = window.siteContent.gallery ?? [];
	const galleryPage = window.siteContent.pages?.gallery ?? {};
	const orderMode = galleryPage.orderMode ?? 'fixed';
	const renderOrder = gallery.slice();
	if (orderMode === 'random') {
		for (let i = renderOrder.length - 1; i > 0; i--) {
			const j = Math.floor(Math.random() * (i + 1));
			[renderOrder[i], renderOrder[j]] = [renderOrder[j], renderOrder[i]];
		}
	}
	window.galleryRenderOrder = renderOrder;
	el.innerHTML = renderOrder
		.map((photo, index) => {
			const caption = (photo.caption ?? '').trim();
			const category = (photo.category ?? '').trim();
			const hasOverlay = caption || category;
			const overlay = hasOverlay
				? `
            <div class="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300">
              <div class="absolute bottom-0 left-0 right-0 p-4">
                ${
									category
										? `<span class="inline-block px-3 py-1 text-xs rounded-full bg-primary/20 text-primary mb-2">${escapeHtml(
												category
										  )}</span>`
										: ''
								}
                ${caption ? `<p class="text-white font-medium">${escapeHtml(caption)}</p>` : ''}
              </div>
            </div>`
				: '';
			const altText = caption || category || 'Gallery photo';
			return `
          <div class="gallery-item glass card-hover rounded-2xl overflow-hidden cursor-pointer" onclick="openLightbox(${index})">
            <div class="relative aspect-[4/3] overflow-hidden">
              <img src="${photo.src}" alt="${escapeHtml(
				altText
			)}" class="w-full h-auto max-h-full object-contain bg-black/40 transition-transform duration-500 hover:scale-105" loading="lazy" />
              ${overlay}
            </div>
          </div>`;
		})
		.join('\n');
}

function initContactModal() {
	if (window.contactModalControls) {
		window.contactModalControls.bindTriggers();
		return window.contactModalControls;
	}

	if (!document.getElementById('contact-modal-styles')) {
		const style = document.createElement('style');
		style.id = 'contact-modal-styles';
		style.textContent = `
      .contact-modal {
        opacity: 0;
        pointer-events: none;
        transition: opacity 0.5s ease;
        overscroll-behavior: contain;
      }
      .contact-modal.is-open {
        opacity: 1;
        pointer-events: auto;
      }
      .contact-modal__overlay {
        opacity: 0;
        transition: opacity 0.5s ease;
      }
      .contact-modal.is-open .contact-modal__overlay {
        opacity: 1;
      }
      .contact-modal__card {
        opacity: 0;
        transform: translateY(14px) scale(0.98);
        transition: opacity 0.6s ease, transform 0.6s ease;
      }
      .contact-modal__scroll {
        max-height: 100vh;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
      }
      @supports (height: 100dvh) {
        .contact-modal__scroll {
          max-height: 100dvh;
        }
      }
      .contact-modal.is-open .contact-modal__card {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
        @media (max-width: 640px) {
          .contact-modal__overlay {
            background: #0a0a0a;
            backdrop-filter: none;
          }
          .contact-modal__card {
            background: #0a0a0a;
            border: 1px solid rgba(255,255,255,0.12);
            backdrop-filter: none;
          }
          .contact-modal__scroll {
            align-items: flex-start;
          }
          .contact-modal input,
          .contact-modal textarea,
          .contact-modal button {
            font-size: 16px;
          }
          .contact-modal input,
          .contact-modal textarea {
            padding-top: 0.9rem;
            padding-bottom: 0.9rem;
          }
          .contact-modal__close {
            width: 44px;
            height: 44px;
          }
          .contact-modal__actions button {
            min-height: 44px;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .contact-modal,
          .contact-modal__overlay,
        .contact-modal__card {
          transition: none;
          transform: none;
        }
      }
    `;
		document.head.appendChild(style);
	}

	const resolveContactUrl = () => 'https://site-content-worker.simontroup27.workers.dev/contact';

	const modal = document.createElement('div');
	modal.id = 'contact-modal';
	modal.className = 'contact-modal fixed inset-0 z-[120] hidden';
	modal.innerHTML = `
    <div class="contact-modal__overlay absolute inset-0 bg-black/60 backdrop-blur-sm" data-modal-close></div>
    <div class="contact-modal__scroll relative min-h-full flex items-start sm:items-center justify-center py-10 px-4">
      <div class="contact-modal__card glass rounded-3xl p-8 max-w-xl w-full shadow-2xl relative" id="contact-modal-card">
        <button type="button" class="contact-modal__close absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/5 text-white/60 hover:text-white" aria-label="Close contact form" data-modal-close>
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
        </button>
        <div id="contact-modal-body" class="space-y-6">
          <div>
            <p class="text-xs uppercase tracking-[0.3em] text-primary">Contact</p>
            <h3 class="text-2xl font-bold text-white">Send us a message</h3>
            <p class="text-white/60 text-sm">We'll reply to the email you provide.</p>
          </div>
          <form id="contact-modal-form" class="space-y-4">
            <input type="hidden" id="contact-modal-subject" value="Website enquiry" />
            <div class="space-y-2">
              <label class="text-sm text-white/70" for="contact-name">Name</label>
              <input id="contact-name" name="name" class="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-base text-white placeholder-white/40 focus:border-primary/60 outline-none" placeholder="Your name" autocomplete="name" required />
            </div>
            <div class="space-y-2">
              <label class="text-sm text-white/70" for="contact-email">Email</label>
              <input id="contact-email" name="email" type="email" class="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-base text-white placeholder-white/40 focus:border-primary/60 outline-none" placeholder="you@email.com" autocomplete="email" inputmode="email" required />
            </div>
            <div class="space-y-2">
              <label class="text-sm text-white/70" for="contact-message">Message</label>
              <textarea id="contact-message" name="message" rows="4" class="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-base text-white placeholder-white/40 focus:border-primary/60 outline-none resize-none" placeholder="How can we help?" required></textarea>
            </div>
            <div id="contact-modal-status" class="text-sm h-5 text-white/70"></div>
            <div class="contact-modal__actions flex items-center justify-end gap-3">
              <button type="button" class="px-4 py-2 rounded-xl bg-white/5 text-white/70 hover:text-white" data-modal-close>Cancel</button>
              <button id="contact-modal-submit" type="submit" class="btn-primary px-6 py-3 rounded-xl text-white font-semibold">Send message</button>
            </div>
          </form>
        </div>
        <div id="contact-modal-loader" class="hidden flex flex-col items-center gap-3 py-10 text-center">
          <svg class="w-10 h-10 animate-spin text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke-width="4"></circle><path class="opacity-75" stroke-width="4" d="M4 12a8 8 0 018-8"></path></svg>
          <p class="text-white/80">Sending your message...</p>
        </div>
        <div id="contact-modal-success" class="hidden flex flex-col items-center gap-4 py-10 text-center">
          <div class="w-16 h-16 rounded-full bg-primary/15 border border-primary/40 flex items-center justify-center">
            <svg class="w-10 h-10 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
          </div>
          <div class="space-y-2">
            <h3 class="text-2xl font-bold text-white">Message sent</h3>
            <p class="text-white/70 max-w-sm">Thanks for reaching out. A confirmation email is on its way to you.</p>
          </div>
          <button id="contact-modal-success-close" class="btn-primary px-6 py-3 rounded-xl text-white font-semibold">Close</button>
        </div>
      </div>
    </div>
  `;
	document.body.appendChild(modal);

	const form = modal.querySelector('#contact-modal-form');
	const submitBtn = modal.querySelector('#contact-modal-submit');
	const statusEl = modal.querySelector('#contact-modal-status');
	const subjectInput = modal.querySelector('#contact-modal-subject');
	const closeEls = modal.querySelectorAll('[data-modal-close]');
	const nameInput = modal.querySelector('#contact-name');
	const emailInput = modal.querySelector('#contact-email');
	const messageInput = modal.querySelector('#contact-message');
	const successCloseBtn = modal.querySelector('#contact-modal-success-close');
	const bodySection = modal.querySelector('#contact-modal-body');
	const loaderSection = modal.querySelector('#contact-modal-loader');
	const successSection = modal.querySelector('#contact-modal-success');
	let closeTimer = null;
	let openFrame = null;
	let scrollLockY = 0;
	let scrollLocked = false;

	const setStatus = (type, text) => {
		statusEl.textContent = text || '';
		const base = 'text-sm h-5';
		if (!text) {
			statusEl.className = `${base} text-white/70`;
		} else if (type === 'error') {
			statusEl.className = `${base} text-red-400`;
		} else {
			statusEl.className = `${base} text-primary`;
		}
	};

	const showState = (state) => {
		bodySection.classList.toggle('hidden', state !== 'form');
		loaderSection.classList.toggle('hidden', state !== 'loading');
		successSection.classList.toggle('hidden', state !== 'success');
	};

	const lockScroll = () => {
		document.body.classList.add('overflow-hidden');
		if (scrollLocked) return;
		if (!window.matchMedia('(max-width: 640px)').matches) return;
		scrollLocked = true;
		scrollLockY = window.scrollY || window.pageYOffset || 0;
		document.body.style.position = 'fixed';
		document.body.style.top = `-${scrollLockY}px`;
		document.body.style.left = '0';
		document.body.style.right = '0';
	};

	const unlockScroll = () => {
		document.body.classList.remove('overflow-hidden');
		if (!scrollLocked) return;
		scrollLocked = false;
		document.body.style.position = '';
		document.body.style.top = '';
		document.body.style.left = '';
		document.body.style.right = '';
		window.scrollTo(0, scrollLockY);
	};

	const closeModal = () => {
		if (openFrame) {
			window.cancelAnimationFrame(openFrame);
			openFrame = null;
		}
		modal.classList.remove('is-open');
		unlockScroll();
		form.reset();
		showState('form');
		setStatus('', '');
		if (closeTimer) window.clearTimeout(closeTimer);
		const finalizeClose = () => {
			modal.classList.add('hidden');
		};
		const onTransitionEnd = (event) => {
			if (event.target !== modal || event.propertyName !== 'opacity') return;
			modal.removeEventListener('transitionend', onTransitionEnd);
			finalizeClose();
		};
		modal.addEventListener('transitionend', onTransitionEnd);
		closeTimer = window.setTimeout(() => {
			modal.removeEventListener('transitionend', onTransitionEnd);
			finalizeClose();
		}, 700);
	};

	const openModal = (subject) => {
		if (subject) {
			subjectInput.value = subject;
		}
		modal.classList.remove('hidden');
		if (closeTimer) window.clearTimeout(closeTimer);
		if (openFrame) window.cancelAnimationFrame(openFrame);
		modal.offsetHeight;
		openFrame = window.requestAnimationFrame(() => {
			modal.classList.add('is-open');
			openFrame = null;
		});
		lockScroll();
		setTimeout(() => nameInput?.focus(), 50);
	};

	closeEls.forEach((btn) =>
		btn.addEventListener('click', (e) => {
			e.preventDefault();
			closeModal();
		})
	);

	form.addEventListener('submit', async (event) => {
		event.preventDefault();
		const name = nameInput.value.trim();
		const email = emailInput.value.trim();
		const message = messageInput.value.trim();
		const subject = subjectInput.value.trim() || 'Website enquiry';

		if (!name || !email || !message) {
			setStatus('error', 'Please fill in name, email, and message.');
			return;
		}

		showState('loading');
		setStatus('', '');

		try {
			const contactUrl = resolveContactUrl();
			const resp = await fetch(contactUrl, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ name, email, message, subject }),
			});
			const text = await resp.text();
			if (!resp.ok) {
				throw new Error(text || 'Unable to send your message right now.');
			}
			showState('success');
		} catch (err) {
			showState('form');
			setStatus('error', err.message || 'Something went wrong. Please try again.');
		}
	});

	if (successCloseBtn) {
		successCloseBtn.addEventListener('click', (e) => {
			e.preventDefault();
			closeModal();
		});
	}

	const bindTriggers = () => {
		const triggers = document.querySelectorAll('[data-contact-trigger], .contact-modal-trigger');
		triggers.forEach((trigger) => {
			if (trigger.dataset.contactBound === 'true') return;
			trigger.dataset.contactBound = 'true';
			trigger.addEventListener('click', (e) => {
				e.preventDefault();
				const subject = trigger.dataset.contactSubject || trigger.textContent?.trim() || 'Contact';
				openModal(subject);
			});
		});
	};

	bindTriggers();
	window.contactModalControls = { openModal, closeModal, bindTriggers };
	return window.contactModalControls;
}

function refreshContent() {
	window.siteContent = loadSiteData();
}
