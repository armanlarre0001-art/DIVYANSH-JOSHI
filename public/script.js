document.addEventListener('DOMContentLoaded', () => {
  // --- Navigation & Mobile Menu Toggle ---
  const mobileToggle = document.getElementById('mobileToggle');
  const navMenu = document.getElementById('navMenu');
  const navLinks = document.querySelectorAll('.nav-link');
  const navbar = document.querySelector('.navbar');

  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      navMenu.classList.toggle('active');
      // Simple toggle icon animation helper
      const isExpanded = navMenu.classList.contains('active');
      mobileToggle.innerHTML = isExpanded 
        ? `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-x"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`
        : `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-menu"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>`;
    });
  }

  // Close mobile menu when clicking any nav link
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (navMenu && navMenu.classList.contains('active')) {
        navMenu.classList.remove('active');
        mobileToggle.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-menu"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>`;
      }
    });
  });

  // --- Scroll Actions (Navbar background + active section highlight) ---
  const handleScroll = () => {
    // 1. Add background blur solidness to navbar
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    // 2. Active nav link highlight during scroll
    let currentSectionId = '';
    const sections = document.querySelectorAll('section');
    const scrollPosition = window.scrollY + 120; // offset for nav height

    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      if (scrollPosition >= top && scrollPosition < top + height) {
        currentSectionId = section.getAttribute('id');
      }
    });

    if (currentSectionId) {
      navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${currentSectionId}`) {
          link.classList.add('active');
        }
      });
    }
  };

  window.addEventListener('scroll', handleScroll);
  // Initial check on load
  handleScroll();

  // --- Form Validation and Submission ---
  const contactForm = document.getElementById('contactForm');
  const submitBtn = document.getElementById('submitBtn');
  const formAlert = document.getElementById('formAlert');

  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      // Reset alert and errors
      formAlert.style.display = 'none';
      formAlert.className = 'form-alert';
      formAlert.textContent = '';
      
      const errors = document.querySelectorAll('.error-msg');
      errors.forEach(err => err.classList.remove('visible'));
      
      const inputs = contactForm.querySelectorAll('input, textarea');
      inputs.forEach(input => input.classList.remove('invalid'));

      // Validate inputs
      const nameInput = document.getElementById('name');
      const emailInput = document.getElementById('email');
      const messageInput = document.getElementById('message');
      
      let isValid = true;

      if (!nameInput.value.trim()) {
        document.getElementById('nameError').classList.add('visible');
        nameInput.classList.add('invalid');
        isValid = false;
      }

      if (!emailInput.value.trim()) {
        document.getElementById('emailError').textContent = 'Email is required';
        document.getElementById('emailError').classList.add('visible');
        emailInput.classList.add('invalid');
        isValid = false;
      } else {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(emailInput.value.trim())) {
          document.getElementById('emailError').textContent = 'Please enter a valid email address';
          document.getElementById('emailError').classList.add('visible');
          emailInput.classList.add('invalid');
          isValid = false;
        }
      }

      if (!messageInput.value.trim()) {
        document.getElementById('messageError').classList.add('visible');
        messageInput.classList.add('invalid');
        isValid = false;
      }

      if (!isValid) return;

      // Loading state on button
      submitBtn.classList.add('btn-loading');
      submitBtn.querySelector('.btn-text-content').textContent = 'Sending...';

      try {
        const response = await fetch('/api/contact', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name: nameInput.value.trim(),
            email: emailInput.value.trim(),
            message: messageInput.value.trim()
          })
        });

        const data = await response.json();

        if (response.ok && data.success) {
          formAlert.classList.add('success');
          formAlert.textContent = data.message;
          formAlert.style.display = 'block';
          contactForm.reset();
        } else {
          formAlert.classList.add('error');
          formAlert.textContent = data.message || 'An error occurred. Please try again.';
          formAlert.style.display = 'block';
        }
      } catch (err) {
        console.error('Error submitting form:', err);
        formAlert.classList.add('error');
        formAlert.textContent = 'Server connection failed. Please ensure the backend is running.';
        formAlert.style.display = 'block';
      } finally {
        // Reset loading state
        submitBtn.classList.remove('btn-loading');
        submitBtn.querySelector('.btn-text-content').textContent = 'Submit Inquiry';
      }
    });
  }
});
