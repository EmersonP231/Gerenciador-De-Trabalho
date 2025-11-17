// Credenciais hardcoded para chefe (altere aqui se quiser)
const CHEFE_EMAIL = 'chefe@exemplo.com';
const CHEFE_SENHA = 'senha123';

// Função para mostrar login do chefe
function showLogin() {
    document.getElementById('home').classList.add('hidden');
    document.getElementById('login').classList.remove('hidden');
    document.getElementById('chefe').classList.add('hidden');
    document.getElementById('funcionario').classList.add('hidden');
    document.getElementById('funcionarioLogin').classList.add('hidden');
    document.getElementById('funcionarioRegister').classList.add('hidden');
}

// Função para mostrar login do funcionário
function showFuncionarioLogin() {
    document.getElementById('home').classList.add('hidden');
    document.getElementById('funcionarioLogin').classList.remove('hidden');
    document.getElementById('login').classList.add('hidden');
    document.getElementById('chefe').classList.add('hidden');
    document.getElementById('funcionario').classList.add('hidden');
    document.getElementById('funcionarioRegister').classList.add('hidden');
}

// Função para mostrar registro do funcionário
function showFuncionarioRegister() {
    document.getElementById('funcionarioLogin').classList.add('hidden');
    document.getElementById('funcionarioRegister').classList.remove('hidden');
}

// Função para mostrar seções
function showSection(section) {
    document.getElementById('home').classList.add('hidden');
    document.getElementById('login').classList.add('hidden');
    document.getElementById('funcionarioLogin').classList.add('hidden');
    document.getElementById('funcionarioRegister').classList.add('hidden');
    document.getElementById('chefe').classList.add('hidden');
    document.getElementById('funcionario').classList.add('hidden');
    document.getElementById(section).classList.remove('hidden');
    if (section === 'chefe') {
        loadTasks();
    } else if (section === 'funcionario') {
        loadTasks();
    }
}

// Logout chefe
function logout() {
    localStorage.removeItem('loggedIn');
    showSection('home');
}

// Logout funcionário
function logoutFuncionario() {
    localStorage.removeItem('funcionarioLoggedIn');
    showSection('home');
}

// Verificar se está logado
function checkLogin() {
    if (localStorage.getItem('loggedIn') === 'true') {
        showSection('chefe');
    }
    if (localStorage.getItem('funcionarioLoggedIn') === 'true') {
        showSection('funcionario');
    }
}

// Carregar tarefas do localStorage
function loadTasks() {
    const tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    renderChefeTasks(tasks);
    renderFuncionarioTasks(tasks);
    renderEnviadasTasks(tasks);
}

// Renderizar tarefas para o chefe
function renderChefeTasks(tasks) {
    const list = document.getElementById('taskListChefe');
    list.innerHTML = '';
    tasks.forEach((task, index) => {
        const div = document.createElement('div');
        div.className = `task ${task.completed ? 'completed' : ''}`;
        div.innerHTML = `
            <p><strong>Local:</strong> <span id="local-${index}">${task.local}</span></p>
            <p><strong>Tipo de Trabalho:</strong> <span id="tipo-${index}">${task.tipoTrabalho}</span></p>
            <p><strong>Status:</strong> ${task.completed ? 'Concluída' : 'Pendente'}</p>
            ${task.km ? `<p><strong>KM:</strong> ${task.km}</p>` : ''}
            ${task.foto ? `<p><strong>Foto do KM:</strong><br><img src="${task.foto}" alt="Foto do KM"></p>` : ''}
            ${task.observacao ? `<p><strong>Observação:</strong> ${task.observacao}</p>` : ''}
            <button class="edit" onclick="editTask(${index})">Editar</button>
            ${task.completed ? `<button class="delete" onclick="deleteTask(${index})">Apagar</button>` : ''}
        `;
        list.appendChild(div);
    });
}

// Renderizar tarefas para o funcionário (pendentes)
function renderFuncionarioTasks(tasks) {
    const list = document.getElementById('taskListFuncionario');
    list.innerHTML = '';
    tasks.forEach((task, index) => {
        const div = document.createElement('div');
        div.className = `task ${task.completed ? 'completed' : ''}`;
        div.innerHTML = `
            <p><strong>Local:</strong> ${task.local}</p>
            <p><strong>Tipo de Trabalho:</strong> ${task.tipoTrabalho}</p>
            <form onsubmit="updateTask(event, ${index})">
                <label>KM: <input type="number" name="km" value="${task.km || ''}" required></label>
                <label>Foto do KM: <input type="file" name="foto" accept="image/*"></label>
                <label>Concluída: <input type="checkbox" name="completed" ${task.completed ? 'checked' : ''}></label>
                <label>Observação: <textarea name="observacao">${task.observacao || ''}</textarea></label>
                <button type="submit">Enviar</button>
            </form>
        `;
        list.appendChild(div);
    });
}

