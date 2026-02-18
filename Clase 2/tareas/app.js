const STORAGE_KEY = "crm_clientes_v1";

const clienteForm = document.querySelector("#clienteForm");
const clienteIdInput = document.querySelector("#clienteId");
const nombreInput = document.querySelector("#nombre");
const empresaInput = document.querySelector("#empresa");
const correoInput = document.querySelector("#correo");
const telefonoInput = document.querySelector("#telefono");
const estadoInput = document.querySelector("#estado");
const clientesBody = document.querySelector("#clientesBody");
const totalClientes = document.querySelector("#totalClientes");
const buscador = document.querySelector("#buscador");
const cancelarBtn = document.querySelector("#cancelarBtn");
const submitBtn = document.querySelector("#submitBtn");
const filaClienteTemplate = document.querySelector("#filaClienteTemplate");

let clientes = cargarClientes();
let filtroTexto = "";

renderClientes();

clienteForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const data = {
        id: clienteIdInput.value || crypto.randomUUID(),
        nombre: nombreInput.value.trim(),
        empresa: empresaInput.value.trim(),
        correo: correoInput.value.trim(),
        telefono: telefonoInput.value.trim(),
        estado: estadoInput.value
    };

    if (!data.nombre || !data.empresa || !data.correo || !data.telefono) {
        return;
    }

    const existe = clientes.some((cliente) => cliente.id === data.id);

    if (existe) {
        clientes = clientes.map((cliente) => (cliente.id === data.id ? data : cliente));
    } else {
        clientes.push(data);
    }

    guardarClientes();
    limpiarFormulario();
    renderClientes();
});

cancelarBtn.addEventListener("click", () => {
    limpiarFormulario();
});

buscador.addEventListener("input", (event) => {
    filtroTexto = event.target.value.trim().toLowerCase();
    renderClientes();
});

function renderClientes() {
    const clientesFiltrados = clientes.filter((cliente) => {
        if (!filtroTexto) {
            return true;
        }

        const dataCliente = `${cliente.nombre} ${cliente.empresa}`.toLowerCase();
        return dataCliente.includes(filtroTexto);
    });

    clientesBody.innerHTML = "";

    if (clientesFiltrados.length === 0) {
        clientesBody.innerHTML = '<tr><td colspan="5" class="empty">No se encontraron clientes.</td></tr>';
        actualizarTotal();
        return;
    }

    clientesFiltrados.forEach((cliente) => {
        const row = filaClienteTemplate.content.firstElementChild.cloneNode(true);

        row.querySelector('[data-col="nombre"]').textContent = cliente.nombre;
        row.querySelector('[data-col="empresa"]').textContent = cliente.empresa;
        row.querySelector('[data-col="contacto"]').innerHTML = `
            <strong>${cliente.correo}</strong><br>
            <span>${cliente.telefono}</span>
        `;

        const estadoBadge = document.createElement("span");
        estadoBadge.textContent = cliente.estado;
        estadoBadge.className = `status ${cliente.estado}`;
        row.querySelector('[data-col="estado"]').appendChild(estadoBadge);

        row.querySelector(".edit").addEventListener("click", () => editarCliente(cliente.id));
        row.querySelector(".danger").addEventListener("click", () => eliminarCliente(cliente.id));

        clientesBody.appendChild(row);
    });

    actualizarTotal();
}

function editarCliente(id) {
    const cliente = clientes.find((item) => item.id === id);

    if (!cliente) {
        return;
    }

    clienteIdInput.value = cliente.id;
    nombreInput.value = cliente.nombre;
    empresaInput.value = cliente.empresa;
    correoInput.value = cliente.correo;
    telefonoInput.value = cliente.telefono;
    estadoInput.value = cliente.estado;

    cancelarBtn.hidden = false;
    submitBtn.textContent = "Actualizar cliente";
    nombreInput.focus();
}

function eliminarCliente(id) {
    const confirmar = window.confirm("¿Seguro que deseas eliminar este cliente?");

    if (!confirmar) {
        return;
    }

    clientes = clientes.filter((cliente) => cliente.id !== id);
    guardarClientes();
    renderClientes();

    if (clienteIdInput.value === id) {
        limpiarFormulario();
    }
}

function limpiarFormulario() {
    clienteForm.reset();
    clienteIdInput.value = "";
    cancelarBtn.hidden = true;
    submitBtn.textContent = "Guardar cliente";
    estadoInput.value = "Prospecto";
}

function guardarClientes() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(clientes));
}

function cargarClientes() {
    try {
        const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
        return Array.isArray(data) ? data : [];
    } catch {
        return [];
    }
}

function actualizarTotal() {
    const cantidad = clientes.length;
    totalClientes.textContent = `${cantidad} cliente${cantidad === 1 ? "" : "s"}`;
}
