let isAdmin = false;
let tempVideoBase64 = "";
let tempProductImgBase64 = "";

// Database
let state = JSON.parse(localStorage.getItem('aya_decor_db')) || {
    config: { siteName: "Decortionwithaya", heroTitle: "لمسات ملكية لمنزلك", wa: "201090551701", ig: "#" },
    products: [],
    videos: [],
    reviews: [],
    about: "نحن في Decortionwithaya نصنع القطع بكل حب لتناسب ذوقك الرفيع وتضفي لمسة من الفخامة على منزلك.",
    cart: []
};

function showPage(id) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById(id).classList.add('active');
    window.scrollTo(0,0);
}

function scrollToShop() {
    showPage('home');
    document.getElementById('shopSection').scrollIntoView({ behavior: 'smooth' });
}

function togglePanel(id) {
    document.getElementById(id).classList.toggle('active');
}

function checkAdmin() {
    const p = prompt("كلمة مرور الإدارة:");
    if(p === "aya204060") {
        isAdmin = true;
        togglePanel('adminPanel');
        render();
    } else if(p !== null) alert("كلمة المرور خاطئة!");
}

// File Handlers
function handleFileUpload(input, type) {
    const file = input.files[0];
    if(!file) return;
    const reader = new FileReader();
    reader.onload = function(e) {
        if(type === 'video') {
            tempVideoBase64 = e.target.result;
            document.getElementById('videoStatus').innerText = "تم رفع الفيديو بنجاح ✅";
        } else {
            tempProductImgBase64 = e.target.result;
            document.getElementById('productImgStatus').innerText = "تم رفع الصورة بنجاح ✅";
        }
    };
    reader.readAsDataURL(file);
}

function saveVideo() {
    const title = document.getElementById('admVideoTitle').value;
    if(!tempVideoBase64) return alert("اختاري فيديو أولاً");
    state.videos.unshift({ src: tempVideoBase64, title: title || "فيديو جديد" });
    tempVideoBase64 = "";
    document.getElementById('admVideoTitle').value = "";
    document.getElementById('videoStatus').innerText = "";
    render();
    alert("تمت الإضافة!");
}

function saveProduct() {
    const n = document.getElementById('admPName').value;
    const p = document.getElementById('admPPrice').value;
    const d = document.getElementById('admPDesc').value;
    if(!n || !p || !tempProductImgBase64) return alert("أكملي بيانات المنتج");
    state.products.unshift({ 
        id: Date.now(), 
        name: n, 
        price: parseInt(p), 
        desc: d || "لم يتم إضافة وصف",
        img: tempProductImgBase64 
    });
    tempProductImgBase64 = "";
    document.getElementById('admPName').value = "";
    document.getElementById('admPPrice').value = "";
    document.getElementById('admPDesc').value = "";
    document.getElementById('productImgStatus').innerText = "";
    render();
    alert("تمت الإضافة!");
}

function addReview() {
    const name = document.getElementById('revName').value;
    const text = document.getElementById('revText').value;
    if(!name || !text) return alert("اكتبي اسمك ورأيكِ");
    state.reviews.unshift({ name, text, date: new Date().toLocaleDateString() });
    document.getElementById('revName').value = "";
    document.getElementById('revText').value = "";
    render();
}

function deleteItem(type, idx) {
    if(confirm("هل أنتِ متأكدة من الحذف؟")) {
        state[type].splice(idx, 1);
        render();
    }
}

function updateSiteGeneral() {
    state.config.siteName = document.getElementById('admSiteName').value;
    render();
    alert("تم التحديث");
}

