import notificationsPlugin from '@backstage/plugin-notifications/alpha';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { inboxPlugin } from './inboxPlugin';
import { notificationsModule } from './notificationsModule';

const features = [inboxPlugin, notificationsPlugin, notificationsModule];

export default function NotificationsApiApp() {
  return <EmbeddedBackstageApp title="Notifications API app" features={features} />;
}
