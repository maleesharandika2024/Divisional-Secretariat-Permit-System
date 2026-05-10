import { getNotifications, markAllNotificationsAsRead, markNotificationAsRead } from '@/lib/db';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    if (!userId) return Response.json({ error: 'User ID is required' }, { status: 400 });
    return Response.json({ notifications: await getNotifications(userId) }, { status: 200 });
  } catch (error) {
    return Response.json({ error: 'Failed to fetch notifications', details: error.message }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const body = await request.json();
    if (body.markAll) {
      if (!body.userId) return Response.json({ error: 'User ID is required' }, { status: 400 });
      await markAllNotificationsAsRead(body.userId);
      return Response.json({ message: 'Notifications marked as read' }, { status: 200 });
    }
    if (!body.id) return Response.json({ error: 'Notification ID is required' }, { status: 400 });
    const notification = await markNotificationAsRead(body.id);
    if (!notification) return Response.json({ error: 'Notification not found' }, { status: 404 });
    return Response.json({ notification }, { status: 200 });
  } catch (error) {
    return Response.json({ error: 'Failed to update notification', details: error.message }, { status: 500 });
  }
}