// Renderizar tarefas enviadas (apenas concluídas, sem formulário)
function renderEnviadasTasks(tasks) {
    const list = document.getElementById('taskListEnviadas');
    list.innerHTML = '';
    const enviadas = tasks.filter(task => task.completed);
    if (enviadas.length === 0) {
        list.innerHTML = '<p>Nenhuma tarefa enviada ainda.</p>';
        return;
    }
    enviadas.forEach(task => {
        const div = document.createElement('div');
        div.className = 'task completed';
        div.innerHTML = `
            <p><strong>Local:</strong> ${task.local}</p>
            <p><strong>Tipo de Trabalho:</strong> ${task.tipoTrabalho}</p>
            <p><strong>KM:</strong> ${task.km}</p>
            ${task.foto ? `<p><strong>Foto do KM:</strong><br><img src="${task.foto}" alt="Foto do KM"></p>` : ''}
            ${task.observacao ? `<p><strong>Observação:</strong> ${task.observacao}</p>` : ''}
        `;
        list.appendChild(div);
    });
}

// Adicionar tarefa (chefe)
document.getElementById('addTaskForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const local = document.getElementById('local').value;
    const tipoTrabalho = document.getElementById('tipoTrabalho').value;
    const tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    tasks.push({ local, tipoTrabalho, completed: false, km: '', foto: '', observacao: '' });
    localStorage.setItem('tasks', JSON.stringify(tasks));
    loadTasks();
    e.target.reset();
});

// Atualizar tarefa (funcionário)
function updateTask(e, index) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    tasks[index].km = formData.get('km');
    tasks[index].completed = formData.get('completed') === 'on';
    tasks[index].observacao = formData.get('observacao');
    
    const file = formData.get('foto');
    if (file) {
        const reader = new FileReader();
        reader.onload = function() {
            tasks[index].foto = reader.result;
            localStorage.setItem('tasks', JSON.stringify(tasks));
            loadTasks();
        };
        reader.readAsDataURL(file);
    } else {
        localStorage.setItem('tasks', JSON.stringify(tasks));
        loadTasks();
    }
}

// Editar tarefa (chefe)
function editTask(index) {
    const tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    const task = tasks[index];
    const localSpan = document.getElementById(`local-${index}`);
    const tipoSpan = document.getElementById(`tipo-${index}`);
    
    // Substituir spans por inputs
    localSpan.innerHTML = `<input type="text" id="edit-local-${index}" value="${task.local}">`;
    tipoSpan.innerHTML = `<input type="text" id="edit-tipo-${index}" value="${task.tipoTrabalho}">`;
    
    // Adicionar botão salvar
    const div = localSpan.closest('.task');
    const existingSave = div.querySelector('.save-edit');
    if (!existingSave) {
        const saveBtn = document.createElement('button');
        saveBtn.className = 'save-edit';
        saveBtn.textContent = 'Salvar Edição';
        saveBtn.onclick = () => saveEdit(index);
        div.appendChild(saveBtn);
        
        const cancelBtn = document.createElement('button');
        cancelBtn.className = 'cancel-edit';
        cancelBtn.textContent = 'Cancelar';
        cancelBtn.onclick = () => cancelEdit(index);
        div.appendChild(cancelBtn);
    }
}

// Salvar edição
function saveEdit(index) {
    const tasks = JSON.parse(localStorage.getItem('tasks')) || [];
    const newLocal = document.getElementById(`edit-local-${index}`).value;
    const newTipo = document.getElementById(`edit-tipo-${index}`).value;
    tasks[index].local = newLocal;
    tasks[index].tipoTrabalho = newTipo;
    localStorage.setItem('tasks', JSON.stringify(tasks));
    loadTasks();
}

// Cancelar edição
function cancelEdit(index) {
    loadTasks(); // Recarrega para reverter
}

// Apagar tarefa (chefe, apenas se concluída)
function deleteTask(index) {
    if (confirm('Tem certeza que deseja apagar esta tarefa concluída?')) {
        const tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        tasks.splice(index, 1);
        localStorage.setItem('tasks', JSON.stringify(tasks));
        loadTasks();
    }
}

// Login form chefe
document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const senha = document.getElementById('senha').value;
    const error = document.getElementById('loginError');
    
    if (email === CHEFE_EMAIL && senha === CHEFE_SENHA) {
        localStorage.setItem('loggedIn', 'true');
        showSection('chefe');
        error.classList.add('hidden');
    } else {
        error.classList.remove('hidden');
    }
});

// Login form funcionário
document.getElementById('funcionarioLoginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const email = document.getElementById('funcionarioEmail').value;
    const senha = document.getElementById('funcionarioSenha').value;
    const error = document.getElementById('funcionarioLoginError');
    const funcionarios = JSON.parse(localStorage.getItem('funcionarios')) || [];
    const funcionario = funcionarios.find(f => f.email === email && f.senha === senha);
    
    if (funcionario) {
        localStorage.setItem('funcionarioLoggedIn', 'true');
        showSection('funcionario');
        error.classList.add('hidden');
    } else {
        error.classList.remove('hidden');
    }
});

// Registro form funcionário
document.getElementById('funcionarioRegisterForm').addEventListener('submit'), function(e) {
    e.preventDefault();
    const email = document.getElementById('registerEmail').value;
    const senha = document.getElementById('registerSenha').value;
    const error = document.getElementById('registerError').value;
    }
