const API_URL = 'http://localhost:3000/api';

let productosPedido = [];

document.addEventListener('DOMContentLoaded', () => {
    verificarAutenticacion();
    cargarDashboard();
    cargarZonasSelect();
    cargarProductosSelect();
});

async function verificarAutenticacion() {
    try {
        const response = await fetch(`${API_URL}/auth/check`, {
            credentials: 'include'
        });
        const data = await response.json();

        if (!data.authenticated) {
            window.location.href = '/login.html';
            return;
        }

        // Cargar información del usuario en el sidebar si existe
        if (data.user) {
            const userAvatar = document.getElementById('userAvatar');
            const userName = document.getElementById('userName');
            const userEmail = document.getElementById('userEmail');

            if (userAvatar && data.user.avatar) {
                userAvatar.src = data.user.avatar;
            }
            if (userName && data.user.nombre) {
                userName.textContent = data.user.nombre;
            }
            if (userEmail && data.user.email) {
                userEmail.textContent = data.user.email;
            }
        }
    } catch (error) {
        console.error('Error verificando autenticación:', error);
        window.location.href = '/login.html';
    }
}

async function logout() {
    try {
        const response = await fetch('/logout', {
            method: 'POST',
            credentials: 'include'
        });

        if (response.ok) {
            window.location.href = '/login.html';
        }
    } catch (error) {
        console.error('Error al cerrar sesión:', error);
        alert('Error al cerrar sesión');
    }
}

function showSection(sectionName) {
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });

    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });

    const targetSection = document.getElementById(`${sectionName}-section`);
    if (targetSection) {
        targetSection.classList.add('active');
    }

    if (event && event.target) {
        event.target.classList.add('active');
    }

    switch (sectionName) {
        case 'dashboard':
            cargarDashboard();
            break;
        case 'zonas':
            cargarZonas();
            break;
        case 'repartidores':
            cargarRepartidores();
            break;
        case 'pedidos':
            cargarPedidos();
            break;
        case 'productos':
            cargarProductos();
            break;
    }
}

async function cargarDashboard() {
    try {
        const [pedidos, repartidores, zonas, productos] = await Promise.all([
            fetch(`${API_URL}/pedidos`, { credentials: 'include' }).then(r => r.json()),
            fetch(`${API_URL}/repartidores`, { credentials: 'include' }).then(r => r.json()),
            fetch(`${API_URL}/zonas`, { credentials: 'include' }).then(r => r.json()),
            fetch(`${API_URL}/productos`, { credentials: 'include' }).then(r => r.json())
        ]);

        document.getElementById('totalPedidos').textContent = pedidos.count || pedidos.data?.length || 0;
        document.getElementById('totalRepartidores').textContent = repartidores.count || repartidores.data?.length || 0;
        document.getElementById('totalZonas').textContent = zonas.count || zonas.data?.length || 0;
        document.getElementById('totalProductos').textContent = productos.count || productos.data?.length || 0;
    } catch (error) {
        console.error('Error cargando dashboard:', error);
    }
}

function cerrarModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
        const form = modal.querySelector('form');
        if (form) form.reset();
        const hiddenId = form?.querySelector('input[type="hidden"]');
        if (hiddenId) hiddenId.value = '';
    }
    if (modalId === 'modalPedido') {
        productosPedido = [];
        actualizarListaProductos();
    }
}

