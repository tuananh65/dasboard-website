// Cấu hình chung
const STORAGE_KEY = 'cmsData_v1';
const POLL_JSON = true;
const POLL_INTERVAL_MS = 3000;
const CAROUSEL_INTERVAL_MS = 4000;

// Dữ liệu mẫu ban đầu
const initialData = {
    services: [
        { icon: '⚙️', title: 'Development', desc: 'Frontend & backend web development.' },
        { icon: '🎨', title: 'Design', desc: 'UI/UX design and branding.' },
        { icon: '🚀', title: 'Deployment', desc: 'Deploy to GitHub Pages, Netlify, Vercel.' }
    ],
    testimonials: [
        { quote: 'Great service! Helped our team ship fast.', name: 'Mark Otto', role: 'CEO - ExampleCo' },
        { quote: 'Highly recommend — clear and professional.', name: 'Jacob Thornton', role: 'CTO - StartupX' },
        { quote: 'User-friendly and reliable.', name: 'Larry Bird', role: 'Product Manager' }
    ],
    __version: 1
};

// Phần data: load và save
function loadFromStorage() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
        // Tạo bản sao sâu để tránh thay đổi initialData
        const seed = JSON.parse(JSON.stringify(initialData));
        localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
        return seed;
    }
    try {
        return JSON.parse(raw);
    } catch (e) {
        console.error("Lỗi parse data từ LocalStorage:", e);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(initialData));
        return JSON.parse(JSON.stringify(initialData));
    }
}

function saveToStorage(model) {
    // Tăng version để thông báo cho các tab khác
    model.__version = (model.__version || 0) + 1; 
    localStorage.setItem(STORAGE_KEY, JSON.stringify(model));
}

async function fetchRemoteJSON() {
    try {
        // Sử dụng cờ cache: 'no-store' để đảm bảo lấy file mới nhất
        const resp = await fetch('./data.json', { cache: 'no-store' });
        if (!resp.ok) throw new Error('Failed to fetch data.json');
        const data = await resp.json();
        if (!data.__version) data.__version = Date.now();
        return data;
    } catch(e) {
        console.warn("Không thể lấy data.json:", e.message);
        return null;
    }
}

let model = loadFromStorage();

// Tham chiếu DOM
const servicesListEl = document.getElementById('servicesList');
const servicesPreviewEl = document.getElementById('servicesPreview');
const testListEl = document.getElementById('testList');
const carouselTrack = document.getElementById('carouselTrack');

// Form Services (Đã đồng bộ ID với HTML)
const serviceForm = document.getElementById('serviceForm');
const serviceIndex = document.getElementById('service-index');
const serviceIcon = document.getElementById('service-icon');
const serviceTitle = document.getElementById('service-title');
const serviceDesc = document.getElementById('service-desc');
const serviceClearBtn = document.getElementById('serviceClear');

// Form Testimonials (Đã đồng bộ ID với HTML)
const testForm = document.getElementById('testForm');
const testIndex = document.getElementById('test-index');
const testQuote = document.getElementById('test-quote');
const testName = document.getElementById('test-name');
const testRole = document.getElementById('test-role');
const testClearBtn = document.getElementById('testClear');

// Phần render html
function escapeHtml(s) {
    if (s == null) return '';
    // Thêm trường hợp xử lý cho các giá trị không phải string (dù hiếm)
    s = String(s);
    return s.replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
}

function renderServicesAdmin() {
    servicesListEl.innerHTML = '';
    if (model.services.length === 0) {
        servicesListEl.innerHTML = '<p class="text-muted text-center m-0 p-3">Chưa có dịch vụ nào.</p>';
        return;
    }
    model.services.forEach((s, idx) => {
        const item = document.createElement('div');
        item.className = 'list-item border-bottom';
        item.innerHTML = `
            <div class="icon">${escapeHtml(s.icon || '❓')}</div>
            <div>
                <div><strong>${escapeHtml(s.title)}</strong></div>
                <div class="meta">${escapeHtml(s.desc)}</div>
            </div>
            <div class="actions">
                <button class="btn btn-sm btn-info btn-edit-service" data-idx="${idx}">Edit</button>
                <button class="btn btn-sm btn-danger btn-delete-service" data-idx="${idx}">Delete</button>
            </div>
        `;
        servicesListEl.appendChild(item);
    });
}

