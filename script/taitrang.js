// JavaScript Document
/* ==========================================
   VISITOR COUNTER
========================================== */

let visitors = localStorage.getItem("visitor_count");

if (visitors === null) {
    visitors = 1;
} else {
    visitors = parseInt(visitors) + 1;
}

localStorage.setItem("visitor_count", visitors);

const visitorCounter =
    document.getElementById("visitorCounter");

if (visitorCounter) {
    visitorCounter.innerText = visitors;
}

/* ==========================================
   PRODUCT DETAIL
========================================== */

let currentProduct = {
    name: "",
    price: "",
    description: ""
};

function showProduct(name, price, description) {

    currentProduct.name = name;
    currentProduct.price = price;
    currentProduct.description = description;

    document.getElementById("detailName").innerText =
        name;

    document.getElementById("detailPrice").innerText =
        price;

    document.getElementById("detailDesc").innerText =
        description;

    document
        .getElementById("detail")
        .scrollIntoView({
            behavior: "smooth"
        });
}

/* ==========================================
   AUTH SYSTEM
========================================== */

function getUsers() {
    const users = localStorage.getItem("jewelry_users");
    return users ? JSON.parse(users) : [];
}

function saveUsers(users) {
    localStorage.setItem("jewelry_users", JSON.stringify(users));
}

function getCurrentUser() {
    const user = localStorage.getItem("jewelry_current_user");
    return user ? JSON.parse(user) : null;
}

function setCurrentUser(user) {
    localStorage.setItem("jewelry_current_user", JSON.stringify(user));
}

function clearCurrentUser() {
    localStorage.removeItem("jewelry_current_user");
}

function updateAuthMenu() {
    const authLink = document.querySelector('.menu a[href="dangnhap.html"], .menu a[data-auth-link]');
    if (!authLink) return;

    const currentUser = getCurrentUser();
    if (currentUser) {
        authLink.innerHTML = `<span class="user-pill">Xin chào ${currentUser.name}</span><span class="logout-link">Đăng xuất</span>`;
        authLink.href = "#";
        authLink.onclick = function (e) {
            e.preventDefault();
            clearCurrentUser();
            updateAuthMenu();
            if (window.location.pathname.includes('dangnhap.html')) {
                window.location.reload();
            }
        };
    } else {
        authLink.innerHTML = 'Đăng Nhập';
        authLink.href = 'dangnhap.html';
        authLink.onclick = null;
    }
}

window.addEventListener('storage', function (event) {
    if (event.key === 'jewelry_current_user') {
        updateAuthMenu();
    }
});

function showAuthMessage(message, isError = false) {
    const activeMessage = document.querySelector('.auth-panel.active .auth-message');
    if (!activeMessage) return;
    activeMessage.textContent = message;
    activeMessage.style.color = isError ? '#c0392b' : '#b9975b';
}

function handleLogin(event) {
    event.preventDefault();
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const users = getUsers();
    const user = users.find((item) => item.email === email && item.password === password);

    if (!user) {
        showAuthMessage('Email hoặc mật khẩu không đúng. Vui lòng thử lại.', true);
        return;
    }

    setCurrentUser({ name: user.name, email: user.email });
    showAuthMessage('Đăng nhập thành công!');
    updateAuthMenu();
    setTimeout(() => {
        window.location.href = 'index.HTML';
    }, 600);
}

function handleRegister(event) {
    event.preventDefault();
    const name = document.getElementById('registerName').value.trim();
    const email = document.getElementById('registerEmail').value.trim();
    const password = document.getElementById('registerPassword').value;

    if (!name || !email || !password) {
        showAuthMessage('Vui lòng điền đầy đủ thông tin.', true);
        return;
    }

    const users = getUsers();
    const exists = users.some((item) => item.email === email);

    if (exists) {
        showAuthMessage('Email này đã tồn tại. Vui lòng dùng email khác.', true);
        return;
    }

    users.push({ name, email, password });
    saveUsers(users);
    setCurrentUser({ name, email });
    showAuthMessage('Đăng ký thành công! Bạn đã được đăng nhập.');
    updateAuthMenu();
    setTimeout(() => {
        window.location.href = 'index.HTML';
    }, 600);
}

let resetRequestEmail = null;

function openResetBox() {
    const resetBox = document.getElementById('resetBox');
    const resetRequestForm = document.getElementById('resetRequestForm');
    const resetConfirmForm = document.getElementById('resetConfirmForm');
    if (!resetBox || !resetRequestForm || !resetConfirmForm) return;
    resetBox.hidden = false;
    resetRequestForm.hidden = false;
    resetConfirmForm.hidden = true;
}

