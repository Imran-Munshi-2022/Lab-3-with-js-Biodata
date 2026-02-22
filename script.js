
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('biodataForm');
    const themeBtn = document.getElementById('themeToggle');
    const printBtn = document.getElementById('printBtn');
    const photoInput = document.getElementById('photo');
    const previewImg = document.getElementById('preview');
    const fileNameDisplay = document.getElementById('fileName');
    const dobInput = document.getElementById('birthdate');
    const ageDisplay = document.getElementById('ageDisplay');
    const currAddress = document.getElementById('currentAddress');
    const permAddress = document.getElementById('permanentAddress');
    const sameAddressCheck = document.getElementById('sameAddress');

    let photoUrl = null;
    const applyTheme = (theme) => {
        const isDark = theme === 'dark';
        document.body.classList.toggle('dark-mode', isDark);
        themeBtn.textContent = isDark ? 'Light Mode' : 'Toggle Dark Mode';
        localStorage.setItem('biodata_theme', theme);
    };

    themeBtn.addEventListener('click', () => {
        const currentTheme = document.body.classList.contains('dark-mode') ? 'light' : 'dark';
        applyTheme(currentTheme);
    });
    photoInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            if (!file.type.startsWith('image/')) {
                alert('Invalid file! Please upload an image.');
                return;
            }
            if (photoUrl) URL.revokeObjectURL(photoUrl);
            photoUrl = URL.createObjectURL(file);
            previewImg.src = photoUrl;
            fileNameDisplay.textContent = file.name;
        }
    });
    const updateAge = () => {
        if (!dobInput.value) {
            ageDisplay.textContent = "";
            return;
        }
        const birthDate = new Date(dobInput.value);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const m = today.getMonth() - birthDate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
        
        ageDisplay.textContent = age >= 0 ? `Age: ${age} years` : "Invalid date";
    };

    dobInput.addEventListener('input', updateAge);
    sameAddressCheck.addEventListener('change', (e) => {
        if (e.target.checked) {
            permAddress.value = currAddress.value;
            permAddress.readOnly = true;
            permAddress.style.opacity = '0.7';
        } else {
            permAddress.readOnly = false;
            permAddress.style.opacity = '1';
        }
        saveProgress(); 
    });

    currAddress.addEventListener('input', () => {
        if (sameAddressCheck.checked) {
            permAddress.value = currAddress.value;
        }
    });
    const saveProgress = () => {
        const data = {};
        const elements = form.querySelectorAll('input, select, textarea');
        elements.forEach(el => {
            if (el.id && el.type !== 'file') {
                data[el.id] = el.type === 'checkbox' ? el.checked : el.value;
            }
        });
        localStorage.setItem('biodata_full_draft', JSON.stringify(data));
    };

    const loadProgress = () => {
        const saved = localStorage.getItem('biodata_full_draft');
        if (saved) {
            const data = JSON.parse(saved);
            Object.keys(data).forEach(id => {
                const el = document.getElementById(id);
                if (el) {
                    if (el.type === 'checkbox') {
                        el.checked = data[id];
                        if (id === 'sameAddress') el.dispatchEvent(new Event('change'));
                    } else {
                        el.value = data[id];
                    }
                }
            });
            updateAge();
        }
        applyTheme(localStorage.getItem('biodata_theme') || 'light');
    };
    form.addEventListener('input', saveProgress);

    printBtn.addEventListener('click', () => {
        const name = document.getElementById('name').value.trim();
        const contact = document.getElementById('contact').value.trim();
        
        if (!name || !contact) {
            alert("Please fill in at least the Full Name and Contact Number before printing.");
            return;
        }
        window.print();
    });

    form.addEventListener('reset', (e) => {
        if (confirm("This will permanently delete all saved data in all sections. Are you sure?")) {
            localStorage.removeItem('biodata_full_draft');
            previewImg.src = 'Imran.jpg';
            fileNameDisplay.textContent = 'Default Photo';
            ageDisplay.textContent = '';
            permAddress.readOnly = false;
            permAddress.style.opacity = '1';
        } else {
            e.preventDefault();
        }
    });

    loadProgress();
});