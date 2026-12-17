document.querySelectorAll('.legal-link').forEach(button => {
  button.addEventListener('click', () => document.getElementById('legal-info').showModal());
});