function closeResetBox() {
    const resetBox = document.getElementById('resetBox');
    const resetRequestForm = document.getElementById('resetRequestForm');
    const resetConfirmForm = document.getElementById('resetConfirmForm');
    if (!resetBox || !resetRequestForm || !resetConfirmForm) return;
    resetBox.hidden = true;
    resetRequestForm.hidden = false;
    resetConfirmForm.hidden = true;
    resetRequestEmail = null;
    showAuthMessage('');
}

function handleResetRequest(event) {
    event.preventDefault();
    const email = document.getElementById('resetEmail').value.trim().toLowerCase();
    const users = getUsers();
    const user = users.find((item) => item.email.toLowerCase() === email);

    if (!email.endsWith('@gmail.com')) {
        showAuthMessage('Vui lòng nhập địa chỉ Gmail để xác thực.', true);
        return;
    }

    if (!user) {
        showAuthMessage('Không tìm thấy tài khoản Gmail này.', true);
        return;
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    localStorage.setItem(`jewelry_reset_code_${email}`, code);
    localStorage.setItem(`jewelry_reset_code_time_${email}`, Date.now());
    resetRequestEmail = email;

    const resetRequestForm = document.getElementById('resetRequestForm');
    const resetConfirmForm = document.getElementById('resetConfirmForm');
    if (resetRequestForm && resetConfirmForm) {
        resetRequestForm.hidden = true;
        resetConfirmForm.hidden = false;
    }

    showAuthMessage(`Mã xác thực đã được gửi tới Gmail của bạn. Mã thử: ${code}`);
}

function handleResetConfirm(event) {
    event.preventDefault();
    const code = document.getElementById('resetCode').value.trim();
    const newPassword = document.getElementById('newPassword').value;

    if (!resetRequestEmail) {
        showAuthMessage('Vui lòng gửi mã xác thực trước.', true);
        return;
    }

    const savedCode = localStorage.getItem(`jewelry_reset_code_${resetRequestEmail}`);
    const codeTime = Number(localStorage.getItem(`jewelry_reset_code_time_${resetRequestEmail}`));

    if (!savedCode || savedCode !== code || Date.now() - codeTime > 15 * 60 * 1000) {
        showAuthMessage('Mã xác thực không hợp lệ hoặc đã hết hạn.', true);
        return;
    }

    const users = getUsers();
    const userIndex = users.findIndex((item) => item.email === resetRequestEmail);
    if (userIndex === -1) {
        showAuthMessage('Không tìm thấy tài khoản.', true);
        return;
    }

    users[userIndex].password = newPassword;
    saveUsers(users);
    localStorage.removeItem(`jewelry_reset_code_${resetRequestEmail}`);
    localStorage.removeItem(`jewelry_reset_code_time_${resetRequestEmail}`);
    resetRequestEmail = null;
    closeResetBox();
    showAuthMessage('Mật khẩu mới đã được lưu. Vui lòng đăng nhập lại.');
}

/* ==========================================
   CART SYSTEM
========================================== */

function getCart() {

    const cart =
        localStorage.getItem("jewelry_cart");

    return cart
        ? JSON.parse(cart)
        : [];
}

function saveCart(cart) {

    localStorage.setItem(
        "jewelry_cart",
        JSON.stringify(cart)
    );
}

function addToCart() {

    if (!currentProduct.name) {

        alert(
            "Vui lòng chọn sản phẩm trước."
        );

        return;
    }

    let cart = getCart();

    cart.push({
        name: currentProduct.name,
        price: currentProduct.price
    });

    saveCart(cart);

    renderCart();

    alert(
        "Đã thêm sản phẩm vào giỏ hàng."
    );
}

function parsePrice(value) {
    const numericValue = Number(String(value).replace(/[^\d]/g, ""));
    return Number.isNaN(numericValue) ? 0 : numericValue;
}

function formatPrice(value) {
    return new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND"
    }).format(value);
}

