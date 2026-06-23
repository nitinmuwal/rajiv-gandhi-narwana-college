// ============================================================
// script.js - Rajiv Gandhi Narwana College
// Client-side functionality: notices, gallery, forms, UI
// ============================================================

// ---------- DOM REFS ----------
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
const navbar = document.getElementById('navbar');
const noticeBoard = document.getElementById('noticeBoard');
const galleryGrid = document.getElementById('galleryGrid');
const admissionForm = document.getElementById('admissionForm');

// ---------- MOBILE NAV TOGGLE ----------
navToggle?.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    const icon = navToggle.querySelector('i');
    if (navLinks.classList.contains('open')) {
        icon.className = 'fas fa-times';
    } else {
        icon.className = 'fas fa-bars';
    }
});

// Close nav on link click (mobile)
document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        const icon = navToggle?.querySelector('i');
        if (icon) icon.className = 'fas fa-bars';
    });
});

// ---------- NAVBAR SCROLL EFFECT ----------
let lastScroll = 0;
window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset || document.documentElement.scrollTop;
    if (currentScroll > 50) {
        navbar?.classList.add('scrolled');
    } else {
        navbar?.classList.remove('scrolled');
    }
    lastScroll = currentScroll;
});

// ---------- SMOOTH SCROLLING (native) ----------
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href === '#') return;
        const target = document.querySelector(href);
        if (target) {
            e.preventDefault();
            const offsetTop = target.getBoundingClientRect().top + window.pageYOffset - 80;
            window.scrollTo({ top: offsetTop, behavior: 'smooth' });
        }
    });
});

// ---------- LOAD NOTICES FROM FIRESTORE ----------
function loadNotices() {
    if (!noticeBoard) return;
    noticeBoard.innerHTML = '<div class="notice-loading">Loading notices</div>';

    db.collection('notices')
        .orderBy('createdAt', 'desc')
        .limit(20)
        .get()
        .then((snapshot) => {
            if (snapshot.empty) {
                noticeBoard.innerHTML = `
                    <div class="notice-item" style="grid-column:1/-1;text-align:center;color:#888;">
                        <i class="fas fa-info-circle" style="font-size:2rem;color:var(--gold);display:block;margin-bottom:8px;"></i>
                        No notices available yet.
                    </div>
                `;
                return;
            }

            let html = '';
            snapshot.forEach((doc) => {
                const data = doc.data();
                const date = data.createdAt?.toDate?.() || new Date();
                const formattedDate = date.toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric'
                });
                html += `
                    <div class="notice-item" data-id="${doc.id}">
                        <h4>${escapeHtml(data.title || 'Notice')}</h4>
                        <div class="notice-date"><i class="far fa-calendar-alt"></i> ${formattedDate}</div>
                        <div class="notice-content">${escapeHtml(data.content || '')}</div>
                    </div>
                `;
            });
            noticeBoard.innerHTML = html;
        })
        .catch((error) => {
            console.error('Error loading notices:', error);
            noticeBoard.innerHTML = `
                <div class="notice-item" style="grid-column:1/-1;text-align:center;color:#c0392b;">
                    <i class="fas fa-exclamation-triangle" style="font-size:2rem;display:block;margin-bottom:8px;"></i>
                    Failed to load notices. Please refresh.
                </div>
            `;
        });
}

// ---------- LOAD GALLERY FROM FIRESTORE ----------
function loadGallery() {
    if (!galleryGrid) return;
    galleryGrid.innerHTML = '<div class="gallery-loading">Loading gallery</div>';

    db.collection('gallery')
        .orderBy('createdAt', 'desc')
        .limit(30)
        .get()
        .then((snapshot) => {
            if (snapshot.empty) {
                galleryGrid.innerHTML = `
                    <div style="grid-column:1/-1;text-align:center;color:#888;padding:40px;">
                        <i class="fas fa-images" style="font-size:3rem;color:var(--gold);display:block;margin-bottom:12px;"></i>
                        No images in gallery yet.
                    </div>
                `;
                return;
            }

            let html = '';
            snapshot.forEach((doc) => {
                const data = doc.data();
                const imageUrl = data.imageUrl || '';
                const caption = data.caption || 'College Image';
                if (imageUrl) {
                    html += `
                        <div class="gallery-item" data-id="${doc.id}" onclick="openLightbox('${imageUrl}', '${escapeHtml(caption)}')">
                            <img src="${imageUrl}" alt="${escapeHtml(caption)}" loading="lazy" />
                        </div>
                    `;
                }
            });
            galleryGrid.innerHTML = html || `
                <div style="grid-column:1/-1;text-align:center;color:#888;padding:40px;">
                    No images to display.
                </div>
            `;
        })
        .catch((error) => {
            console.error('Error loading gallery:', error);
            galleryGrid.innerHTML = `
                <div style="grid-column:1/-1;text-align:center;color:#c0392b;padding:40px;">
                    <i class="fas fa-exclamation-triangle" style="font-size:2rem;display:block;margin-bottom:8px;"></i>
                    Failed to load gallery.
                </div>
            `;
        });
}

