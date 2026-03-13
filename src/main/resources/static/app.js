const app = {
    user: null,
    baseUrl: 'http://localhost:8080/api',

    init() {
        const savedUser = localStorage.getItem('cafeteria_user');
        if (savedUser) {
            this.user = JSON.parse(savedUser);
            this.showDashboard();
        }
    },

    toggleAuth(isRegister) {
        document.getElementById('login-form').classList.toggle('hidden', isRegister);
        document.getElementById('register-form').classList.toggle('hidden', !isRegister);
        document.getElementById('auth-title').innerText = isRegister ? 'Join Us' : 'Welcome Back';
    },

    async login() {
        const username = document.getElementById('login-username').value;
        const password = document.getElementById('login-password').value;

        if (!username || !password) return alert('Please enter credentials');

        // Temporary Mock Login
        this.user = { id: 1, username: username, role: username.toLowerCase() === 'admin' ? 'ADMIN' : 'STUDENT' };
        localStorage.setItem('cafeteria_user', JSON.stringify(this.user));
        this.showDashboard();
    },

    async register() {
        const username = document.getElementById('reg-username').value;
        const password = document.getElementById('reg-password').value;
        const role = document.getElementById('reg-role').value;

        if (!username || !password) return alert('Please enter credentials');

        // Temporary Mock Registration
        alert('Account created! Please login.');
        this.toggleAuth(false);
    },

    showDashboard() {
        document.getElementById('auth-screen').classList.add('hidden');
        document.getElementById('dashboard-screen').classList.remove('hidden');
        document.body.classList.add('dashboard-active');

        document.getElementById('user-display').innerText = `Hello, ${this.user.username}`;
        document.getElementById('role-badge').innerText = this.user.role;

        if (this.user.role === 'ADMIN') {
            document.getElementById('admin-tabs').classList.remove('hidden');
            document.getElementById('user-tabs').classList.add('hidden');
            document.getElementById('admin-sections').classList.remove('hidden');
            document.getElementById('user-sections').classList.add('hidden');
            this.switchTab('menu');
        } else {
            document.getElementById('admin-tabs').classList.add('hidden');
            document.getElementById('user-tabs').classList.remove('hidden');
            document.getElementById('admin-sections').classList.add('hidden');
            document.getElementById('user-sections').classList.remove('hidden');
            this.switchTab('student-menu');
        }

        this.loadMenu();
        this.loadOrders();

        // Also pre-load categories for the dropdown menu
        if (this.user.role === 'ADMIN') {
            this.loadAdminCategories();
        } else {
            this.loadStudentCategories();
        }
    },

    switchTab(tab) {
        // Toggle Buttons
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        const activeBtn = Array.from(document.querySelectorAll('.tab-btn')).find(btn => btn.innerText.toLowerCase() === tab);
        if (activeBtn) activeBtn.classList.add('active');

        // Toggle Sections
        document.querySelectorAll('.admin-tab-content').forEach(s => s.classList.add('hidden'));
        const activeSection = document.getElementById(`section-${tab}`);
        if (activeSection) activeSection.classList.remove('hidden');

        // Load data based on tab
        if (tab === 'menu') this.loadAdminMenu();
        if (tab === 'categories') this.loadAdminCategories();
        if (tab === 'users') this.loadUsers();
        if (tab === 'orders') this.loadAdminOrders();

        if (tab === 'student-menu') this.loadMenu();
        if (tab === 'student-categories') this.loadStudentCategories();
        if (tab === 'student-orders') this.loadOrders();
    },

    mockMenuItems: [],
    mockCategoryList: [],

    async loadMenu() {
        try {
            const resp = await fetch(`${this.baseUrl}/menu`);
            const items = await resp.json();
            const grid = document.getElementById('menu-grid');
            grid.innerHTML = items.map(item => `
                <div class="card menu-item-card">
                    <div>
                        <h3>${item.name}</h3>
                        <span style="font-size: 0.8rem; background: var(--primary); padding: 2px 8px; border-radius: 12px; display: inline-block; margin-bottom: 5px;">${item.category ? item.category.name : 'General'}</span>
                        <p style="color: var(--text-gray); font-size: 0.9rem;">${item.description || 'No description available'}</p>
                        <div class="menu-item-price">$${item.price.toFixed(2)}</div>
                    </div>
                    <button class="btn btn-primary" onclick="app.placeOrder(${item.id})">Order Now</button>
                </div>
            `).join('');
            if (items.length === 0) grid.innerHTML = '<p>No items available today.</p>';
        } catch (e) {
            console.error('Failed to load menu', e);
        }
    },

    // --- CATEGORY CRUD ---
    async loadAdminCategories() {
        try {
            const resp = await fetch(`${this.baseUrl}/menu/categories`);
            const cats = await resp.json();

            // Update the categories list (only if on that tab)
            const list = document.getElementById('admin-cat-list');
            if (list) {
                list.innerHTML = cats.map(cat => `
                    <div style="display: flex; justify-content: space-between; align-items: center; padding: 1rem; border-bottom: 1px solid var(--glass-border);">
                        <span>${cat.name} (ID: ${cat.id})</span>
                        <div style="display: flex; gap: 0.5rem;">
                            <button class="btn" style="padding: 0.3rem 0.8rem; margin: 0; font-size: 0.8rem; background: var(--primary); width: auto;" onclick="app.editCategory(${cat.id}, '${cat.name.replace(/'/g, "\\'")}')">Edit</button>
                            <button class="btn" style="padding: 0.3rem 0.8rem; margin: 0; font-size: 0.8rem; background: var(--secondary); width: auto;" onclick="app.deleteCategory(${cat.id})">Delete</button>
                        </div>
                    </div>
                `).join('');
                if (cats.length === 0) list.innerHTML = '<p>No categories.</p>';
            }

            // Always populate the menu item dropdown
            const menuDropdown = document.getElementById('menu-category');
            if (menuDropdown) {
                if (cats.length === 0) {
                    menuDropdown.innerHTML = `<option value="">-- No categories yet. Add one first! --</option>`;
                } else {
                    let optionsHtml = `<option value="">-- Select a Category --</option>`;
                    optionsHtml += cats.map(cat => `<option value="${cat.id}">${cat.name}</option>`).join('');
                    menuDropdown.innerHTML = optionsHtml;
                }
            }
            return cats;
        } catch (e) {
            console.error('Failed to load categories:', e);
            return [];
        }
    },

    async loadStudentCategories() {
        try {
            const resp = await fetch(`${this.baseUrl}/menu/categories`);
            const cats = await resp.json();
            const list = document.getElementById('student-cat-list');
            if (list) {
                list.innerHTML = cats.map(cat => `
                    <div class="card" style="text-align: center; padding: 2rem; border-top: 4px solid var(--primary);">
                        <h3 style="margin: 0; font-size: 1.5rem;">${cat.name}</h3>
                    </div>
                `).join('');
                if (cats.length === 0) list.innerHTML = '<p>No categories available.</p>';
            }
        } catch (e) {
            console.error('Failed to load student categories', e);
        }
    },

    async addCategory() {
        const name = document.getElementById('cat-name').value;
        if (!name) return alert('Enter category name');

        try {
            const resp = await fetch(`${this.baseUrl}/menu/categories`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name })
            });
            if (resp.ok) {
                document.getElementById('cat-name').value = '';
                this.loadAdminCategories();
                alert('Category added!');
            } else {
                const errText = await resp.text();
                alert('Failed to add category. Server responded: ' + errText);
            }
        } catch (e) {
            if (e instanceof TypeError && e.message.includes('fetch')) {
                alert('Cannot connect to the server! Make sure your Spring Boot application is running on port 8080.\n\nStart it from your IDE or run: ./gradlew bootRun');
            } else {
                alert('Error adding category: ' + e.message);
            }
        }
    },

    editCategory(id, name) {
        document.getElementById('cat-name').value = name;
        document.getElementById('edit-cat-id').value = id;
        // Switch to Edit mode UI
        document.getElementById('cat-add-btn').classList.add('hidden');
        document.getElementById('cat-edit-controls').classList.remove('hidden');
        document.getElementById('cat-form-label').textContent = `✏️ Editing category: "${name}"`;
        document.getElementById('cat-name').focus();
    },

    async saveCategoryEdit() {
        const id = parseInt(document.getElementById('edit-cat-id').value);
        const name = document.getElementById('cat-name').value;

        try {
            const resp = await fetch(`${this.baseUrl}/menu/categories/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name })
            });

            if (resp.ok) {
                this.cancelCategoryEdit();
                this.loadAdminCategories();
                alert('Category updated!');
            } else {
                alert('Failed to update category');
            }
        } catch (e) {
            alert('Error updating category');
        }
    },

    cancelCategoryEdit() {
        document.getElementById('cat-name').value = '';
        document.getElementById('edit-cat-id').value = '';
        // Restore Add mode UI
        document.getElementById('cat-edit-controls').classList.add('hidden');
        document.getElementById('cat-add-btn').classList.remove('hidden');
        document.getElementById('cat-form-label').textContent = '➕ Add a new category';
    },

    async deleteCategory(id) {
        if (!confirm('Delete category? Items in this category might break.')) return;

        try {
            const resp = await fetch(`${this.baseUrl}/menu/categories/${id}`, { method: 'DELETE' });
            if (resp.ok) {
                this.loadAdminCategories();
            } else {
                alert('Failed to delete category');
            }
        } catch (e) {
            alert('Error deleting category');
        }
    },

    // --- USER CRUD ---
    async loadUsers() {
        try {
            const resp = await fetch(`${this.baseUrl}/users`);
            const users = await resp.json();
            const list = document.getElementById('admin-user-list');
            list.innerHTML = users.map(u => `
                <div style="display: flex; justify-content: space-between; align-items: center; padding: 1rem; border-bottom: 1px solid var(--glass-border);">
                    <div>
                        <span style="font-weight: 600;">${u.username}</span>
                        <span style="margin-left: 1rem; color: var(--primary); font-size: 0.8rem;">${u.role}</span>
                    </div>
                    <div style="display: flex; gap: 0.5rem;">
                        <button class="btn" style="padding: 0.3rem 0.8rem; margin: 0; font-size: 0.8rem; background: var(--secondary); width: auto;" onclick="app.deleteUser(${u.id})">Delete</button>
                    </div>
                </div>
            `).join('');
        } catch (e) { console.error(e); }
    },

    async deleteUser(id) {
        if (id === this.user.id) return alert('Cannot delete yourself!');
        if (!confirm('Delete this user?')) return;
        try {
            const resp = await fetch(`${this.baseUrl}/users/${id}`, { method: 'DELETE' });
            if (resp.ok) this.loadUsers();
        } catch (e) { alert('Error deleting user'); }
    },

    // --- ORDER MANAGEMENT (ADMIN) ---
    async loadAdminOrders() {
        try {
            const resp = await fetch(`${this.baseUrl}/orders`);
            const orders = await resp.json();
            const list = document.getElementById('admin-orders-list');
            list.innerHTML = orders.map(order => `
                <div class="card" style="margin-bottom: 1rem; animation: slideUp 0.3s ease-out;">
                    <div style="display: flex; justify-content: space-between;">
                        <div>
                            <span style="font-weight: 600;">Order #${order.id}</span>
                            <div style="font-size: 0.8rem; color: var(--text-gray);">User: ${order.user ? order.user.username : 'Unknown'}</div>
                            <div style="font-size: 0.8rem; color: var(--text-gray);">${new Date(order.orderDate).toLocaleString()}</div>
                        </div>
                        <div style="text-align: right;">
                            <span style="color: var(--secondary); font-weight: 600;">$${order.totalPrice.toFixed(2)}</span>
                            <div style="margin-top: 5px;">
                                <select onchange="app.updateStatus(${order.id}, this.value)" style="background: rgba(15, 23, 42, 0.5); color: white; border: 1px solid var(--glass-border); border-radius: 8px; font-size: 0.8rem; padding: 2px 5px;">
                                    <option value="PROCESSING" ${order.status === 'PROCESSING' ? 'selected' : ''}>Processing</option>
                                    <option value="READY" ${order.status === 'READY' ? 'selected' : ''}>Ready</option>
                                    <option value="COMPLETED" ${order.status === 'COMPLETED' ? 'selected' : ''}>Completed</option>
                                </select>
                            </div>
                        </div>
                    </div>
                    <div style="margin-top: 0.8rem; color: var(--text-gray); font-size: 0.9rem;">
                        ${order.items.map(i => `• ${i.menuItem.name}`).join('<br>')}
                    </div>
                    <button class="btn" style="margin-top: 1rem; background: var(--secondary); padding: 0.3rem 0.8rem; font-size: 0.8rem; width: auto;" onclick="app.deleteOrder(${order.id})">Delete Order</button>
                </div>
            `).join('');
        } catch (e) { console.error(e); }
    },

    async deleteOrder(id) {
        if (!confirm('Permanently delete this order record?')) return;
        try {
            const resp = await fetch(`${this.baseUrl}/orders/${id}`, { method: 'DELETE' });
            if (resp.ok) this.loadAdminOrders();
        } catch (e) { alert('Error deleting order'); }
    },

    async loadAdminMenu() {
        try {
            const resp = await fetch(`${this.baseUrl}/menu`);
            const items = await resp.json();
            const list = document.getElementById('admin-menu-list');
            list.innerHTML = items.map(item => `
                <div style="display: flex; justify-content: space-between; align-items: center; padding: 1rem; border-bottom: 1px solid var(--glass-border);">
                    <div>
                        <span style="font-weight: 600;">${item.name}</span>
                        <span style="color: var(--secondary); margin-left: 1rem;">$${item.price.toFixed(2)}</span>
                        <div style="font-size: 0.8rem; color: var(--text-gray);">Category: ${item.category ? item.category.name : 'N/A'}</div>
                    </div>
                    <div style="display: flex; gap: 0.5rem;">
                        <button class="btn" style="padding: 0.3rem 0.8rem; margin: 0; font-size: 0.8rem; background: var(--primary); width: auto;" onclick="app.editMenuItem(${item.id})">Edit</button>
                        <button class="btn" style="padding: 0.3rem 0.8rem; margin: 0; font-size: 0.8rem; background: var(--secondary); width: auto;" onclick="app.deleteMenuItem(${item.id})">Delete</button>
                    </div>
                </div>
            `).join('');
            if (items.length === 0) list.innerHTML = '<p>No items to manage.</p>';

            // Ensure categories are loaded for the dropdown menu when viewing the admin menu
            this.loadAdminCategories();
        } catch (e) {
            console.error('Failed to load admin menu', e);
        }
    },

    async placeOrder(itemId) {
        try {
            const orderPayload = {
                user: { id: this.user.id },
                items: [{ menuItem: { id: itemId }, quantity: 1 }],
                status: 'PROCESSING'
            };

            const resp = await fetch(`${this.baseUrl}/orders`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(orderPayload)
            });

            if (resp.ok) {
                alert('Order placed successfully!');
                this.loadOrders();
            } else {
                const errorMsg = await resp.text();
                alert('Failed to place order: ' + errorMsg);
            }
        } catch (e) {
            alert('Failed to place order due to connection error');
        }
    },

    async loadOrders() {
        try {
            const resp = await fetch(`${this.baseUrl}/orders`);
            const orders = await resp.json();
            const list = document.getElementById('orders-list');

            // Filter orders for user if not admin
            const userOrders = this.user.role === 'ADMIN' ? orders : orders.filter(o => o.user.id === this.user.id);

            list.innerHTML = userOrders.map(o => `
                <div class="card">
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <span style="font-weight: 600;">Order #${o.id}</span>
                        <span style="color: var(--warning); font-size: 0.8rem; font-weight: 700;">${o.status}</span>
                    </div>
                    <div style="margin-top: 1rem; font-size: 0.9rem;">
                        ${o.items.map(i => `<div>${i.quantity}x ${i.menuItem.name}</div>`).join('')}
                    </div>
                    ${this.user.role === 'ADMIN' ? `
                        <div style="margin-top: 1rem; display: flex; gap: 0.5rem;">
                            <button class="btn" style="padding: 0.3rem; margin: 0; font-size: 0.7rem; background: var(--success);" onclick="app.updateStatus(${o.id}, 'COMPLETED')">Complete</button>
                            <button class="btn" style="padding: 0.3rem; margin: 0; font-size: 0.7rem; background: var(--secondary);" onclick="app.updateStatus(${o.id}, 'CANCELLED')">Cancel</button>
                        </div>
                    ` : ''}
                </div>
            `).join('');
            if (userOrders.length === 0) list.innerHTML = '<p>No orders yet.</p>';
        } catch (e) {
            console.error('Failed to load orders', e);
        }
    },

    async addMenuItem() {
        // Ensure categories dropdown is populated before validating
        await this.loadAdminCategories();

        const name = document.getElementById('menu-name').value;
        const price = parseFloat(document.getElementById('menu-price').value);
        const categoryValue = document.getElementById('menu-category').value;
        const categoryId = parseInt(categoryValue);
        const description = document.getElementById('menu-description').value;

        if (!name) return alert('Please enter an Item Name.');
        if (isNaN(price)) return alert('Please enter a valid Price.');
        if (!categoryValue) {
            const cats = await fetch(`${this.baseUrl}/menu/categories`).then(r => r.json()).catch(() => []);
            if (cats.length === 0) {
                return alert('No categories found! Please go to the "Categories" tab and add at least one category first.');
            }
            return alert('Please select a Category from the dropdown.');
        }

        try {
            const resp = await fetch(`${this.baseUrl}/menu`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, price, description, category: { id: categoryId }, available: true })
            });

            if (resp.ok) {
                alert('Item added successfully!');
                this.loadMenu();
                this.loadAdminMenu();
                this.clearMenuForm();
            } else {
                const err = await resp.text();
                alert('Failed to add item. Ensure Category exists. Backend says: ' + err);
            }
        } catch (e) {
            alert('Error adding item: ' + e.message);
        }
    },

    async editMenuItem(id) {
        try {
            // Ensure categories are loaded in the dropdown first
            await this.loadAdminCategories();

            const resp = await fetch(`${this.baseUrl}/menu`);
            const items = await resp.json();
            const item = items.find(i => i.id === id);

            if (item) {
                document.getElementById('edit-item-id').value = item.id;
                document.getElementById('menu-name').value = item.name;
                document.getElementById('menu-price').value = item.price;
                // Convert to string so the select dropdown matches option values
                document.getElementById('menu-category').value = item.category ? String(item.category.id) : '';
                document.getElementById('menu-description').value = item.description || '';

                document.getElementById('add-item-btn').classList.add('hidden');
                document.getElementById('update-item-btn').classList.remove('hidden');
                document.getElementById('cancel-edit-btn').classList.remove('hidden');
                window.scrollTo({ top: 0, behavior: 'smooth' });
            } else {
                alert('Item not found.');
            }
        } catch (e) {
            alert('Failed to load item for editing: ' + e.message);
        }
    },

    async saveEdit() {
        const id = document.getElementById('edit-item-id').value;
        const name = document.getElementById('menu-name').value;
        const price = parseFloat(document.getElementById('menu-price').value);
        const categoryId = parseInt(document.getElementById('menu-category').value);
        const description = document.getElementById('menu-description').value;

        if (!name || isNaN(price) || !document.getElementById('menu-category').value) {
            return alert('Please enter valid item details (Name, Price, and select a Category).');
        }

        try {
            const resp = await fetch(`${this.baseUrl}/menu/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, price, description, category: { id: categoryId }, available: true })
            });

            if (resp.ok) {
                alert('Item updated!');
                this.loadMenu();
                this.loadAdminMenu();
                this.cancelEdit();
            } else {
                const err = await resp.text();
                alert('Failed to update item: ' + err);
            }
        } catch (e) {
            alert('Error updating item: ' + e.message);
        }
    },

    async deleteMenuItem(id) {
        if (!confirm('Are you sure you want to delete this item?')) return;

        try {
            const resp = await fetch(`${this.baseUrl}/menu/${id}`, {
                method: 'DELETE'
            });

            if (resp.ok) {
                this.loadMenu();
                this.loadAdminMenu();
            } else {
                alert('Failed to delete item');
            }
        } catch (e) {
            alert('Error deleting item');
        }
    },

    cancelEdit() {
        this.clearMenuForm();
        document.getElementById('add-item-btn').classList.remove('hidden');
        document.getElementById('update-item-btn').classList.add('hidden');
        document.getElementById('cancel-edit-btn').classList.add('hidden');
    },

    clearMenuForm() {
        document.getElementById('edit-item-id').value = '';
        document.getElementById('menu-name').value = '';
        document.getElementById('menu-price').value = '';
        document.getElementById('menu-category').value = '';
        document.getElementById('menu-description').value = '';
    },

    async updateStatus(orderId, status) {
        try {
            const resp = await fetch(`${this.baseUrl}/orders/${orderId}/status?status=${status}`, {
                method: 'PATCH'
            });
            if (resp.ok) {
                this.loadOrders();
            }
        } catch (e) {
            alert('Failed to update status');
        }
    },

    logout() {
        localStorage.removeItem('cafeteria_user');
        window.location.reload();
    }
};

window.app = app;
window.onerror = function (msg, url, line) {
    alert("JS Error: " + msg + " at line " + line);
};
try {
    app.init();
} catch (e) {
    alert("Init Error: " + e.message);
}
