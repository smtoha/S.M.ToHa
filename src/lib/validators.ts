export interface ContactFormInput {
  name: string;
  email: string;
  subject?: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof ContactFormInput, string>>;
  sanitized?: {
    name: string;
    email: string;
    subject: string;
    message: string;
  };
}

export type FieldFeedbackStatus = 'idle' | 'valid' | 'invalid';

export interface FieldValidationFeedback {
  status: FieldFeedbackStatus;
  message: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function getContactFieldFeedback(
  field: keyof ContactFormInput,
  rawValue: string,
  language: 'en' | 'bn' = 'en'
): FieldValidationFeedback {
  const trimmed = (rawValue ?? '').trim();

  switch (field) {
    case 'name': {
      if (trimmed.length === 0) {
        return {
          status: 'idle',
          message:
            language === 'bn'
              ? 'আবশ্যক · কমপক্ষে ২ অক্ষরের নাম লিখুন'
              : 'Required · Enter at least 2 characters',
        };
      }
      if (trimmed.length < 2) {
        return {
          status: 'invalid',
          message:
            language === 'bn'
              ? 'নাম খুব ছোট (কমপক্ষে ২টি অক্ষর প্রয়োজন)'
              : 'Name too short (at least 2 characters required)',
        };
      }
      return {
        status: 'valid',
        message: language === 'bn' ? 'সঠিক নাম ফরম্যাট' : 'Valid name',
      };
    }

    case 'email': {
      if (trimmed.length === 0) {
        return {
          status: 'idle',
          message:
            language === 'bn'
              ? 'আবশ্যক · একটি বৈধ ইমেইল ঠিকানা লিখুন'
              : 'Required · Enter a valid email address',
        };
      }
      if (!EMAIL_REGEX.test(trimmed)) {
        return {
          status: 'invalid',
          message:
            language === 'bn'
              ? 'ইমেইল ফরম্যাট সঠিক নয় (যেমন: name@domain.com)'
              : 'Invalid email format (e.g., name@domain.com)',
        };
      }
      return {
        status: 'valid',
        message: language === 'bn' ? 'সঠিক ইমেইল ফরম্যাট' : 'Valid email format',
      };
    }

    case 'subject': {
      if (trimmed.length === 0) {
        return {
          status: 'idle',
          message:
            language === 'bn'
              ? 'ঐচ্ছিক · খালি রাখলে ডিফল্ট বিষয় যুক্ত হবে'
              : 'Optional · Defaults to "Portfolio Collaboration Inquiry"',
        };
      }
      if (trimmed.length < 3) {
        return {
          status: 'invalid',
          message:
            language === 'bn'
              ? 'বিষয় খুব ছোট (কমপক্ষে ৩টি অক্ষর দিন)'
              : 'Subject too short (at least 3 characters)',
        };
      }
      return {
        status: 'valid',
        message: language === 'bn' ? 'সঠিক বিষয় যুক্ত হয়েছে' : 'Clear subject line',
      };
    }

    case 'message': {
      if (trimmed.length === 0) {
        return {
          status: 'idle',
          message:
            language === 'bn'
              ? 'আবশ্যক · কমপক্ষে ১০ অক্ষরের বার্তা লিখুন'
              : 'Required · Minimum 10 characters',
        };
      }
      if (trimmed.length < 10) {
        return {
          status: 'invalid',
          message:
            language === 'bn'
              ? `বার্তা খুব ছোট (${trimmed.length}/10 অক্ষর সম্পন্ন)`
              : `Message too short (${trimmed.length}/10 characters minimum)`,
        };
      }
      return {
        status: 'valid',
        message:
          language === 'bn'
            ? `বার্তার দৈর্ঘ্য সঠিক (${trimmed.length} অক্ষর)`
            : `Valid message length (${trimmed.length} characters)`,
      };
    }
  }
}

export function validateContactInput(input: Partial<ContactFormInput>): ValidationResult {
  const errors: Partial<Record<keyof ContactFormInput, string>> = {};

  const name = (input.name ?? '').trim();
  const email = (input.email ?? '').trim();
  const subject = (input.subject ?? '').trim() || 'Portfolio Collaboration Inquiry';
  const message = (input.message ?? '').trim();

  if (!name) {
    errors.name = 'Please enter your name.';
  } else if (name.length < 2) {
    errors.name = 'Name must be at least 2 characters.';
  }

  if (!email) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!message) {
    errors.message = 'Please enter a message.';
  } else if (message.length < 10) {
    errors.message = 'Message should be at least 10 characters long.';
  }

  const valid = Object.keys(errors).length === 0;

  return {
    valid,
    errors,
    sanitized: valid
      ? {
          name,
          email,
          subject,
          message,
        }
      : undefined,
  };
}
