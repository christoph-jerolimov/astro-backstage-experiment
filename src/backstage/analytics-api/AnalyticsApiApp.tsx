import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { eventLogPlugin } from '../analytics/eventLogPlugin';
import { helpPlugin } from './helpPlugin';

// The plugin of the other post brings the analytics implementation that keeps the events.
const features = [helpPlugin, eventLogPlugin];

// Its page is not needed, the help plugin lists the events itself.
const extensions = [{ 'page:event-log': false }];

export default function AnalyticsApiApp() {
  return (
    <EmbeddedBackstageApp title="Analytics API app" features={features} extensions={extensions} />
  );
}