function renderCart() {

    const cartItems =
        document.getElementById("cartItems");

    if (!cartItems) return;

    const cart = getCart();

    if (cart.length === 0) {

        cartItems.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">💎</div>
                <h3>Giỏ hàng hiện đang trống</h3>
                <p>Hãy chọn những món trang sức yêu thích để thêm vào đây.</p>
                <a href="sanpham.html" class="shop-link">Khám phá sản phẩm</a>
            </div>
        `;

        return;
    }

    let subtotal = 0;
    let html = `
        <div class="cart-layout">
            <div class="cart-list-card">
                <div class="cart-list-header">
                    <h3>Sản phẩm đã chọn</h3>
                    <span>${cart.length} món</span>
                </div>
    `;

    cart.forEach((item, index) => {
        const priceValue = parsePrice(item.price);
        subtotal += priceValue;

        html += `
            <div class="cart-item-card">
                <div class="cart-item-main">
                    <div class="cart-item-badge">✦</div>
                    <div class="cart-item-info">
                        <h4>${item.name}</h4>
                        <p>${item.price}</p>
                    </div>
                </div>

                <div class="cart-item-actions">
                    <span class="cart-item-price">${formatPrice(priceValue)}</span>
                    <button
                        onclick="removeItem(${index})"
                        class="remove-btn">
                        Xóa
                    </button>
                </div>
            </div>
        `;
    });

    const total = subtotal;

    html += `
            </div>

            <div class="cart-summary-card">
                <h3>Tóm tắt đơn hàng</h3>
                <div class="summary-row">
                    <span>Tạm tính</span>
                    <strong>${formatPrice(subtotal)}</strong>
                </div>
                <div class="summary-row">
                    <span>Phí vận chuyển</span>
                    <strong>Miễn phí</strong>
                </div>
                <div class="summary-row total-row">
                    <span>Tổng cộng</span>
                    <strong>${formatPrice(total)}</strong>
                </div>

                <div class="summary-actions">
                    <button class="clear-cart-btn" onclick="clearCart()">
                        Xóa toàn bộ giỏ hàng
                    </button>
                    <button class="checkout-btn" onclick="placeOrder()">
                        Đặt hàng ngay
                    </button>
                </div>
            </div>
        </div>

        <div id="orderSuccess" class="order-success"></div>
    `;

    cartItems.innerHTML = html;
}

function removeItem(index) {

    let cart = getCart();

    cart.splice(index, 1);

    saveCart(cart);

    renderCart();
}

function clearCart() {

    localStorage.removeItem(
        "jewelry_cart"
    );

    renderCart();
}

function placeOrder() {
    const cart = getCart();
    const currentUser = getCurrentUser();

    if (cart.length === 0) {
        alert("Giỏ hàng trống, vui lòng chọn sản phẩm trước khi đặt hàng.");
        return;
    }

    if (!currentUser) {
        alert("Bạn cần đăng nhập trước khi đặt hàng.");
        window.location.href = "dangnhap.html";
        return;
    }

    const orders = JSON.parse(localStorage.getItem("jewelry_orders") || "[]");
    orders.push({
        customer: currentUser.name,
        email: currentUser.email,
        items: cart,
        date: new Date().toLocaleString("vi-VN")
    });
    localStorage.setItem("jewelry_orders", JSON.stringify(orders));

    localStorage.removeItem("jewelry_cart");
    renderCart();

    const successBox = document.getElementById("orderSuccess");
    if (successBox) {
        successBox.innerHTML = `Đặt hàng thành công! Chúng tôi sẽ liên hệ với bạn sớm nhất. <br>Đơn hàng của bạn đã được lưu dưới tên ${currentUser.name}.`;
    }
}

/* ==========================================
   CHATBOT
========================================== */

const chatbot =
    document.getElementById("chatbot");

const chatToggle =
    document.getElementById("chatToggle");

if (chatToggle) {

    chatToggle.addEventListener(
        "click",
        function () {

            if (
                chatbot.style.display ===
                "block"
            ) {

                chatbot.style.display =
                    "none";

            } else {

                chatbot.style.display =
                    "block";
            }
        }
    );
}

function sendMessage() {

    const input =
        document.getElementById(
            "chatInput"
        );

    const chatBody =
        document.getElementById(
            "chat-body"
        );

    const message =
        input.value.trim();

    if (message === "") return;

    const userMessage =
        document.createElement("div");

    userMessage.className =
        "user-message";

    userMessage.innerHTML =
        message;

    chatBody.appendChild(
        userMessage
    );

    let reply = getBotReply(
        message.toLowerCase()
    );

    setTimeout(() => {

        const botMessage =
            document.createElement(
                "div"
            );

        botMessage.className =
            "bot-message";

        botMessage.innerHTML =
            reply;

        chatBody.appendChild(
            botMessage
        );

        chatBody.scrollTop =
            chatBody.scrollHeight;

    }, 500);

    input.value = "";

    chatBody.scrollTop =
        chatBody.scrollHeight;
}

const productCatalog = [
    {
        name: "Nhẫn Kim Cương",
        price: "15.000.000 VNĐ",
        description: "Một chiếc nhẫn kim cương sang trọng, phù hợp cho lễ cưới, kỷ niệm hoặc dịp đặc biệt.",
        features: ["Kim cương cao cấp", "Thiết kế tinh tế", "Phù hợp cho lễ cưới"],
        keywords: ["nhan kim cuong", "nhẫn kim cương", "nhan", "kim cuong", "ring"]
    },
    {
        name: "Dây Chuyền Sapphire",
        price: "22.000.000 VNĐ",
        description: "Dây chuyền sapphire với đá sapphire xanh đẹp mắt, mang vẻ quý phái và hiện đại.",
        features: ["Sapphire xanh thiên nhiên", "Thiết kế thanh lịch", "Phù hợp cho các dịp sang trọng"],
        keywords: ["day chuyen sapphire", "dây chuyền sapphire", "sapphire", "day chuyen"]
    },
    {
        name: "Bông Tai Ruby",
        price: "18.000.000 VNĐ",
        description: "Bông tai ruby đỏ huyết bồ câu, tạo điểm nhấn nổi bật cho phong cách quý phái.",
        features: ["Ruby đỏ tự nhiên", "Thiết kế thời thượng", "Phù hợp cho tiệc tối và lễ hội"],
        keywords: ["bong tai ruby", "bông tai ruby", "ruby", "bong tai"]
    },
    {
        name: "Vòng Tay Emerald",
        price: "12.500.000 VNĐ",
        description: "Vòng tay emerald thanh lịch, mang vẻ đẹp dịu dàng và đẳng cấp cho người đeo.",
        features: ["Emerald xanh nổi bật", "Thiết kế nhẹ nhàng", "Phù hợp cho phong cách cá nhân"],
        keywords: ["vong tay emerald", "vòng tay emerald", "emerald", "vong tay"]
    },
    {
        name: "Lắc Tay Pearl",
        price: "9.800.000 VNĐ",
        description: "Lắc tay pearl mang vẻ đẹp nhẹ nhàng, nữ tính và phù hợp cho nhiều dịp.",
        features: ["Pearl tinh xảo", "Thiết kế mềm mại", "Phù hợp làm quà tặng"],
        keywords: ["lac tay pearl", "lắc tay pearl", "pearl", "lac tay"]
    }
];

function normalizeText(text) {
    return text
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
}

function findProduct(text) {
    const normalized = normalizeText(text);

    for (const product of productCatalog) {
        const isMatched = product.keywords.some(keyword => normalized.includes(keyword));
        if (isMatched) {
            return product;
        }
    }

    return null;
}

function getBotReply(text) {
    const normalized = normalizeText(text);

    if (/^(xin chào|chào|hello|hi|hey|alo)/.test(normalized)) {
        return "Xin chào quý khách! Tôi là trợ lý của LAURA JEWELRY. Tôi có thể giới thiệu sản phẩm, giải thích chi tiết từng sản phẩm và gợi ý món phù hợp với nhu cầu của bạn.";
    }

    const product = findProduct(normalized);
    if (product) {
        return `${product.name} là ${product.description} Giá hiện tại: ${product.price}. Điểm nổi bật: ${product.features.join(", ")}.`;
    }

    if (normalized.includes("gợi ý") || normalized.includes("đề xuất") || normalized.includes("mua gì") || normalized.includes("phù hợp") || normalized.includes("quà tặng")) {
        if (normalized.includes("lễ cưới") || normalized.includes("cuoi") || normalized.includes("kỷ niệm") || normalized.includes("ky niem")) {
            return "Đối với dịp lễ cưới hoặc kỷ niệm, tôi đề xuất Nhẫn Kim Cương hoặc Dây Chuyền Sapphire. Cả hai đều sang trọng và phù hợp làm món quà ý nghĩa.";
        }

        if (normalized.includes("quà") || normalized.includes("gift") || normalized.includes("tặng")) {
            return "Nếu bạn muốn chọn quà tặng, Lắc Tay Pearl hoặc Bông Tai Ruby là lựa chọn tinh tế và đẹp mắt.";
        }

        return "Tôi có thể gợi ý cho bạn các sản phẩm như Nhẫn Kim Cương, Dây Chuyền Sapphire, Bông Tai Ruby, Vòng Tay Emerald và Lắc Tay Pearl.";
    }

    if (normalized.includes("giá") || normalized.includes("bao nhiêu") || normalized.includes("tien")) {
        return "Bộ sưu tập hiện có có mức giá từ 9.800.000 VNĐ đến 22.000.000 VNĐ, tùy vào loại đá quý và thiết kế.";
    }

    if (normalized.includes("bảo hành") || normalized.includes("đổi trả") || normalized.includes("chính sách")) {
        return "LAURA JEWELRY hỗ trợ tư vấn sản phẩm, bảo quản và hướng dẫn sử dụng. Nếu cần, chúng tôi có thể hỗ trợ bạn về chính sách mua hàng và chăm sóc sản phẩm.";
    }

    if (normalized.includes("liên hệ") || normalized.includes("hotline") || normalized.includes("gọi")) {
        return "Bạn có thể liên hệ với chúng tôi qua số điện thoại 028 3995 1703 hoặc email cskh@pnj.com.vn.";
    }

    return "Mình chưa hiểu câu hỏi. Bạn có thể hỏi về một sản phẩm cụ thể như “nhẫn kim cương”, “dây chuyền sapphire” hoặc yêu cầu “gợi ý sản phẩm cho lễ cưới”.";
}

/* ==========================================
   ENTER SEND CHAT
========================================== */

const chatInput =
    document.getElementById(
        "chatInput"
    );

if (chatInput) {

    chatInput.addEventListener(
        "keypress",
        function (e) {

            if (e.key === "Enter") {

                sendMessage();
            }
        }
    );
}

function handleContactSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const nameInput = form.querySelector('input[name="name"]');
    const emailInput = form.querySelector('input[name="email"]');
    const messageInput = form.querySelector('textarea[name="message"]');
    const feedback = form.querySelector('.contact-success-message');

    const name = nameInput ? nameInput.value.trim() : '';
    const email = emailInput ? emailInput.value.trim() : '';
    const message = messageInput ? messageInput.value.trim() : '';

    if (!name || !email || !message) {
        if (feedback) {
            feedback.textContent = 'Vui lòng điền đầy đủ họ tên, email và nội dung.';
            feedback.style.color = '#c0392b';
        }

        if (!name && nameInput) nameInput.focus();
        else if (!email && emailInput) emailInput.focus();
        else if (!message && messageInput) messageInput.focus();

        return;
    }

    if (feedback) {
        feedback.textContent = 'Gửi ý kiến thành công. Cảm ơn bạn đã liên hệ!';
        feedback.style.color = '#2d8a26';
    }

    form.reset();
}

function setupAuthTabs() {
    const tabs = document.querySelectorAll('.auth-tab');
    const panels = document.querySelectorAll('.auth-panel');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const target = tab.dataset.panel;

            tabs.forEach(item => item.classList.remove('active'));
            panels.forEach(panel => panel.classList.remove('active'));

            tab.classList.add('active');
            document.getElementById(target).classList.add('active');
        });
    });
}

/* ==========================================
   SCROLL EFFECT HEADER
========================================== */

window.addEventListener(
    "scroll",
    function () {

        const header =
            document.querySelector(
                ".header"
            );

        if (
            window.scrollY > 80
        ) {

            header.style.boxShadow =
                "0 10px 30px rgba(0,0,0,.08)";

        } else {

            header.style.boxShadow =
                "none";
        }
    }
);

/* ==========================================
   SMOOTH BUTTON HERO
========================================== */

const heroBtn =
    document.querySelector(
        ".hero-btn"
    );

if (heroBtn) {

    heroBtn.addEventListener(
        "click",
        function () {

            document
                .getElementById(
                    "products"
                )
                .scrollIntoView({
                    behavior:
                        "smooth"
                });
        }
    );
}

/* ==========================================
   AUTO LOAD CART
========================================== */

document.addEventListener(
    "DOMContentLoaded",
    function () {

        renderCart();
        updateAuthMenu();

        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');
        const contactForms = document.querySelectorAll('.contact-form');

        if (loginForm) {
            loginForm.addEventListener('submit', handleLogin);
        }

        const forgotPasswordBtn = document.getElementById('forgotPasswordBtn');
        const resetRequestForm = document.getElementById('resetRequestForm');
        const resetConfirmForm = document.getElementById('resetConfirmForm');
        const cancelResetBtn = document.getElementById('cancelResetBtn');

        if (forgotPasswordBtn) {
            forgotPasswordBtn.addEventListener('click', openResetBox);
        }

        if (resetRequestForm) {
            resetRequestForm.addEventListener('submit', handleResetRequest);
        }

        if (resetConfirmForm) {
            resetConfirmForm.addEventListener('submit', handleResetConfirm);
        }

        if (cancelResetBtn) {
            cancelResetBtn.addEventListener('click', closeResetBox);
        }

        if (registerForm) {
            registerForm.addEventListener('submit', handleRegister);
        }

        if (contactForms.length) {
            contactForms.forEach(form => {
                form.addEventListener('submit', handleContactSubmit);
            });
        }

        setupAuthTabs();
    }
);