import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { announcementsPlugin } from './announcementsPlugin';

const features = [announcementsPlugin];

export default function RootElementApp() {
  return <EmbeddedBackstageApp title="Root element app" features={features} />;
}