async function cargarZonas() {
    try {
        const response = await fetch(`${API_URL}/zonas`, { credentials: 'include' });
        const data = await response.json();
        const zonas = data.data || data;

        const tbody = document.querySelector('#tablaZonas tbody');

        if (!zonas || zonas.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" class="empty-state">No hay zonas registradas</td></tr>';
            return;
        }

        tbody.innerHTML = zonas.map(zona => `
            <tr>
                <td><strong>${zona.nombre}</strong></td>
                <td>${zona.descripcion || 'Sin descripción'}</td>
                <td><span class="badge badge-activa">${zona.activa ? 'Activa' : 'Inactiva'}</span></td>
                <td>
                    <button class="btn btn-primary" onclick="editarZona('${zona._id}')">Editar</button>
                    <button class="btn btn-danger" onclick="eliminarZona('${zona._id}')">Eliminar</button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error cargando zonas:', error);
        alert('Error al cargar zonas');
    }
}

async function cargarZonasSelect() {
    try {
        const response = await fetch(`${API_URL}/zonas`, { credentials: 'include' });
        const data = await response.json();
        const zonas = data.data || data;

        const options = zonas.map(z => `<option value="${z.nombre}">${z.nombre}</option>`).join('');

        const selectRep = document.getElementById('zonaRepartidor');
        if (selectRep) {
            selectRep.innerHTML = '<option value="">Seleccionar zona *</option>' + options;
        }

        const selectPed = document.getElementById('zonaPedido');
        if (selectPed) {
            selectPed.innerHTML = '<option value="">Seleccionar zona *</option>' + options;
        }
    } catch (error) {
        console.error('Error cargando zonas select:', error);
    }
}

function abrirModalZona() {
    document.getElementById('modalZona').classList.add('active');
    document.getElementById('formZona').reset();
    document.getElementById('zonaId').value = '';
}

async function editarZona(id) {
    try {
        const response = await fetch(`${API_URL}/zonas/${id}`, { credentials: 'include' });
        const result = await response.json();
        const zona = result.data || result;

        document.getElementById('zonaId').value = zona._id;
        document.getElementById('nombreZona').value = zona.nombre;
        document.getElementById('descripcionZona').value = zona.descripcion || '';

        document.getElementById('modalZona').classList.add('active');
    } catch (error) {
        console.error('Error:', error);
        alert('Error al cargar zona');
    }
}

async function guardarZona(event) {
    event.preventDefault();

    const id = document.getElementById('zonaId').value;
    const datos = {
        nombre: document.getElementById('nombreZona').value,
        descripcion: document.getElementById('descripcionZona').value
    };

    try {
        const url = id ? `${API_URL}/zonas/${id}` : `${API_URL}/zonas`;
        const method = id ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method: method,
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });

        const result = await response.json();

        if (response.ok) {
            alert(id ? 'Zona actualizada correctamente' : 'Zona creada correctamente');
            cerrarModal('modalZona');
            cargarZonas();
            cargarZonasSelect();
            cargarDashboard();
        } else {
            alert(result.message || 'Error al guardar zona');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error al guardar zona');
    }
}

async function eliminarZona(id) {
    if (!confirm('¿Eliminar esta zona?')) return;

    try {
        const response = await fetch(`${API_URL}/zonas/${id}`, {
            method: 'DELETE',
            credentials: 'include'
        });

        if (response.ok) {
            alert('Zona eliminada');
            cargarZonas();
            cargarZonasSelect();
            cargarDashboard();
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error al eliminar zona');
    }
}

async function cargarRepartidores() {
    try {
        const response = await fetch(`${API_URL}/repartidores`, { credentials: 'include' });
        const data = await response.json();
        const repartidores = data.data || data;

        const tbody = document.querySelector('#tablaRepartidores tbody');

        if (!repartidores || repartidores.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="empty-state">No hay repartidores registrados</td></tr>';
            return;
        }

        tbody.innerHTML = repartidores.map(rep => `
            <tr>
                <td>${rep.nombre}</td>
                <td>${rep.telefono || 'N/A'}</td>
                <td>${rep.zona}</td>
                <td>${rep.vehiculo}</td>
                <td>${rep.disponible ? '✅ Sí' : '❌ No'}</td>
                <td>${rep.pedidosEntregados || 0}</td>
                <td>
                    <button class="btn btn-primary" onclick="editarRepartidor('${rep._id}')">Editar</button>
                    <button class="btn btn-danger" onclick="eliminarRepartidor('${rep._id}')">Eliminar</button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error cargando repartidores:', error);
        alert('Error al cargar repartidores');
    }
}

function abrirModalRepartidor() {
    document.getElementById('modalRepartidor').classList.add('active');
    document.getElementById('formRepartidor').reset();
    document.getElementById('repartidorId').value = '';
}

async function editarRepartidor(id) {
    try {
        const response = await fetch(`${API_URL}/repartidores/${id}`, { credentials: 'include' });
        const result = await response.json();
        const rep = result.data || result;

        document.getElementById('repartidorId').value = rep._id;
        document.getElementById('nombreRepartidor').value = rep.nombre;
        document.getElementById('telefonoRepartidor').value = rep.telefono || '';
        document.getElementById('zonaRepartidor').value = rep.zona;
        document.getElementById('vehiculo').value = rep.vehiculo;
        document.getElementById('disponible').checked = rep.disponible;

        document.getElementById('modalRepartidor').classList.add('active');
    } catch (error) {
        console.error('Error:', error);
        alert('Error al cargar repartidor');
    }
}

async function guardarRepartidor(event) {
    event.preventDefault();

    const id = document.getElementById('repartidorId').value;
    const datos = {
        nombre: document.getElementById('nombreRepartidor').value,
        telefono: document.getElementById('telefonoRepartidor').value,
        zona: document.getElementById('zonaRepartidor').value,
        vehiculo: document.getElementById('vehiculo').value,
        disponible: document.getElementById('disponible').checked
    };

    try {
        const url = id ? `${API_URL}/repartidores/${id}` : `${API_URL}/repartidores`;
        const method = id ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method: method,
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });

        const result = await response.json();

        if (response.ok) {
            alert(id ? 'Repartidor actualizado correctamente' : 'Repartidor creado correctamente');
            cerrarModal('modalRepartidor');
            cargarRepartidores();
            cargarDashboard();
        } else {
            alert(result.message || 'Error al guardar repartidor');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error al guardar repartidor');
    }
}