function render() {
    const cfg = state.config;
    document.getElementById('siteTitleTag').innerText = cfg.siteName;
    document.getElementById('siteLogoName').innerText = cfg.siteName;
    document.getElementById('heroTitle').innerText = cfg.heroTitle;
    document.getElementById('aboutTitle').innerText = "عن " + cfg.siteName;
    document.getElementById('aboutContent').innerText = state.about;

    // Admin List Sync
    document.getElementById('admSiteName').value = cfg.siteName;
    
    // Render Products Main
    const grid = document.getElementById('productGrid');
    grid.innerHTML = state.products.length ? state.products.map((p, idx) => `
        <div class="product-card animate__animated animate__fadeInUp">
            <img src="${p.img}">
            <div class="product-info">
                <h3>${p.name}</h3>
                <p class="product-desc">${p.desc}</p>
                <p style="color:var(--gold); font-weight:bold;">${p.price} ج.م</p>
                <button class="btn" onclick="addToCart(${p.id})">إضافة للسلة</button>
            </div>
        </div>
    `).join('') : '<div class="empty-msg">المتجر بانتظار منتجاتكِ الجميلة..</div>';

    // Render Videos Main
    const vGrid = document.getElementById('videoContainer');
    vGrid.innerHTML = state.videos.length ? state.videos.map((v, idx) => `
        <div class="video-card">
            <div class="video-container">
                <video src="${v.src}" controls></video>
            </div>
            <div class="video-info">${v.title}</div>
        </div>
    `).join('') : '<div class="empty-msg">لا توجد فيديوهات حالياً..</div>';

    // Render Reviews
    document.getElementById('reviewsList').innerHTML = state.reviews.map(r => `
        <div style="background:white; padding:15px; border-radius:10px; margin-bottom:15px; box-shadow:0 2px 5px rgba(0,0,0,0.05)">
            <strong>${r.name}</strong> <small style="color:#aaa; float:left">${r.date}</small>
            <p style="margin-top:8px; color:#555">${r.text}</p>
        </div>
    `).join('');

    // Admin Dashboard Lists
    document.getElementById('admProductList').innerHTML = state.products.map((p, idx) => `
        <div class="admin-item">
            <div style="display:flex; align-items:center; gap:10px;">
                <img src="${p.img}"> <span>${p.name}</span>
            </div>
            <button class="btn-danger" onclick="deleteItem('products', ${idx})">حذف</button>
        </div>
    `).join('');

    document.getElementById('admVideoList').innerHTML = state.videos.map((v, idx) => `
        <div class="admin-item">
            <span>${v.title}</span>
            <button class="btn-danger" onclick="deleteItem('videos', ${idx})">حذف</button>
        </div>
    `).join('');

    // Cart Render
    document.getElementById('cartItems').innerHTML = state.cart.map((item, idx) => `
        <div style="display:flex; justify-content:space-between; margin-bottom:10px; align-items:center; background:#fefefe; padding:10px; border-radius:8px;">
            <div style="display:flex; align-items:center; gap:10px;">
                <img src="${item.img}" style="width:40px; height:40px; border-radius:5px;">
                <div>
                    <div style="font-size:0.9rem; font-weight:bold;">${item.name}</div>
                    <div style="color:var(--gold); font-size:0.8rem;">${item.price} ج.م</div>
                </div>
            </div>
            <i class="fa-solid fa-trash" onclick="removeFromCart(${idx})" style="color:#ff4444; cursor:pointer"></i>
        </div>
    `).join('');
    document.getElementById('cartCount').innerText = state.cart.length;
    document.getElementById('cartTotal').innerText = state.cart.reduce((s,i)=>s+i.price, 0) + " ج.م";

    localStorage.setItem('aya_decor_db', JSON.stringify(state));
}

function addToCart(id) {
    const p = state.products.find(x => x.id === id);
    state.cart.push({...p});
    render();
    togglePanel('cartPanel');
}

function removeFromCart(idx) {
    state.cart.splice(idx, 1);
    render();
}

function userLogin() {
    const name = document.getElementById('userName').value;
    if(name) {
        document.getElementById('loginForm').style.display = 'none';
        document.getElementById('userProfile').style.display = 'block';
        document.getElementById('welcomeUser').innerText = "أهلاً، " + name;
    }
}

function userLogout() {
    document.getElementById('loginForm').style.display = 'block';
    document.getElementById('userProfile').style.display = 'none';
}

function orderViaWA() {
    if(state.cart.length === 0) return alert("السلة فارغة!");
    let t = `مرحبا بك\nلقد قمت باختيار المنتجات التالية:\n`;
    state.cart.forEach((i, idx) => t += `${idx+1}- ${i.name} (${i.price} ج.م)\n`);
    t += `\nالإجمالي: ${state.cart.reduce((s,i)=>s+i.price, 0)} ج.م`;
    window.open(`https://wa.me/201090551701?text=${encodeURIComponent(t)}`);
}

window.onload = render;