function renderServicesPreview() {
    servicesPreviewEl.innerHTML = '';
    if (model.services.length === 0) {
        servicesPreviewEl.innerHTML = '<p class="text-muted text-center m-0">Không có dữ liệu Services.</p>';
        return;
    }
    model.services.forEach(s => {
        const row = document.createElement('div');
        row.className = 'd-flex align-items-center mb-3';
        row.innerHTML = `
            <div class="icon me-3">${escapeHtml(s.icon || '❓')}</div>
            <div>
                <div style="font-weight:600">${escapeHtml(s.title)}</div>
                <div class="meta">${escapeHtml(s.desc)}</div>
            </div>
        `;
        servicesPreviewEl.appendChild(row);
    });
}

function renderTestAdmin() {
    testListEl.innerHTML = '';
    if (model.testimonials.length === 0) {
        testListEl.innerHTML = '<p class="text-muted text-center m-0 p-3">Chưa có lời chứng thực nào.</p>';
        return;
    }
    model.testimonials.forEach((t, idx) => {
        const el = document.createElement('div');
        el.className = 'list-item border-bottom';
        el.innerHTML = `
            <div style="flex:1">
                <div><strong>${escapeHtml(t.name)}</strong> <span class="meta">- ${escapeHtml(t.role)}</span></div>
                <div class="quote text-truncate">"${escapeHtml(t.quote)}"</div>
            </div>
            <div class="actions">
                <button class="btn btn-sm btn-info btn-edit-test" data-idx="${idx}">Edit</button>
                <button class="btn btn-sm btn-danger btn-delete-test" data-idx="${idx}">Delete</button>
            </div>
        `;
        testListEl.appendChild(el);
    });
}

function renderTestimonialsPreview() {
    carouselTrack.innerHTML = '';
    if (model.testimonials.length === 0) {
        carouselTrack.style.transform = `translateX(0)`;
        carouselTrack.innerHTML = '<div class="testimonial text-center text-muted">Chưa có lời chứng thực nào để hiển thị.</div>';
        return;
    }
    model.testimonials.forEach(t => {
        const card = document.createElement('div');
        card.className = 'testimonial';
        card.innerHTML = `
            <div class="quote">“${escapeHtml(t.quote)}”</div>
            <div style="margin-top:8px;font-weight:600">${escapeHtml(t.name)}</div>
            <div class="meta">${escapeHtml(t.role)}</div>
        `;
        carouselTrack.appendChild(card);
    });
    // Đảm bảo carousel index được reset/cập nhật sau khi render
    setCarouselIndex(carouselIdx); 
}

function renderAll() {
    renderServicesAdmin();
    renderServicesPreview();
    renderTestAdmin();
    renderTestimonialsPreview();
}

// Phần CRUD (Thêm, Sửa, Xóa)
function addService(payload) {
    model.services.push(payload);
    saveToStorage(model);
    renderAll();
}
function updateService(index, payload) {
    model.services[index] = payload;
    saveToStorage(model);
    renderAll();
}
function deleteService(index) {
    if (index >= 0 && index < model.services.length) {
        model.services.splice(index, 1);
        saveToStorage(model);
        renderAll();
    }
}

function addTestimonial(payload) {
    model.testimonials.push(payload);
    saveToStorage(model);
    renderAll();
}
function updateTestimonial(index, payload) {
    model.testimonials[index] = payload;
    saveToStorage(model);
    renderAll();
}
function deleteTestimonial(index) {
    if (index >= 0 && index < model.testimonials.length) {
        model.testimonials.splice(index, 1);
        saveToStorage(model);
        renderAll();
    }
}

// Phần Form + Validation
serviceForm.addEventListener('submit', e => {
    e.preventDefault();
    // Validation cơ bản
    if (!serviceTitle.value.trim() || !serviceDesc.value.trim()) {
        return alert('Vui lòng nhập Tiêu đề và Mô tả Dịch vụ.');
    }
    
    const payload = {
        icon: serviceIcon.value.trim() || '💡', // Icon mặc định nếu trống
        title: serviceTitle.value.trim(),
        desc: serviceDesc.value.trim()
    };

    if (serviceIndex.value === '') addService(payload);
    else updateService(Number(serviceIndex.value), payload);

    serviceForm.reset();
    serviceIndex.value = '';
});

serviceClearBtn.addEventListener('click', () => {
    serviceForm.reset();
    serviceIndex.value = '';
});

testForm.addEventListener('submit', e => {
    e.preventDefault();
    // Validation cơ bản
    if (!testQuote.value.trim() || !testName.value.trim()) {
        return alert('Vui lòng nhập Lời chứng thực và Tên khách hàng.');
    }
    
    const payload = {
        quote: testQuote.value.trim(),
        name: testName.value.trim(),
        role: testRole.value.trim() || 'Customer' // Role mặc định nếu trống
    };

    if (testIndex.value === '') addTestimonial(payload);
    else updateTestimonial(Number(testIndex.value), payload);

    testForm.reset();
    testIndex.value = '';
});

