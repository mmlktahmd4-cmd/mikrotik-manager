document.getElementById('loginForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const errorMessage = document.getElementById('errorMessage');
    
    errorMessage.classList.remove('show');
    errorMessage.textContent = '';
    
    try {
        const response = await fetch('/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (response.ok && data.success) {
            window.location.href = '/dashboard';
        } else {
            errorMessage.textContent = data.error || 'فشل تسجيل الدخول';
            errorMessage.classList.add('show');
        }
    } catch (error) {
        errorMessage.textContent = 'حدث خطأ في الاتصال';
        errorMessage.classList.add('show');
    }
});


