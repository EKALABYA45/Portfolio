export function isValidContactValue(raw) {
  const value = String(raw || '').trim();
  if (value.length < 5 || value.length > 180) return false;
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  const digitsOnly = value.replace(/\D/g, '');
  const isPhone =
    /^[+\d\s().-]{7,25}$/.test(value) &&
    digitsOnly.length >= 7 &&
    digitsOnly.length <= 15;
  return isEmail || isPhone;
}

export function detectContactLink(contact) {
  const value = String(contact || '').trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return { kind: 'email', href: `mailto:${value}`, label: value };
  }
  const digits = value.replace(/[^\d+]/g, '');
  if (digits.length >= 7) {
    return { kind: 'phone', href: `tel:${digits}`, label: value };
  }
  return { kind: 'text', href: '', label: value };
}

export function validateEnquiryPayload(raw) {
  const name = typeof raw?.name === 'string' ? raw.name.trim() : '';
  const contact = typeof raw?.contact === 'string' ? raw.contact.trim() : '';
  const mode = raw?.mode === 'hello' || raw?.type === 'Just say hello' ? 'hello' : 'website';
  const type =
    mode === 'hello'
      ? 'Just say hello'
      : typeof raw?.type === 'string'
      ? raw.type.trim()
      : '';
  const budget =
    mode === 'hello'
      ? 'General Message'
      : typeof raw?.budget === 'string'
      ? raw.budget.trim()
      : '';
  const message = typeof raw?.message === 'string' ? raw.message.trim() : '';

  if (!name || name.length < 2 || name.length > 120) {
    return { valid: false, error: 'Please enter your name (2–120 characters).' };
  }
  if (!isValidContactValue(contact)) {
    return {
      valid: false,
      error: 'Please enter a valid email address or phone number.',
    };
  }
  if (mode === 'website' && (!type || type.length < 2 || type.length > 100)) {
    return { valid: false, error: 'Please select a website type.' };
  }
  if (mode === 'website' && (!budget || budget.length < 2 || budget.length > 100)) {
    return { valid: false, error: 'Please select a budget range.' };
  }
  if (!message || message.length < 10 || message.length > 3000) {
    return {
      valid: false,
      error:
        mode === 'hello'
          ? 'Please write a brief message (10–3000 characters).'
          : 'Please provide project details (10–3000 characters).',
    };
  }

  return {
    valid: true,
    data: { name, contact, type, budget, message },
  };
}

export function serializeEnquiry(doc) {
  return {
    id: String(doc._id),
    name: doc.name,
    contact: doc.contact,
    type: doc.type,
    budget: doc.budget,
    message: doc.message,
    status: doc.status || 'new',
    note: doc.note || '',
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : null,
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : null,
  };
}