// ---------- LIGHTBOX ----------
function openLightbox(imageUrl, caption) {
    const overlay = document.createElement('div');
    overlay.style.cssText = `
        position: fixed; inset: 0; background: rgba(0,0,0,0.92); z-index: 9999;
        display: flex; align-items: center; justify-content: center;
        cursor: pointer; padding: 20px;
        animation: fadeIn 0.3s ease;
    `;
    overlay.innerHTML = `
        <img src="${imageUrl}" alt="${caption}" style="
            max-width: 90%; max-height: 90%; object-fit: contain;
            border-radius: 12px; box-shadow: 0 20px 60px rgba(0,0,0,0.6);
        " />
        <div style="
            position: absolute; bottom: 40px; left: 50%; transform: translateX(-50%);
            color: #fff; font-size: 1.1rem; background: rgba(0,0,0,0.6);
            padding: 8px 24px; border-radius: 50px; backdrop-filter: blur(6px);
        ">${caption}</div>
        <div style="position: absolute; top: 24px; right: 32px; color: #fff; font-size: 2.4rem; opacity:0.6;">
            <i class="fas fa-times"></i>
        </div>
    `;
    overlay.addEventListener('click', () => overlay.remove());
    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';
    overlay.addEventListener('click', () => {
        document.body.style.overflow = '';
    });
}

// ---------- ADMISSION FORM SUBMIT ----------
admissionForm?.addEventListener('submit', function (e) {
    e.preventDefault();

    const fullName = document.getElementById('fullName').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const course = document.getElementById('course').value;
    const message = document.getElementById('message').value.trim();

    if (!fullName || !email || !phone || !course) {
        alert('Please fill in all required fields.');
        return;
    }

    const submitBtn = this.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Submitting...';
    submitBtn.disabled = true;

    db.collection('admissions')
        .add({
            fullName,
            email,
            phone,
            course,
            message: message || '',
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            status: 'pending'
        })
        .then(() => {
            alert('✅ Application submitted successfully! We will contact you soon.');
            admissionForm.reset();
        })
        .catch((error) => {
            console.error('Error submitting admission:', error);
            alert('❌ Failed to submit. Please try again.');
        })
        .finally(() => {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        });
});

// ---------- NEWSLETTER FORM ----------
document.getElementById('newsletterForm')?.addEventListener('submit', function (e) {
    e.preventDefault();
    const input = this.querySelector('input[type="email"]');
    const email = input?.value.trim();
    if (email) {
        db.collection('newsletter')
            .add({
                email,
                subscribedAt: firebase.firestore.FieldValue.serverTimestamp()
            })
            .then(() => {
                alert('✅ Subscribed successfully!');
                input.value = '';
            })
            .catch(() => {
                alert('❌ Something went wrong. Please try again.');
            });
    }
});

// ---------- UTILITY: ESCAPE HTML ----------
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ---------- INIT ON PAGE LOAD ----------
document.addEventListener('DOMContentLoaded', function () {
    loadNotices();
    loadGallery();

    // Check if user is on admin page and handle auth state
    if (window.location.pathname.includes('admin.html')) {
        // Auth state listener is in admin.html script
    }
});

// ---------- EXPOSE FOR INLINE USE ----------
window.loadNotices = loadNotices;
window.loadGallery = loadGallery;
window.openLightbox = openLightbox;