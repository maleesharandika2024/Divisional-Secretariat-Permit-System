import { sendContactEmail } from '@/lib/email';
import { createContact, getContacts, updateContact } from '@/lib/db';

export async function GET() {
  try {
    const contacts = await getContacts();
    return Response.json({ data: contacts }, { status: 200 });
  } catch (error) {
    console.error('Contact fetch error:', error);
    return Response.json(
      { error: 'Failed to fetch contact messages.' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const { name, email, subject, message } = await request.json();

    if (!name || !email || !subject || !message) {
      return Response.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return Response.json(
        { error: 'Please provide a valid email address' },
        { status: 400 }
      );
    }

    const saved = await createContact({
      name,
      email,
      message: `Subject: ${subject}\n\n${message}`,
      status: 'pending',
    });

    // Send email and get response
    const result = await sendContactEmail({
      name,
      email,
      subject,
      message,
    });

    return Response.json({ ...result, contact: saved }, { status: 200 });
  } catch (error) {
    console.error('Contact error:', error);
    return Response.json(
      { error: 'Failed to submit contact form. Please try again later.' },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  try {
    const { id, status } = await request.json();

    if (!id || !status) {
      return Response.json(
        { error: 'id and status are required' },
        { status: 400 }
      );
    }

    const updated = await updateContact(id, { status });
    if (!updated) {
      return Response.json({ error: 'Message not found' }, { status: 404 });
    }

    return Response.json({ data: updated }, { status: 200 });
  } catch (error) {
    console.error('Contact update error:', error);
    return Response.json(
      { error: 'Failed to update contact message.' },
      { status: 500 }
    );
  }
}
