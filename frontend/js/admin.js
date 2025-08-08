(function(){
  const STORE_KEY = 'skillsData';

  async function loadBase(){
    return await window.App.getSkillsData();
  }

  function save(skills){
    localStorage.setItem(STORE_KEY, JSON.stringify(skills));
  }

  function uid(){ return Math.random().toString(36).slice(2,9); }

  async function renderTable(selector = '#admin-table-body'){
    const tbody = document.querySelector(selector);
    if (!tbody) return;
    const skills = await loadBase();
    tbody.innerHTML = skills.map(s => `
      <tr class="border-b border-gray-200 dark:border-gray-700">
        <td class="px-4 py-3">${s.id}</td>
        <td class="px-4 py-3 flex items-center gap-2"><img src="${s.image}" class="w-10 h-10 rounded object-cover"/> ${s.title}</td>
        <td class="px-4 py-3">${s.category}</td>
        <td class="px-4 py-3">${window.App.currency(s.price)}</td>
        <td class="px-4 py-3">${s.rating.toFixed(1)}</td>
        <td class="px-4 py-3">
          <label class="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" data-toggle-featured="${s.id}" ${s.featured?'checked':''}/>
            Featured
          </label>
        </td>
        <td class="px-4 py-3 text-right">
          <button class="text-red-600" data-delete="${s.id}">Delete</button>
        </td>
      </tr>
    `).join('');

    tbody.querySelectorAll('[data-delete]').forEach(btn => btn.addEventListener('click', async () => {
      let skills = await loadBase();
      skills = skills.filter(x => x.id !== btn.getAttribute('data-delete'));
      save(skills);
      renderTable(selector);
    }));

    tbody.querySelectorAll('[data-toggle-featured]').forEach(chk => chk.addEventListener('change', async () => {
      const id = chk.getAttribute('data-toggle-featured');
      const skills = await loadBase();
      const idx = skills.findIndex(s => s.id === id);
      if (idx >= 0) {
        skills[idx].featured = chk.checked;
        save(skills);
      }
    }));
  }

  async function bindCreateForm(formSelector = '#create-skill-form'){
    const form = document.querySelector(formSelector);
    if (!form) return;
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(form).entries());
      const skills = await loadBase();
      const newSkill = {
        id: uid(),
        title: data.title || 'Untitled',
        category: data.category || 'General',
        description: data.description || '—',
        price: parseFloat(data.price || '0'),
        rating: parseFloat(data.rating || '5'),
        image: data.image || 'assets/images/placeholder.svg',
        featured: !!data.featured
      };
      skills.unshift(newSkill);
      save(skills);
      form.reset();
      renderTable();
    });
  }

  window.Admin = { renderTable, bindCreateForm };
})();