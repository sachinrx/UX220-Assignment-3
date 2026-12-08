// Keep the menu usable with the keyboard and return focus when it closes.
const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#main-navigation');

function closeMenu() {
  navigation?.classList.remove('is-open');
  menuButton?.setAttribute('aria-expanded', 'false');
}

menuButton?.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  navigation.classList.toggle('is-open', open);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuButton?.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menuButton.focus();
  }
});
navigation?.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));

// Keep the project colour close to the pointer, with a static touch fallback.
const projectPointer = matchMedia('(hover: hover) and (pointer: fine)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
document.querySelectorAll('.featured-project').forEach(project => {
  project.addEventListener('pointermove', event => {
    if (!projectPointer.matches || reducedMotion.matches) return;
    const bounds = project.getBoundingClientRect();
    project.style.setProperty('--glow-x', ((event.clientX - bounds.left) / bounds.width * 100) + '%');
    project.style.setProperty('--glow-y', ((event.clientY - bounds.top) / bounds.height * 100) + '%');
  });
  project.addEventListener('pointerleave', () => {
    project.style.removeProperty('--glow-x');
    project.style.removeProperty('--glow-y');
  });
});

async function copyText(text, status, success) {
  try {
    await navigator.clipboard.writeText(text);
    status.textContent = success;
  } catch {
    status.textContent = 'Please select and copy this text: ' + text;
  }
}

document.querySelector('.copy-email')?.addEventListener('click', () => {
  copyText('hello@sachinuxd.com', document.querySelector('.copy-status'), 'Email address copied.');
});

// Preparing a draft works now. A delivery service can be connected later.
const form = document.querySelector('.inquiry-form');
let preparedMessage = '';

if (form) {
  const draft = document.querySelector('#email-draft');
  const message = form.elements.namedItem('message');
  const heading = document.querySelector('.inquiry-heading');

  form.addEventListener('change', () => {
    const project = form.elements.namedItem('intent').value === 'project';
    document.querySelectorAll('[data-project-field]').forEach(field => {
      field.hidden = !project;
      field.querySelectorAll('input,select').forEach(input => { input.disabled = !project; });
    });
    document.querySelectorAll('.intent-option').forEach(option => {
      option.classList.toggle('selected', option.querySelector('input').checked);
    });
    heading.querySelector('h2').textContent = project ? 'Tell me what you’re working on.' : 'What’s on your mind?';
    heading.querySelector('p').textContent = project
      ? 'A few details help me understand the scope. It’s fine if you’re still figuring things out.'
      : 'You don’t need a project brief. Send a question, an idea, or a note.';
    document.querySelector('label[for="contact-message"]').firstChild.textContent = project ? 'Tell me about the project ' : 'Your message ';
    document.querySelector('#message-hint').textContent = project
      ? 'What are you building, who is it for, and where could you use help?'
      : 'What would you like to discuss?';
    draft.hidden = true;
  });

  form.addEventListener('input', () => {
    message.setCustomValidity('');
    draft.hidden = true;
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!message.value.trim()) {
      message.setCustomValidity('Please include a short message.');
      message.reportValidity();
      return;
    }
    const fields = new FormData(form);
    const project = fields.get('intent') === 'project';
    const subject = `${project ? 'Project inquiry' : 'A message'} from ${String(fields.get('name')).trim()}`;
    const lines = [
      `Name: ${String(fields.get('name')).trim()}`,
      `Email: ${String(fields.get('email')).trim()}`,
      fields.get('organization') && `Organization: ${fields.get('organization')}`,
      project && fields.get('projectType') && `Project: ${fields.get('projectType')}`,
      project && fields.get('budget') && `Budget (CAD): ${fields.get('budget')}`,
      project && fields.get('timeline') && `Timeline: ${fields.get('timeline')}`,
      '', message.value.trim()
    ].filter(line => line !== false && line !== null);
    const body = lines.join('\n');
    preparedMessage = `To: hello@sachinuxd.com\nSubject: ${subject}\n\n${body}`;
    document.querySelector('#open-draft').href = `mailto:hello@sachinuxd.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    document.querySelector('#draft-text').textContent = preparedMessage;
    document.querySelector('#draft-status').textContent = '';
    draft.hidden = false;
    draft.focus();
  });

  document.querySelector('#copy-draft').addEventListener('click', () => {
    copyText(preparedMessage, document.querySelector('#draft-status'), 'Message copied. Paste it into your email app.');
  });
}

// Small, working interaction studies in the Playground.
document.querySelectorAll('.playground-filters button').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.playground-filters button').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    let count = 0;
    document.querySelectorAll('.exploration').forEach(item => {
      const code = item.classList.contains('exploration-type');
      item.hidden = button.textContent.trim() !== 'All' && (button.textContent.trim() === 'Code' ? !code : code);
      if (!item.hidden) count++;
    });
    document.querySelector('.filter-count').textContent = `${count} explorations`;
  });
});

const focusSwitch = document.querySelector('.demo-switch');
focusSwitch?.addEventListener('click', () => {
  const on = focusSwitch.getAttribute('aria-checked') !== 'true';
  focusSwitch.setAttribute('aria-checked', String(on));
  focusSwitch.classList.toggle('on', on);
  document.querySelector('.switch-study p').textContent = `Focus mode ${on ? 'on' : 'off'}`;
});

function chooseButton(button) {
  button.parentElement.querySelectorAll('button').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
}

document.querySelectorAll('.type-study button').forEach(button => button.addEventListener('click', () => {
  chooseButton(button);
  document.querySelector('.type-sample').className = 'type-sample type-' + button.textContent.trim().toLowerCase();
}));

function luminance(hex) {
  const rgb = hex.match(/\w\w/g).map(value => parseInt(value, 16) / 255);
  const linear = rgb.map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4);
  return linear[0] * .2126 + linear[1] * .7152 + linear[2] * .0722;
}

document.querySelectorAll('.contrast-study button').forEach(button => button.addEventListener('click', () => {
  chooseButton(button);
  const palette = button.textContent.trim();
  const study = document.querySelector('.contrast-study');
  study.className = 'contrast-study contrast-' + palette.toLowerCase();
  const foreground = luminance(palette === 'Forest' ? 'f3f0e8' : 'ffffff');
  const background = luminance(palette === 'Forest' ? '14251f' : palette === 'Ink' ? '20231f' : '795d39');
  study.querySelector('.contrast-ratio').textContent = ((foreground + .05) / (background + .05)).toFixed(2) + ':1 contrast';
}));

document.querySelectorAll('.mobile-demo-nav button').forEach(button => button.addEventListener('click', () => {
  chooseButton(button);
  const destination = button.textContent.trim();
  document.querySelector('.mobile-demo>p').textContent = destination.includes('Home') ? 'A place to begin.' : destination.includes('Saved') ? 'Keep what matters.' : 'Make it yours.';
}));