testClearBtn.addEventListener('click', () => {
    testForm.reset();
    testIndex.value = '';
});

// Click edit/delete
servicesListEl.addEventListener('click', e => {
    const editBtn = e.target.closest('.btn-edit-service');
    const delBtn = e.target.closest('.btn-delete-service');

    if (editBtn) {
        const i = Number(editBtn.dataset.idx);
        const s = model.services[i];
        // Đổ dữ liệu vào form để Edit
        serviceIndex.value = i;
        serviceIcon.value = s.icon;
        serviceTitle.value = s.title;
        serviceDesc.value = s.desc;
        window.scrollTo({ top: 0, behavior: 'smooth' }); // Cuộn lên form
    }
    if (delBtn) {
        const i = Number(delBtn.dataset.idx);
        if (confirm(`Bạn có chắc chắn muốn xóa dịch vụ "${model.services[i].title}"?`)) {
            deleteService(i);
        }
    }
});

testListEl.addEventListener('click', e => {
    const editBtn = e.target.closest('.btn-edit-test');
    const delBtn = e.target.closest('.btn-delete-test');
    
    if (editBtn) {
        const i = Number(editBtn.dataset.idx);
        const t = model.testimonials[i];
        // Đổ dữ liệu vào form để Edit
        testIndex.value = i;
        testQuote.value = t.quote;
        testName.value = t.name;
        testRole.value = t.role;
        window.scrollTo({ top: 0, behavior: 'smooth' }); // Cuộn lên form
    }
    if (delBtn) {
        const i = Number(delBtn.dataset.idx);
        if (confirm(`Bạn có chắc chắn muốn xóa lời chứng thực của ${model.testimonials[i].name}?`)) {
            deleteTestimonial(i);
        }
    }
});

// Phần carousel
let carouselIdx = 0;
let carouselTimer = null;

function setCarouselIndex(i) {
    const count = model.testimonials.length;
    if (count === 0) return;

    // Đảm bảo chỉ số nằm trong phạm vi (xử lý cuộn vòng)
    carouselIdx = ((i % count) + count) % count; 
    
    // Đặt lại thời gian để người dùng có thể xem
    stopCarousel();
    startCarousel();

    // Dịch chuyển
    carouselTrack.style.transform = `translateX(-${carouselIdx * 100}%)`;
}

function startCarousel() {
    stopCarousel();
    if (model.testimonials.length <= 1) return;
    carouselTimer = setInterval(() => setCarouselIndex(carouselIdx + 1), CAROUSEL_INTERVAL_MS);
}
function stopCarousel() {
    if (carouselTimer) clearInterval(carouselTimer);
}

// Bắt sự kiện thay đổi DOM (ví dụ: thêm/xóa testimonial) để reset carousel
new MutationObserver(() => startCarousel()).observe(carouselTrack, { childList: true });

const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
if (prevBtn) prevBtn.onclick = () => { setCarouselIndex(carouselIdx - 1); };
if (nextBtn) nextBtn.onclick = () => { setCarouselIndex(carouselIdx + 1); };

// Phần live update (giữa các tab/cửa sổ)
window.addEventListener('storage', e => {
    if (e.key !== STORAGE_KEY || !e.newValue) return;
    const newModel = JSON.parse(e.newValue);
    // Chỉ render lại nếu version thay đổi (tránh vòng lặp)
    if (newModel.__version !== model.__version) {
        model = newModel;
        renderAll();
    }
});

// Phần Polling JSON (Mô phỏng cập nhật từ backend/file)
if (POLL_JSON) {
    let lastVer = model.__version;
    setInterval(async () => {
        const remote = await fetchRemoteJSON();
        if (!remote) return;
        
        // Nếu version từ file JSON khác với version đang có
        if (remote.__version && remote.__version !== lastVer) {
            model = remote;
            lastVer = remote.__version;
            // Lưu vào localStorage để các tab khác cũng được cập nhật
            saveToStorage(model); 
            renderAll();
        }
    }, POLL_INTERVAL_MS);
}

// Phần khởi động
function boot() {
    // Đảm bảo cấu trúc dữ liệu luôn là Array
    if (!Array.isArray(model.services)) model.services = [];
    if (!Array.isArray(model.testimonials)) model.testimonials = [];
    
    renderAll();
    startCarousel();
}

boot();