async function eliminarRepartidor(id) {
    if (!confirm('¿Eliminar este repartidor?')) return;

    try {
        const response = await fetch(`${API_URL}/repartidores/${id}`, {
            method: 'DELETE',
            credentials: 'include'
        });

        if (response.ok) {
            alert('Repartidor eliminado');
            cargarRepartidores();
            cargarDashboard();
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error al eliminar repartidor');
    }
}

async function cargarProductos() {
    try {
        const response = await fetch(`${API_URL}/productos`, { credentials: 'include' });
        const data = await response.json();
        const productos = data.data || data;

        const tbody = document.querySelector('#tablaProductos tbody');

        if (!productos || productos.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="empty-state">No hay productos registrados</td></tr>';
            return;
        }

        tbody.innerHTML = productos.map(prod => `
            <tr>
                <td>${prod.nombre}</td>
                <td>$${(prod.precio || 0).toFixed(2)}</td>
                <td>${prod.categoria || 'N/A'}</td>
                <td>${prod.disponible ? '✅ Sí' : '❌ No'}</td>
                <td>
                    <button class="btn btn-primary" onclick="editarProducto('${prod._id}')">Editar</button>
                    <button class="btn btn-danger" onclick="eliminarProducto('${prod._id}')">Eliminar</button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error cargando productos:', error);
        alert('Error al cargar productos');
    }
}

async function cargarProductosSelect() {
    try {
        const response = await fetch(`${API_URL}/productos`, { credentials: 'include' });
        const data = await response.json();
        const productos = data.data || data;

        const selectProd = document.getElementById('selectProducto');
        if (selectProd) {
            selectProd.innerHTML = '<option value="">Seleccionar producto</option>';

            productos.forEach(prod => {
                if (prod.disponible) {
                    const option = document.createElement('option');
                    option.value = prod._id;
                    option.textContent = `${prod.nombre} ($${prod.precio.toFixed(2)})`;
                    option.dataset.nombre = prod.nombre;
                    option.dataset.precio = prod.precio;
                    selectProd.appendChild(option);
                }
            });
        }
    } catch (error) {
        console.error('Error cargando productos select:', error);
    }
}

function abrirModalProducto() {
    document.getElementById('modalProducto').classList.add('active');
    document.getElementById('formProducto').reset();
    document.getElementById('productoId').value = '';
}

async function editarProducto(id) {
    try {
        const response = await fetch(`${API_URL}/productos/${id}`, { credentials: 'include' });
        const result = await response.json();
        const prod = result.data || result;

        document.getElementById('productoId').value = prod._id;
        document.getElementById('nombreProducto').value = prod.nombre;
        document.getElementById('precio').value = prod.precio;
        document.getElementById('categoria').value = prod.categoria || '';
        document.getElementById('descripcionProducto').value = prod.descripcion || '';
        document.getElementById('disponibleProducto').checked = prod.disponible;

        document.getElementById('modalProducto').classList.add('active');
    } catch (error) {
        console.error('Error:', error);
        alert('Error al cargar producto');
    }
}

async function guardarProducto(event) {
    event.preventDefault();

    const id = document.getElementById('productoId').value;
    const datos = {
        nombre: document.getElementById('nombreProducto').value,
        precio: parseFloat(document.getElementById('precio').value),
        categoria: document.getElementById('categoria').value,
        descripcion: document.getElementById('descripcionProducto').value,
        disponible: document.getElementById('disponibleProducto').checked
    };

    try {
        const url = id ? `${API_URL}/productos/${id}` : `${API_URL}/productos`;
        const method = id ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method: method,
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });

        const result = await response.json();

        if (response.ok) {
            alert(id ? 'Producto actualizado correctamente' : 'Producto creado correctamente');
            cerrarModal('modalProducto');
            cargarProductos();
            cargarProductosSelect();
            cargarDashboard();
        } else {
            alert(result.message || 'Error al guardar producto');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error al guardar producto');
    }
}

async function eliminarProducto(id) {
    if (!confirm('¿Eliminar este producto?')) return;

    try {
        const response = await fetch(`${API_URL}/productos/${id}`, {
            method: 'DELETE',
            credentials: 'include'
        });

        if (response.ok) {
            alert('Producto eliminado');
            cargarProductos();
            cargarProductosSelect();
            cargarDashboard();
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error al eliminar producto');
    }
}

function actualizarListaProductos() {
    const ul = document.getElementById('productosSeleccionados');
    if (!ul) return;

    ul.innerHTML = '';

    if (productosPedido.length === 0) {
        ul.innerHTML = '<li>No hay productos añadidos.</li>';
        return;
    }

    productosPedido.forEach((item, index) => {
        const li = document.createElement('li');
        li.innerHTML = `
            ${item.cantidad} x ${item.nombre} 
            <button type="button" class="remove-btn" onclick="eliminarProductoDePedido(${index})">X</button>
        `;
        ul.appendChild(li);
    });
}

function agregarProductoAPedido() {
    const select = document.getElementById('selectProducto');
    const cantidadInput = document.getElementById('cantidadProducto');

    const productoId = select.value;
    const cantidad = parseInt(cantidadInput.value, 10);

    if (!productoId || cantidad <= 0) {
        alert('Por favor, seleccione un producto y especifique una cantidad válida.');
        return;
    }

    const selectedOption = select.options[select.selectedIndex];
    const nombre = selectedOption.dataset.nombre;
    const precio = parseFloat(selectedOption.dataset.precio);

    const existingIndex = productosPedido.findIndex(item => item.producto === productoId);

    if (existingIndex > -1) {
        productosPedido[existingIndex].cantidad += cantidad;
    } else {
        productosPedido.push({
            producto: productoId,
            nombre: nombre,
            cantidad: cantidad,
            precio: precio
        });
    }

    select.value = '';
    cantidadInput.value = '1';

    actualizarListaProductos();
}

function eliminarProductoDePedido(index) {
    productosPedido.splice(index, 1);
    actualizarListaProductos();
}

async function cargarPedidos() {
    try {
        const response = await fetch(`${API_URL}/pedidos`, { credentials: 'include' });
        const data = await response.json();
        const pedidos = data.data || data;

        const tbody = document.querySelector('#tablaPedidos tbody');

        if (!pedidos || pedidos.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="empty-state">No hay pedidos registrados</td></tr>';
            return;
        }

        tbody.innerHTML = pedidos.map(pedido => `
            <tr>
                <td>${pedido.cliente}</td>
                <td>${pedido.direccion}</td>
                <td>${pedido.zona}</td>
                <td>$${(pedido.total || 0).toFixed(2)}</td>
                <td><span class="badge badge-${pedido.estado}">${pedido.estado}</span></td>
                <td>${pedido.repartidor?.nombre || 'Sin asignar'}</td>
                <td>
                    <button class="btn btn-primary" onclick="editarPedido('${pedido._id}')">Editar</button>
                    <button class="btn btn-danger" onclick="eliminarPedido('${pedido._id}')">Eliminar</button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error cargando pedidos:', error);
        alert('Error al cargar pedidos');
    }
}

function abrirModalPedido() {
    document.getElementById('modalPedido').classList.add('active');
    document.getElementById('formPedido').reset();
    document.getElementById('pedidoId').value = '';

    productosPedido = [];
    actualizarListaProductos();
    cargarProductosSelect();
}

async function editarPedido(id) {
    try {
        const response = await fetch(`${API_URL}/pedidos/${id}`, { credentials: 'include' });
        const result = await response.json();
        const pedido = result.data || result;

        document.getElementById('pedidoId').value = pedido._id;
        document.getElementById('cliente').value = pedido.cliente;
        document.getElementById('telefono').value = pedido.telefono || '';
        document.getElementById('direccion').value = pedido.direccion;
        document.getElementById('zonaPedido').value = pedido.zona;
        document.getElementById('notas').value = pedido.notas || '';

        await cargarProductosSelect();

        productosPedido = [];
        if (pedido.productos) {
            productosPedido = pedido.productos.map(item => ({
                producto: item.producto?._id || item.producto,
                nombre: item.nombre,
                cantidad: item.cantidad,
                precio: item.precio
            }));
        }
        actualizarListaProductos();

        document.getElementById('modalPedido').classList.add('active');
    } catch (error) {
        console.error('Error:', error);
        alert('Error al cargar pedido');
    }
}

async function guardarPedido(event) {
    event.preventDefault();

    if (productosPedido.length === 0) {
        alert('Debe agregar al menos un producto al pedido.');
        return;
    }

    const id = document.getElementById('pedidoId').value;
    const productosParaEnviar = productosPedido.map(item => ({
        producto: item.producto,
        cantidad: item.cantidad
    }));

    const datos = {
        cliente: document.getElementById('cliente').value,
        telefono: document.getElementById('telefono').value,
        direccion: document.getElementById('direccion').value,
        zona: document.getElementById('zonaPedido').value,
        productos: productosParaEnviar,
        notas: document.getElementById('notas').value
    };

    try {
        const url = id ? `${API_URL}/pedidos/${id}` : `${API_URL}/pedidos`;
        const method = id ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method: method,
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });

        const result = await response.json();

        if (response.ok) {
            alert(id ? 'Pedido actualizado correctamente. Total: $' + result.data.total.toFixed(2) : result.message || 'Pedido creado correctamente');
            cerrarModal('modalPedido');
            cargarPedidos();
            cargarDashboard();
        } else {
            alert(result.message || 'Error al guardar pedido');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error al guardar pedido');
    }
}

async function eliminarPedido(id) {
    if (!confirm('¿Eliminar este pedido?')) return;

    try {
        const response = await fetch(`${API_URL}/pedidos/${id}`, {
            method: 'DELETE',
            credentials: 'include'
        });

        if (response.ok) {
            alert('Pedido eliminado');
            cargarPedidos();
            cargarDashboard();
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error al eliminar pedido');
    }
}